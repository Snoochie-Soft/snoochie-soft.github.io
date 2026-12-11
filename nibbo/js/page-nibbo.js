{
const $ = id => document.getElementById(id);
/* text in the page's language: tools/i18n-pages.mjs puts the translations in #i18n-js (English has none) */
const DICT = $('i18n-js') ? JSON.parse($('i18n-js').textContent) : {};
const T = (s, v = {}) => (DICT[s] || s).replace(/\{(\w+)\}/g, (all, k) => v[k] ?? all);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- Nibbo comes alive: three clips per pose, each starts and ends on the still picture ---- */
/* where the picture sits inside the 640 px clip: x, y, width, height */
const BOX = {ledge: [85, 191, 470, 449], dizzy: [114, 110, 412, 480], phone: [149, 110, 341, 480], icon_wave: [94, 150, 452, 490], doorman: [164, 110, 311, 480], cheeks: [119, 110, 401, 480], water: [151, 110, 338, 480], headphones: [126, 110, 388, 480], walk: [134, 110, 371, 480], tea: [123, 110, 394, 480], book: [133, 110, 373, 480], hug: [109, 110, 421, 480], heart: [139, 110, 361, 480], sign: [124, 110, 392, 480]};
const NIBBOS = [...document.querySelectorAll('.nb')].map(el => {
  const img = el.querySelector('img'), bub = el.querySelector('.bub');
  return { el, img, bub, pose: img.getAttribute('src').match(/(\w+)\.webp/)[1], lines: (el.dataset.say || '').split('|'), line: 0, next: 0, near: false, seen: false, busy: false, until: 0 };
});
let clips = true; // false where the browser can't play see-through video
const url = (n, k) => `img/a/${n.pose}_${k}.webm`;
// a move in progress is never cut short; the time limit only frees a clip that got stuck (lost network, hidden tab)
const moving = n => performance.now() < n.until && (n.busy || !clips);
const squash = n => { n.until = performance.now() + 500; n.el.classList.remove('gum'); void n.el.offsetWidth; n.el.classList.add('gum'); };
const rest = n => { n.busy = false; n.el.classList.remove('on'); };
const seeThrough = v => { const c = document.createElement('canvas'); c.width = c.height = 4; const x = c.getContext('2d'); x.drawImage(v, 0, 0, 4, 4); try { return x.getImageData(0, 0, 1, 1).data[3] < 40; } catch { return true; } };
const load = (n, k) => {
  if (!n.v) {
    const v = n.v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.addEventListener('ended', () => { rest(n); load(n, n.next); });
    n.img.after(v);
  }
  if (n.k !== k) { n.k = k; n.v.src = url(n, k); }
};
async function act(n, k) {
  if (!clips) return squash(n);
  const job = n.job = {}; load(n, k); n.busy = true; n.until = performance.now() + 9000; n.next = (k + 1) % 3;
  const v = n.v, i = n.img, b = BOX[n.pose], s = Math.min(i.offsetWidth / b[2], i.offsetHeight / b[3]);
  v.style.width = v.style.height = 640 * s + 'px';
  v.style.left = i.offsetLeft + (i.offsetWidth - b[2] * s) / 2 - b[0] * s + 'px';
  v.style.top = i.offsetTop + i.offsetHeight - (b[1] + b[3]) * s + 'px';
  try {
    if (v.currentTime) v.currentTime = 0;
    await v.play();
    if (n.job !== job) return;
    if (!seeThrough(v)) throw clips = false;
    n.el.classList.add('on');
  } catch { if (n.job !== job) return; v.pause(); rest(n); if (!clips || v.error) squash(n); }
}
for (const n of NIBBOS) n.el.addEventListener('click', e => {
  e.stopPropagation();
  if (moving(n)) return;
  const first = !n.told && !n.seen; n.told = true;
  if (n.bub) { if (!first) n.line = (n.line + 1) % n.lines.length; n.bub.textContent = n.lines[n.line]; n.el.classList.remove('sq'); void n.el.offsetWidth; n.el.classList.add('sq'); }
  act(n, n.bub ? n.line % 3 : n.next);
});
/* a hello when you meet, then now and then one of the visible ones does something */
const lazy = calm || (navigator.connection && navigator.connection.saveData);
const who = e => NIBBOS.find(n => n.el === e.target);
const soon = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !lazy) { load(who(e), 0); soon.unobserve(e.target); } }), { rootMargin: '300px' });
const meet = new IntersectionObserver(es => es.forEach(e => {
  const n = who(e); n.near = e.isIntersecting;
  if (!n.near || n.seen) return;
  n.seen = true; n.el.classList.add('sq'); if (!lazy && !moving(n)) act(n, 0);
}), { threshold: .6 });
for (const n of NIBBOS) { soon.observe(n.el); meet.observe(n.el); }
if (!lazy) setInterval(() => {
  // in the feed the clips lie on top of each other, so check which one is really on top
  const free = NIBBOS.filter(n => { if (!n.near || n.busy) return false; const r = n.img.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && n.el.contains(t); });
  if (free.length && !document.hidden && clips) { const n = free[Math.floor(Math.random() * free.length)]; act(n, n.next); }
}, 4500);
/* ---- the feed ---- */
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7-10 13z"/></svg>';
document.querySelectorAll('.clip').forEach(clip => {
  let likes = 0;
  const b = document.createElement('button');
  b.className = 'like'; b.type = 'button';
  const draw = () => { b.innerHTML = HEART + (likes || T('Like')); b.setAttribute('aria-label', likes ? T('Likes: {n}', { n: likes }) : T('Like')); };
  draw(); clip.append(b);
  clip.addEventListener('click', e => {
    likes++; draw(); b.classList.add('on');
    if (likes === 5) clip.querySelector('.nb .bub').textContent = T('Five likes. For this.');
    if (calm) return;
    const r = clip.getBoundingClientRect(), h = document.createElement('div');
    h.innerHTML = HEART; const s = h.firstChild; s.classList.add('ht');
    s.style.left = (e.clientX || r.width / 2) - r.left + 'px'; s.style.top = (e.clientY || r.height / 2) - r.top + 'px';
    clip.append(s); s.addEventListener('animationend', () => s.remove());
  });
});

const gone = $('gone'), stop = $('stop'), t0 = Date.now();
let wasted = 0;
const count = () => {
  const y = stop.getBoundingClientRect().top;
  if (y < innerHeight * .5 && !wasted) wasted = Math.max(1, Math.round((Date.now() - t0) / 1000));
  const text = wasted ? T('{n} s lost', { n: wasted }) : T('{n} s gone', { n: Math.round((Date.now() - t0) / 1000) });
  if (gone.textContent !== text) gone.textContent = text;
  gone.style.visibility = y < -innerHeight * .15 ? 'hidden' : '';
};
count(); setInterval(count, 500); addEventListener('scroll', count, { passive: true });

/* ---- Slow the Wheel ---- */
const seed = $('seed'), box = $('wh'), cv = $('w'), g = cv.getContext('2d'), head = $('mh'), sub = $('ms');
const pic = (src, w, h, n) => { const i = new Image(); i.src = src; return { i, w, h, n }; };
let GALLOP, STROLL, SIT;
const loadNibbo = () => { GALLOP = pic('img/gallop.webp', 455, 361, 16); STROLL = pic('img/stroll.webp', 357, 455, 19); SIT = pic('img/sit.webp', 0, 0, 1); for (const s of [GALLOP, STROLL, SIT]) s.i.onload = () => { if (!seen || calm) draw(0); }; };
let m = 0, turn = 0, speed = 0, at = .6, finger = null, key = false, kept = 0, done = 0, seen = false, last = 0, step = 0, walk = 0, sway = 0, dust = 0;
const hay = [], ready = s => s && s.i.complete && s.i.naturalWidth;

/* everything in wheel units: the rim has radius 100, the picture shows -130..130 */
const ring = (x, y, r, w, dark, light) => {
  g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = w; g.strokeStyle = dark; g.stroke();
  g.beginPath(); g.arc(x, y, r, 0, 7); g.lineWidth = w * .74; g.strokeStyle = light; g.stroke();
};
const bar = (x, y, X, Y, w, c) => { g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.lineWidth = w; g.strokeStyle = c; g.stroke(); };
const BX = -15, BY = -6, BR = 91;
function nibbo(s, f, scale, alpha, x, y, rot, sx = 1, sy = 1) {
  if (!ready(s) || alpha <= 0) return;
  const w = s.w || s.i.naturalWidth, h = s.h || s.i.naturalHeight;
  g.save(); g.globalAlpha = alpha; g.translate(x, y); g.rotate(rot); g.scale(sx, sy);
  g.drawImage(s.i, f % 4 * w, (f >> 2) * h, w, h, -w * scale / 2, -h * scale, w * scale, h * scale); g.restore();
}
function draw(t) {
  const px = Math.round(box.clientWidth * 1.3 * Math.min(2, devicePixelRatio || 1));
  if (!px) return;
  if (cv.width !== px) cv.width = cv.height = px;
  g.setTransform(px / 260, 0, 0, px / 260, px / 2, px / 2); g.clearRect(-130, -130, 260, 260); g.lineCap = 'round';
  const rush = (1 - m) ** 1.5, wood = g.createLinearGradient(-70, -100, 70, 100);
  wood.addColorStop(0, '#fff3df'); wood.addColorStop(.55, '#f1cfa6'); wood.addColorStop(1, '#d5a273');
  // stand
  g.fillStyle = '#0003'; g.beginPath(); g.ellipse(0, 121, 96, 7, 0, 0, 7); g.fill();
  for (const [w, c] of [[11, '#a9754a'], [8, '#e3bb8d']]) { bar(BX, BY, -72, 116, w, c); bar(BX, BY, 62, 116, w, c); bar(-80, 117, 72, 117, w, c); }
  // back of the wheel
  for (let i = 0; i < 6; i++) { const a = turn + i * Math.PI / 3, x = BX + Math.cos(a) * BR, y = BY + Math.sin(a) * BR; bar(BX, BY, x, y, 5.5, '#b98557'); bar(BX, BY, x, y, 4, '#e9c497'); }
  ring(BX, BY, BR, 7, '#a9754a', '#dfb585');
  // treads, smeared a little when the wheel is fast
  const smear = Math.min(3, 1 + Math.round(speed * 1.2));
  for (let k = 0; k < smear; k++) for (let i = 0; i < 28; i++) {
    const a = turn - k * .035 + i * Math.PI / 14, c = Math.cos(a), s = Math.sin(a);
    g.globalAlpha = (k ? .35 : 1); bar(BX + c * BR, BY + s * BR, c * 98, s * 98, 4.6, '#a9754a'); bar(BX + c * BR, BY + s * BR, c * 98, s * 98, 3.2, s > 0 ? '#f6d9b4' : '#d9ad7c');
  }
  g.globalAlpha = 1;
  ring(BX, BY, 7, 7, '#a9754a', '#fff0d8');
  // Nibbo
  g.save(); g.rotate(sway);
  g.fillStyle = '#5a2c1044'; g.beginPath(); g.ellipse(-6, 88, 42, 5, 0, 0, 7); g.fill();
  if (done) {
    const p = Math.min(1, (t - done) / 500), hop = calm ? 0 : Math.sin(p * Math.PI) * 14, br = calm ? 0 : Math.sin(t / 900) * .012;
    nibbo(STROLL, Math.floor(step) % 19, .29, 1 - p * 2, -4, 89, 0);
    nibbo(SIT, 0, ready(SIT) ? 128 / SIT.i.naturalHeight : 1, Math.min(1, p * 2), -4, 90 - hop, 0, 1 - br, 1 + br);
  } else {
    const f = Math.floor(step), lean = -.2 * rush;
    g.rotate(lean * .7);
    nibbo(GALLOP, f % 16, .3, 1 - walk, -4, 90, lean * .2);
    nibbo(STROLL, f % 19, .29, walk, -4, 90, 0);
  }
  g.restore();
  // bits of hay kicked off the treads
  for (const h of hay) { g.save(); g.globalAlpha = Math.max(0, h.l); g.translate(h.x, h.y); g.rotate(h.a); g.fillStyle = h.c; g.fillRect(-4.5, -.9, 9, 1.8); g.restore(); }
  // front rim with seams, so the turning is easy to see
  ring(0, 0, 100, 11, '#9c683e', wood);
  g.lineCap = 'butt';
  for (let i = 0; i < 10; i++) { const a = turn + i * Math.PI / 5, c = Math.cos(a), s = Math.sin(a); bar(c * 95.6, s * 95.6, c * 104.4, s * 104.4, 1.6, '#9c683e'); }
}
seed.addEventListener('pointerdown', e => { e.preventDefault(); seed.focus({ preventScroll: true }); seed.setPointerCapture(e.pointerId); finger = [e.clientX, e.clientY]; });
seed.addEventListener('pointermove', e => { if (finger) finger = [e.clientX, e.clientY]; });
for (const n of ['pointerup', 'pointercancel']) seed.addEventListener(n, () => { finger = null; });
seed.addEventListener('contextmenu', e => e.preventDefault());
seed.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); key = true; } });
seed.addEventListener('keyup', () => { key = false; });
seed.addEventListener('blur', () => { key = false; });
const say = (a, b) => { if (head.textContent !== a) head.textContent = a; if (sub.textContent !== b) sub.textContent = b; };
function frame(t) {
  if (!seen) { last = 0; return; }
  const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
  if (done) {
    // the wheel rolls to a stop and rocks a little, with Nibbo sitting in it
    const s = (t - done) / 1000;
    if (!calm) { const was = sway; sway = Math.sin(s * 2.6) * .09 * Math.exp(-s * .55); turn += sway - was; }
    draw(t); if (!calm || s < 1) requestAnimationFrame(frame); return;
  }
  const r = box.getBoundingClientRect(), R = r.width * .455, c = r.width / 2;
  const x = c - Math.sin(at) * R, y = c + Math.cos(at) * R;
  seed.style.left = x + 'px'; seed.style.top = y + 'px';
  const held = key || (finger && Math.hypot(finger[0] - r.left - x, finger[1] - r.top - y) < 100);
  seed.classList.toggle('on', !!held); if (held) kept += dt;
  m = held ? Math.min(1, m + dt / 12) : Math.max(0, m - dt / 16);
  const rush = (1 - m) ** 1.5;
  at += dt * (.25 + rush * 1.2);
  if (!calm) {
    speed = .35 + rush * 3; turn += dt * speed;
    const strolling = m > (walk > .5 ? .42 : .5);
    walk = Math.max(0, Math.min(1, walk + (strolling ? dt : -dt) * 4));
    step += dt * (strolling ? 9 + rush * 22 : 12 + rush * 22);
    if (rush > .25 && (dust += dt * rush * 16) > 1) { dust = 0; hay.push({ x: -30 + Math.random() * 12, y: 86, vx: -50 - Math.random() * 70, vy: -40 - Math.random() * 80, a: Math.random() * 6, w: Math.random() * 16 - 8, l: 1, c: Math.random() < .5 ? '#ffe08a' : '#f7c465' }); }
  } else walk = m > .5 ? 1 : 0;
  for (const h of hay) { h.x += h.vx * dt; h.y += h.vy * dt; h.vy += 190 * dt; h.a += h.w * dt; h.l -= dt * 1.3; }
  while (hay.length && hay[0].l <= 0) hay.shift();
  $('minute').style.setProperty('--m', m.toFixed(3));
  if (m >= 1) {
    done = t; hay.length = 0; cv.setAttribute('aria-label', T('Nibbo sitting still in the wheel and smiling')); seed.remove();
    say(T('I got off the wheel. So did you.'), T('The feed took {a} s from you. The wheel gave {b} back. Keep me on your phone?', { a: wasted || 1, b: Math.round(kept) })); $('mn').hidden = true; document.querySelector('.bar').hidden = true; $('won').hidden = false; $('won').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    window.umami && umami.track('nibbo-wheel');
    requestAnimationFrame(frame); return;
  }
  if (held) say(T(m > .6 ? 'Almost there. Breathe out.' : 'Stay with the seed'), T('Slowly. It can’t be rushed.'));
  else if (m > .03) say(T('The seed got away'), T('Touch it, it will wait for you.'));
  else say(T('I used to run in circles too'), T('Hold the seed and follow it round. The wheel only slows down if you do.'));
  draw(t); requestAnimationFrame(frame);
}
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); loadNibbo(); draw(0); } }, { rootMargin: '1200px' }).observe(box);
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(frame); }).observe(box);

/* ---- Still want Reels? ---- */
const ask = $('ask'), askBub = $('asknb').querySelector('.bub');
const IDEAS = ['Slowly drink a glass of water', 'Open a window and look far away', 'Text one person and ask how they are', 'Play one favourite song', 'Call someone you like', 'Tidy one drawer'];
let timer;
const views = {
  ask: () => `<b>${T('Still want Reels?')}</b><span>${T('Either answer is fine.')}</span><button type="button" class="y" data-v="no">${T('Not anymore')}</button><button type="button" data-v="yes">${T('let me in for 5 min')}</button>`,
  no: () => `<b>${T('Nice. Maybe one of these?')}</b><ul>${[...IDEAS].sort(() => Math.random() - .5).slice(0, 3).map(x => `<li>${T(x)}</li>`).join('')}</ul><button type="button" class="y" data-v="ask">${T('Done')}</button>`,
  yes: () => `<b>${T('In you go.')}</b><div class="t" aria-hidden="true">5:00</div><span>${T('Then Nibbo is back at the door.')}</span><button type="button" class="y" data-v="no">${T('I’m out after all')}</button>`
};
const LINES = { ask: 'I like you either way.', no: 'Proud of you!', yes: 'See you in five.' };
const show = (v, focus) => {
  clearInterval(timer); ask.innerHTML = views[v](); askBub.textContent = T(LINES[v]);
  if (focus) ask.querySelector('button').focus({ preventScroll: true });
  if (v === 'yes') { let s = 300; timer = setInterval(() => { s = Math.max(0, s - 1); ask.querySelector('.t').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000); }
};
ask.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.v, true); });
show('ask');

/* ---- keyboard: clips are sticky, so bring the whole clip into view ---- */
const CLIPS = [...document.querySelectorAll('.clip')];
CLIPS.forEach((c, i) => c.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) scrollTo({ top: i * innerHeight, behavior: 'instant' }); }));

/* ---- translated headlines: smaller until they fit their space ---- */
if (document.documentElement.lang !== 'en') {
  const fit = (h, ok) => { h.style.fontSize = ''; let px = parseFloat(getComputedStyle(h).fontSize); while (!ok() && px > 24) h.style.fontSize = (px *= .96) + 'px'; };
  const fitAll = () => {
    for (const c of CLIPS) {
      const h = c.querySelector('.big'), n = NIBBOS.find(n => c.contains(n.el)), old = n.bub.textContent;
      const tall = Math.max(...n.lines.map(t => { n.bub.textContent = t; return n.bub.offsetHeight; })); n.bub.textContent = old;
      fit(h, () => h.scrollWidth <= h.clientWidth && h.offsetWidth <= c.clientWidth * .95 && h.offsetTop + h.offsetHeight <= n.el.offsetTop - tall - 26);
    }
    for (const h of document.querySelectorAll('.stop h1,.minute h2,.how>h2,.menu>h2')) fit(h, () => h.scrollWidth <= h.clientWidth + 1);
  };
  document.fonts.ready.then(fitAll); addEventListener('load', fitAll); let w = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; fitAll(); } });
}

/* ---- the last Nibbo blinks ---- */
const lid = $('lid');
if (!calm) {
  const blink = n => { lid.style.opacity = 1; setTimeout(() => { lid.style.opacity = 0; if (n) setTimeout(blink, 160, 0); }, 130); };
  (function again() { setTimeout(() => { if (lid.complete) blink(Math.random() < .3 ? 1 : 0); again(); }, 2400 + Math.random() * 3600); })();
}
}
