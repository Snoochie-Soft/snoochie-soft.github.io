// Share cards (1200x630 JPG) for /christian-pray/, one per built language, in the page's own look: the cathedral nave
// (christian-pray/img/nave.webp) with the page's headline from content/pages/<lang>/christianpray.json.
// Usage: node tools/og-christianpray.mjs  -> img/og/christianpray-<lang>.jpg  (i18n-pages build then points each language at its card)
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { readFileSync, existsSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { LANGS_BUILT } from "./build-langs.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("E:/tools/cdp/node_modules/playwright-core");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const MIME = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const pages = new Map();
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (pages.has(p)) { res.writeHead(200, { "content-type": MIME[".html"] }); return res.end(pages.get(p)); }
  try { const b = await readFile(join(ROOT, p)); res.writeHead(200, { "content-type": MIME[extname(p)] || "application/octet-stream" }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${server.address().port}`;

const en = JSON.parse(readFileSync(resolve(ROOT, "content/pages/en/christianpray.json"), "utf8"));
const H1 = Object.keys(en).find((k) => en[k] === "Come in.<br1/>It’s quiet here.");
if (!H1) throw new Error("headline not found in en/christianpray.json");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const card = (lang, t) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><link rel="stylesheet" href="/christian-pray/css/page-cathedral.css"><link rel="stylesheet" href="/css/i18n.css">
<style>
body{width:1200px;height:630px;overflow:hidden;position:relative}
body::before{position:absolute;background:url(/christian-pray/img/nave.webp) 50% 30%/cover}
body::after{position:absolute;z-index:0;inset:0;height:auto;background:linear-gradient(20deg,rgba(5,6,12,.95) 14%,rgba(5,6,12,.6) 44%,transparent 70%)}
.b{position:absolute;z-index:2;left:60px;top:48px;display:flex;align-items:center;gap:18px;font:700 30px/1.15 var(--ui)}.b img{width:76px;height:76px;border-radius:19px}.b small{display:block;font-size:21px;font-weight:500}
html[lang] h1{position:absolute;z-index:2;left:58px;bottom:54px;margin:0;font-size:142px;line-height:.84;white-space:nowrap}
html:is(:lang(ja),:lang(ko)) h1{font-size:92px;line-height:1.2}
</style></head><body>
<div class="b"><img src="/christian-pray/img/icon-192.png" alt=""><span>Christian Pray Everyday<small>Android</small></span></div>
<h1>${esc(t).replace(/&lt;br1\/&gt;/, "<br>")}</h1>
</body></html>`;

const browser = await chromium.launch({ executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const lang of LANGS_BUILT) {
    const f = resolve(ROOT, `content/pages/${lang}/christianpray.json`);
    if (!existsSync(f)) { console.log(`${lang}: no translation yet, skipped`); continue; }
    const path = `/__og/${lang}.html`;
    pages.set(path, card(lang, JSON.parse(readFileSync(f, "utf8"))[H1]));
    await page.goto(base + path, { waitUntil: "load" });
    await page.evaluate(async () => {
      await document.fonts.ready;
      // a long headline gets smaller until it fits the card
      const h = document.querySelector("h1"); let s = parseFloat(getComputedStyle(h).fontSize);
      while (h.getBoundingClientRect().right > 1140 && s > 40) h.style.fontSize = (s -= 2) + "px";
    });
    const out = `img/og/christianpray-${lang.toLowerCase()}.jpg`;
    await writeFile(resolve(ROOT, out), await page.screenshot({ type: "jpeg", quality: 84 }));
    console.log(out);
  }
} finally { await browser.close(); server.close(); server.closeAllConnections(); }
