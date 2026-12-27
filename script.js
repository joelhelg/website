/* ==========================================================================
   JOEL HELGSTRAND — SINGLE-PAGE PORTFOLIO INTERACTIVITY
   --------------------------------------------------------------------------
   Features:
   1. Active navbar scroll-spy (#home, #portfolio, #contact)
   2. Portfolio discipline filtering (All Projects, Game Design, UX / IxD)
   3. Subtle progressive scroll-reveal for case-study blocks

   Everything is vanilla JS with no external libraries required.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initScrollSpy();
    initPortfolioFilters();
    initScrollReveal();
});

/**
 * 1. ACTIVE NAVBAR SCROLL-SPY
 * Highlights the navbar link (.button-select) matching whichever section
 * (#home, #portfolio, or #contact) is currently in view as you scroll.
 */
function initScrollSpy() {
    const navLinks = Array.from(document.querySelectorAll("[data-section-link]"));
    if (!navLinks.length) return;

    // Pair each nav link with its target section element
    const sections = navLinks
        .map((link) => {
            const id = link.dataset.sectionLink;
            const element = document.getElementById(id);
            return element ? { id, link, element } : null;
        })
        .filter(Boolean);

    if (!sections.length) return;

    const setActiveSection = (activeId) => {
        sections.forEach(({ id, link }) => {
            const isActive = id === activeId;
            const label = link.querySelector(".button-text");
            if (label) {
                label.classList.toggle("button-select", isActive);
            }
            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    };

    const updateActiveOnScroll = () => {
        // If scrolled to the very bottom of the page, highlight the last section (#contact)
        const nearBottom =
            window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40;
        if (nearBottom) {
            setActiveSection(sections[sections.length - 1].id);
            return;
        }

        // Otherwise pick the last section whose top has crossed the upper viewport threshold
        const offset = 160;
        let currentId = sections[0].id;
        for (const section of sections) {
            if (section.element.getBoundingClientRect().top <= offset) {
                currentId = section.id;
            }
        }
        setActiveSection(currentId);
    };

    // Update immediately when a nav link is clicked, and passively while scrolling
    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            setActiveSection(link.dataset.sectionLink);
        });
    });

    let ticking = false;
    window.addEventListener(
        "scroll",
        () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    updateActiveOnScroll();
                    ticking = false;
                });
                ticking = true;
            }
        },
        { passive: true }
    );

    updateActiveOnScroll();
}

/**
 * 2. PORTFOLIO DISCIPLINE FILTERING
 * Filters full <article class="case-study"> blocks by their data-category
 * ("game" or "ixd") and keeps the quick-jump pills & live count in sync.
 */
function initPortfolioFilters() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const caseStudies = document.querySelectorAll("article.case-study[data-category]");
    const indexPills = document.querySelectorAll(".project-index-nav .index-pill");
    const countLabel = document.getElementById("project-count");

    if (!filterButtons.length || !caseStudies.length) return;

    const totalCount = caseStudies.length;

    const updateCount = (visibleCount) => {
        if (!countLabel) return;
        const noun = visibleCount === 1 ? "project" : "projects";
        countLabel.textContent = `Showing ${visibleCount} of ${totalCount} placeholder ${noun}`;
    };

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedFilter = button.dataset.filter;

            // Update active button state & ARIA
            filterButtons.forEach((btn) => {
                const isActive = btn === button;
                btn.classList.toggle("is-active", isActive);
                btn.setAttribute("aria-pressed", String(isActive));
            });

            // Toggle visibility of case studies & their matching quick-jump pills
            let visibleCount = 0;
            const visibleIds = new Set();

            caseStudies.forEach((study) => {
                const matches = selectedFilter === "all" || study.dataset.category === selectedFilter;
                study.classList.toggle("is-hidden", !matches);
                if (matches) {
                    study.classList.add("is-visible");
                    visibleIds.add(`#${study.id}`);
                    visibleCount += 1;
                }
            });

            indexPills.forEach((pill) => {
                const href = pill.getAttribute("href");
                pill.style.display = visibleIds.has(href) ? "" : "none";
            });

            updateCount(visibleCount);
        });
    });

    updateCount(totalCount);
}

/**
 * 3. SUBTLE SCROLL REVEAL
 * Gently fades case-study entries in as they enter (or are scrolled past)
 * the viewport. Skips animation automatically for reduced-motion users.
 */
function initScrollReveal() {
    const revealItems = document.querySelectorAll(".reveal");
    if (!revealItems.length) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
        revealItems.forEach((item) => item.classList.add("is-visible"));
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
                    entry.target.classList.add("is-visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.06 }
    );

    revealItems.forEach((item) => observer.observe(item));
}
