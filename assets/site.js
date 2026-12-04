(function () {
  var root = document.documentElement;
  var toggle = document.querySelector(".theme-toggle");

  function syncToggle() {
    var dark = root.getAttribute("data-theme") === "dark";
    if (toggle) {
      toggle.setAttribute("aria-pressed", String(dark));
      toggle.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
    }
  }
  syncToggle();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("theme", next); } catch (e) {}
      syncToggle();
    });
  }

  var filters = document.querySelectorAll(".project-filter button");
  var cards = document.querySelectorAll(".project-card");
  filters.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var f = btn.getAttribute("data-filter");
      filters.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
      });
      cards.forEach(function (c) {
        c.hidden = !(f === "all" || c.getAttribute("data-status") === f);
      });
    });
  });

  var publicationList = document.querySelector(".publication-list");
  if (publicationList) {
    var publicationsByYear = {};
    Array.prototype.slice.call(publicationList.querySelectorAll(".publication")).forEach(function (publication) {
      var year = publication.querySelector(".publication-year").textContent.trim();
      if (!publicationsByYear[year]) publicationsByYear[year] = [];
      publicationsByYear[year].push(publication);
    });

    var publicationYears = Object.keys(publicationsByYear).sort(function (a, b) {
      return Number(b) - Number(a);
    });
    while (publicationList.firstChild) {
      publicationList.removeChild(publicationList.firstChild);
    }
    publicationYears.forEach(function (year, index) {
      var group = document.createElement("details");
      group.className = "publication-year-group";
      group.open = index === 0;

      var summary = document.createElement("summary");
      summary.className = "publication-year-summary";
      var label = document.createElement("span");
      label.className = "publication-group-year";
      label.textContent = year;
      var count = document.createElement("span");
      count.className = "publication-group-count";
      count.textContent = publicationsByYear[year].length + " publication" +
        (publicationsByYear[year].length === 1 ? "" : "s");
      summary.appendChild(label);
      summary.appendChild(count);
      group.appendChild(summary);

      var entries = document.createElement("div");
      entries.className = "publication-year-items";
      publicationsByYear[year].forEach(function (publication) {
        entries.appendChild(publication);
      });
      group.appendChild(entries);
      publicationList.appendChild(group);
    });
  }

  var bar = document.querySelector(".scroll-progress");
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? window.scrollY / h : 0) + ")";
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var targets = document.querySelectorAll(
    ".section-heading, .about-copy, .education-card, .recognition, .research-card, .project-card, .publication, .cv-highlights > div, .cv-group, .contact-wrap > div"
  );
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  root.classList.add("js-reveal");
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  targets.forEach(function (t, i) {
    t.classList.add("reveal");
    t.style.transitionDelay = (i % 3) * 80 + "ms";
    io.observe(t);
  });
})();
