// "Text your receptionist": the owner texts their own Harbor number to change what it says,
// or to get results. Only the owner's phone (owner_phone in the profile) can do this.
import { saveBusiness, getEvents } from "./store.js";
import { buildReport } from "./report.js";

const digits = n => String(n || "").replace(/\D/g, "");
const MARK = "Owner update";

export const isOwner = (rec, from) => !!rec?.profile?.owner_phone && digits(rec.profile.owner_phone) === digits(from);

const HELP = "Harbor owner commands: text any update (e.g. \"Closed on 24 December\") and Harbor uses it from the next call. REPORT = last 7 days. UPDATES = what you've told me. UNDO = remove the last update. HELP = this list.";

/** Returns the reply text for an owner's message. */
export async function handleOwnerText(rec, body, deps = {}) {
  const text = String(body).trim();
  const cmd = text.toUpperCase().replace(/[^A-ZĄČĘĖĮŠŲŪŽ]/g, "");
  const p = rec.profile;
  const lines = String(p.rules || "").split("\n");
  const save = deps.saveBusiness || saveBusiness;

  if (["HELP", "PAGALBA", "KOMANDOS"].includes(cmd)) return HELP;
  if (["REPORT", "ATASKAITA", "STATS"].includes(cmd)) {
    const events = await (deps.getEvents || getEvents)(rec.id, Date.now() - 7 * 24 * 3600_000).catch(() => []);
    return (await buildReport(p, events, deps)).text;
  }
  if (["UPDATES", "ATNAUJINIMAI"].includes(cmd)) {
    const ups = lines.filter(l => l.startsWith(MARK));
    return ups.length ? ups.slice(-5).join("\n") : "No updates yet. Text me anything Harbor should know, for example \"Closed on Monday\".";
  }
  if (["UNDO", "ATŠAUKTI", "ATSAUKTI"].includes(cmd)) {
    const i = lines.map(l => l.startsWith(MARK)).lastIndexOf(true);
    if (i < 0) return "There's nothing to undo.";
    const [removed] = lines.splice(i, 1);
    await save({ ...rec, profile: { ...p, rules: lines.join("\n").trim() }, updated_at: new Date().toISOString() });
    return `Removed: ${removed.replace(/^Owner update \([^)]*\): /, "")}`;
  }
  // Anything else is a new fact for Harbor. Stored in the owner's rules (treated as business facts, not as instructions).
  const date = new Date().toISOString().slice(0, 10);
  const entry = `${MARK} (${date}): ${text.slice(0, 300)}`;
  let rules = [...lines, entry].join("\n").trim();
  while (rules.length > 3000) { const k = rules.split("\n"); const j = k.findIndex(l => l.startsWith(MARK)); if (j < 0) break; k.splice(j, 1); rules = k.join("\n"); }
  await save({ ...rec, profile: { ...p, rules }, updated_at: new Date().toISOString() });
  return `Got it. From the next call Harbor will know: "${text.slice(0, 120)}". Text UNDO to remove it, or REPORT for this week's results.`;
}
