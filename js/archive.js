/**
 * archive.js — Supabase Integrated Archive Module
 */

(async function ArchiveModule() {
    "use strict";

    // ── SUPABASE CONFIGURATION ──────────────────────────────────
    const SUPABASE_URL = 'https://afkwopzcweiyxirzwzvj.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFma3dvcHpjd2VpeXhpcnp3enZqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzcwMTczMDcsImV4cCI6MjA5MjU5MzMwN30.CoEM7NTCer_HLkKBKXqM8bGs7yLkOkhmyExazu29L1w';
    const BUCKET_URL = `${SUPABASE_URL}/storage/v1/object/public/archive-images/`;

    // Initialize client
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    // ── DOM REFERENCES ──────────────────────────────────────────
    const yearNavList      = document.getElementById("year-nav-list");
    const filterButtons    = document.querySelectorAll(".filter-btn");
    const mainContainer    = document.getElementById("archive-main");
    const countNumber      = document.getElementById("count-number");
    const emptyState       = document.getElementById("archive-empty");

    if (!yearNavList) return;

    const filterContainer = document.getElementById("dynamic-filter-container");

    // ── 1. FETCH & RENDER DATA ──────────────────────────────────
    async function fetchAndRenderData() {
        const { data, error } = await supabase
            .from('archive_media')
            .select('*')
            .order('year', { ascending: false })
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching archive data:", error);
            return;
        }

        // --- NEW: Extract unique types and build filter buttons ---
        const uniqueTypes = [...new Set(data.map(item => item.type.toLowerCase()))].sort();
        
        const filterFragment = document.createDocumentFragment();
        
        // Always add the "All" button first
        const allBtn = document.createElement('button');
        allBtn.className = 'filter-btn active';
        allBtn.dataset.filter = 'all';
        allBtn.textContent = 'All';
        filterFragment.appendChild(allBtn);

        // Generate buttons for types present in the database
        uniqueTypes.forEach(type => {
            const btn = document.createElement('button');
            btn.className = 'filter-btn';
            btn.dataset.filter = type;
            // Capitalize the first letter for display
            btn.textContent = type.charAt(0).toUpperCase() + type.slice(1);
            filterFragment.appendChild(btn);
        });

        filterContainer.appendChild(filterFragment);
        // ----------------------------------------------------------

        // Group data by year
        const groupedData = data.reduce((acc, item) => {
            if (!acc[item.year]) acc[item.year] = [];
            acc[item.year].push(item);
            return acc;
        }, {});

        // Build DOM structure for the gallery
        const fragment = document.createDocumentFragment();
        const years = Object.keys(groupedData).sort((a, b) => b - a);

        years.forEach(year => {
            const displayYear = year === "0" ? "Legacy" : year;

            const section = document.createElement('section');
            section.className = 'year-section reveal';
            section.id = `year-${year}`;
            section.dataset.year = year;

            section.innerHTML = `
                <div class="year-header">
                    <h2 class="year-label">${displayYear}</h2>
                    <div class="year-line" aria-hidden="true"></div>
                </div>
                <div class="media-grid"></div>
            `;

            const grid = section.querySelector('.media-grid');

            // Populate Cards
            groupedData[year].forEach(item => {
                const imgUrl = `${BUCKET_URL}${item.image_filename}`;
                // Normalize type to lowercase for the data attribute to match the filter
                const normalizedType = item.type.toLowerCase();
                
                const cardHTML = `
                    <article class="media-card" data-type="${normalizedType}">
                        <div class="card-image-wrap">
                            <img src="${imgUrl}" alt="${item.title}" loading="lazy" width="300" height="400" />
                            <div class="card-overlay">
                                <span class="card-title">${item.title}</span>
                                <span class="card-meta">${item.type} · ${item.displayYear}</span>
                            </div>
                        </div>
                        <span class="card-type-badge">${item.type}</span>
                    </article>
                `;
                grid.insertAdjacentHTML('beforeend', cardHTML);
            });

            fragment.appendChild(section);
        });

        mainContainer.insertBefore(fragment, emptyState);

        // Re-initialize logic now that buttons and cards exist
        initDynamicLogic();
    }

    // ── 2. INITIALIZE DYNAMIC LOGIC ─────────────────────────────
    function initDynamicLogic() {
        const yearSections = document.querySelectorAll(".year-section");
        const allCards = document.querySelectorAll(".media-card");
        // Re-query the filter buttons now that they exist in the DOM
        const dynamicFilterButtons = document.querySelectorAll(".filter-btn");

        // Build Sidebar Links
        const navFragment = document.createDocumentFragment();
        yearSections.forEach((section) => {
            const year = section.dataset.year;
            const displayYear = year === "0" ? "Legacy" : year;
            const li = document.createElement("li");
            const a  = document.createElement("a");

            a.href = `#year-${year}`;
            a.textContent = displayYear;
            a.dataset.year = year;

            a.addEventListener("click", (e) => {
                e.preventDefault();
                section.scrollIntoView({ behavior: "smooth", block: "start" });
            });

            li.appendChild(a);
            navFragment.appendChild(li);
        });
        yearNavList.appendChild(navFragment);

        // Observer for Sidebar Highlighting
        const yearLinks = yearNavList.querySelectorAll("a[data-year]");
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;
                    const activeYear = entry.target.dataset.year;
                    yearLinks.forEach((link) => {
                        link.classList.toggle("year-active", link.dataset.year === activeYear);
                    });
                });
            },
            { threshold: 0.25 }
        );
        yearSections.forEach((section) => observer.observe(section));

        // Filter Logic
        function applyFilter(filter) {
            let visibleCount = 0;

            allCards.forEach((card) => {
                const matches = filter === "all" || card.dataset.type === filter;
                if (matches) {
                    card.removeAttribute("hidden");
                    card.classList.remove("card-visible");
                    void card.offsetWidth; // Force reflow
                    card.classList.add("card-visible");
                    visibleCount++;
                } else {
                    card.setAttribute("hidden", "");
                    card.classList.remove("card-visible");
                }
            });

            // yearSections.forEach((section) => {
            //     const hasVisible = section.querySelector(".media-card:not([hidden])");
            //     section.style.display = hasVisible ? "" : "none";
            // });

            yearSections.forEach((section) => {
                const hasVisible = section.querySelector(".media-card:not([hidden])");
                section.style.display = hasVisible ? "" : "none";
                
                // Find the corresponding sidebar link and hide/show it
                const sidebarLink = yearNavList.querySelector(`a[data-year="${section.dataset.year}"]`);
                if (sidebarLink) {
                    sidebarLink.parentElement.style.display = hasVisible ? "" : "none";
                }
            });

// Force scroll to top when filter changes to avoid being stranded
window.scrollTo({ top: 0, behavior: 'smooth' });

            if (countNumber) countNumber.textContent = visibleCount;
            if (emptyState) emptyState.hidden = visibleCount > 0;
        }

        // Attach Filter Listeners to the newly generated buttons
        dynamicFilterButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                dynamicFilterButtons.forEach((b) => b.classList.remove("active"));
                btn.classList.add("active");
                applyFilter(btn.dataset.filter);
            });
        });

        // Initial Filter Pass
        applyFilter("all");
    }

    // ── 3. EXECUTE ──────────────────────────────────────────────
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", fetchAndRenderData);
    } else {
        fetchAndRenderData();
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