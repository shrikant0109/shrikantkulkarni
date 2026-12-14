(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var observer = null;
  function setupReveal() {
    var elements = Array.prototype.slice.call(document.querySelectorAll(".section-heading, .about-copy, .about-aside, .personal-detail-card, .skill-card, .project-card, .project-filters, .journey-grid > div, .gallery-tile, .contact-copy, .contact-form")).filter(function (element) {
      return !element.dataset.reveal;
    });
    var styles = ["fade", "blur", "rotate"];
    elements.forEach(function (element, index) {
      element.classList.add("reveal");
      element.style.transitionDelay = ((index % 4) * 55) + "ms";
      element.dataset.reveal = styles[(index + Math.floor(Math.random() * styles.length)) % styles.length];
    });
    if (reduceMotion || typeof window.IntersectionObserver !== "function") {
      elements.forEach(function (element) { element.classList.add("is-visible"); });
      return;
    }
    if (!observer) observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    elements.forEach(function (element) { observer.observe(element); });
  }
  function setupParticles() {
    var canvas = document.querySelector(".particle-canvas");
    if (!canvas || reduceMotion) return;
    var context = canvas.getContext("2d");
    if (!context) return;
    var particles = [];
    var width = 0;
    var height = 0;
    var frame = 0;
    var accent = "#bd5c3b";
    var colors = { atelier: "#bd5c3b", cyber: "#ff4d9d", midnight: "#72d7c0", glass: "#367ca1", editorial: "#a13b29", prism: "#724ee8", sunday: "#436e63", orbit: "#b9a2ff", noir: "#d4ad70", pastel: "#d76982", matrix: "#65f09a", swiss: "#e33c2f" };
    accent = colors[document.body.dataset.theme] || accent;
    function resize() {
      var ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      var count = Math.min(42, Math.max(12, Math.round(width / 34)));
      particles = [];
      for (var i = 0; i < count; i++) particles.push({ x: Math.random() * width, y: Math.random() * height, radius: .5 + Math.random() * 1.5, speed: .1 + Math.random() * .28, alpha: .12 + Math.random() * .32 });
    }
    function draw() {
      context.clearRect(0, 0, width, height);
      context.fillStyle = accent;
      particles.forEach(function (particle) {
        context.globalAlpha = particle.alpha;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fill();
        particle.y -= particle.speed;
        if (particle.y < -3) { particle.y = height + 3; particle.x = Math.random() * width; }
      });
      context.globalAlpha = 1;
      frame = window.requestAnimationFrame(draw);
    }
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      } else if (!document.hidden && !frame) draw();
    });
    document.addEventListener("experiencechange", function (event) { accent = colors[event.detail.theme.id] || accent; });
    resize();
    draw();
  }
  function setupTyping() {
    var role = document.querySelector("[data-role]");
    var data = window.PORTFOLIO_DATA;
    if (!role || !data || !data.role || data.role.charAt(0) === "[") return;
    var phrases = [data.role].concat((data.roleSequences || []).filter(function (item) {
      return item && item !== data.role && item.charAt(0) !== "[";
    }));
    var phraseIndex = 0;
    var character = phrases[0].length;
    var deleting = true;
    var timer;
    function tick() {
      var phrase = phrases[phraseIndex];
      character += deleting ? -1 : 1;
      role.textContent = phrase.slice(0, character);
      var delay = deleting ? 38 : 68;
      if (character <= 0) { deleting = false; phraseIndex = (phraseIndex + 1) % phrases.length; delay = 380; }
      else if (character >= phrases[phraseIndex].length) { deleting = true; delay = 1850; }
      timer = window.setTimeout(tick, delay);
    }
    if (phrases.length > 1 && !reduceMotion) timer = window.setTimeout(tick, 2200);
    document.addEventListener("visibilitychange", function () {
      if (document.hidden && timer) window.clearTimeout(timer);
      else if (!document.hidden && phrases.length > 1 && !reduceMotion) timer = window.setTimeout(tick, 350);
    });
  }
  function init() {
    setupReveal();
    setupParticles();
    setupTyping();
  }
  window.AnimationEngine = { refresh: setupReveal };
  document.addEventListener("DOMContentLoaded", init);
}());
