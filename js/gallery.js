/**
 * Product Gallery Lightbox & Platform Tabs
 * ========================================
 * Wires every [data-gallery] thumbnail grid on a page to the shared
 * [data-lightbox] modal (scoping prev / next / counter to the clicked gallery),
 * and handles [data-gallery-tabs] platform switching (Excel / Google Sheets).
 */
(function () {
  "use strict";

  function init() {
    var lightbox = document.querySelector("[data-lightbox]");
    var galleries = Array.prototype.slice.call(document.querySelectorAll("[data-gallery]"));

    if (lightbox && galleries.length) {
      var img = lightbox.querySelector(".gallery-lightbox-image");
      var caption = lightbox.querySelector(".gallery-lightbox-caption");
      var counter = lightbox.querySelector(".gallery-lightbox-counter");
      var btnClose = lightbox.querySelector(".gallery-lightbox-close");
      var btnPrev = lightbox.querySelector(".gallery-lightbox-prev");
      var btnNext = lightbox.querySelector(".gallery-lightbox-next");

      var activeThumbs = [];
      var current = 0;
      var lastFocused = null;

      function show(index) {
        if (!activeThumbs.length) return;
        if (index < 0) index = activeThumbs.length - 1;
        if (index >= activeThumbs.length) index = 0;
        current = index;
        var t = activeThumbs[current];
        img.src = t.getAttribute("data-src");
        img.alt = t.getAttribute("data-caption") || "";
        if (caption) caption.textContent = t.getAttribute("data-caption") || "";
        if (counter) counter.textContent = (current + 1) + " / " + activeThumbs.length;
      }

      function open(thumbs, index) {
        lastFocused = document.activeElement;
        activeThumbs = thumbs;
        show(index);
        lightbox.setAttribute("data-open", "true");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (btnClose) btnClose.focus();
      }

      function close() {
        lightbox.setAttribute("data-open", "false");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        img.src = "";
        if (lastFocused && typeof lastFocused.focus === "function") {
          lastFocused.focus();
        }
      }

      galleries.forEach(function (gallery) {
        var thumbs = Array.prototype.slice.call(gallery.querySelectorAll(".gallery-thumb"));
        thumbs.forEach(function (t, i) {
          t.addEventListener("click", function () { open(thumbs, i); });
        });
      });

      if (btnClose) btnClose.addEventListener("click", close);
      if (btnPrev) btnPrev.addEventListener("click", function () { show(current - 1); });
      if (btnNext) btnNext.addEventListener("click", function () { show(current + 1); });

      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) close();
      });

      if (img) {
        img.addEventListener("click", function (e) {
          e.stopPropagation();
          close();
        });
      }

      document.addEventListener("keydown", function (e) {
        if (lightbox.getAttribute("data-open") !== "true") return;
        if (e.key === "Escape") { close(); }
        else if (e.key === "ArrowLeft") { show(current - 1); }
        else if (e.key === "ArrowRight") { show(current + 1); }
      });
    }

    var tabGroups = Array.prototype.slice.call(document.querySelectorAll("[data-gallery-tabs]"));
    tabGroups.forEach(function (group) {
      var tabs = Array.prototype.slice.call(group.querySelectorAll("[data-platform-tab]"));
      var panels = Array.prototype.slice.call(group.querySelectorAll("[data-gallery-panel]"));

      function activate(platform) {
        tabs.forEach(function (tab) {
          var match = tab.getAttribute("data-platform-tab") === platform;
          tab.setAttribute("aria-selected", match ? "true" : "false");
        });
        panels.forEach(function (panel) {
          panel.hidden = panel.getAttribute("data-gallery-panel") !== platform;
        });
      }

      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          activate(tab.getAttribute("data-platform-tab"));
        });
      });

      if (group.closest(".product-gallery")) {
        var jumps = Array.prototype.slice.call(document.querySelectorAll("[data-platform-jump]"));
        jumps.forEach(function (btn) {
          btn.addEventListener("click", function () {
            activate(btn.getAttribute("data-platform-jump"));
            group.scrollIntoView({ behavior: "smooth", block: "start" });
          });
        });
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
