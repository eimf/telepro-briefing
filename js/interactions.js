/* ============================================================
   Telepro WMS — Briefing · interactions.js
   Injects data-driven content (feature cards, stack badges),
   wires hover/click micro-interactions, doc triggers, and the
   motion toggle. Exposes window.TeleproInteract.
   ============================================================ */
(function () {
    "use strict";

    var hasAnime = typeof window.anime === "function";

    // Feature data — each maps to a documentation section for "read more".
    var FEATURES = [
        {
            icon: "📥",
            title: "Receive & auto-barcode",
            desc: "Enter an item and get a unique Code 128 barcode plus a printable label.",
            doc: "features-benefits",
        },
        {
            icon: "📷",
            title: "Scan: camera or manual",
            desc: "Scan with the device camera or type it — both feed the same field. The camera lib loads only on demand.",
            doc: "features-benefits",
        },
        {
            icon: "🗺️",
            title: "Interactive map",
            desc: "Search an item and its bin lights up and pulses on the Alpha–Echo floor plan.",
            doc: "use-cases",
        },
        {
            icon: "🧰",
            title: "Jobs: stage & dispatch",
            desc: "Scan items to staging, unstage mistakes, then close out & dispatch — stock leaves inventory automatically.",
            doc: "api-reference",
        },
        {
            icon: "🚧",
            title: "Damaged segregation",
            desc: "Scan bad stock into the damaged bin; it drops out of normal inventory and into a review list.",
            doc: "features-benefits",
        },
        {
            icon: "🚦",
            title: "Inventory aging",
            desc: "Live color-coding: green fresh, yellow at 3 months, red at 6 — shared by client and server.",
            doc: "database-schema",
        },
    ];

    var STACK = [
        { name: "React", v: "18.3" },
        { name: "TypeScript", v: "5.5" },
        { name: "Redux Toolkit", v: "2.2" },
        { name: "Vite", v: "5.4" },
        { name: "Tailwind", v: "3.4" },
        { name: "NestJS", v: "10.4" },
        { name: "Prisma", v: "5.20" },
        { name: "PostgreSQL", v: "" },
        { name: "JWT", v: "" },
        { name: "jsbarcode", v: "3.11" },
        { name: "ZXing", v: "" },
    ];

    function injectFeatures() {
        var grid = document.getElementById("featureGrid");
        if (!grid) return;
        grid.innerHTML = "";
        FEATURES.forEach(function (f) {
            var card = document.createElement("article");
            card.className = "feature-card";
            card.setAttribute("data-doc", f.doc);
            card.setAttribute("tabindex", "0");
            card.setAttribute("role", "button");
            card.setAttribute("aria-label", f.title + " — read more");
            card.innerHTML =
                '<span class="feature-icon" aria-hidden="true">' +
                f.icon +
                "</span>" +
                "<h3>" +
                f.title +
                "</h3>" +
                "<p>" +
                f.desc +
                "</p>" +
                '<span class="feature-more">Read the docs →</span>';
            grid.appendChild(card);
        });
    }

    function injectBadges() {
        var wrap = document.getElementById("stackBadges");
        if (!wrap) return;
        wrap.innerHTML = "";
        STACK.forEach(function (s) {
            var b = document.createElement("span");
            b.className = "badge";
            b.innerHTML = s.name + (s.v ? "<span>" + s.v + "</span>" : "");
            wrap.appendChild(b);
        });
    }

    /* ---------- Card hover pop (elastic) ---------- */
    function wireCardHover() {
        if (!hasAnime) return;
        var cards = document.querySelectorAll(".feature-card, .case-card");
        cards.forEach(function (card) {
            card.addEventListener("mouseenter", function () {
                if (document.documentElement.classList.contains("anim-off"))
                    return;
                window.anime.remove(card);
                window.anime({
                    targets: card,
                    scale: 1.04,
                    translateY: -6,
                    duration: 600,
                    easing: "easeOutElastic(1, .6)",
                });
            });
            card.addEventListener("mouseleave", function () {
                if (document.documentElement.classList.contains("anim-off"))
                    return;
                window.anime.remove(card);
                window.anime({
                    targets: card,
                    scale: 1,
                    translateY: 0,
                    duration: 500,
                    easing: "easeOutQuad",
                });
            });
        });
    }

    /* ---------- Doc triggers (event delegation) ---------- */
    function wireDocTriggers() {
        document.addEventListener("click", function (e) {
            // Open the styled documentation index.
            var indexTrigger = e.target.closest("[data-doc-index]");
            if (indexTrigger) {
                e.preventDefault();
                if (window.TeleproDocs && window.TeleproDocs.openIndex) {
                    window.TeleproDocs.openIndex();
                }
                return;
            }
            // Open a single doc.
            var trigger = e.target.closest("[data-doc]");
            if (!trigger) return;
            var key = trigger.getAttribute("data-doc");
            if (window.TeleproDocs && window.TeleproDocs.has(key)) {
                e.preventDefault();
                window.TeleproDocs.open(key);
            }
        });
        // Keyboard support for feature cards (Enter / Space).
        document.addEventListener("keydown", function (e) {
            if (e.key !== "Enter" && e.key !== " ") return;
            var card = e.target.closest(".feature-card[data-doc]");
            if (!card) return;
            e.preventDefault();
            var key = card.getAttribute("data-doc");
            if (window.TeleproDocs && window.TeleproDocs.has(key)) {
                window.TeleproDocs.open(key);
            }
        });
    }

    /* ---------- Architecture node pulse on hover ---------- */
    function wireArchNodes() {
        if (!hasAnime) return;
        var nodes = document.querySelectorAll(".arch-node");
        nodes.forEach(function (node) {
            var rect = node.querySelector("rect");
            if (!rect) return;
            node.addEventListener("mouseenter", function () {
                if (document.documentElement.classList.contains("anim-off"))
                    return;
                window.anime({
                    targets: rect,
                    opacity: [1, 0.75, 1],
                    duration: 700,
                    easing: "easeInOutSine",
                });
            });
        });
    }

    /* ---------- Motion toggle ---------- */
    function wireMotionToggle() {
        var btn = document.getElementById("motionToggle");
        if (!btn) return;

        var stored = null;
        try {
            stored = localStorage.getItem("telepro_motion");
        } catch (e) {}
        var prefersReduced =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        // Default: motion ON, unless stored says off or OS prefers reduced.
        var off = stored === "off" || (stored === null && prefersReduced);
        applyMotion(off, btn);

        btn.addEventListener("click", function () {
            off = !document.documentElement.classList.contains("anim-off");
            applyMotion(off, btn);
            try {
                localStorage.setItem("telepro_motion", off ? "off" : "on");
            } catch (e) {}
        });
    }

    function applyMotion(off, btn) {
        document.documentElement.classList.toggle("anim-off", off);
        btn.setAttribute("aria-pressed", String(off));
        var label = btn.querySelector(".motion-toggle-label");
        if (label) label.textContent = off ? "Motion off" : "Motion";
    }

    function init() {
        injectFeatures();
        injectBadges();
        wireCardHover();
        wireDocTriggers();
        wireArchNodes();
        wireMotionToggle();
    }

    window.TeleproInteract = {
        init: init,
        injectFeatures: injectFeatures,
        injectBadges: injectBadges,
    };
})();
