// After tools/faq-insert.mjs: copies the Polish FAQ strings into content/pages/pl/<id>.json
// (keyed like tools/i18n-pages.mjs: sha1 of the English segment), so a later i18n build keeps the Polish block.
//   node tools/faq-pl-keys.mjs
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

const key = (s) => createHash("sha1").update(s).digest("hex").slice(0, 10);
const tmp = mkdtempSync(join(tmpdir(), "faq-"));
const block = (f) => { const h = readFileSync(f, "utf8").replace(/\r\n/g, "\n"); const a = h.indexOf("<!--i18n-only:"), z = h.indexOf("<!--/i18n-only-->"); return "<!doctype html><html><body>" + h.slice(a, z) + "</body></html>"; };
const segs = (html, name) => { const f = join(tmp, name); writeFileSync(f, html);
  return execFileSync("node", ["tools/i18n-pages.mjs", "segments", f], { encoding: "utf8" }).trim().split("\n").map((l) => JSON.parse(l.slice(6))); };

for (const [id, dir] of [["mossy", "mossy/"], ["pug", "pug-bubble-dig/"], ["ssnd", "szybciej-sie-nie-da/"]]) {
  const en = segs(block(dir + "index.html"), id + "-en.html"), pl = segs(block("pl/" + dir + "index.html"), id + "-pl.html");
  if (en.length !== pl.length) throw new Error(`${id}: ${en.length} EN vs ${pl.length} PL segments`);
  const jf = `content/pages/pl/${id}.json`, j = JSON.parse(readFileSync(jf, "utf8"));
  let n = 0;
  en.forEach((t, i) => { if (j[key(t)] !== pl[i]) { j[key(t)] = pl[i]; n++; } });
  writeFileSync(jf, JSON.stringify(j, null, 2) + "\n");
  console.log(`${id}: ${en.length} segments, ${n} written`);
}

// JSON-LD video descriptions are segments too (the English page is the source).
import { FAQ } from "./faq-content.mjs";
const VIDEO_PL = {
  mossy: ["Thirty quiet seconds: from 47 open tabs to one calm game. Captions on screen, soft sound.", "Trzydzieści cichych sekund: od 47 otwartych kart do jednej spokojnej gry. Napisy na ekranie, cichy dźwięk."],
  pug: ["Shoot bubbles, dig through 50 eras and find treasure with Bigi, the pug in the mining helmet.", "Strzelaj kulkami, kop w głąb 50 epok i zbieraj skarby z mopsem Bigim w kasku górnika."],
  ssnd: [FAQ.ssnd.en.videoDesc, FAQ.ssnd.pl.videoDesc],
};
for (const [id, [en, pl]] of Object.entries(VIDEO_PL)) {
  const jf = `content/pages/pl/${id}.json`, j = JSON.parse(readFileSync(jf, "utf8"));
  j[key(en)] = pl; writeFileSync(jf, JSON.stringify(j, null, 2) + "\n");
}
console.log("video descriptions: ok");
