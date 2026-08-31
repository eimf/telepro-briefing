/* ============================================================
   Telepro WMS — Briefing · content-loader.js
   Loads markdown docs and renders them into the modal, so the
   presentation is a gateway into the real documentation. Also
   renders a styled documentation index (card grid) in the modal.
   Exposes window.TeleproDocs.
   ============================================================ */
(function () {
    "use strict";

    // Doc catalog. Each entry: layer, path, title, blurb, icon.
    // Docs are self-contained inside the briefing at /briefing/content/,
    // so the folder is portable on its own.
    var DOCS = {
        // technical
        architecture: {
            layer: "technical",
            path: "content/technical/architecture.md",
            title: "Architecture",
            icon: "🏗️",
            blurb: "System overview, stack, modules, data flow, and scaling.",
        },
        "api-reference": {
            layer: "technical",
            path: "content/technical/api-reference.md",
            title: "API Reference",
            icon: "🔌",
            blurb: "Every endpoint, auth, DTOs, responses, and errors.",
        },
        "database-schema": {
            layer: "technical",
            path: "content/technical/database-schema.md",
            title: "Database Schema",
            icon: "🗄️",
            blurb: "Models, enums, relationships, indexes, migrations.",
        },
        "deployment-guide": {
            layer: "technical",
            path: "content/technical/deployment-guide.md",
            title: "Deployment Guide",
            icon: "🚀",
            blurb: "Local setup, env vars, Docker, Railway, seeding, CI/CD.",
        },
        "performance-optimization": {
            layer: "technical",
            path: "content/technical/performance-optimization.md",
            title: "Performance",
            icon: "⚡",
            blurb: "Query patterns, code splitting, caching, bottlenecks.",
        },
        "implementation-roadmap": {
            layer: "technical",
            path: "content/technical/implementation-roadmap.md",
            title: "Roadmap",
            icon: "🗺️",
            blurb: "What's shipped today and what's coming next.",
        },
        // non-technical
        overview: {
            layer: "non-technical",
            path: "content/non-technical/overview.md",
            title: "Overview",
            icon: "📖",
            blurb: "What it is, the problem, the solution, who it's for.",
        },
        "use-cases": {
            layer: "non-technical",
            path: "content/non-technical/use-cases.md",
            title: "Use Cases",
            icon: "📦",
            blurb: "Real-world warehouse scenarios and the value they add.",
        },
        "features-benefits": {
            layer: "non-technical",
            path: "content/non-technical/features-benefits.md",
            title: "Features & Benefits",
            icon: "✨",
            blurb: "Every feature, plainly explained.",
        },
        "getting-started": {
            layer: "non-technical",
            path: "content/non-technical/getting-started.md",
            title: "Getting Started",
            icon: "🏁",
            blurb: "Quick start and a step-by-step tutorial.",
        },
        faq: {
            layer: "non-technical",
            path: "content/non-technical/faq.md",
            title: "FAQ",
            icon: "💬",
            blurb: "Common questions and troubleshooting.",
        },
    };

    // Kept as `map`/`has` for backwards compatibility with other scripts.
    var DOC_MAP = DOCS;

    var cache = {};

    function getRefs() {
        return {
            modal: document.getElementById("docModal"),
            body: document.getElementById("docModalBody"),
            title: document.getElementById("docModalTitle"),
        };
    }

    function render(markdown) {
        if (window.marked && typeof window.marked.parse === "function") {
            return window.marked.parse(markdown);
        }
        // Fallback: escape and show as preformatted text if marked failed to load.
        var div = document.createElement("div");
        div.textContent = markdown;
        return "<pre>" + div.innerHTML + "</pre>";
    }

    function escapeHtml(s) {
        var div = document.createElement("div");
        div.textContent = s;
        return div.innerHTML;
    }

    async function fetchDoc(key) {
        var entry = DOCS[key];
        if (!entry) throw new Error("Unknown doc: " + key);
        if (cache[key]) return cache[key];

        var res = await fetch(entry.path);
        if (!res.ok) throw new Error("HTTP " + res.status);
        var text = await res.text();
        cache[key] = text;
        return text;
    }

    function showModal(refs) {
        refs.modal.hidden = false;
        document.body.style.overflow = "hidden";
        if (window.TeleproAnim && window.TeleproAnim.animateModalIn) {
            window.TeleproAnim.animateModalIn(
                refs.modal.querySelector(".modal-panel"),
            );
        }
    }

    /* ---------- Styled documentation index (card grid) ---------- */
    function openIndex() {
        var refs = getRefs();
        if (!refs.modal) return;

        refs.title.textContent = "Documentation";

        var groups = [
            {
                key: "technical",
                label: "Technical",
                hint: "For engineers, integrators, and operators",
            },
            {
                key: "non-technical",
                label: "Non-technical",
                hint: "For stakeholders and new users",
            },
        ];

        var html = '<div class="doc-index">';
        groups.forEach(function (g) {
            html +=
                '<section class="doc-group">' +
                '<header class="doc-group-head"><h4>' +
                g.label +
                "</h4><span>" +
                g.hint +
                "</span></header>" +
                '<div class="doc-cards">';
            Object.keys(DOCS).forEach(function (key) {
                var d = DOCS[key];
                if (d.layer !== g.key) return;
                html +=
                    '<button class="doc-card" data-doc-open="' +
                    key +
                    '">' +
                    '<span class="doc-card-icon" aria-hidden="true">' +
                    d.icon +
                    "</span>" +
                    '<span class="doc-card-title">' +
                    escapeHtml(d.title) +
                    "</span>" +
                    '<span class="doc-card-blurb">' +
                    escapeHtml(d.blurb) +
                    "</span>" +
                    "</button>";
            });
            html += "</div></section>";
        });
        html += "</div>";

        refs.body.innerHTML = html;
        refs.body.scrollTop = 0;
        showModal(refs);

        // Wire the cards to open their doc (with a back link to the index).
        refs.body.querySelectorAll("[data-doc-open]").forEach(function (card) {
            card.addEventListener("click", function () {
                open(card.getAttribute("data-doc-open"), { fromIndex: true });
            });
        });

        // Subtle stagger-in for the cards.
        animateCards(refs.body.querySelectorAll(".doc-card"));
    }

    function animateCards(nodes) {
        if (!nodes.length) return;
        var arr = Array.prototype.slice.call(nodes);
        if (
            typeof window.anime === "function" &&
            !document.documentElement.classList.contains("anim-off")
        ) {
            window.anime({
                targets: arr,
                opacity: [0, 1],
                translateY: [14, 0],
                duration: 420,
                delay: window.anime.stagger(45),
                easing: "easeOutExpo",
            });
        } else {
            arr.forEach(function (n) {
                n.style.opacity = 1;
            });
        }
    }

    /* ---------- Open a single doc ---------- */
    async function open(key, opts) {
        opts = opts || {};
        var refs = getRefs();
        var entry = DOCS[key];
        if (!refs.modal || !entry) return;

        refs.title.textContent = entry.title;

        var backBar = opts.fromIndex
            ? '<button class="doc-back" id="docBack" type="button">← All documentation</button>'
            : "";
        refs.body.innerHTML = backBar + '<p class="modal-loading">Loading…</p>';
        showModal(refs);

        try {
            var md = await fetchDoc(key);
            refs.body.innerHTML = backBar + render(md);
            refs.body.scrollTop = 0;
            wireInternalLinks(refs.body);
            var back = document.getElementById("docBack");
            if (back) back.addEventListener("click", openIndex);
        } catch (err) {
            refs.body.innerHTML =
                backBar +
                '<p class="modal-loading">Could not load this document.</p>' +
                '<p style="color:var(--slate-400);font-size:.85rem">' +
                "Tip: open the briefing over HTTP (a local server), not via file://, " +
                "so the browser is allowed to fetch the markdown files.</p>" +
                '<p><a href="' +
                entry.path +
                '" style="color:var(--brand-400)">' +
                "Open the raw document →</a></p>";
            var back2 = document.getElementById("docBack");
            if (back2) back2.addEventListener("click", openIndex);
        }
    }

    function close() {
        var refs = getRefs();
        if (!refs.modal) return;
        refs.modal.hidden = true;
        document.body.style.overflow = "";
    }

    // Rewrite links like ./technical/architecture.md to open in the modal when
    // they map to a known doc; otherwise leave them alone.
    function wireInternalLinks(container) {
        var links = container.querySelectorAll('a[href$=".md"]');
        links.forEach(function (a) {
            var href = a.getAttribute("href") || "";
            // The index README points at ../index.html etc — ignore those.
            var match = href.match(/([a-z-]+)\.md(?:#.*)?$/i);
            if (match && DOCS[match[1]]) {
                var key = match[1];
                a.addEventListener("click", function (e) {
                    e.preventDefault();
                    open(key, { fromIndex: true });
                });
            }
        });
    }

    window.TeleproDocs = {
        open: open,
        openIndex: openIndex,
        close: close,
        has: function (key) {
            return !!DOCS[key];
        },
        map: DOC_MAP,
    };
})();
