// Inserts the guide + FAQ block (tools/faq-content.mjs) into the hand-made app pages, EN and PL,
// and completes their JSON-LD (offers, video). Safe to run again: the block between the markers is replaced.
//   node tools/faq-insert.mjs
// The block is wrapped in <!--i18n-only:en,pl--> … <!--/i18n-only-->: tools/i18n-pages.mjs drops it from
// the other languages until they have a translation.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FAQ } from "./faq-content.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGIN = "https://snoochiesoft.com";
const PAGES = [
  { id: "mossy", dir: "mossy/", anchor: '<section class="fin">', css: "/css/faq.css",
    video: { name: "Mossy trailer: from 47 open tabs to one calm game", description: "Thirty quiet seconds: from 47 open tabs to one calm game. Captions on screen, soft sound.", namePl: "Zwiastun Mossy: od 47 otwartych kart do jednej spokojnej gry", descriptionPl: "Trzydzieści cichych sekund: od 47 otwartych kart do jednej spokojnej gry. Napisy na ekranie, cichy dźwięk.", contentUrl: "mossy/img/trailer.mp4", thumbnailUrl: "mossy/img/trailer.webp", uploadDate: "2026-11-21" } },
  { id: "pug", dir: "pug-bubble-dig/", anchor: '<div class="cavewrap"', css: "/css/faq.css",
    video: { name: "Pug Bubble Dig trailer", description: "Shoot bubbles, dig through 50 eras and find treasure with Bigi, the pug in the mining helmet.", namePl: "Zwiastun Pug Bubble Dig", descriptionPl: "Strzelaj kulkami, kop w głąb 50 epok i zbieraj skarby z mopsem Bigim w kasku górnika.", contentUrl: "pug-bubble-dig/img/trailer.mp4", thumbnailUrl: "pug-bubble-dig/img/trailer.jpg", uploadDate: "2026-11-21" } },
  { id: "ssnd", dir: "szybciej-sie-nie-da/", anchor: '<section class="fin">', css: "/css/faq.css" },
];
const LANGS = { en: "", pl: "pl/" };
const START = "<!--i18n-only:en,pl-->", END = "<!--/i18n-only-->";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function block(p, l) {
  const f = FAQ[p.id], c = f[l];
  const tips = c.tips.map(([h, t]) => `      <li><h3>${esc(h)}</h3><p>${esc(t)}</p></li>`).join("\n");
  const qa = c.qa.map(([q, as]) => `      <details itemscope itemprop="mainEntity" itemtype="https://schema.org/Question">
        <summary><span itemprop="name">${esc(q)}</span></summary>
        <div class="faq-a" itemscope itemprop="acceptedAnswer" itemtype="https://schema.org/Answer"><div itemprop="text">${as.map((a) => `<p>${a}</p>`).join("")}</div></div>
      </details>`).join("\n");
  const yt = f.video ? `
    <button type="button" class="faq-yt" data-yt="${f.video.id}" aria-label="${esc(c.videoLabel)}"><img src="img/video-poster.jpg" alt="${esc(c.videoTitle)}" width="1280" height="720" loading="lazy"><span class="faq-yt-play" aria-hidden="true"></span></button>
    <script>document.querySelectorAll(".faq-yt").forEach(function(b){b.addEventListener("click",function(){var w=document.createElement("div");w.className="faq-yt";var i=document.createElement("iframe");i.src="https://www.youtube-nocookie.com/embed/"+b.dataset.yt+"?autoplay=1&rel=0";i.title=b.getAttribute("aria-label");i.allow="autoplay; encrypted-media; picture-in-picture";i.allowFullscreen=true;w.appendChild(i);b.replaceWith(w)},{once:true})});</script>` : "";
  return `${START}
<section class="faq" id="faq" style="${f.vars}" itemscope itemtype="https://schema.org/FAQPage">
  <div class="faq-in">
    <h2>${esc(c.h2)}</h2>
    <p class="faq-lead">${esc(c.lead)}</p>${yt}
    <ol class="faq-tips">
${tips}
    </ol>
    <h3 class="faq-sub">${esc(c.sub)}</h3>
    <div class="faq-list">
${qa}
    </div>
  </div>
</section>
${END}
`;
}

function jsonld(html, p, l) {
  return html.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/, (all, a, body, z) => {
    const d = JSON.parse(body);
    if (d["@type"] !== "SoftwareApplication") return all;
    if (!d.offers) d.offers = { "@type": "Offer", price: "0", priceCurrency: "USD" };
    const f = FAQ[p.id];
    if (f.video) {
      const c = f[l];
      d.video = { "@type": "VideoObject", name: c.videoTitle, description: c.videoDesc, thumbnailUrl: `${ORIGIN}/${p.dir}img/video-poster.jpg`,
        uploadDate: f.video.upload, duration: f.video.duration, embedUrl: `https://www.youtube.com/embed/${f.video.id}`, contentUrl: `https://www.youtube.com/watch?v=${f.video.id}` };
    } else if (p.video) {
      const v = p.video;
      d.video = { "@type": "VideoObject", name: l === "pl" ? v.namePl : v.name, description: l === "pl" ? v.descriptionPl : v.description, thumbnailUrl: `${ORIGIN}/${v.thumbnailUrl}`, contentUrl: `${ORIGIN}/${v.contentUrl}`, uploadDate: v.uploadDate };
    }
    return a + JSON.stringify(d) + z;
  });
}

for (const p of PAGES) for (const [l, pre] of Object.entries(LANGS)) {
  const file = resolve(ROOT, pre + p.dir + "index.html");
  let html = readFileSync(file, "utf8");
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  html = html.replace(/\r\n/g, "\n");
  const s = html.indexOf(START);
  if (s > -1) {
    // drop the old block with every line break after it: the new block brings its own, so runs do not add blank lines
    let e = html.indexOf(END, s) + END.length;
    while (html[e] === "\n") e++;
    html = html.slice(0, s) + html.slice(e);
  }
  const at = html.indexOf(p.anchor);
  if (at < 0) throw new Error(`no anchor in ${file}`);
  html = html.slice(0, at) + block(p, l) + "\n" + html.slice(at);
  if (!html.includes(`href="${p.css}"`)) html = html.replace('<link rel="stylesheet" href="/css/i18n.css">', `<link rel="stylesheet" href="/css/i18n.css">\n<link rel="stylesheet" href="${p.css}">`);
  if (!html.includes(`href="${p.css}"`)) throw new Error(`css not linked in ${file}`);
  html = jsonld(html, p, l);
  writeFileSync(file, html.replace(/\n/g, eol));
  console.log("ok", pre + p.dir);
}
