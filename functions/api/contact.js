// POST /api/contact: the "Start a project" form on megan-warren.com.
// Sends one email to the site owner through Cloudflare Email Service (REST API).
// Needs three settings on the Pages project (Settings > Variables and Secrets):
//   CF_ACCOUNT_ID   plain variable: the Cloudflare account id
//   EMAIL_API_TOKEN secret: an API token that may send email (Email Sending: Edit)
//   CONTACT_TO      plain variable, optional: where to deliver (default contact@megan-warren.com)
//   CONTACT_FROM    plain variable, optional: sender on the onboarded domain (default site@megan-warren.com)
// Until those exist the function answers 503 and the page shows its fallback links.

const KINDS = ['A training manual or guide', 'A custom tool', 'Canvas course pages', 'Something else'];
const MAX_BODY = 12000;

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  });

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);
const oneLine = (v, max) => clean(v, max).replace(/\s+/g, ' ');
const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL_RE = /^[^\s@<>"',;:\\]+@[^\s@<>"',;:\\]+\.[^\s@<>"',;:\\]{2,}$/;

export async function onRequestPost({ request, env }) {
  // Same-origin only: a form on another site cannot use this endpoint.
  const origin = request.headers.get('Origin');
  if (origin) {
    const here = new URL(request.url).origin;
    if (origin !== here) return json({ ok: false, error: 'origin' }, 403);
  }
  const type = request.headers.get('Content-Type') || '';
  if (!type.includes('application/json')) return json({ ok: false, error: 'type' }, 415);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ ok: false, error: 'too_large' }, 413);
  let d;
  try { d = JSON.parse(raw); } catch { return json({ ok: false, error: 'json' }, 400); }

  // Bots: a filled hidden field, or a form submitted faster than a person can type, is answered
  // as a success and dropped, so a bot learns nothing.
  if (clean(d.website, 200) || Number(d.elapsed) < 2500) return json({ ok: true });

  const name = oneLine(d.name, 120), email = oneLine(d.email, 200), org = oneLine(d.org, 160);
  const when = oneLine(d.when, 160), what = clean(d.what, 3000);
  const kind = KINDS.includes(d.kind) ? d.kind : 'Something else';
  if (!name || !what || !EMAIL_RE.test(email)) return json({ ok: false, error: 'invalid' }, 400);

  if (!env.EMAIL_API_TOKEN || !env.CF_ACCOUNT_ID) return json({ ok: false, error: 'not_configured' }, 503);

  const lines = [`Name: ${name}`, `Email: ${email}`];
  if (org) lines.push(`Organization: ${org}`);
  lines.push(`Needs: ${kind}`);
  if (when) lines.push(`When: ${when}`);
  lines.push('', 'What it should do or cover:', what, '', 'Sent from the Start a project form on megan-warren.com.');
  const text = lines.join('\n');
  const html = '<p>' + lines.map(esc).join('<br>') + '</p>';

  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.EMAIL_API_TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      to: env.CONTACT_TO || 'contact@megan-warren.com',
      from: { address: env.CONTACT_FROM || 'site@megan-warren.com', name: 'megan-warren.com form' },
      reply_to: { address: email, name },
      subject: `Project inquiry: ${kind}, from ${name}`.slice(0, 200),
      text,
      html,
    }),
  }).catch(() => null);

  let ok = false;
  if (res && res.ok) { try { ok = (await res.json()).success === true; } catch { ok = false; } }
  return ok ? json({ ok: true }) : json({ ok: false, error: 'send_failed' }, 502);
}

export async function onRequest() {
  return json({ ok: false, error: 'method' }, 405);
}
