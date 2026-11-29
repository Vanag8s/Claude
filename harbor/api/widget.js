// Live chat for a member's own website. The member pastes one <script> tag (see /widget.js);
// visitors chat with that business's Harbor, and bookings, messages and sales are sent to the owner.
import { getBusiness } from "./_lib/store.js";
import { runAgent, cleanHistory } from "./_lib/agent.js";
import { limited, clientIp } from "./_lib/ratelimit.js";
import { normalizeProfile } from "./_lib/profile.js";

const cors = res => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
};

export default async function handler(req, res, deps = {}) {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  const id = req.method === "GET" ? new URL(req.url, "http://x").searchParams.get("id") : req.body?.business_id;
  const rec = await (deps.getBusiness || getBusiness)(id).catch(() => null);
  if (!rec) return res.status(404).json({ error: "Business not found" });
  const p = normalizeProfile(rec.profile);

  // GET: what the widget needs to draw itself
  if (req.method === "GET") {
    return res.status(200).json({ company: p.company, greeting: `Hi! I'm Harbor, the AI assistant for ${p.company}. How can I help?`, color: /^#[0-9a-f]{6}$/i.test(rec.profile?.widget_color || "") ? rec.profile.widget_color : "#0B6E99" });
  }
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  if (limited("widget:" + clientIp(req), 60, 3600_000)) return res.status(429).json({ error: "Too many messages" });

  const messages = cleanHistory(req.body?.messages, 20);
  if (!messages.length || messages.at(-1).role !== "user") return res.status(400).json({ error: "No message" });
  try {
    const out = await runAgent({ profile: rec.profile, messages, channel: "web", live: true, ctx: { from: "website visitor", businessId: rec.id, newConversation: messages.filter(m => m.role === "user").length === 1 } }, deps);
    return res.status(200).json({ reply: out.reply || "Sorry, could you say that again?", done: out.ended });
  } catch {
    return res.status(502).json({ error: "Harbor is busy, please try again." });
  }
}
