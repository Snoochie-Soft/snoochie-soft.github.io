/* Fake Chat Maker page: the news ticker and the example chat. The chat text lives in the HTML (so it is translated and readable
   without scripts); this file turns it into the live demo: it types itself, takes your own messages, switches Ink / Riso / Mono. */
(function () {
  "use strict";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Phosphor icons (MIT), 256 grid */
  var SEND = '<path d="M230.14 25.86a20 20 0 0 0-19.57-5.11l-.22.07L18.44 79a20 20 0 0 0-3.06 37.25L99 157l40.71 83.65a19.81 19.81 0 0 0 18 11.38c.57 0 1.15 0 1.73-.07a19.82 19.82 0 0 0 17.56-14.4l58.18-191.91a1.4 1.4 0 0 0 .07-.22a20 20 0 0 0-5.11-19.57m-73.23 195.21l-34.37-70.64l46-45.95a12 12 0 0 0-17-17l-46 46l-70.61-34.39L210 46Z"/>';
  var CHECKS = '<path d="m152.41 88.56l-89.6 88a12 12 0 0 1-16.82 0l-38.4-37.71a12 12 0 0 1 16.82-17.13l30 29.46l81.19-79.74a12 12 0 0 1 16.82 17.12Zm96.15-17a12 12 0 0 0-17-.15l-81.16 79.77l-7.88-7.74a12 12 0 0 0-16.82 17.12l16.29 16a12 12 0 0 0 16.82 0l89.6-88a12 12 0 0 0 .15-16.97Z"/>';
  function icon(path, size) {
    return '<svg viewBox="0 0 256 256" width="' + size + '" height="' + size + '" fill="currentColor" aria-hidden="true" focusable="false">' + path + "</svg>";
  }

  /* ---- ticker: repeat the strip until it is wider than the window, then slide it by exactly one strip */
  var tick = document.querySelector(".tick"), strip = tick && tick.querySelector(".tk");
  if (strip && !reduce) {
    var track = document.createElement("div");
    track.className = "tk-track";
    tick.insertBefore(track, strip);
    track.appendChild(strip);
    var fit = function () {
      while (track.children.length > 1) track.removeChild(track.lastChild);
      var w = strip.getBoundingClientRect().width;
      if (!w) return;
      for (var i = 1, n = Math.ceil(window.innerWidth / w) + 1; i < n; i++) track.appendChild(strip.cloneNode(true));
      track.style.setProperty("--w", w + "px");
      track.style.setProperty("--dur", Math.round(w / 55) + "s");
    };
    var timer;
    window.addEventListener("resize", function () { clearTimeout(timer); timer = setTimeout(fit, 200); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit); else fit();
    fit();
  }

  /* ---- the example chat */
  var el = document.getElementById("demo");
  if (!el) return;
  var list = el.querySelector(".fc-l"), form = el.querySelector(".fc-c"), head = el.querySelector(".fc-h");
  var msgs = [].map.call(list.querySelectorAll(".fc-m"), function (m) {
    return { me: m.classList.contains("me"), text: m.querySelector("span").textContent, time: m.querySelector("small").textContent.trim() };
  });
  var who = head && head.querySelector("span"), ini = head && head.querySelector("i");
  if (who && ini) ini.textContent = (Array.from ? Array.from(who.textContent.trim())[0] : who.textContent.trim().charAt(0) || "").toUpperCase();

  var timers = [], user = false, side = "m";
  function add(m) {
    var d = document.createElement("div");
    d.className = "fc-m " + (m.me ? "me" : "th");
    var s = document.createElement("span");
    s.textContent = m.text;
    var t = document.createElement("small");
    t.textContent = m.time;
    if (m.me) t.insertAdjacentHTML("beforeend", icon(CHECKS, 13));
    d.appendChild(s); d.appendChild(t); list.appendChild(d);
    list.scrollTop = list.scrollHeight;
  }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function showAll() { clear(); list.innerHTML = ""; msgs.forEach(add); }
  function play() {
    clear(); list.innerHTML = "";
    var i = 0;
    (function next() {
      if (user) return;
      if (i >= msgs.length) { timers.push(setTimeout(play, 4200)); return; }
      var m = msgs[i++];
      if (!m.me) {
        var dots = document.createElement("div");
        dots.className = "fc-m th fc-t";
        dots.innerHTML = "<b></b><b></b><b></b>";
        list.appendChild(dots); list.scrollTop = list.scrollHeight;
        timers.push(setTimeout(function () { dots.remove(); add(m); next(); }, 750));
      } else timers.push(setTimeout(function () { add(m); next(); }, 950));
    })();
  }

  if (el.hasAttribute("data-animate") && !reduce) {
    if ("IntersectionObserver" in window) {
      /* type only while the chat is on screen */
      new IntersectionObserver(function (es) {
        if (user) return;
        if (es[es.length - 1].isIntersecting) play(); else clear();
      }, { threshold: 0.25 }).observe(el);
    } else play();
  } else showAll();

  /* composer: write as "me" or "them". The first message of your own stops the demo and keeps the whole example. */
  if (form) {
    form.hidden = false;
    var input = form.querySelector("input"), toggles = form.querySelectorAll(".fc-w button");
    [].forEach.call(toggles, function (b) {
      b.addEventListener("click", function () {
        side = b.getAttribute("data-w");
        [].forEach.call(toggles, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
        input.focus();
      });
    });
    var go = form.querySelector("button.go");
    if (go) go.innerHTML = icon(SEND, 18);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) return;
      if (!user) { user = true; showAll(); }
      var last = msgs.length ? msgs[msgs.length - 1].time : "09:12";
      var p = last.split(":"), mins = (+p[0]) * 60 + (+p[1]) + 2;
      var m = { me: side === "m", text: v, time: ("0" + (Math.floor(mins / 60) % 24)).slice(-2) + ":" + ("0" + (mins % 60)).slice(-2) };
      msgs.push(m); add(m); input.value = "";
    });
  }

  /* look switcher: Ink, Riso, Mono */
  var tabs = document.querySelector('.fc-tabs[data-for="#demo"]');
  if (tabs) {
    tabs.hidden = false;
    var bs = tabs.querySelectorAll("button");
    [].forEach.call(bs, function (b) {
      b.setAttribute("aria-pressed", el.getAttribute("data-style") === b.getAttribute("data-s") ? "true" : "false");
      b.addEventListener("click", function () {
        el.setAttribute("data-style", b.getAttribute("data-s"));
        [].forEach.call(bs, function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
  }
})();
