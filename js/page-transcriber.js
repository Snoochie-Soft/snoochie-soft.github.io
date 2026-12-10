// Offline Audio Transcriber page: localised screenshots and the pinned phone that follows the chapters.
(function () {
  // screenshots exist for these site languages; others keep English
  var map = { pl: "pl", de: "de", fr: "fr", es: "es", "es-MX": "es", "pt-BR": "pt-br" };
  var dir = map[document.documentElement.lang];
  var local = function (src) { return dir ? src.replace("img/screens/en/", "img/screens/" + dir + "/") : src; };
  document.querySelectorAll('img[src*="img/screens/en/"]').forEach(function (img) {
    if (dir) img.src = local(img.getAttribute("src"));
  });
  // the pinned phone exists only on wide screens: load its screens there, in the page language
  var wide = window.matchMedia("(min-width: 901px)");
  var imgs = Array.prototype.slice.call(document.querySelectorAll(".scr img"));
  var loaded = false;
  function load() {
    if (loaded || !wide.matches) return;
    loaded = true;
    imgs.forEach(function (i) { i.src = local(i.getAttribute("data-src")); });
  }
  load();
  if (wide.addEventListener) wide.addEventListener("change", load);
  if (!imgs.length || !("IntersectionObserver" in window)) return;
  // show the screen of the chapter in the middle of the viewport
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var k = e.target.getAttribute("data-k");
      imgs.forEach(function (i) { i.classList.toggle("on", i.getAttribute("data-k") === k); });
    });
  }, { rootMargin: "-45% 0px -45% 0px" });
  document.querySelectorAll(".ch").forEach(function (c) { io.observe(c); });
})();
