// FabCo build: src/ -> dist/ (minified). Run: npm install && npm run build
// JS: names shortened, no other rewriting (same settings as the old Webflow paste copy,
// so behaviour is identical). CSS: lightningcss minify with no browser targets, so
// modern syntax (:has, nesting, color-mix) is left as written.
import fs from "fs";
import { minify } from "terser";
import { transform } from "lightningcss";

const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const banner = `/* FabCo site v${pkg.version} · source: src/ in this repo */\n`;

const js = fs.readFileSync("src/fabco-global.js", "utf8");
const outJs = await minify(js, {
  compress: false,
  mangle: { reserved: ["REVEAL", "SLIDER", "GRADIENT", "BLOB_GRAIN"] },
  format: { comments: false }
});
fs.writeFileSync("dist/fabco.min.js", banner + outJs.code + "\n");

const css = fs.readFileSync("src/fabco-global.css");
const outCss = transform({ filename: "fabco-global.css", code: css, minify: true });
fs.writeFileSync("dist/fabco.min.css", banner + outCss.code.toString() + "\n");

for (const f of ["dist/fabco.min.js", "dist/fabco.min.css"])
  console.log(f, (fs.statSync(f).size / 1024).toFixed(1) + " KB");
