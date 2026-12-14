(function () {
  "use strict";
  function initMobileNavigation() {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.querySelector(".primary-navigation");
    if (!toggle || !nav) return;
    function close() { toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open navigation"); nav.classList.remove("is-open"); }
    toggle.addEventListener("click", function () {
      var expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      toggle.setAttribute("aria-label", expanded ? "Open navigation" : "Close navigation");
      nav.classList.toggle("is-open", !expanded);
    });
    nav.addEventListener("click", function (event) { if (event.target.closest("a")) close(); });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape") close(); });
    window.addEventListener("resize", function () { if (window.innerWidth > 680) close(); }, { passive: true });
  }
  function initScrollControls() {
    var progress = document.getElementById("scroll-progress");
    var header = document.querySelector(".site-header");
    var back = document.querySelector("[data-back-to-top]");
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? window.scrollY / max : 0;
      if (progress) progress.style.width = (ratio * 100) + "%";
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
      if (back) back.classList.toggle("is-visible", window.scrollY > 550);
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { window.requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
    if (back) back.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }
  function initPointer() {
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.body.classList.add("has-pointer");
    var glow = document.querySelector(".pointer-glow");
    document.addEventListener("pointermove", function (event) {
      if (!glow) return;
      glow.style.left = event.clientX + "px";
      glow.style.top = event.clientY + "px";
    }, { passive: true });
  }
  function initRipple() {
    document.addEventListener("click", function (event) {
      var button = event.target.closest(".button");
      if (!button || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var bounds = button.getBoundingClientRect();
      var ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.left = (event.clientX - bounds.left) + "px";
      ripple.style.top = (event.clientY - bounds.top) + "px";
      button.style.position = "relative";
      button.style.overflow = "hidden";
      button.appendChild(ripple);
      window.setTimeout(function () { ripple.remove(); }, 650);
    });
  }
  function initTilt() {
    if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelectorAll(".project-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        var x = (event.clientX - rect.left) / rect.width;
        var y = (event.clientY - rect.top) / rect.height;
        card.style.transform = "perspective(900px) rotateX(" + ((.5 - y) * 3) + "deg) rotateY(" + ((x - .5) * 4) + "deg)";
      });
      card.addEventListener("pointerleave", function () { card.style.transform = ""; });
    });
  }
  function initLightbox() {
    var box = document.querySelector("[data-lightbox]");
    var image = box && box.querySelector("[data-lightbox-image]");
    var caption = box && box.querySelector("[data-lightbox-caption]");
    var closeButton = box && box.querySelector(".lightbox-close");
    if (!box || !image || !closeButton) return;
    var previousFocus = null;
    function close() {
      if (!box.classList.contains("is-open")) return;
      box.classList.remove("is-open");
      box.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      image.removeAttribute("src");
      if (previousFocus) previousFocus.focus();
    }
    document.addEventListener("click", function (event) {
      var trigger = event.target.closest("[data-lightbox-src]");
      if (!trigger) return;
      previousFocus = trigger;
      image.src = trigger.dataset.lightboxSrc;
      image.alt = trigger.dataset.lightboxAlt || "";
      image.title = trigger.title || trigger.dataset.lightboxCaption || "";
      image.setAttribute("aria-label", trigger.getAttribute("aria-label") || image.alt);
      caption.textContent = trigger.dataset.lightboxCaption || trigger.title || image.alt;
      box.classList.add("is-open");
      box.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    });
    closeButton.addEventListener("click", close);
    box.addEventListener("click", function (event) { if (event.target === box) close(); });
    document.addEventListener("keydown", function (event) {
      if (!box.classList.contains("is-open")) return;
      if (event.key === "Escape") close();
      if (event.key === "Tab") {
        event.preventDefault();
        closeButton.focus();
      }
    });
  }
  function initShuffle() {
    var button = document.querySelector("[data-shuffle]");
    if (button && window.ThemeEngine) button.addEventListener("click", function () { window.ThemeEngine.shuffle(); });
  }
  function init() {
    initMobileNavigation();
    initScrollControls();
    initPointer();
    initRipple();
    initTilt();
    initLightbox();
    initShuffle();
  }
  document.addEventListener("DOMContentLoaded", init);
}());
