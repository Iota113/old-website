/**
 * archive.js — Archive page module
 * ─────────────────────────────────────────────────────────────────
 * Responsibilities:
 *   1. Build the year-index sidebar links from DOM sections.
 *   2. Filter cards by media type (game / anime / show / film / book).
 *   3. Highlight the active year in the sidebar as the user scrolls.
 *   4. Update the visible item count after each filter change.
 *
 * Intentionally written as a self-contained IIFE so it can be
 * appended to (or imported alongside) the existing app.js without
 * any name collisions.
 *
 * HOW TO ADD A NEW MEDIA ITEM:
 *   In archive.html, drop a new <article class="media-card"
 *   data-type="<type>"> inside the correct .year-section. That's it.
 * ─────────────────────────────────────────────────────────────────
 */

(function ArchiveModule() {
    "use strict";

    // ── DOM references ──────────────────────────────────────────
    const yearNavList      = document.getElementById("year-nav-list");
    const filterButtons    = document.querySelectorAll(".filter-btn");
    const yearSections     = document.querySelectorAll(".year-section");
    const allCards         = document.querySelectorAll(".media-card");
    const countNumber      = document.getElementById("count-number");
    const emptyState       = document.getElementById("archive-empty");

    // Bail out cleanly if this script is loaded on a non-archive page.
    if (!yearNavList) return;


    // ── 1. BUILD YEAR SIDEBAR LINKS ─────────────────────────────
    // Reads each .year-section's data-year attribute and injects
    // anchor links into #year-nav-list — no hardcoding required.

    function buildYearNav() {
        const fragment = document.createDocumentFragment();

        yearSections.forEach((section) => {
            const year = section.dataset.year;
            if (!year) return;

            const li = document.createElement("li");
            const a  = document.createElement("a");

            a.href        = `#year-${year}`;
            a.textContent = year;
            a.dataset.year = year;

            // Smooth scroll to section
            a.addEventListener("click", (e) => {
                e.preventDefault();
                section.scrollIntoView({ behavior: "smooth", block: "start" });
            });

            li.appendChild(a);
            fragment.appendChild(li);
        });

        yearNavList.appendChild(fragment);
    }


    // ── 2. ACTIVE-YEAR HIGHLIGHTING (IntersectionObserver) ──────
    // Marks the sidebar year link that corresponds to the section
    // currently in view. Threshold 0.25 = section is 25% visible.

    function initYearObserver() {
        const yearLinks = yearNavList.querySelectorAll("a[data-year]");

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const activeYear = entry.target.dataset.year;

                    yearLinks.forEach((link) => {
                        link.classList.toggle(
                            "year-active",
                            link.dataset.year === activeYear
                        );
                    });
                });
            },
            { threshold: 0.25 }
        );

        yearSections.forEach((section) => observer.observe(section));
    }


    // ── 3. FILTER LOGIC ─────────────────────────────────────────
    // Shows/hides .media-card elements based on data-type.
    // Also hides entire .year-section wrappers if all their cards
    // are hidden (keeps headings from floating alone).

    let activeFilter = "all";

    /**
     * Apply the current filter to all cards and sections.
     * Triggers a CSS animation on cards that become visible.
     */
    function applyFilter(filter) {
        activeFilter = filter;
        let visibleCount = 0;

        allCards.forEach((card) => {
            const matches = filter === "all" || card.dataset.type === filter;

            if (matches) {
                card.removeAttribute("hidden");
                // Re-trigger entrance animation
                card.classList.remove("card-visible");
                // Force reflow so the animation replays
                void card.offsetWidth;
                card.classList.add("card-visible");
                visibleCount++;
            } else {
                card.setAttribute("hidden", "");
                card.classList.remove("card-visible");
            }
        });

        // Hide year sections that have no visible cards
        yearSections.forEach((section) => {
            const hasVisible = section.querySelector(
                ".media-card:not([hidden])"
            );
            section.style.display = hasVisible ? "" : "none";
        });

        // Update count
        updateCount(visibleCount);

        // Show/hide empty state
        if (emptyState) {
            emptyState.hidden = visibleCount > 0;
        }
    }

    /**
     * Wire up filter button click events.
     */
    function initFilters() {
        filterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                // Update active button styling
                filterButtons.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");

                applyFilter(btn.dataset.filter);
            });
        });
    }


    // ── 4. ITEM COUNT ────────────────────────────────────────────

    function updateCount(n) {
        if (!countNumber) return;
        countNumber.textContent = n;
    }


    // ── 5. INIT ──────────────────────────────────────────────────

    function init() {
        buildYearNav();
        initYearObserver();
        initFilters();

        // Set initial count to total visible cards
        applyFilter("all");
    }

    // Run after DOM is ready (script is deferred / at bottom of body)
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();


/* =============================================================
   ── MUSIC PLAYER PLACEHOLDER ─────────────────────────────────
   TODO: Uncomment and complete when ready to integrate YouTube.

   INTEGRATION STEPS:
   1. Load the YouTube IFrame API in archive.html <head>:
        <script src="https://www.youtube.com/iframe_api"></script>

   2. Uncomment the block below and supply a videoId or listId.

   3. The mount element is: document.getElementById("music-player-mount")
      Remove the .music-placeholder-text paragraph before mounting.

   ── YouTube IFrame API docs ───────────────────────────────────
   https://developers.google.com/youtube/iframe_api_reference
   ============================================================= */

/*
function onYouTubeIframeAPIReady() {
    const mount = document.getElementById("music-player-mount");
    if (!mount) return;

    // Clear placeholder text
    mount.innerHTML = '<div id="yt-player"></div>';

    window._archiveYTPlayer = new YT.Player("yt-player", {
        height: "40",
        width: "100%",
        // Replace with your playlist or video ID:
        videoId: "YOUR_VIDEO_ID",
        playerVars: {
            listType:   "playlist",
            list:       "YOUR_PLAYLIST_ID",  // or omit for single video
            autoplay:   0,
            controls:   1,
            rel:        0,
            modestbranding: 1,
        },
        events: {
            onReady: (event) => {
                // event.target.playVideo(); // auto-play if desired
            },
            onError: (event) => {
                console.warn("YouTube player error:", event.data);
            },
        },
    });
}
*/