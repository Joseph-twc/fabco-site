# fabco-site

CSS and JS for the FabCo Webflow site (Fabco-V2). jsDelivr serves the files straight
from this repo's version tags, so Webflow only holds two short tags instead of 100 KB of code.

## What lives where

| File | What it is |
|---|---|
| `src/fabco-global.css` | Global CSS, commented. Edit this. |
| `src/fabco-global.js` | Site script (Barba, Lenis, GSAP, nav, reveals, slider, gradient...), commented. Edit this. |
| `dist/fabco.min.css`, `dist/fabco.min.js` | Built files the site loads. Never edit by hand. |
| `webflow/css-embed.txt` | Paste into the Global CSS code embed. |
| `webflow/footer.txt` | Paste into Site settings > Custom code > Footer code. |

Head code (rem-ratio script, font preloads, Lenis CSS) stays inline in Webflow: it must run
before first paint.

## Releasing a change

1. Edit `src/`, bump `version` in `package.json`.
2. `npm install && npm run build && node make-snippets.mjs <github-user>`
3. Commit, then tag the commit `v<version>` (for example `v1.1.0`) and push the tag.
4. In Webflow, change the version number in the CSS embed link and the footer script link,
   publish to staging, test, then publish to production.

Tags are pinned on purpose. A tag's files never change, so there is no cache to clear, and
staging and production each run exactly the version Webflow last published for them.
Don't point Webflow at `@main` or a range like `@1`: jsDelivr would then push untested code
to production on its own schedule.

## Rolling back

Change the two version numbers in Webflow back to the previous tag and publish. Every old
tag stays on jsDelivr. If jsDelivr itself is down, the GSAP/Barba/Lenis libraries (also on
jsDelivr) are down too, so the site would break either way; the last fully inline paste
copies (Global CSS v0.20.0, footer v0.21.0) are kept in the FabCo Dev project files.

## Debugging

Swap `dist/fabco.min.js` for `src/fabco-global.js` (same tag) in the footer link to run the
readable, commented script on staging.
