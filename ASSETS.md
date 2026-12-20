# Raster provenance

One line per raster shipped by the label redesign (home, six app pages, 404).
New files were resized with `tools/make-images.mjs` (headless Chrome canvas); OG cards come from `tools/og.mjs`.

## Studio
- `apple-touch-icon.png` (studio mark, 180x180): existing site file, unchanged; same bytes as `_proto/assets/studio-mark.png`.
- `img/badges/play-en.png`: existing Google Play badge, unchanged.
- `img/og/home-en.jpg`: rendered by `tools/og-home.mjs` from `img/art/bg-trails.jpg`, the site fonts and the app icons.
- `img/og/{ssnd,mossy,fakechat,loopclass,transcriber}-en.jpg`: rendered by `tools/og.mjs` (cover art is authored SVG, icons as below).

## SNS-001 English Fast
- `szybciej-sie-nie-da/img/icon-192.png`, `fiszka-przod.webp`, `quiz.webp`, `statystyki.webp`: existing site files (in-app screenshots already on the old page), unchanged.

## SNS-002 Mossy
- `mossy/img/icon-192.png`, `mossy/img/shots/hub.webp`, `time-blind-holding.webp`, `new-brain-paper.webp`: existing site files (app goldens and hub screenshot), unchanged.

## SNS-003 Fake Chat Maker
- `fakechat/img/screen-{editor,style,home}.webp`: captures of the release app on a Galaxy S23 Ultra (28.11.2026; five demo chats imported in five looks), framed like the store shots and resized to 600 px (webp, q82). Sources, raw captures and scripts: `E:/tools/pugwork-scripts/fakechat-screens/` (`prepare.py` crop, `compose.py` frame; not made by `tools/make-images.mjs`).
- `fakechat/img/icon-192.png`: store icon `E:/Apps/fake-chat-maker/fastlane/metadata/android/en-US/images/icon.png`, resized.

## SNS-004 Loopclass
- `loopclass/img/screen-week.webp`: store screenshot `E:/Apps/loopclass/fastlane/metadata/android/en-US/images/phoneScreenshots/01_light_03_week.png`, 600 px.
- `loopclass/img/screen-today-dark.webp`: store screenshot `.../phoneScreenshots/02_dark_02_today_scrolled.png`, 600 px.
- `loopclass/img/screen-tasks.webp`: store screenshot `.../phoneScreenshots/03_light_04_tasks.png`, 600 px.
- `loopclass/img/icon-192.png`: store icon `E:/Apps/loopclass/fastlane/metadata/android/en-US/images/icon.png`, resized.

## SNS-005 Offline Audio Transcriber
- `audio-transcriber/img/screens/en/01.webp`, `02.webp`, `03.webp`: existing site files (EN app screenshots), unchanged.
- `audio-transcriber/img/icon-192.png`: resized from the existing `audio-transcriber/img/icon-512.png`.

## SNS-006 Christian Pray Everyday
- `christian-pray/img/screen-today.webp`: store screenshot `E:/MOJE PROJEKTY/ChristianPrayiOS/ChristianPrayEveryday/fastlane/metadata/android/en-US/images/phoneScreenshots/1_today.png`, 600 px.
- `christian-pray/img/screen-verses.webp`: store screenshot `.../phoneScreenshots/2_quotes.png`, 600 px.
- `christian-pray/img/screen-prayers.webp`: store screenshot `.../phoneScreenshots/3_pray.png`, 600 px.
- `christian-pray/img/icon-192.png`: store icon `.../images/icon.png`, resized.
- `christian-pray/img/glass/*.webp`: eight prayer pictures from the app, redrawn as stained glass by script; `img/stories.webp`: the 215 story covers from the app in one sheet (the rose window).
- `christian-pray/img/candles.webp`, `flame.webp`: eight altar candles and a flame, generated locally with Flux Klein, cut out and packed into one sheet; `js/nave.js` stands them on the steps and lights them (wick positions in `WICK`).
- `christian-pray/img/nave.webp`, `nave-tall.webp`: stills of the page's own 3D scene (shown until it loads, and without WebGL).
- `christian-pray/img/screens/*.webp`: screenshots of the app. `christian-pray/audio/our-father.m4a`: the app's English recording of the Our Father.
- `christian-pray/fonts/`: Grenze, Grenze Gotisch, Bona Nova, Cabin (@fontsource, SIL OFL, licences next to them). `js/three-r160.min.js`: three.js r160 (MIT) without its deprecation warning.
- `img/og/christianpray-<lang>.jpg`: rendered by `tools/og-christianpray.mjs`.

## Fonts (not raster, listed for completeness)
- `fonts/unbounded-*.woff2`, `fonts/schibsted-grotesk-*.woff2`, `fonts/martian-mono-*.woff2`: @fontsource-variable packages from jsDelivr; licences `fonts/OFL-*.txt`.
- `fonts/{figtree,instrument-serif-italic,lilita-one,manrope,nunito,onest,young-serif}-*.woff2`: @fontsource packages (SIL OFL), used by `css/fonts-pages.css` on the hand-ported pages.
- `vendor/gsap.min.js`, `ScrollTrigger.min.js`, `lenis.min.js`: vendored animation libraries.
