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
const wheel = $('w'), seed = $('seed'), nib = $('nib'), box = $('wh'), head = $('mh'), sub = $('ms');
let parts = '<circle r="100" fill="none" stroke="#b9875c" stroke-width="14"/><circle r="100" fill="none" stroke="#f3d2ae" stroke-width="9"/>';
for (let i = 0; i < 36; i++) parts += `<rect x="-1" y="-106" width="2" height="12" rx="1" fill="#b9875c" transform="rotate(${i * 10})"/>`;
for (let i = 0; i < 6; i++) parts += `<rect x="-1.6" y="-97" width="3.2" height="97" fill="#f3d2ae" opacity=".7" transform="rotate(${i * 60})"/>`;
wheel.innerHTML = `<g>${parts}<circle r="9" fill="#f3d2ae"/></g>`;
const spin = wheel.firstChild;
new Image().src = 'img/sit.webp';
let m = 0, turn = 0, at = .6, finger = null, key = false, kept = 0, done = false, seen = false, last = 0;
seed.addEventListener('pointerdown', e => { e.preventDefault(); seed.focus({ preventScroll: true }); seed.setPointerCapture(e.pointerId); finger = [e.clientX, e.clientY]; });
seed.addEventListener('pointermove', e => { if (finger) finger = [e.clientX, e.clientY]; });
for (const n of ['pointerup', 'pointercancel']) seed.addEventListener(n, () => { finger = null; });
seed.addEventListener('contextmenu', e => e.preventDefault());
seed.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); key = true; } });
seed.addEventListener('keyup', () => { key = false; });
seed.addEventListener('blur', () => { key = false; });
const say = (a, b) => { if (head.textContent !== a) head.textContent = a; if (sub.textContent !== b) sub.textContent = b; };
function frame(t) {
  if (!seen || done) { last = 0; return; }
  const dt = last ? Math.min(.05, (t - last) / 1000) : 0; last = t;
  const r = box.getBoundingClientRect(), R = r.width * .455, c = r.width / 2;
  const x = c - Math.sin(at) * R, y = c + Math.cos(at) * R;
  seed.style.left = x + 'px'; seed.style.top = y + 'px';
  const held = key || (finger && Math.hypot(finger[0] - r.left - x, finger[1] - r.top - y) < 100);
  seed.classList.toggle('on', !!held); if (held) kept += dt;
  m = held ? Math.min(1, m + dt / 12) : Math.max(0, m - dt / 16);
  const rush = (1 - m) ** 1.5;
  at += dt * (.25 + rush * 1.2);
  if (!calm) {
    turn += dt * rush * 300; spin.setAttribute('transform', `rotate(${-turn})`);
    nib.style.transform = `translateY(${Math.sin(t / 55) * 6 * rush}px) rotate(${Math.sin(t / 90) * 3 * rush}deg)`;
  }
  $('minute').style.setProperty('--m', m.toFixed(3));
  if (m >= 1) {
    done = true; nib.src = 'img/sit.webp'; nib.className = 'sit'; nib.style.transform = ''; nib.alt = 'Nibbo sitting still and smiling'; seed.remove();
    say('I got off the wheel. So did you.', `You lost ${wasted || 1} ${wasted > 1 ? "seconds" : "second"} to the feed and got ${Math.round(kept)} calm ones back. Keep me on your phone?`); $('mn').hidden = true; document.querySelector('.bar').hidden = true; $('won').hidden = false; $('won').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
    window.umami && umami.track('nibbo-wheel');
    return;
  }
  if (held) say(m > .6 ? 'Almost there. Breathe out.' : 'Stay with the seed', 'Slowly. It can’t be rushed.');
  else if (m > .03) say('The seed got away', 'Touch it, it will wait for you.');
  else say('I used to run in circles too', 'Hold the seed and follow it round. The wheel only slows down if you do.');
  requestAnimationFrame(frame);
}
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

/* ---- good night ---- */
const bed = $('bed'), bedImg = bed.querySelector('img');
bed.addEventListener('click', () => { bedImg.src = 'img/asleep.webp'; });
}
