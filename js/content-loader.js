/* ============================================================
   Telepro WMS — Briefing · content-loader.js
   Loads markdown docs and renders them into the modal, so the
   presentation is a gateway into the real documentation.
   Exposes window.TeleproDocs.
   ============================================================ */
(function () {
    "use strict";

    // Maps a doc key -> { path, title }. Docs are self-contained inside the
    // briefing at /briefing/content/, so the folder is portable on its own.
    var DOC_MAP = {
        // technical
        architecture: {
            path: "content/technical/architecture.md",
            title: "Architecture",
        },
        "api-reference": {
            path: "content/technical/api-reference.md",
            title: "API Reference",
        },
        "database-schema": {
            path: "content/technical/database-schema.md",
            title: "Database Schema",
        },
        "deployment-guide": {
            path: "content/technical/deployment-guide.md",
            title: "Deployment Guide",
        },
        "performance-optimization": {
            path: "content/technical/performance-optimization.md",
            title: "Performance",
        },
        "implementation-roadmap": {
            path: "content/technical/implementation-roadmap.md",
            title: "Roadmap",
        },
        // non-technical
        overview: {
            path: "content/non-technical/overview.md",
            title: "Overview",
        },
        "use-cases": {
            path: "content/non-technical/use-cases.md",
            title: "Use Cases",
        },
        "features-benefits": {
            path: "content/non-technical/features-benefits.md",
            title: "Features & Benefits",
        },
        "getting-started": {
            path: "content/non-technical/getting-started.md",
            title: "Getting Started",
        },
        faq: { path: "content/non-technical/faq.md", title: "FAQ" },
    };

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

    async function fetchDoc(key) {
        var entry = DOC_MAP[key];
        if (!entry) throw new Error("Unknown doc: " + key);
        if (cache[key]) return cache[key];

        var res = await fetch(entry.path);
        if (!res.ok) throw new Error("HTTP " + res.status);
        var text = await res.text();
        cache[key] = text;
        return text;
    }

    async function open(key) {
        var refs = getRefs();
        var entry = DOC_MAP[key];
        if (!refs.modal || !entry) return;

        refs.title.textContent = entry.title;
        refs.body.innerHTML = '<p class="modal-loading">Loading…</p>';
        refs.modal.hidden = false;
        document.body.style.overflow = "hidden";

        // Animate the panel in (guarded — animations may be disabled).
        if (window.TeleproAnim && window.TeleproAnim.animateModalIn) {
            window.TeleproAnim.animateModalIn(
                refs.modal.querySelector(".modal-panel"),
            );
        }

        try {
            var md = await fetchDoc(key);
            refs.body.innerHTML = render(md);
            refs.body.scrollTop = 0;
            // Intercept internal .md links so they open in the modal too.
            wireInternalLinks(refs.body);
        } catch (err) {
            refs.body.innerHTML =
                '<p class="modal-loading">Could not load this document.</p>' +
                '<p style="color:var(--slate-400);font-size:.85rem">' +
                "Tip: open the briefing over HTTP (a local server), not via file://, " +
                "so the browser is allowed to fetch the markdown files.</p>" +
                '<p><a href="' +
                entry.path +
                '" style="color:var(--brand-400)">' +
                "Open the raw document →</a></p>";
        }
    }

    function close() {
        var refs = getRefs();
        if (!refs.modal) return;
        refs.modal.hidden = true;
        document.body.style.overflow = "";
    }

    // Rewrite links like ./technical/architecture.md or ../docs/... to open in
    // the modal when they map to a known doc; otherwise leave them alone.
    function wireInternalLinks(container) {
        var links = container.querySelectorAll('a[href$=".md"]');
        links.forEach(function (a) {
            var href = a.getAttribute("href") || "";
            var match = href.match(/([a-z-]+)\.md(?:#.*)?$/i);
            if (match && DOC_MAP[match[1]]) {
                var key = match[1];
                a.addEventListener("click", function (e) {
                    e.preventDefault();
                    open(key);
                });
            }
        });
    }

    window.TeleproDocs = {
        open: open,
        close: close,
        has: function (key) {
            return !!DOC_MAP[key];
        },
        map: DOC_MAP,
    };
})();
