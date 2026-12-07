# megan-warren-contact Worker

Sends the "Start a project" form (Manuals and Custom tools pages) to Megan's inbox, the same way the books'
feedback Worker does: Cloudflare Email Service `send_email` binding, delivery fixed to the verified address,
per-IP rate limit, origin allow list (megan-warren.com and www only), honeypot, minimum fill time.

- Test: `npm test` (10 tests, no network).
- Deploy (needs Megan's yes): `npx wrangler@3 deploy` from this folder. wrangler.toml also attaches the custom
  domain contact.megan-warren.com. The page posts to https://contact.megan-warren.com, which `_headers` already allows.
- Check after deploy: `curl -i https://contact.megan-warren.com` answers 405; then one real post through the live form.
- Until deployed, the form shows its fallback (email-app link and LinkedIn), so nothing breaks.
