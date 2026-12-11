// Share card of the home page (1200x630): img/og/home-en.jpg, used by every language.
// Usage: node tools/og-home.mjs [out.jpg]   New app: add its icon to ICONS and change the number in og:image:alt.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("E:/tools/cdp/node_modules/playwright-core");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(process.argv[2] || join(ROOT, "img/og/home-en.jpg"));
const ICONS = ["nibbo/img/icon.webp", ...["pug-bubble-dig", "szybciej-sie-nie-da", "mossy", "fakechat", "loopclass", "audio-transcriber", "christian-pray"].map((a) => a + "/img/icon-192.png")];
const html = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/css/fonts-pages.css"><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;overflow:hidden;position:relative;background:#06070b;color:#fff;font-family:Manrope}
.bg{position:absolute;inset:0;background:url(/img/art/bg-trails.jpg) center/cover;filter:brightness(.72)}
.sh{position:absolute;inset:0;background:linear-gradient(90deg,rgba(6,7,11,.72),rgba(6,7,11,.1) 75%)}
.b{position:absolute;left:72px;top:52px;display:flex;align-items:center;gap:12px;font:700 27px/36px Manrope;letter-spacing:-.03em}
.b i{width:14px;height:14px;border-radius:50%;background:linear-gradient(135deg,#ffab5e,#58e6ff)}
h1{position:absolute;left:72px;top:155px;font:800 104px/104px Manrope;letter-spacing:-.06em;white-space:nowrap}
h1 em{display:block;margin-top:-1px;padding-bottom:24px;font:italic 400 112px/136px 'Instrument Serif';letter-spacing:-.02em;width:max-content;padding-right:8px;background:linear-gradient(95deg,#ffab5e,#ffe5b8 45%,#58e6ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.r{position:absolute;left:72px;top:492px;display:flex;align-items:center;gap:14px}
.r img{width:80px;height:80px;border-radius:19px;display:block;box-shadow:0 10px 24px rgba(0,0,0,.5)}
.r span{margin-left:14px;font:500 22px/1 Manrope;color:#cdd1e2;white-space:nowrap}
</style><div class="bg"></div><div class="sh"></div><div class="b"><i></i>Snoochie Soft</div><h1>Small apps,<em>made properly.</em></h1>
<div class="r">${ICONS.map((i) => `<img src="/${i}" alt="">`).join("")}<span>Android apps on Google Play</span></div>`;
const MIME = { ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg", ".woff2": "font/woff2" };
const server = createServer(async (q, r) => {
  const p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p === "/__og") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(html); }
  try { const b = await readFile(join(ROOT, p)); r.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch({ executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  page.on("response", (x) => { if (x.status() >= 400) throw new Error("missing " + x.url()); });
  await page.goto(`http://127.0.0.1:${server.address().port}/__og`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: OUT, type: "jpeg", quality: 88 });
  console.log(OUT);
} finally { await browser.close(); server.close(); }
