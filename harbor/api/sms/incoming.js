// Twilio "A message comes in" webhook. In Twilio, set each Harbor number's Messaging webhook to
// https://YOUR-SITE/api/sms/incoming (HTTP POST). Customers text the number and Harbor texts back,
// as that business, in the customer's language. Bookings, messages and sales are texted to the owner.
import twilio from "twilio";
import { verify } from "../_lib/twilio.js";
import { businessForNumber, getThread, saveThread } from "../_lib/store.js";
import { runAgent, cleanHistory } from "../_lib/agent.js";
import { limited } from "../_lib/ratelimit.js";
import { isOwner, handleOwnerText } from "../_lib/owner-sms.js";

// Carrier keywords: Twilio handles STOP/START/HELP opt-outs itself, so Harbor stays silent on them.
const KEYWORDS = /^\s*(stop|stopall|unsubscribe|cancel|end|quit|start|unstop|yes|help|info)\s*$/i;

const reply = (res, text) => {
  const m = new twilio.twiml.MessagingResponse();
  if (text) m.message(text.slice(0, 1200));
  res.setHeader("Content-Type", "text/xml");
  return res.status(200).send(m.toString());
};

export default async function handler(req, res, deps = {}) {
  if (req.method !== "POST") return res.status(405).send("Method not allowed");
  if (!verify(req, res)) return;
  const { From = "", To = "", Body = "" } = req.body || {};
  const text = String(Body).trim().slice(0, 1500);
  if (!text || KEYWORDS.test(text)) return reply(res, "");
  if (limited("sms:" + From, 40, 3600_000)) return reply(res, "");

  const rec = await (deps.businessForNumber || businessForNumber)(To).catch(() => null);
  if (!rec) return reply(res, "Thanks for your message! This number isn't set up yet. Please call the business directly.");
  const profile = rec.profile;

  // The owner texting their own Harbor number manages it instead of chatting with it.
  if (isOwner(rec, From)) {
    try { return reply(res, await handleOwnerText(rec, text, deps)); }
    catch { return reply(res, "Sorry, I couldn't save that. Please try again in a minute."); }
  }

  const key = `sms:${rec.id}:${String(From).replace(/\D/g, "")}`;
  const store = { get: deps.getThread || getThread, save: deps.saveThread || saveThread };
  const thread = await store.get(key).catch(() => null);
  const first = !thread?.messages?.length;
  const history = cleanHistory([...(thread?.messages || []), { role: "user", content: first ? `(first text from this customer)\n${text}` : text }], 20);

  try {
    const out = await runAgent({ profile, messages: history.map(m => ({ ...m })), channel: "sms", live: true, ctx: { from: From, businessNumber: To, businessId: rec.id, newConversation: first } }, deps);
    let answer = out.reply || "Sorry, could you say that again?";
    if (first && !/virtual assistant|AI assistant|\bAI\b/i.test(answer)) answer = `Hi, this is Harbor, the AI assistant for ${profile.company}. ${answer}`;
    await store.save(key, { messages: [...history.filter(m => typeof m.content === "string"), { role: "assistant", content: answer }].slice(-20) }).catch(() => {});
    return reply(res, answer);
  } catch {
    return reply(res, `Sorry, I'm having trouble right now. Please call ${profile.company}${profile.contact ? ` at ${profile.contact}` : ""} and the team will help.`);
  }
}
