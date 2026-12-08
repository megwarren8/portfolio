# megan-warren-contact Worker

Sends the contact form (the dialog and the open form in each Work with me card, on the home, Manuals and Custom tools pages; each message carries a `source` tag such as `manuals:work-with-me`, shown as a Page line in the email) to Megan's inbox, the same way the books'
feedback Worker does: Cloudflare Email Service `send_email` binding, delivery fixed to the verified address,
per-IP rate limit, origin allow list (megan-warren.com and www only), honeypot, minimum fill time.

- Test: `npm test` (10 tests, no network).
- Deploy (needs Megan's yes): `npx wrangler@3 deploy` from this folder. wrangler.toml also attaches the custom
  domain contact.megan-warren.com. The page posts to https://contact.megan-warren.com, which `_headers` already allows.
- Check after deploy: `curl -i https://contact.megan-warren.com` answers 405; then one real post through the live form.
- Until deployed, the form shows its fallback (email-app link and LinkedIn), so nothing breaks.
