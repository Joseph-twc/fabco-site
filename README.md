# fabco-site

CSS and JS for the FabCo Webflow site (Fabco-V2). jsDelivr serves the files straight from
this repo, so Webflow only holds two short tags instead of 100 KB of code.

## What lives where

| File | What it is |
|---|---|
| `src/fabco-global.css` | Global CSS, commented. Edit this. |
| `src/fabco-global.js` | Site script (Barba, Lenis, GSAP, nav, reveals, slider, gradient...), commented. Edit this. |
| `dist/fabco.min.css`, `dist/fabco.min.js` | Built files the site loads. Never edit by hand. |
| `RELEASES.md` | Which commit is which version, and what changed. |

Head code (rem-ratio script, font preloads, Lenis CSS) stays inline in Webflow: it must run
before first paint.

## How Webflow points at a release

Each release is one commit. Webflow loads it by the commit's full hash:

```
https://cdn.jsdelivr.net/gh/Joseph-twc/fabco-site@<commit-hash>/dist/fabco.min.css
https://cdn.jsdelivr.net/gh/Joseph-twc/fabco-site@<commit-hash>/dist/fabco.min.js
```

A commit's files never change, so there is no cache to clear, and staging and production
each run exactly the release Webflow last published for them. Don't point Webflow at
`@main`: jsDelivr would then send untested code to production on its own schedule.
(A version tag such as `@v1.0.0` works the same way if you prefer to create tags on GitHub.)

## Releasing a change

1. Edit `src/`, bump `version` in `package.json`, add a line to `RELEASES.md`.
2. `npm install && npm run build`, commit, push to `main`.
3. `node make-snippets.mjs Joseph-twc <full-commit-hash> <folder>` writes the two paste copies.
4. In Webflow, swap the hash in the CSS embed link and the footer script link (or paste the
   new copies), publish to staging, test, then publish to production.

## Rolling back

Put the previous release's hash (from `RELEASES.md`) back in the two links and publish. Every
old commit stays on jsDelivr. If jsDelivr itself is down, the GSAP/Barba/Lenis libraries
(also on jsDelivr) are down too, so the site would break either way. The last fully inline
paste copies (Global CSS v0.20.0, footer v0.21.0) are kept in the FabCo Dev project files.

## Debugging

Swap `dist/fabco.min.js` for `src/fabco-global.js` (same hash) in the footer link to run the
readable, commented script on staging.
