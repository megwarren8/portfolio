// node --test worker/test/   (no network: a fake EMAIL binding)
import test from "node:test";
import assert from "node:assert/strict";
import worker, { KINDS } from "../src/index.js";
import { readFileSync } from "node:fs";
const O = "https://megan-warren.com";
const good = { name: "Ada Lovelace", email: "ada@example.org", org: "Analytical Engines", kind: "Small web tools and calculators", what: "A donor tracker\nwith <b>two</b> views.", when: "June", elapsed: 9000 };
const mk = (body, origin = O) => new Request("https://contact.megan-warren.com/", { method: "POST", headers: { "Content-Type": "application/json", ...(origin ? { Origin: origin } : {}) }, body: typeof body === "string" ? body : JSON.stringify(body) });
const env = () => { const sent = []; return { sent, EMAIL: { send: async (m) => { sent.push(m); } }, LIMITER: { limit: async () => ({ success: true }) } }; };
test("valid post is emailed to the owner with reply-to", async () => { const e = env(); const r = await worker.fetch(mk(good), e); assert.equal(r.status, 200); assert.equal((await r.json()).ok, true); assert.equal(e.sent.length, 1); assert.equal(e.sent[0].to, "meganraewarren@gmail.com"); assert.deepEqual(e.sent[0].replyTo, { email: "ada@example.org", name: "Ada Lovelace" }); assert.match(e.sent[0].subject, /^\[PROJECT INQUIRY\] Small web tools and calculators, from Ada Lovelace/); assert.ok(e.sent[0].html.includes("&lt;b&gt;two&lt;/b&gt;")); });
test("CORS header only for the portfolio origins", async () => { const e = env(); const r = await worker.fetch(mk(good), e); assert.equal(r.headers.get("Access-Control-Allow-Origin"), O); const r2 = await worker.fetch(mk(good, "https://evil.example"), e); assert.equal(r2.status, 403); assert.equal(e.sent.length, 1); });
test("books' origins are not allowed here", async () => { const r = await worker.fetch(mk(good, "https://trigonometry.megan-warren.com"), env()); assert.equal(r.status, 403); });
test("no Origin header is refused", async () => { assert.equal((await worker.fetch(mk(good, ""), env())).status, 403); });
test("preflight", async () => { const r = await worker.fetch(new Request("https://x/", { method: "OPTIONS", headers: { Origin: O } }), env()); assert.equal(r.status, 204); });
test("honeypot and fast submit are dropped silently", async () => { const e = env(); assert.equal((await worker.fetch(mk({ ...good, website: "x" }), e)).status, 200); assert.equal((await worker.fetch(mk({ ...good, elapsed: 300 }), e)).status, 200); assert.equal(e.sent.length, 0); });
test("validation", async () => { const e = env(); for (const b of [{ ...good, email: "nope" }, { ...good, name: "" }, { ...good, what: "" }, { ...good, email: "a@b.co\nBcc: x@y.z" }]) assert.equal((await worker.fetch(mk(b), e)).status, 400); assert.equal(e.sent.length, 0); });
test("oversize and bad JSON", async () => { assert.equal((await worker.fetch(mk("x".repeat(13000)), env())).status, 413); assert.equal((await worker.fetch(mk("{nope"), env())).status, 400); });
test("rate limit answers 429", async () => { const e = env(); e.LIMITER = { limit: async () => ({ success: false }) }; assert.equal((await worker.fetch(mk(good), e)).status, 429); });
test("send failure answers 502; GET answers 405", async () => { const e = env(); e.EMAIL = { send: async () => { throw new Error("x"); } }; assert.equal((await worker.fetch(mk(good), e)).status, 502); assert.equal((await worker.fetch(new Request("https://x/", { headers: { Origin: O } }), env())).status, 405); });
test("source tag shows in the email; a malformed one is dropped", async () => { const e = env(); await worker.fetch(mk({ ...good, source: "manuals:work-with-me" }), e); assert.match(e.sent[0].text, /Page: manuals:work-with-me/); await worker.fetch(mk({ ...good, source: "<script>x" }), e); assert.ok(!/Page:/.test(e.sent[1].text)); });

test("old shape (kind, org, when) still works; an unknown kind falls back", async () => {
  const e = env(); const r = await worker.fetch(mk({ ...good, kind: "Not in the list" }), e); assert.equal(r.status, 200); assert.match(e.sent[0].subject, /Something else/);
  assert.ok(KINDS.includes("Small web tools and calculators"));
});
test("new shape (name, email, what only, no kind) is emailed with a neutral subject and no Needs line", async () => {
  const e = env(); const r = await worker.fetch(mk({ name: "Ada Lovelace", email: "ada@example.org", what: "A donor tracker", source: "home:work-with-me", elapsed: 9000 }), e);
  assert.equal(r.status, 200); assert.equal(e.sent.length, 1);
  assert.match(e.sent[0].subject, /^\[PROJECT INQUIRY\] New message, from Ada Lovelace/); assert.ok(!/Needs:/.test(e.sent[0].text));
  assert.deepEqual(e.sent[0].replyTo, { email: "ada@example.org", name: "Ada Lovelace" }); assert.match(e.sent[0].text, /A donor tracker/);
});
test("new shape: honeypot, fast submit and missing message still behave", async () => {
  const e = env(); const n = { name: "A", email: "a@b.co", what: "x", elapsed: 9000 };
  assert.equal((await worker.fetch(mk({ ...n, website: "bot" }), e)).status, 200); assert.equal((await worker.fetch(mk({ ...n, elapsed: 100 }), e)).status, 200); assert.equal(e.sent.length, 0);
  assert.equal((await worker.fetch(mk({ ...n, what: "" }), e)).status, 400);
});
