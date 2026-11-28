// Open Graph card (1200x630 JPG) for /fakechat/ in The Daily Fake style. Hand-made: tools/og.mjs skips fakechat.
// Usage: node tools/og-fakechat.mjs  -> img/og/fakechat-en.jpg
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require("E:/tools/cdp/node_modules/playwright-core");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const U = (p) => pathToFileURL(resolve(ROOT, p)).href;

const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>
@font-face{font-family:Anton;src:url(${U("fonts/anton-normal-latin.woff2")})}
@font-face{font-family:Fraktur;src:url(${U("fonts/unifrakturcook-normal-latin.woff2")})}
@font-face{font-family:Newsreader;font-style:italic;font-weight:200 800;src:url(${U("fonts/newsreader-italic-latin.woff2")})}
@font-face{font-family:Narrow;font-weight:400 700;src:url(${U("fonts/archivo-narrow-normal-latin.woff2")})}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden}
body{position:relative;background:#ebe5d3;background-image:radial-gradient(rgba(24,22,19,.07) 1px,transparent 1.4px);background-size:5px 5px;color:#181613;font-family:Narrow,sans-serif}
.tick{position:absolute;left:0;right:0;top:0;height:46px;background:#cf1f17;color:#fff;font:400 22px/46px Anton;letter-spacing:.09em;text-transform:uppercase;white-space:nowrap;overflow:hidden;padding-left:60px}
.tick b{color:#ffe94a;font-weight:400;margin:0 14px}
.np{position:absolute;left:60px;top:70px;width:700px;border-bottom:4px double #181613;padding-bottom:6px}
.np span{font:400 84px/1 Fraktur}
h1{position:absolute;left:60px;top:206px;width:720px;font:400 82px/1.04 Anton;text-transform:uppercase;letter-spacing:.005em}
h1 mark{background:linear-gradient(transparent 12%,#ffe94a 12%,#ffe94a 92%,transparent 92%);color:inherit;padding:0 6px;margin:0 -6px}
.deck{position:absolute;left:60px;top:410px;width:690px;font:italic 400 28px/1.3 Newsreader}
.chips{position:absolute;left:60px;bottom:40px;display:flex;gap:10px}
.chips i{font:600 19px/1 Narrow;font-style:normal;letter-spacing:.12em;text-transform:uppercase;border:2px solid #181613;padding:9px 12px}
.chips i:first-child{background:#181613;color:#ebe5d3}
.photo{position:absolute;right:70px;top:78px;width:312px;background:#fff;border:2px solid #181613;padding:9px;rotate:3deg;box-shadow:9px 9px 0 rgba(24,22,19,.28)}
.photo img{display:block;width:100%;height:auto;border:2px solid #181613}
</style></head><body>
<div class="tick">Breaking<b>★</b>Phone battery’s last words revealed<b>★</b>6 a.m. exists, coach confirms<b>★</b>Landlord asks about goat</div>
<div class="np"><span>The Daily Fake</span></div>
<h1>Phone battery’s <mark>last words</mark> revealed</h1>
<p class="deck">At 1% it finally said what it had held back. It had notes.</p>
<div class="chips"><i>Fake Chat Maker</i><i>9 chat styles</i><i>No account</i></div>
<div class="photo"><img src="${U("fakechat/img/screen-home.webp")}" alt=""></div>
</body></html>`;

const dir = mkdtempSync(join(tmpdir(), "og-fc-"));
const file = join(dir, "card.html");
writeFileSync(file, html);
const browser = await chromium.launch({ executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href, { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(200);
  writeFileSync(resolve(ROOT, "img/og/fakechat-en.jpg"), await page.screenshot({ type: "jpeg", quality: 88 }));
  console.log("img/og/fakechat-en.jpg");
} finally {
  await browser.close();
}
