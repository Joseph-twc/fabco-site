// Writes the two Webflow paste copies. They only change if the Cloudflare addresses change,
// so this runs once at setup, not per release.
// Run: node make-snippets.mjs <production-host> <staging-host> <output-folder>
//   e.g. node make-snippets.mjs fabco-site.pages.dev staging.fabco-site.pages.dev ./out
// How the switch works: on *.webflow.io (Webflow staging) the site loads the staging branch;
// on any other host (the custom domain) it loads main. Add ?fabco=main or ?fabco=staging to
// any page address to force one for that page load.
import fs from "fs";
const [prod, stage, out] = process.argv.slice(2);
if (!prod || !stage || !out) throw new Error("usage: node make-snippets.mjs <production-host> <staging-host> <output-folder>");
fs.mkdirSync(out, { recursive: true });
const v = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
const date = new Date().toISOString().slice(0, 10);
const pick = `var q=new URLSearchParams(location.search).get("fabco"),stg=q?q==="staging":/\\.webflow\\.io$/.test(location.hostname)`;

fs.writeFileSync(`${out}/fabco-css-embed.txt`,
`<!-- FABCO GLOBAL CSS (set up ${date}, fabco-site v${v}) · served by Cloudflare Pages from github.com/Joseph-twc/fabco-site
     PASTE INTO: the Global CSS code embed (top of page-wrapper), replacing everything in it. Paste once; edits happen in GitHub.
     Webflow staging (*.webflow.io) loads the staging branch, the custom domain loads main. The Designer shows main. -->
<link rel="stylesheet" href="https://${prod}/fabco.min.css" data-fabco-css>
<script>(function(){${pick};if(!stg)return;document.querySelector("[data-fabco-css]").disabled=true;document.write('<link rel="stylesheet" href="https://${stage}/fabco.min.css">');})();</script>
`);

fs.writeFileSync(`${out}/fabco-footer-hosted.txt`,
`<!-- FABCO FOOTER CODE (set up ${date}, fabco-site v${v}) · site script served by Cloudflare Pages from github.com/Joseph-twc/fabco-site
     PASTE INTO: Site settings > Custom code > Footer code, replacing everything there. Paste once; edits happen in GitHub.
     Order matters: libraries, then Lenis (module), then the site script (staging branch on *.webflow.io, main elsewhere). -->
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/CustomEase.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/ScrollTrigger.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/SplitText.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/Draggable.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/InertiaPlugin.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@barba/core@2.10.3/dist/barba.umd.min.js"></script>
<script type="module">
  import Lenis from "https://cdn.jsdelivr.net/npm/lenis@1.3.17/+esm";
  window.Lenis = Lenis;
  window.dispatchEvent(new Event("fabco:lenis-ready"));
</script>
<script>(function(){${pick};var s=document.createElement("script");s.src="https://"+(stg?"${stage}":"${prod}")+"/fabco.min.js";s.async=false;document.body.appendChild(s);})();</script>
`);
console.log(`v${v}: production ${prod}, staging ${stage} -> ${out}`);
