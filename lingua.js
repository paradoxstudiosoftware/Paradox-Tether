// Il sito parte sempre in inglese. L'italiano si sceglie a mano e resta ricordato.
(function () {
  var root = document.documentElement, saved = null;
  try { saved = localStorage.getItem("lingua"); } catch (e) {}
  root.lang = saved === "it" ? "it" : "en";
  document.addEventListener("DOMContentLoaded", function () {
    var buttons = document.querySelectorAll("[data-set]");
    function mark() { buttons.forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.set === root.lang); }); }
    buttons.forEach(function (b) {
      b.addEventListener("click", function () {
        root.lang = b.dataset.set;
        try { localStorage.setItem("lingua", root.lang); } catch (e) {}
        mark();
        document.dispatchEvent(new Event("lingua"));
      });
    });
    mark();
  });
})();
