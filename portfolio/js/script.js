(function () {
  "use strict";
  var data = window.PORTFOLIO_DATA;
  function setText(selector, value) {
    var element = document.querySelector(selector);
    if (element && value) element.textContent = value;
  }
  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }
  function isImageAsset(src) {
    return typeof src === "string" &&
      /^assets\/images\/[A-Za-z0-9._/-]+\.(avif|gif|jpe?g|png|webp)$/i.test(src) &&
      src.split("/").indexOf("..") === -1;
  }
  function renderProfile() {
    var name = data.name;
    document.title = name + " — Portfolio";
    document.querySelectorAll(".brand-name").forEach(function (element) { element.textContent = name; });
    setText("[data-name]", name);
    setText("[data-role]", data.role || "[NEW ROLE]");
    setText("[data-location]", data.location || "[NEW LOCATION]");
    setText("[data-intro]", data.introductions[0]);
    setText("[data-about]", data.profile);
    setText("[data-tagline]", data.taglines[0]);
    setText("[data-monogram]", name.charAt(0).toUpperCase());
    setText("[data-year]", String(new Date().getFullYear()));
    document.querySelectorAll(".brand-mark").forEach(function (element) { element.textContent = name.charAt(0).toUpperCase(); });
    var emailLink = document.querySelector("[data-email-link]");
    if (emailLink && data.email) {
      emailLink.textContent = data.email;
      emailLink.href = "mailto:" + data.email;
      var arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      emailLink.appendChild(arrow);
    }
    var phoneLink = document.querySelector("[data-phone-link]");
    if (phoneLink && data.phone) {
      phoneLink.textContent = data.phone;
      phoneLink.href = "tel:+917888221993";
    }
    var profile = data.profileImages.filter(function (item) { return item && isImageAsset(item.src); });
    if (profile.length) {
      var image = document.querySelector("[data-profile-image]");
      var placeholder = document.querySelector("[data-profile-placeholder]");
      var selected = profile[Math.floor(Math.random() * profile.length)];
      image.src = selected.src;
      image.alt = selected.alt;
      image.title = selected.title;
      image.setAttribute("aria-label", selected.ariaLabel);
      setText("[data-profile-caption]", selected.title);
      image.hidden = false;
      placeholder.hidden = true;
      var frame = document.querySelector("[data-profile-frame]");
      frame.href = selected.src;
      frame.target = "_blank";
      frame.rel = "noopener noreferrer";
      frame.title = selected.title;
      frame.dataset.lightboxSrc = selected.src;
      frame.dataset.lightboxAlt = image.alt;
      frame.dataset.lightboxCaption = selected.caption;
      frame.setAttribute("aria-label", selected.ariaLabel);
      frame.classList.add("lightbox-trigger");
      image.addEventListener("error", function () {
        image.hidden = true;
        image.removeAttribute("src");
        placeholder.hidden = false;
        setText("[data-profile-caption]", "Image file not found");
        frame.removeAttribute("href");
        frame.removeAttribute("target");
        frame.removeAttribute("rel");
        frame.removeAttribute("title");
        frame.removeAttribute("data-lightbox-src");
        frame.removeAttribute("data-lightbox-alt");
        frame.removeAttribute("data-lightbox-caption");
        frame.removeAttribute("aria-label");
        frame.classList.remove("lightbox-trigger");
      }, { once: true });
    }
    var social = document.querySelector("[data-social-links]");
    social.innerHTML = (data.socialLinks || []).filter(function (item) { return item && item.label && item.url; }).map(function (item) {
      return '<a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.label) + '</a>';
    }).join("");
  }
  function renderDetailValue(value) {
    if (Array.isArray(value)) {
      return '<ul class="detail-value-list">' + value.map(function (item) {
        if (typeof item === "string") return "<li>" + escapeHtml(item) + "</li>";
        if (item && item.label && Array.isArray(item.items)) {
          return "<li><strong>" + escapeHtml(item.label) + ":</strong> " + item.items.map(escapeHtml).join(", ") + "</li>";
        }
        if (item && item.text && item.url) {
          return '<li><a href="' + escapeHtml(item.url) + '" target="_blank" rel="noopener noreferrer">' + escapeHtml(item.text) + "</a></li>";
        }
        return "";
      }).join("") + "</ul>";
    }
    if (value && value.text && value.url) {
      var external = value.url.indexOf("https://") === 0;
      return '<a href="' + escapeHtml(value.url) + '"' + (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + escapeHtml(value.text) + "</a>";
    }
    return escapeHtml(value);
  }
  function renderPersonalDetails() {
    var list = document.querySelector("[data-personal-details]");
    list.innerHTML = data.personalDetails.map(function (detail) {
      return '<li class="personal-detail-card"><h3>' + escapeHtml(detail.label) + "</h3><div>" + renderDetailValue(detail.value) + "</div></li>";
    }).join("");
  }
  function renderSkills() {
    var grid = document.querySelector("[data-skills-grid]");
    grid.innerHTML = data.skills.map(function (skill, index) {
      return '<article class="skill-card" tabindex="0" role="button" aria-pressed="false" aria-label="' + escapeHtml(skill.name) + ': reveal details"><div class="skill-card-inner"><div class="skill-face"><span class="skill-index">0' + (index + 1) + ' / SKILLS</span><h3>' + escapeHtml(skill.name) + '</h3><span class="skill-hint">Hover, tap or press Enter to turn</span></div><div class="skill-face skill-face-back"><p>' + escapeHtml(skill.group) + '</p><span class="skill-hint">Move away, tap or press Enter to return</span></div></div></article>';
    }).join("");
    grid.addEventListener("click", function (event) {
      var card = event.target.closest(".skill-card");
      if (card) flipSkill(card);
    });
    grid.addEventListener("keydown", function (event) {
      var card = event.target.closest(".skill-card");
      if (card && (event.key === "Enter" || event.key === " ")) { event.preventDefault(); flipSkill(card); }
    });
  }
  function flipSkill(card) {
    var flipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", String(flipped));
  }
  function renderProjects() {
    var grid = document.querySelector("[data-projects-grid]");
    var categories = ["All"].concat(Array.from(new Set(data.projects.map(function (project) { return project.category; }))));
    var filters = document.querySelector("[data-project-filters]");
    filters.innerHTML = categories.map(function (category, index) {
      return '<button class="filter-button" type="button" data-category="' + escapeHtml(category) + '" aria-pressed="' + (index === 0) + '">' + escapeHtml(category) + '</button>';
    }).join("");
    grid.innerHTML = data.projects.map(function (project) {
      var title = escapeHtml(project.title);
      var descriptions = project.descriptions && project.descriptions.length ? project.descriptions : [project.description];
      var description = descriptions[Math.floor(Math.random() * descriptions.length)];
      var link = project.link ? '<a class="project-link" href="' + escapeHtml(project.link) + '" target="_blank" rel="noopener noreferrer">Explore project <span aria-hidden="true">↗</span></a>' : '<span class="project-link">Add a project link <span aria-hidden="true">↗</span></span>';
      var visual = project.image
        ? '<a class="project-preview" href="' + escapeHtml(project.link) + '" target="_blank" rel="noopener noreferrer" aria-label="Open ' + title + ' demo in a new tab"><img class="project-thumbnail" src="' + escapeHtml(project.image) + '" alt="' + escapeHtml(project.imageAlt) + '" title="' + title + ' demo screenshot" aria-label="' + escapeHtml(project.imageAlt) + '" loading="lazy" decoding="async"></a>'
        : '<div class="project-art" aria-hidden="true"><span>' + escapeHtml(project.mark) + '</span><i></i></div>';
      return '<article class="project-card" data-project-category="' + escapeHtml(project.category) + '"><div class="project-visual' + (project.image ? ' has-image' : '') + '">' + visual + '</div><div class="project-content"><div class="project-meta"><span>' + escapeHtml(project.category) + '</span><span>SELECTED WORK</span></div><h3>' + title + '</h3><p data-project-description>' + escapeHtml(description) + '</p>' + link + '</div></article>';
    }).join("");
    filters.addEventListener("click", function (event) {
      var button = event.target.closest("[data-category]");
      if (!button) return;
      filters.querySelectorAll("[data-category]").forEach(function (item) { item.setAttribute("aria-pressed", String(item === button)); });
      var category = button.dataset.category;
      grid.querySelectorAll(".project-card").forEach(function (card) {
        card.hidden = category !== "All" && card.dataset.projectCategory !== category;
      });
    });
  }
  function renderJourney() {
    var timeline = document.querySelector("[data-timeline]");
    timeline.innerHTML = data.education.map(function (item) {
      return '<article class="timeline-item"><span class="timeline-date">' + escapeHtml(item.date) + '</span><h4>' + escapeHtml(item.title) + '</h4><p>' + escapeHtml(item.description) + '</p></article>';
    }).join("");
    var certificates = document.querySelector("[data-certificates]");
    certificates.innerHTML = data.certificates.map(function (item) {
      return '<article class="certificate-item"><h4><a href="' + escapeHtml(item.image) + '" target="_blank" rel="noopener noreferrer" title="' + escapeHtml(item.title) + '" aria-label="Open ' + escapeHtml(item.title) + ' image in a new tab">' + escapeHtml(item.title) + '</a></h4><p>' + escapeHtml(item.issuer) + '</p></article>';
    }).join("");
  }
  function initContactForm() {
    var form = document.querySelector("[data-contact-form]");
    var status = document.querySelector("[data-form-status]");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;
      if (!data.email || data.email.charAt(0) === "[") {
        status.textContent = "Add your real email address in js/content.js to enable this form.";
        return;
      }
      var fields = new FormData(form);
      var subject = "Portfolio enquiry from " + fields.get("name");
      var body = fields.get("message") + "\n\nReply to: " + fields.get("email");
      window.location.href = "mailto:" + encodeURIComponent(data.email) + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
      status.textContent = "Your email app is opening with your message.";
    });
  }
  function init() {
    renderProfile();
    renderPersonalDetails();
    renderSkills();
    renderProjects();
    renderJourney();
    initContactForm();
    if (window.AnimationEngine) window.AnimationEngine.refresh();
    document.addEventListener("experiencechange", function () {
      var themes = window.ThemeEngine.themes;
      var current = window.ThemeEngine.current();
      var index = themes.indexOf(current);
      setText(".hero-index", String(index + 1).padStart(2, "0") + " — " + String(themes.length).padStart(2, "0"));
      setText("[data-intro]", data.introductions[index % data.introductions.length]);
      setText("[data-tagline]", data.taglines[(index + 1) % data.taglines.length]);
      document.querySelectorAll(".project-card").forEach(function (card, projectIndex) {
        var project = data.projects[projectIndex];
        var descriptions = project.descriptions && project.descriptions.length ? project.descriptions : [project.description];
        card.querySelector("[data-project-description]").textContent = descriptions[Math.floor(Math.random() * descriptions.length)];
      });
      var headline = document.querySelector(".hero-name");
      headline.classList.remove("name-refresh");
      void headline.offsetWidth;
      headline.classList.add("name-refresh");
      window.setTimeout(function () { headline.classList.remove("name-refresh"); }, 700);
    });
    document.dispatchEvent(new Event("experiencechange"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
}());
