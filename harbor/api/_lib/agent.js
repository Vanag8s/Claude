// One receptionist brain for every written channel: the owner's test chat, SMS and the website widget.
// live = true: bookings, messages and sales are really sent to the owner (text + webhook).
// live = false: test mode, nothing leaves the page.
import { getAI, modelFor } from "./ai.js";
import { buildSystem, toolsFor, normalizeProfile } from "./profile.js";
import { sendSms, postWebhook, ownerPhone } from "./twilio.js";
import { logEvent as storeLog } from "./store.js";
import { afterHours } from "./report.js";

const ACTION_OUTCOME = { book: "booked", take_message: "message", capture_sale: "sale", transfer_to_human: "transferred" };

const TEST_RESULTS = {
  book: "Booked (test mode). Confirm the details to the customer.",
  take_message: "Message saved for the team (test mode).",
  capture_sale: "Sale recorded (test mode). Thank the customer and confirm next steps.",
  transfer_to_human: "Test mode: say you'd connect them to the team now.",
  end_call: "Conversation ends after your goodbye.",
};

/** Turns an action into a short text for the owner. */
export function ownerLine(company, channel, from, type, d = {}) {
  const who = d.name ? `${d.name}${from ? ` (${from})` : ""}` : from || "a customer";
  const via = channel === "sms" ? "by text" : channel === "web" ? "on your website" : "";
  switch (type) {
    case "book": return `${company}: NEW BOOKING ${via}. ${who}: ${d.what}, ${d.when}.${d.notes ? ` Note: ${d.notes}` : ""}${d.callback_number ? ` Call back: ${d.callback_number}` : ""}`;
    case "take_message": return `${company}: ${d.urgent ? "URGENT " : ""}message ${via} from ${who}: ${d.message}${d.callback_number ? ` Call back: ${d.callback_number}` : ""}`;
    case "capture_sale": return `${company}: SALE/HOT LEAD ${via}. ${who}: ${d.quantity ? d.quantity + " x " : ""}${d.product}. Contact: ${d.contact || from || "-"}.${d.notes ? ` ${d.notes}` : ""}`;
    case "transfer_to_human": return `${company}: ${who} ${via} wants to talk to a person: ${d.reason}. Please call them back.`;
    default: return "";
  }
}

const LIVE_RESULTS = {
  book: "Booked. The team has the details. Confirm the booking to the customer in one sentence.",
  take_message: "Message passed to the team. Tell the customer someone will get back to them.",
  capture_sale: "Recorded and the team was notified. Thank the customer and say what happens next.",
  transfer_to_human: "The team was asked to call the customer back as soon as possible. Tell the customer that.",
  end_call: "Conversation ends after your goodbye.",
};

/**
 * @param {object} o
 * @param {object} o.profile   member profile
 * @param {Array}  o.messages  alternating user/assistant history, last one from the user
 * @param {"chat"|"sms"|"web"} o.channel
 * @param {boolean} o.live
 * @param {object} o.ctx       { from, businessNumber, businessId }
 */
export async function runAgent({ profile: raw, messages, channel = "chat", live = false, ctx = {} }, deps = {}) {
  const profile = normalizeProfile(raw);
  const c = deps.anthropic || getAI();
  const notify = deps.notify || (async (text, payload) => {
    const owner = profile.owner_phone || ownerPhone;
    await Promise.allSettled([sendSms(ctx.businessNumber || profile.phone_number, owner, text.slice(0, 600)), postWebhook(payload)]);
  });
  const log = deps.logEvent || storeLog;
  if (live && ctx.businessId && ctx.newConversation) {
    const first = [...messages].reverse().find(m => m.role === "user" && typeof m.content === "string")?.content || "";
    await log(ctx.businessId, { kind: "conversation", channel, reason: first.replace(/^\(first text from this customer\)\n/, "").slice(0, 100), after_hours: afterHours() }).catch(() => {});
  }
  const tools = toolsFor(profile);
  const actions = [], said = [];
  let ended = false;
  for (let round = 0; round < 4; round++) {
    const r = await c.beta.messages.create({
      ...modelFor(profile),
      max_tokens: 1024,
      output_config: { effort: "low" },
      system: [{ type: "text", text: buildSystem(profile, { channel }), cache_control: { type: "ephemeral" } }],
      tools,
      messages,
    });
    if (r.stop_reason === "refusal") { said.push(`Sorry, I can't help with that one. Anything else about ${profile.company} I can help with?`); break; }
    for (const b of r.content) if (b.type === "text" && b.text.trim()) said.push(b.text.trim());
    const calls = r.content.filter(b => b.type === "tool_use");
    if (r.stop_reason !== "tool_use" || !calls.length) break;
    messages.push({ role: "assistant", content: r.content });
    const results = [];
    for (const call of calls) {
      actions.push({ type: call.name, details: call.input });
      if (call.name === "end_call") ended = true;
      if (live && call.name !== "end_call") {
        const text = ownerLine(profile.company, channel, ctx.from, call.name, call.input);
        if (ctx.businessId) await log(ctx.businessId, { kind: "action", channel, outcome: ACTION_OUTCOME[call.name], reason: String(call.input?.what || call.input?.message || call.input?.product || call.input?.reason || "").slice(0, 100), urgent: !!call.input?.urgent }).catch(() => {});
        await notify(text, { type: call.name, channel, business: profile.company, business_id: ctx.businessId || null, customer: ctx.from || null, details: call.input, at: new Date().toISOString() }).catch(() => {});
      }
      results.push({ type: "tool_result", tool_use_id: call.id, content: (live ? LIVE_RESULTS : TEST_RESULTS)[call.name] || "ok" });
    }
    messages.push({ role: "user", content: results });
  }
  return { reply: said.join(" ").trim(), actions, ended };
}

/** Cleans a client- or store-supplied history into alternating turns that start with the user. */
export function cleanHistory(list, max = 24) {
  const out = (Array.isArray(list) ? list : [])
    .filter(m => (m.role === "user" || m.role === "assistant") && typeof m.content === "string" && m.content.trim())
    .slice(-max).map(m => ({ role: m.role, content: m.content.slice(0, 2000) }))
    .reduce((acc, m) => { if (acc.length && acc.at(-1).role === m.role) acc.at(-1).content += "\n" + m.content; else acc.push({ ...m }); return acc; }, []);
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}
