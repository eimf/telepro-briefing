/* ============================================================
   Telepro WMS — Briefing · animations.js
   anime.js-powered motion: split-text hero, typewriter,
   scroll-triggered reveals (IntersectionObserver), counters,
   SVG stroke draw, and parallax. Exposes window.TeleproAnim.
   All entry points are guarded so nothing throws if anime.js
   is missing or motion is disabled.
   ============================================================ */
(function () {
  "use strict";

  var hasAnime = typeof window.anime === "function";

  function motionOff() {
    return document.documentElement.classList.contains("anim-off");
  }

  function active() {
    return hasAnime && !motionOff();
  }

  /* ---------- Split hero title into animatable chars ---------- */
  function splitText() {
    var el = document.querySelector("[data-splittext]");
    if (!el || el.dataset.split === "done") return;
    var text = el.textContent.trim();
    el.textContent = "";
    text.split("").forEach(function (ch) {
      var span = document.createElement("span");
      span.className = "char";
      span.textContent = ch === " " ? "\u00A0" : ch;
      el.appendChild(span);
    });
    el.dataset.split = "done";
    el.style.opacity = 1;
  }

  function playHero() {
    splitText();
    if (!active()) {
      // Reveal statically.
      document.querySelectorAll("#hero [data-anim]").forEach(function (n) {
        n.style.opacity = 1;
      });
      startTypewriter(true);
      return;
    }
    var tl = window.anime.timeline({ easing: "easeOutExpo" });
    tl.add({
      targets: "#hero .char",
      opacity: [0, 1],
      translateY: [60, 0],
      rotateZ: [8, 0],
      duration: 750,
      delay: window.anime.stagger(38)
    }).add(
      {
        targets: "#hero [data-anim]",
        opacity: [0, 1],
        translateY: [24, 0],
        duration: 620,
        delay: window.anime.stagger(120)
      },
      "-=350"
    );
    startTypewriter(false);
  }

  /* ---------- Typewriter tagline ---------- */
  function startTypewriter(instant) {
    var el = document.getElementById("heroTypewriter");
    if (!el) return;
    var full = el.getAttribute("data-typewriter") || "";
    if (instant) {
      el.textContent = full;
      return;
    }
    el.textContent = "";
    var i = 0;
    var delay = 900; // let the title land first
    setTimeout(function tick() {
      el.textContent = full.slice(0, i);
      i++;
      if (i <= full.length) setTimeout(tick, 42);
    }, delay);
  }

  /* ---------- Generic reveal for a group of elements ---------- */
  function reveal(nodes, opts) {
    opts = opts || {};
    if (!nodes.length) return;
    if (!active()) {
      nodes.forEach(function (n) {
        n.style.opacity = 1;
        n.style.transform = "none";
      });
      return;
    }
    window.anime({
      targets: nodes,
      opacity: [0, 1],
      translateY: opts.axis === "x" ? 0 : [opts.dist || 40, 0],
      translateX: opts.axis === "x" ? [opts.dist || -40, 0] : 0,
      scale: opts.pop ? [0.85, 1] : [1, 1],
      duration: opts.duration || 640,
      delay: window.anime.stagger(opts.stagger || 90),
      easing: opts.pop ? "easeOutElastic(1, .7)" : "easeOutExpo"
    });
  }

  function revealSection(section) {
    if (section.dataset.revealed === "true") return;
    section.dataset.revealed = "true";

    var id = section.getAttribute("data-section");

    // Fade-up items
    reveal(qsa("[data-anim='fade-up']", section), { dist: 30 });
    // Slide-left items (pain points, milestones)
    reveal(qsa("[data-anim='slide-left']", section), { axis: "x", dist: 50, stagger: 110 });
    // Pop items (flow steps)
    reveal(qsa("[data-anim='pop']", section), { pop: true, stagger: 120 });

    // Card grids
    reveal(qsa(".feature-card", section), { dist: 40, stagger: 80 });
    reveal(qsa(".case-card", section), { dist: 40, stagger: 90 });
    reveal(qsa(".metric", section), { pop: true, stagger: 80 });

    if (id === "architecture") {
      drawArchLines();
      runCounters(section);
    }
  }

  /* ---------- Counters ---------- */
  function runCounters(scope) {
    var counters = qsa(".counter", scope);
    counters.forEach(function (el) {
      var to = parseInt(el.getAttribute("data-count-to"), 10) || 0;
      if (!active()) {
        el.textContent = to;
        return;
      }
      var obj = { v: 0 };
      window.anime({
        targets: obj,
        v: to,
        round: 1,
        duration: 1600,
        easing: "easeOutCubic",
        update: function () {
          el.textContent = obj.v;
        }
      });
    });
  }

  /* ---------- SVG stroke draw for architecture connectors ---------- */
  function drawArchLines() {
    var lines = qsa(".arch-line");
    if (!lines.length) return;
    if (!active()) return;
    window.anime({
      targets: ".arch-line",
      strokeDashoffset: [window.anime.setDashoffset, 0],
      easing: "easeInOutQuart",
      duration: 900,
      delay: window.anime.stagger(180)
    });
  }

  /* ---------- Parallax on hero orbs ---------- */
  function initParallax() {
    if (!active()) return;
    var orbs = qsa(".orb");
    if (!orbs.length) return;
    window.addEventListener(
      "mousemove",
      function (e) {
        if (motionOff()) return;
        var cx = e.clientX / window.innerWidth - 0.5;
        var cy = e.clientY / window.innerHeight - 0.5;
        orbs.forEach(function (orb, i) {
          var depth = (i + 1) * 18;
          orb.style.transform =
            "translate(" + cx * depth + "px," + cy * depth + "px)";
        });
      },
      { passive: true }
    );
  }

  /* ---------- Modal panel intro ---------- */
  function animateModalIn(panel) {
    if (!panel || !active()) return;
    window.anime({
      targets: panel,
      opacity: [0, 1],
      translateY: [24, 0],
      scale: [0.97, 1],
      duration: 420,
      easing: "easeOutExpo"
    });
  }

  /* ---------- IntersectionObserver wiring ---------- */
  function observeSections() {
    var sections = qsa(".section");
    if (!("IntersectionObserver" in window)) {
      sections.forEach(revealSection);
      return;
    }
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            revealSection(entry.target);
          }
        });
      },
      { threshold: 0.18 }
    );
    sections.forEach(function (s) {
      if (s.id === "hero") return; // hero handled explicitly
      io.observe(s);
    });
  }

  /* ---------- helpers ---------- */
  function qsa(sel, scope) {
    return Array.prototype.slice.call((scope || document).querySelectorAll(sel));
  }

  function init() {
    playHero();
    observeSections();
    initParallax();
  }

  window.TeleproAnim = {
    init: init,
    revealSection: revealSection,
    runCounters: runCounters,
    animateModalIn: animateModalIn,
    active: active
  };
})();
