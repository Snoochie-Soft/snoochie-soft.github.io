{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- tap Nibbo, Nibbo says something ---- */
document.querySelectorAll('.nb').forEach(b => {
  const lines = b.dataset.say.split('|'), bub = b.querySelector('.bub');
  let i = Math.max(0, lines.indexOf(bub.textContent));
  b.addEventListener('click', () => {
    bub.textContent = lines[i = (i + 1) % lines.length];
    b.classList.remove('sq'); void b.offsetWidth; b.classList.add('sq');
  });
});

/* ---- the feed ---- */
const HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 4-3 7-10 13z"/></svg>';
document.querySelectorAll('.clip').forEach(clip => {
  let likes = 0;
  const b = document.createElement('button');
  b.className = 'like'; b.type = 'button';
  const draw = () => { b.innerHTML = HEART + (likes || 'Like'); b.setAttribute('aria-label', likes ? `Liked ${likes} times` : 'Like'); };
  draw(); clip.append(b);
  clip.addEventListener('click', e => {
    likes++; draw(); b.classList.add('on');
    if (likes === 5) clip.querySelector('.nb .bub').textContent = 'Five likes. For this.';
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
  const text = wasted ? `${wasted} s lost` : `${Math.round((Date.now() - t0) / 1000)} s gone`;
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
    done = t; hay.length = 0; cv.setAttribute('aria-label', 'Nibbo sitting still in the wheel and smiling'); seed.remove();
    say('I got off the wheel. So did you.', `You lost ${wasted || 1} ${wasted > 1 ? "seconds" : "second"} to the feed and got ${Math.round(kept)} calm ones back. Keep me on your phone?`); $('mn').hidden = true; document.querySelector('.bar').hidden = true; $('won').hidden = false; $('won').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    window.umami && umami.track('nibbo-wheel');
    requestAnimationFrame(frame); return;
  }
  if (held) say(m > .6 ? 'Almost there. Breathe out.' : 'Stay with the seed', 'Slowly. It can’t be rushed.');
  else if (m > .03) say('The seed got away', 'Touch it, it will wait for you.');
  else say('I used to run in circles too', 'Hold the seed and follow it round. The wheel only slows down if you do.');
  draw(t); requestAnimationFrame(frame);
}
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); loadNibbo(); draw(0); } }, { rootMargin: '1200px' }).observe(box);
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(frame); }).observe(box);

/* ---- Still want Reels? ---- */
const ask = $('ask'), askBub = $('asknb').querySelector('.bub');
const IDEAS = ['Slowly drink a glass of water', 'Open a window and look far away', 'Text one person and ask how they are', 'Play one favourite song', 'Call someone you like', 'Tidy one drawer'];
let timer;
const views = {
  ask: () => '<b>Still want Reels?</b><span>Either answer is fine.</span><button type="button" class="y" data-v="no">Not anymore</button><button type="button" data-v="yes">let me in for 5 min</button>',
  no: () => `<b>Nice. Maybe one of these?</b><ul>${[...IDEAS].sort(() => Math.random() - .5).slice(0, 3).map(x => `<li>${x}</li>`).join('')}</ul><button type="button" class="y" data-v="ask">Done</button>`,
  yes: () => '<b>In you go.</b><div class="t" aria-hidden="true">5:00</div><span>Then Nibbo is back at the door.</span><button type="button" class="y" data-v="no">I’m out after all</button>'
};
const LINES = { ask: 'I like you either way.', no: 'Proud of you!', yes: 'See you in five.' };
const show = (v, focus) => {
  clearInterval(timer); ask.innerHTML = views[v](); askBub.textContent = LINES[v];
  if (focus) ask.querySelector('button').focus({ preventScroll: true });
  if (v === 'yes') { let s = 300; timer = setInterval(() => { s = Math.max(0, s - 1); ask.querySelector('.t').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000); }
};
ask.addEventListener('click', e => { const b = e.target.closest('button'); if (b) show(b.dataset.v, true); });
show('ask');

/* ---- bubbles pop the first time you meet a Nibbo ---- */
const meet = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('sq'); meet.unobserve(e.target); } }), { threshold: .6 });
document.querySelectorAll('.nb').forEach(b => meet.observe(b));

/* ---- keyboard: clips are sticky, so bring the whole clip into view ---- */
const CLIPS = [...document.querySelectorAll('.clip')];
CLIPS.forEach((c, i) => c.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) scrollTo({ top: i * innerHeight, behavior: 'instant' }); }));

/* ---- the last Nibbo blinks ---- */
const lid = $('lid');
if (!calm) {
  const blink = n => { lid.style.opacity = 1; setTimeout(() => { lid.style.opacity = 0; if (n) setTimeout(blink, 160, 0); }, 130); };
  (function again() { setTimeout(() => { if (lid.complete) blink(Math.random() < .3 ? 1 : 0); again(); }, 2400 + Math.random() * 3600); })();
}
$('bye').addEventListener('click', () => { lid.style.opacity = 1; setTimeout(() => { lid.style.opacity = 0; }, 700); });
}
