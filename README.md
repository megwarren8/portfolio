# megan-warren.com

Live at **[megan-warren.com](https://megan-warren.com)**: the portfolio of Megan Warren (Educator and Creative), who does instructional design and technical writing from Boston, working remotely.

## Pages

- `/` home: who she works with, what she makes, the numbers, four featured pieces, how I work, FAQs, and how to hire her (the full galleries live on the service pages)
- `/manuals/` training manuals, onboarding guides, how-to guides, and study guides
- `/custom-tools/` Ask the Turtle's free tools, Prospect Finder (described, private), classroom tools, and the Rehearsal app in development
- Canvas course pages are a section of `/manuals/` (`#canvas`); `/canvas/` forwards there (see `_redirects`)
- `/site-privacy/` the site's own privacy notice (noindex, linked from every footer; `/privacy` still forwards to the books hub's privacy page, which every book's footer links)
- `404.html` the not-found page

Plain static HTML and one stylesheet, `shared.css`. No build step. Every page also loads two shared files: `components.css` and `components.js` (the contact form, as a dialog and as the open form inside each Work with me card, and the Menu button with its side panel). Edit them once; all three pages follow. The form posts to the contact Worker (`worker/`), which tags each message with the page it came from. The home page's `home.js` and the inner pages' `site.js` hold only what is theirs. The theme script, `theme.js`, runs the light/dark switch in the header (the site follows the device until a visitor picks, and remembers the pick in that browser). The home page (12-07 redesign) is the exception: it carries its own styles inline and runs two small scripts of its own, `home-theme-init.js` (applies the saved pick before first paint) and `home.js` (the same switch plus the count-up and the timeline); it opens light, and shares the `theme` storage key with every other page, so a pick on one page carries to the rest. Scripts are files, never inline, because the site's content security policy allows only `script-src 'self'`.

## Deploy

A push to `main` deploys to Cloudflare Pages through `.github/workflows/deploy.yml`, after these gates pass:

```
python3 tests/check_site.py
python3 tests/check_cache_busting.py
python3 tests/check_wording.py
python3 tests/check_deploy_excludes.py
```

After a deploy, `python3 tests/seo_check.py` checks the live site.

When `shared.css`, `site.css`, `site.js`, `components.css`, `components.js`, `home.js`, `home-theme-init.js` or `theme.js` changes, update its `?v=` stamp on every page (the 404 inlines a copy of `shared.css`, so paste the new sheet into it too).

© 2026 Megan Warren. The site code is MIT licensed (see `LICENSE`); the written content and images are all rights reserved (see `COPYRIGHT.md`).

The Manuals hero plays `img/manuals-web-book-loop.webm` (first) or `.mp4`, a 25.9 s, 30 fps loop of Section 2.6 in the free Trigonometry web book, rendered frame by frame (not screen-recorded) so it has no stalls: heading, Picture This, the I'm stuck hint ladder, the answer, a Night mode moment, and a crossfade back to the first frame (poster: `img/manuals-web-book-poster.webp`). `site.js` plays it only while it is on screen, never under reduced motion, and the Pause button stops it. The renderer (`record.mjs`, `blend.py`, `encode.sh`) lives in `~/Documents/Portfolio-Forms-Nav-1208/loop-rebuild/rec/`, outside the repo.
