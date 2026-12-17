// Lingua: quella scelta a mano, altrimenti quella del browser. Italiano o inglese.
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  root.lang = saved || ((navigator.language || "").toLowerCase().indexOf("it") === 0 ? "it" : "en");
  document.addEventListener("DOMContentLoaded", function () {
    var buttons = document.querySelectorAll("[data-set]");
    function mark() { buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.set === root.lang); }); }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        root.lang = b.dataset.set;
        try { localStorage.setItem("lang", root.lang); } catch (e) {}
        mark();
        document.dispatchEvent(new Event("lingua"));
      });
    });
    mark();
  });
})();
