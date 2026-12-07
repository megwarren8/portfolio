// Unit test for functions/api/contact.js with a fake Cloudflare Email API.
//   node tests/test_contact_function.mjs
import { onRequestPost, onRequest } from '../functions/api/contact.js';
let fails = 0; const ok = (c, m) => { console.log((c ? '  PASS  ' : '  FAIL  ') + m); if (!c) fails++; };
const sent = []; globalThis.fetch = async (url, init) => { sent.push({ url, init }); return new Response(JSON.stringify({ success: true, result: { message_id: 'x' } }), { status: 200 }); };
const env = { CF_ACCOUNT_ID: 'acct', EMAIL_API_TOKEN: 'tok' };
const req = (body, o = {}) => new Request('https://megan-warren.com/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'https://megan-warren.com', ...(o.headers || {}) }, body: typeof body === 'string' ? body : JSON.stringify(body) });
const good = { name: 'Ada Lovelace', email: 'ada@example.org', org: 'Analytical Engines', kind: 'A custom tool', what: 'A donor tracker\nwith <b>two</b> views.', when: 'June', elapsed: 9000 };
let r = await onRequestPost({ request: req(good), env }); ok(r.status === 200 && (await r.json()).ok, 'valid submission returns ok');
ok(sent.length === 1 && sent[0].url.includes('/accounts/acct/email/sending/send'), 'one call to the Email Sending API');
const b = JSON.parse(sent[0].init.body); ok(b.to === 'contact@megan-warren.com' && b.reply_to.address === 'ada@example.org', 'to the owner, reply-to the visitor');
ok(sent[0].init.headers.Authorization === 'Bearer tok', 'bearer token sent');
ok(b.html.includes('&lt;b&gt;two&lt;/b&gt;') && !b.html.includes('<b>'), 'html is escaped');
ok(b.subject.startsWith('Project inquiry: A custom tool'), 'subject names the kind');
sent.length = 0;
r = await onRequestPost({ request: req({ ...good, website: 'http://spam' }), env }); ok(r.status === 200 && sent.length === 0, 'honeypot is dropped silently');
r = await onRequestPost({ request: req({ ...good, elapsed: 400 }), env }); ok(r.status === 200 && sent.length === 0, 'too-fast submit is dropped silently');
r = await onRequestPost({ request: req({ ...good, email: 'not-an-email' }), env }); ok(r.status === 400, 'bad email rejected');
r = await onRequestPost({ request: req({ ...good, name: '' }), env }); ok(r.status === 400, 'missing name rejected');
r = await onRequestPost({ request: req({ ...good, email: 'a@b.co\nBcc: x@y.z' }), env }); ok(r.status === 400, 'header injection in email rejected');
r = await onRequestPost({ request: req(good, { headers: { Origin: 'https://evil.example' } }), env }); ok(r.status === 403, 'other origin refused');
r = await onRequestPost({ request: req(good, { headers: { 'Content-Type': 'text/plain' } }), env }); ok(r.status === 415, 'non-JSON refused');
r = await onRequestPost({ request: req('x'.repeat(13000)), env }); ok(r.status === 413, 'oversize refused');
r = await onRequestPost({ request: req(good), env: {} }); ok(r.status === 503 && (await r.json()).error === 'not_configured', 'unconfigured answers 503');
globalThis.fetch = async () => new Response('{"success":false}', { status: 500 }); r = await onRequestPost({ request: req(good), env }); ok(r.status === 502, 'API failure answers 502');
r = await onRequest(); ok(r.status === 405, 'other methods answer 405');
process.exit(fails ? 1 : 0);
