(function () {
  "use strict";
  var themes = [
    { id: "atelier", name: "Warm Atelier", motion: ["float", "blur", "split"] },
    { id: "cyber", name: "Neon Signal", motion: ["glitch", "tilt", "focus"] },
    { id: "midnight", name: "Quiet Midnight", motion: ["focus", "blur", "float"] },
    { id: "glass", name: "Soft Glass", motion: ["blur", "tilt", "type"] },
    { id: "editorial", name: "Print Editorial", motion: ["split", "focus", "blur"] },
    { id: "prism", name: "Prismatic", motion: ["type", "float", "split"] },
    { id: "sunday", name: "Sunday Studio", motion: ["float", "focus", "blur"] },
    { id: "orbit", name: "Deep Orbit", motion: ["tilt", "blur", "float"] },
    { id: "noir", name: "Noir & Gold", motion: ["focus", "split", "tilt"] },
    { id: "pastel", name: "Soft Pastel", motion: ["blur", "float", "type"] },
    { id: "matrix", name: "Greenroom", motion: ["glitch", "type", "focus"] },
    { id: "swiss", name: "Swiss Modern", motion: ["split", "tilt", "blur"] }
  ];
  var storageKey = "portfolio-experience-v1";
  function choose(list, excluded) {
    var excludedId = typeof excluded === "string" ? excluded : excluded && excluded.id;
    var choices = list.filter(function (item) {
      var id = typeof item === "string" ? item : item.id;
      return id !== excludedId;
    });
    return choices[Math.floor(Math.random() * choices.length)];
  }
  function apply(theme, shouldPersist) {
    if (!theme) return;
    var animation = choose(theme.motion, "");
    document.body.dataset.theme = theme.id;
    document.body.dataset.motion = animation;
    document.documentElement.style.setProperty("--duration", (560 + Math.floor(Math.random() * 360)) + "ms");
    document.documentElement.style.setProperty("--reveal-stagger", (55 + Math.floor(Math.random() * 65)) + "ms");
    var announcement = document.querySelector("[data-experience-announcement]");
    if (announcement) announcement.textContent = theme.name + " visual experience selected.";
    if (shouldPersist) {
      try { window.localStorage.setItem(storageKey, theme.id); } catch (error) { /* Storage may be disabled; the current experience still works. */ }
    }
    document.dispatchEvent(new CustomEvent("experiencechange", { detail: { theme: theme, motion: animation } }));
  }
  function getPrevious() {
    try { return window.localStorage.getItem(storageKey); } catch (error) { return null; }
  }
  var previous = getPrevious();
  var initial = choose(themes, previous);
  apply(initial, true);
  window.ThemeEngine = {
    themes: themes.slice(),
    current: function () { return themes.find(function (theme) { return theme.id === document.body.dataset.theme; }); },
    shuffle: function () {
      var current = document.body.dataset.theme;
      apply(choose(themes, current), true);
    },
    set: function (id) {
      var theme = themes.find(function (item) { return item.id === id; });
      if (!theme) return false;
      apply(theme, true);
      return true;
    }
  };
}());
