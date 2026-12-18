// FabCo build: src/ -> dist/. Cloudflare Pages runs this on every push (build command
// "npm run build", output folder "dist"), so dist/ is never committed.
// JS: names shortened, no other rewriting (same settings as the old Webflow paste copy,
// so behaviour is identical). CSS: lightningcss minify with no browser targets, so
// modern syntax (:has, nesting, color-mix) is left as written.
// dist/ also gets the readable source files (for debugging) and _headers (cache + CORS).
import fs from "fs";
import { minify } from "terser";
import { transform } from "lightningcss";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const branch = process.env.CF_PAGES_BRANCH || "local";
const commit = (process.env.CF_PAGES_COMMIT_SHA || "").slice(0, 7) || "local";
const banner = `/* FabCo site v${pkg.version} · ${branch}@${commit} · source: src/ in github.com/Joseph-twc/fabco-site */\n`;

fs.rmSync("dist", { recursive: true, force: true });
fs.mkdirSync("dist");

const js = fs.readFileSync("src/fabco-global.js", "utf8");
const outJs = await minify(js, {
  compress: false,
  mangle: { reserved: ["REVEAL", "GRADIENT", "BLOB_GRAIN", "SCHEDULE", "CAP_INDEX", "GLOW", "GLOW_TUNE", "GLOW_TUNE_MARK", "MARK"] },
  format: { comments: false }
});
fs.writeFileSync("dist/fabco.min.js", banner + outJs.code + "\n");

const css = fs.readFileSync("src/fabco-global.css");
const outCss = transform({ filename: "fabco-global.css", code: css, minify: true });
fs.writeFileSync("dist/fabco.min.css", banner + outCss.code.toString() + "\n");

fs.copyFileSync("src/fabco-global.js", "dist/fabco-global.js");
fs.copyFileSync("src/fabco-global.css", "dist/fabco-global.css");
fs.copyFileSync("_headers", "dist/_headers");
fs.writeFileSync("dist/index.html",
  `<!doctype html><meta charset="utf-8"><title>FabCo site code</title>` +
  `<p>FabCo site code v${pkg.version}, ${branch}@${commit}. ` +
  `<a href="fabco.min.css">fabco.min.css</a> · <a href="fabco.min.js">fabco.min.js</a></p>\n`);

for (const f of ["dist/fabco.min.js", "dist/fabco.min.css"])
  console.log(f, (fs.statSync(f).size / 1024).toFixed(1) + " KB");
