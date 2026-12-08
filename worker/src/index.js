// Contact form on megan-warren.com (the home, Manuals and Custom tools pages: a dialog and the open form in each Work with me card).
// Receives a POST, validates it, and emails it to Megan through Cloudflare Email
// Service (send_email binding) with a fixed subject prefix. Same pattern as the
// books' feedback Worker. The destination is bound in wrangler.toml, never in a page.

const FROM = "Megan Warren Site <contact@megan-warren.com>";
const DESTINATION = "meganraewarren@gmail.com";
const TAG = "[PROJECT INQUIRY]";

const ORIGINS = ["https://megan-warren.com", "https://www.megan-warren.com"];
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
// Kinds an older cached page may still send (the form dropped the dropdown 12-08). Optional now.
export const KINDS = ["Training manuals and guides", "Onboarding materials", "How-to guides and help articles", "Lessons, curricula, and study guides", "Small web tools and calculators", "Interactive resources (practice sets, quizzes, games)", "Websites and landing pages", "Presentations and slide decks", "Marketing and branding materials", "Something else, such as tutoring", "Not sure yet"];
// Which page and spot the form was sent from, e.g. "manuals:work-with-me". A fixed shape; anything else is dropped.
const SOURCE_RE = /^[a-z-]{1,24}:[a-z-]{1,24}$/;
const MIN_FILL_MS = 2500;
const MAX_BODY = 12000;
const EMAIL_RE = /^[^\s@<>"',;:\\]+@[^\s@<>"',;:\\]+\.[^\s@<>"',;:\\]{2,}$/;

const allowed = (o) => Boolean(o) && (ORIGINS.includes(o) || LOCAL_ORIGIN.test(o));
function cors(origin) {
  const h = { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "600", Vary: "Origin" };
  if (allowed(origin)) h["Access-Control-Allow-Origin"] = origin;
  return h;
}
const json = (data, status, origin) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(origin) } });

const clean = (v, max) => (typeof v === "string" ? v : "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, " ");
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export function buildEmail({ name, email, org, kind, what, when, source }) {
  const subject = `${TAG} ${kind || "New message"}, from ${name}`.slice(0, 200);
  const lines = [`Name: ${name}`, `Email: ${email}`];
  if (org) lines.push(`Organization: ${org}`);
  if (kind) lines.push(`Needs: ${kind}`);
  if (when) lines.push(`When: ${when}`);
  if (source) lines.push(`Page: ${source}`);
  lines.push("", "What they have in mind:", what, "", "Sent from a contact form on megan-warren.com.");
  return { subject, text: lines.join("\n"), html: "<p>" + lines.map(esc).join("<br>") + "</p>" };
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (request.method === "OPTIONS") return new Response(null, { status: allowed(origin) ? 204 : 403, headers: cors(origin) });
    if (request.method !== "POST") return json({ ok: false, error: "Method not allowed." }, 405, origin);
    if (!allowed(origin)) return json({ ok: false, error: "Not allowed." }, 403, origin);

    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ ok: false, error: "That is too long." }, 413, origin);
    let d;
    try { d = JSON.parse(raw); } catch { return json({ ok: false, error: "Could not read that message." }, 400, origin); }
    if (!d || typeof d !== "object") return json({ ok: false, error: "Could not read that message." }, 400, origin);

    // Honeypot and speed trap: answer success so a bot learns nothing.
    if (clean(d.website, 200) !== "") return json({ ok: true }, 200, origin);
    const elapsed = Number(d.elapsed);
    if (Number.isFinite(elapsed) && elapsed < MIN_FILL_MS) return json({ ok: true }, 200, origin);

    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: request.headers.get("CF-Connecting-IP") || "unknown" });
      if (!success) return json({ ok: false, error: "A lot of messages just came in. Try again in a minute." }, 429, origin);
    }

    const name = oneLine(d.name, 120), email = oneLine(d.email, 200), org = oneLine(d.org, 160), when = oneLine(d.when, 160), what = clean(d.what, 3000);
    const source = SOURCE_RE.test(oneLine(d.source, 60)) ? oneLine(d.source, 60) : "";
    // The form no longer asks for a kind (12-08). An old page still sends one; no kind at all is fine and the email just leaves the line out.
    const kind = KINDS.includes(d.kind) ? d.kind : (oneLine(d.kind, 120) ? "Something else" : "");
    if (!name || !what || !EMAIL_RE.test(email)) return json({ ok: false, error: "Check your name, email, and message." }, 400, origin);

    try {
      await env.EMAIL.send({ to: DESTINATION, from: FROM, replyTo: { email, name }, ...buildEmail({ name, email, org, kind, what, when, source }) });
    } catch (e) {
      console.error("send failed", e && e.code, e && e.message);
      return json({ ok: false, error: "That did not send. Try again in a moment." }, 502, origin);
    }
    return json({ ok: true }, 200, origin);
  },
};
