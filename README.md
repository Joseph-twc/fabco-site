# fabco-site

CSS and JS for the FabCo Webflow site (Fabco-V2). Cloudflare Pages builds and serves the files
straight from this repo, so Webflow only holds a few short tags that never change.

## What lives where

| File | What it is |
|---|---|
| `src/fabco-global.css` | Global CSS, commented. Edit this. |
| `src/fabco-global.js` | Site script (Barba, Lenis, GSAP, nav, reveals, slider, gradient...), commented. Edit this. |
| `build.mjs` | Cloudflare runs it on every push: minifies `src/` into `fabco.min.css` / `fabco.min.js`. |
| `_headers` | Cache rule: browsers check for a newer copy on every page load. |
| `RELEASES.md` | What changed, newest first. |

`dist/` is made by the build and is not in the repo. Head code (rem-ratio script, font
preloads, Lenis CSS) stays inline in Webflow: it must run before first paint.

## Branches = environments

| Branch | Address | Loaded by |
|---|---|---|
| `staging` | `https://staging.fabco-site.pages.dev` | Webflow staging (`fabco-v2.webflow.io`) |
| `main` | `https://fabco-site.pages.dev` | The custom domain (production), and the Designer preview |

(If Cloudflare gave the project a different name, swap `fabco-site.pages.dev` for it.)
Add `?fabco=main` or `?fabco=staging` to any page address to force one branch for that load.

## Making a change (GitHub website, no tools needed)

1. Open the repo, switch the branch menu (top left) to **staging**.
2. Open `src/fabco-global.css` (or `.js`), click the pencil, edit, then **Commit changes**.
3. Wait about a minute (the build runs; the repo shows a yellow dot, then a green check),
   then reload `fabco-v2.webflow.io`. No Webflow publish needed.
4. Happy with it? Put it live: **Pull requests > New pull request**, base `main` <- compare
   `staging`, **Create pull request**, **Merge pull request**. Production updates about a
   minute later.

A red ✗ instead of the green check means the build failed (usually a JS typo) and the old
version keeps serving. Click the ✗ for the log.

## Rolling back

Cloudflare dashboard > Workers & Pages > fabco-site > Deployments: pick an earlier
deployment of the branch and **Rollback**. Or revert the commit in GitHub. Before
Cloudflare (v1.0.0, v1.1.0) jsDelivr served pinned commits; those URLs still work, see
RELEASES.md.

## Debugging

`https://staging.fabco-site.pages.dev/fabco-global.js` (and `.css`) are the readable,
commented source files of that branch.
