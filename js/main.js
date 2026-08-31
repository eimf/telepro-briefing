/* ============================================================
   Telepro WMS — Briefing · main.js
   Orchestrates the page: boots interactions + animations,
   scroll progress, top-bar state, active section tracking
   (nav + dots), smooth scrolling, and modal close wiring.
   Runs last (after content-loader, animations, interactions).
   ============================================================ */
(function () {
  "use strict";

  function boot() {
    // 1) Inject data-driven content and wire interactions FIRST, so the
    //    feature cards exist before the IntersectionObserver starts watching.
    if (window.TeleproInteract) window.TeleproInteract.init();

    // 2) Kick off animations (hero timeline + scroll reveals).
    if (window.TeleproAnim) window.TeleproAnim.init();

    // 3) Page chrome.
    initScrollProgress();
    initTopbar();
    initActiveSection();
    initSmoothScroll();
    initModal();
  }

  /* ---------- Scroll progress + top-bar background ---------- */
  var progressEl, topbarEl, ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop;
      var height = doc.scrollHeight - doc.clientHeight;
      var pct = height > 0 ? (scrollTop / height) * 100 : 0;
      if (progressEl) progressEl.style.width = pct + "%";
      if (topbarEl) topbarEl.classList.toggle("scrolled", scrollTop > 40);
      ticking = false;
    });
  }

  function initScrollProgress() {
    progressEl = document.getElementById("scrollProgress");
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  function initTopbar() {
    topbarEl = document.getElementById("topbar");
  }

  /* ---------- Active section (dots + nav links) ---------- */
  function initActiveSection() {
    var sections = Array.prototype.slice.call(document.querySelectorAll(".section"));
    if (!("IntersectionObserver" in window)) return;

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var id = entry.target.id;
          setActive("[data-dot]", "data-dot", id);
          setActive("[data-nav]", "data-nav", id);
        });
      },
      { threshold: 0.5 }
    );
    sections.forEach(function (s) { io.observe(s); });
  }

  function setActive(selector, attr, id) {
    document.querySelectorAll(selector).forEach(function (el) {
      el.classList.toggle("active", el.getAttribute(attr) === id);
    });
  }

  /* ---------- Smooth scroll for in-page anchors ---------- */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        if (id === "#" || id.length < 2) return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        target.scrollIntoView({
          behavior: prefersReduced() ? "auto" : "smooth",
          block: "start"
        });
      });
    });
  }

  function prefersReduced() {
    if (document.documentElement.classList.contains("anim-off")) return true;
    return (
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /* ---------- Modal close wiring ---------- */
  function initModal() {
    var modal = document.getElementById("docModal");
    if (!modal) return;
    var closeBtn = document.getElementById("docModalClose");

    if (closeBtn) {
      closeBtn.addEventListener("click", function () {
        if (window.TeleproDocs) window.TeleproDocs.close();
      });
    }
    modal.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", function () {
        if (window.TeleproDocs) window.TeleproDocs.close();
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden && window.TeleproDocs) {
        window.TeleproDocs.close();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
