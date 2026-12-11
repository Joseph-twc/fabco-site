// Writes the Webflow paste copies into webflow/ for the version in package.json.
// Run: node make-snippets.mjs <github-user>
import fs from "fs";
const user = process.argv[2];
if (!user) throw new Error("usage: node make-snippets.mjs <github-user>");
const v = JSON.parse(fs.readFileSync("package.json", "utf8")).version;
const base = `https://cdn.jsdelivr.net/gh/${user}/fabco-site@v${v}/dist`;
const date = new Date().toISOString().slice(0, 10);

fs.writeFileSync("webflow/css-embed.txt",
`<!-- FABCO GLOBAL CSS · v${v} (${date}) · hosted on jsDelivr from github.com/${user}/fabco-site
     PASTE INTO: the Global CSS code embed (top of page-wrapper), replacing everything in it.
     New release = change the version number in this link and in the footer script link. -->
<link rel="stylesheet" href="${base}/fabco.min.css">
`);

fs.writeFileSync("webflow/footer.txt",
`<!-- FABCO FOOTER CODE · v${v} (${date}) · site script hosted on jsDelivr from github.com/${user}/fabco-site
     PASTE INTO: Site settings > Custom code > Footer code, replacing everything there.
     Order matters: libraries, then Lenis (module), then the site script. -->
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
<script src="${base}/fabco.min.js"></script>
`);
console.log("webflow/css-embed.txt + webflow/footer.txt for v" + v + " -> " + base);
