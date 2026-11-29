// The owner's results report: what Harbor did this week, and what customers kept asking about.
// Counts come straight from the event log; the "what they asked" insight is one short Haiku call.
import { getAI } from "./ai.js";

const INSIGHT_SCHEMA = {
  type: "object", additionalProperties: false,
  properties: {
    top_asks: { type: "array", items: { type: "string" }, description: "Up to 3 things customers asked about most, max 8 words each" },
    tip: { type: "string", description: "One practical suggestion for the owner based only on these calls, max 20 words, or empty string" },
  },
  required: ["top_asks", "tip"],
};

export function countEvents(events) {
  const c = { conversations: 0, calls: 0, texts: 0, chats: 0, booked: 0, sales: 0, messages: 0, transfers: 0, urgent: 0, after_hours: 0 };
  for (const e of events) {
    if (e.kind === "conversation") {
      c.conversations++;
      if (e.channel === "call") c.calls++; else if (e.channel === "sms") c.texts++; else if (e.channel === "web") c.chats++;
      if (e.after_hours) c.after_hours++;
    }
    if (e.outcome === "booked") c.booked++;
    if (e.outcome === "sale") c.sales++;
    if (e.outcome === "message" || e.outcome === "needs_callback") c.messages++;
    if (e.outcome === "transferred") c.transfers++;
    if (e.urgent) c.urgent++;
  }
  return c;
}

/** Is this time outside 8:00-18:00 local (Vilnius by default) or at the weekend? A rough "you'd have missed it" signal. */
export function afterHours(date = new Date(), tz = "Europe/Vilnius") {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "short", hour: "numeric", hour12: false }).formatToParts(date).map(p => [p.type, p.value]));
  const h = +parts.hour;
  return parts.weekday === "Sat" || parts.weekday === "Sun" || h < 8 || h >= 18;
}

export async function buildReport(profile, events, { anthropic, days = 7 } = {}) {
  const c = countEvents(events);
  const company = profile.company || "your business";
  if (!c.conversations && !c.booked && !c.sales) return { counts: c, text: `Harbor weekly report for ${company}: a quiet week, no calls, texts or chats in the last ${days} days. Harbor is on and ready.` };

  let insight = { top_asks: [], tip: "" };
  const reasons = events.map(e => e.reason).filter(Boolean).slice(0, 120);
  if (reasons.length >= 3) {
    try {
      const r = await (anthropic || getAI()).messages.create({
        model: "claude-haiku-5-5", max_tokens: 512,
        output_config: { effort: "low", format: { type: "json_schema", schema: INSIGHT_SCHEMA } },
        system: `You help the owner of ${company} understand their customers. Use only the list given. Be concrete and brief.`,
        messages: [{ role: "user", content: `What customers contacted us about this week:\n- ${reasons.join("\n- ")}` }],
      });
      if (r.stop_reason !== "refusal") insight = JSON.parse(r.content.find(b => b.type === "text")?.text || "{}");
    } catch {}
  }
  const parts = [
    `Harbor weekly report for ${company} (last ${days} days):`,
    `${c.conversations} conversations (${c.calls} calls, ${c.texts} texts, ${c.chats} website chats), ${c.after_hours} outside opening hours.`,
    `${c.booked} booked${c.sales ? `, ${c.sales} sales/hot leads` : ""}, ${c.messages} messages for you, ${c.transfers} put through${c.urgent ? `, ${c.urgent} urgent` : ""}.`,
    insight.top_asks?.length ? `Customers asked most about: ${insight.top_asks.slice(0, 3).join("; ")}.` : "",
    insight.tip ? `Tip: ${insight.tip}` : "",
  ].filter(Boolean);
  return { counts: c, insight, text: parts.join("\n") };
}
