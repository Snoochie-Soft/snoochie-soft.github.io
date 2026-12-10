// Open Graph card (1200x630 JPG) for the Offline Audio Transcriber page, in the page's own look, per built language.
// Text comes from content/pages/<lang>/transcriber.json (the hero headline and two facts), the phone shows that language's screenshot.
// Usage: node tools/og-transcriber.mjs  -> img/og/transcriber-<lang>.jpg  (i18n-pages build then points each language at its card)
import { createServer } from "node:http";
import { readFile, writeFile } from "node:fs/promises";
import { readFileSync } from "node:fs";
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
}).listen(0);
const base = `http://127.0.0.1:${server.address().port}`;

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const en = JSON.parse(readFileSync(resolve(ROOT, "content/pages/en/transcriber.json"), "utf8"));
const keyOf = (s) => Object.keys(en).find((k) => en[k] === s);
const K = { h1: keyOf("Audio to text. <span1>Offline.</span1>"), a: keyOf("No account"), b: keyOf("Works in airplane mode") };
for (const [n, k] of Object.entries(K)) if (!k) throw new Error(`string not found in en/transcriber.json: ${n}`);
const SHOTS = { pl: "pl", de: "de", fr: "fr", es: "es", "es-MX": "es", "pt-BR": "pt-br" }; // same map as js/page-transcriber.js
const tick = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5L20 7"/></svg>`;

const card = (lang, t) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8">
<style>
@font-face{font-family:"Schibsted Grotesk";src:url(/fonts/schibsted-grotesk-latin-wght-normal.woff2) format("woff2");font-weight:400 900}
@font-face{font-family:"Schibsted Grotesk";src:url(/fonts/schibsted-grotesk-latin-ext-wght-normal.woff2) format("woff2");font-weight:400 900;unicode-range:U+0100-024F,U+0259,U+1E00-1EFF}
html,body{margin:0;width:1200px;height:630px;overflow:hidden}
body{background:#111319;color:#eceef3;font-family:"Schibsted Grotesk","Segoe UI","Yu Gothic UI","Malgun Gothic",system-ui,sans-serif;position:relative}
.brand{position:absolute;left:64px;top:56px;display:flex;align-items:center;gap:14px;font-weight:700;font-size:24px;line-height:1.15}
.brand img{width:56px;height:56px;border-radius:14px}
.brand small{display:block;font-size:16px;font-weight:500;color:#959dab}
h1{position:absolute;left:64px;top:170px;width:640px;margin:0;font-weight:800;font-size:92px;line-height:.98;letter-spacing:-.045em;text-wrap:balance}
:lang(ja) h1,:lang(ko) h1{width:700px;font-size:68px;line-height:1.12;letter-spacing:0;word-break:keep-all}
:lang(ja) body{font-family:"Schibsted Grotesk","Yu Gothic","Meiryo",sans-serif;font-feature-settings:"palt"}
:lang(ko) body{font-family:"Schibsted Grotesk","Malgun Gothic",sans-serif}
.mark{position:relative;z-index:0;color:#15171c;padding:0 .08em;white-space:nowrap}
.mark::before{content:"";position:absolute;inset:.1em -.02em .02em;background:#ffe14d;border-radius:.12em .2em .14em .18em;transform:skewX(-8deg);z-index:-1}
ul{position:absolute;left:64px;bottom:58px;margin:0;padding:0;list-style:none;display:flex;gap:28px;font-size:23px;color:#b0b7c4}
li{display:flex;align-items:center;gap:10px}
li svg{width:24px;height:24px;fill:none;stroke:#7ee2a8;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.phone{position:absolute;right:92px;top:64px;width:300px;height:584px;border-radius:44px;background:#05060a;padding:12px;box-sizing:border-box;box-shadow:0 0 0 2px #2a2e3a,0 40px 80px -30px #000}
.phone img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:34px;display:block}
.glow{position:absolute;right:20px;top:120px;width:460px;height:460px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,225,77,.16),transparent)}
</style></head><body>
<div class="glow"></div>
<div class="brand"><img src="/audio-transcriber/img/icon-96.png" alt=""><span>Offline Audio Transcriber<small>Snoochie Soft</small></span></div>
<h1>${esc(t[K.h1]).replace("&lt;span1&gt;", '<span class="mark">').replace("&lt;/span1&gt;", "</span>")}</h1>
<ul><li>${tick}${esc(t[K.a])}</li><li>${tick}${esc(t[K.b])}</li></ul>
<div class="phone"><img src="/audio-transcriber/img/screens/${SHOTS[lang] || "en"}/01.webp" alt=""></div>
</body></html>`;

const browser = await chromium.launch({ executablePath: "C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe", headless: true });
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  for (const lang of LANGS_BUILT) {
    const t = lang === "en" ? en : JSON.parse(readFileSync(resolve(ROOT, `content/pages/${lang}/transcriber.json`), "utf8"));
    const path = `/__og/transcriber-${lang}.html`;
    pages.set(path, card(lang, t));
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    const out = `img/og/transcriber-${lang.toLowerCase()}.jpg`;
    await writeFile(resolve(ROOT, out), await page.screenshot({ type: "jpeg", quality: 86 }));
    console.log(out);
  }
} finally {
  await browser.close();
  server.close();
}
