// Every Monday morning: each member gets a text with last week's results (see vercel.json "crons").
// Vercel calls this with "Authorization: Bearer <CRON_SECRET>"; anything else is refused.
import { listBusinessIds, getBusiness, getEvents } from "../_lib/store.js";
import { buildReport } from "../_lib/report.js";
import { sendSms, ownerPhone } from "../_lib/twilio.js";

export default async function handler(req, res, deps = {}) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) return res.status(401).json({ error: "Unauthorized" });
  const since = Date.now() - 7 * 24 * 3600_000;
  const ids = await (deps.listBusinessIds || listBusinessIds)();
  let sent = 0;
  for (const id of ids) {
    const rec = await (deps.getBusiness || getBusiness)(id).catch(() => null);
    const owner = rec?.profile?.owner_phone || (ids.length === 1 ? ownerPhone : "");
    if (!rec || !owner || rec.profile.weekly_report === false) continue;
    const events = await (deps.getEvents || getEvents)(id, since).catch(() => []);
    const r = await buildReport(rec.profile, events, deps);
    await (deps.sendSms || sendSms)(rec.profile.phone_number, owner, r.text.slice(0, 900)).catch(() => {});
    sent++;
  }
  return res.status(200).json({ ok: true, sent });
}
