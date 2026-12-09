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

  function citationFor(publication) {
    var year = publication.querySelector(".publication-year").textContent.trim();
    var title = publication.querySelector("h3").textContent.trim();
    var parts = publication.querySelector("p").textContent.split(" · ").map(function (s) { return s.trim(); });
    var coauthors = "";
    var venue = [];
    parts.forEach(function (p) {
      if (/^with /.test(p)) coauthors = p.replace(/^with /, "");
      else venue.push(p);
    });
    var text = "Munoth, N." + (coauthors ? ", " + coauthors : "") + " (" + year + "). " + title + ". " + venue.join(", ").replace(/^In /, "In ") + ".";
    return text.replace(/\.\.$/, ".");
  }

  document.querySelectorAll(".publication").forEach(function (publication) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "cite-button";
    button.textContent = "Cite this";
    button.addEventListener("click", function () {
      var text = citationFor(publication);
      function done() {
        button.textContent = "Copied ✓";
        setTimeout(function () { button.textContent = "Cite this"; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy citation:", text); });
      } else {
        window.prompt("Copy citation:", text);
      }
    });
    publication.appendChild(button);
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
    var timeline = document.createElement("ol");
    timeline.className = "pub-timeline";
    timeline.setAttribute("aria-label", "Publication timeline");
    var maxCount = Math.max.apply(null, publicationYears.map(function (y) { return publicationsByYear[y].length; }));
    publicationList.parentNode.insertBefore(timeline, publicationList);

    publicationYears.forEach(function (year, index) {
      var group = document.createElement("details");
      group.className = "publication-year-group";
      group.open = index === 0;

      var node = document.createElement("li");
      var link = document.createElement("button");
      link.type = "button";
      link.className = "pub-timeline-node";
      link.innerHTML = '<span class="pub-timeline-bar" style="height:' + (14 + 46 * publicationsByYear[year].length / maxCount) + 'px"></span><strong>' + year + '</strong><span>' + publicationsByYear[year].length + '</span>';
      link.addEventListener("click", function () {
        group.open = true;
        group.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      node.appendChild(link);
      timeline.appendChild(node);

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

  var mapEl = document.getElementById("research-map");
  if (mapEl && window.L) {
    var map = L.map(mapEl, { scrollWheelZoom: false, zoomSnap: 0.25 });
    map.fitBounds([[6.5, 68], [37.5, 97.5]]);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", {
      maxZoom: 12,
      attribution: "Tiles &copy; Esri, HERE, Garmin, FAO, NOAA, USGS, OpenStreetMap contributors"
    }).addTo(map);

    var narmada = [[22.67, 81.75], [23.13, 79.95], [22.75, 77.72], [22.24, 76.15], [22.18, 75.59], [21.7, 72.99], [21.65, 72.55]];
    L.polyline(narmada, { color: "#2b7de9", weight: 4, className: "river-line" })
      .bindTooltip("River Narmada").addTo(map);

    [
      ["Bhopal", 23.26, 77.41, "Home base; Shahpura Lake, urban lakes research"],
      ["Ujjain", 23.18, 75.78, "Mahakaal Temple design principles (IKS)"],
      ["Omkareshwar", 22.24, 76.15, "Narmada sacred geography and heritage"],
      ["Jaipur", 26.91, 75.79, "15-minute neighbourhood study"],
      ["Bengaluru", 12.97, 77.59, "Urban green spaces mapping"],
      ["Kanpur", 26.45, 80.35, "Urban wastewater and water quality awareness"],
      ["Roorkee", 29.87, 77.89, "PhD, IIT Roorkee"]
    ].forEach(function (p, i) {
      var icon = L.divIcon({
        className: "map-pulse",
        html: '<span style="animation-delay:' + i * 0.25 + 's"></span>',
        iconSize: [18, 18]
      });
      L.marker([p[1], p[2]], { icon: icon, title: p[0] })
        .bindPopup("<strong>" + p[0] + "</strong><br>" + p[3]).addTo(map);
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
