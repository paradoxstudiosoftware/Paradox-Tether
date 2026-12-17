(function () {
  var root = document.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(id) { return document.getElementById(id); }

  // Finestra dell'app: gli scatti arrivano da soli, o premendo Shoot.
  var photos = ["img/foto-1.webp", "img/foto-2.webp", "img/foto-3.webp", "img/foto-4.webp", "img/foto-5.webp"];
  var stage = $("stage"), strip = $("strip"), win = document.querySelector(".hero .win"), shots = 0, shown = 0, touched = false;
  photos.forEach(function (p) {
    var i = new Image(); i.src = p; i.alt = ""; stage.appendChild(i);
  });
  function file(n) { return "Studio_" + ("000" + n).slice(-4); }
  function say() { $("log").textContent = (root.lang === "it" ? "Scaricato " : "Downloaded ") + file(shown) + ".RW2"; }
  function show(n) {
    shown = n;
    [].forEach.call(stage.children, function (im, i) { im.classList.toggle("on", i === (n - 1) % photos.length); });
    [].forEach.call(strip.children, function (b) { b.classList.toggle("sel", +b.dataset.n === n); });
    win.querySelector(".num").textContent = n;
    win.querySelectorAll(".cnt").forEach(function (c) { c.textContent = shots; });
    say();
  }
  function shoot() {
    shots += 1;
    var n = shots, b = document.createElement("button");
    b.type = "button"; b.className = "th in"; b.dataset.n = n; b.setAttribute("aria-label", file(n));
    b.innerHTML = '<img src="' + photos[(n - 1) % photos.length] + '" alt=""><p><span>' + ("00" + n).slice(-3) + "</span></p>";
    b.addEventListener("click", function () { touched = true; show(n); });
    strip.appendChild(b);
    if (strip.children.length > 6) strip.removeChild(strip.firstChild);
    show(n);
  }
  shoot();
  if (still) { shoot(); shoot(); } else setInterval(function () { if (!touched && heroSeen && !document.hidden) { if (shots < 5) shoot(); else show(shown % 5 + 1); } }, 2800);
  var heroSeen = true;
  new IntersectionObserver(function (e) { heroSeen = e[0].isIntersecting; }).observe(win);
  $("shoot").addEventListener("click", function () { touched = true; shoot(); });
  document.addEventListener("lingua", say);

  // Sviluppo: i cursori funzionano davvero sulla foto.
  var box = $("sviluppa"), photos3 = box.querySelectorAll(".print img"), v = { exposure: 0, contrast: 0, temperature: 0, saturation: 0 }, hand = false;
  var span = { exposure: 3, contrast: 100, temperature: 100, saturation: 100 };
  // La foto parte sottoesposta e fredda: con questi valori arriva alla versione finita.
  var target = { exposure: 0.9, contrast: 32, temperature: 38, saturation: 12 };
  function paint() {
    var w = (v.temperature - target.temperature) / 100, cold = Math.max(0, -w), hot = Math.max(0, w), g = Math.pow(2, v.exposure - target.exposure);
    $("matrice").setAttribute("values", [g * (1 - .45 * cold), 0, 0, 0, 0, 0, g * (1 - .18 * cold - .12 * hot), 0, 0, 0, 0, 0, g * (1 - .42 * hot), 0, 0, 0, 0, 0, 1, 0].join(" "));
    var f = "url(#sviluppo) contrast(" + (1 + (v.contrast - target.contrast) / 160) + ") saturate(" + Math.max(0, 1 + (v.saturation - target.saturation) / 100) + ")";
    photos3.forEach(function (p) { p.style.filter = f; });
    box.querySelectorAll("input").forEach(function (i) {
      var k = i.dataset.k, p = (v[k] / span[k] + 1) * 50, r = i.closest(".sl"), n = k === "exposure" ? v[k].toFixed(2) : String(Math.round(v[k]));
      if (document.activeElement !== i || !hand) i.value = v[k];
      r.style.setProperty("--p", p + "%"); r.style.setProperty("--a", Math.min(p, 50) + "%"); r.style.setProperty("--b", 100 - Math.max(p, 50) + "%");
      r.lastElementChild.textContent = (v[k] > 0 || (k === "exposure" && v[k] >= 0) ? "+" : "") + n;
    });
    var s = v.contrast / 100 * 34;
    $("curva").setAttribute("d", "M0 200C" + (40 + s) + " " + (165 + s * .6) + " " + (160 - s) + " " + (35 - s * .6) + " 200 0");
  }
  box.querySelectorAll("input").forEach(function (i) {
    var k = i.dataset.k; i.min = -span[k]; i.max = span[k]; i.step = k === "exposure" ? .05 : 1; i.value = 0;
    i.addEventListener("input", function () { hand = true; v[k] = +i.value; paint(); });
    i.addEventListener("dblclick", function () { hand = true; v[k] = 0; i.value = 0; paint(); });
  });
  function reset() { hand = true; for (var k in v) v[k] = 0; box.querySelectorAll("input").forEach(function (i) { i.value = 0; }); paint(); }
  $("azzera").addEventListener("click", reset);
  $("azzera").addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reset(); } });
  function ease(x) { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }
  if (still) { for (var k in v) v[k] = target[k]; paint(); } else {
    paint();
    var io = new IntersectionObserver(function (e) {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      var t0 = performance.now() + 500;
      requestAnimationFrame(function go(now) {
        if (hand) return;
        var s = (now - t0) / 1000;
        v.exposure = target.exposure * ease(s / 1.1); v.contrast = target.contrast * ease((s - 1.3) / 1);
        v.temperature = target.temperature * ease((s - 2.5) / 1.1); v.saturation = target.saturation * ease((s - 3.7) / .7);
        paint();
        if (s < 4.6) requestAnimationFrame(go);
      });
    }, { threshold: .5 });
    io.observe(box);
  }

  // Le altre schermate avanzano a passi, solo quando si vedono.
  var demos = [].map.call(document.querySelectorAll(".demo"), function (el) { return { el: el, steps: +el.dataset.steps, at: 0, seen: false, wait: 0 }; });
  function step(d, n) { d.at = n; for (var i = 1; i <= d.steps; i++) d.el.classList.toggle("s" + i, i <= n); }
  demos.forEach(function (d) { step(d, still ? +d.el.dataset.still : 0); });
  if (still) return;
  var watch = new IntersectionObserver(function (es) {
    es.forEach(function (e) { demos.forEach(function (d) { if (d.el === e.target) d.seen = e.isIntersecting; }); });
  }, { threshold: .4 });
  demos.forEach(function (d) { watch.observe(d.el); });
  setInterval(function () {
    demos.forEach(function (d) {
      if (!d.seen) return;
      if (d.at >= d.steps) { if (++d.wait < 2) return; d.wait = 0; step(d, 0); } else step(d, d.at + 1);
    });
  }, 1500);
})();
