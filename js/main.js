/* ==========================================================================
   Main Interactions — Studio AKASHI Official Website
   Vanilla ES6+ | Hero Entrance, Scroll Progress, Parallax, Reveal, Counters,
   Accessible Drawer, Tabs, FAQ, Config-driven Platform & Profile Hydration
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Opening Entrance Trigger (Immediate paint, zero blocking splash)
     ------------------------------------------------------------------------ */
  function triggerEntrance() {
    if (prefersReduced) {
      root.classList.add("is-loaded");
      return;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.add("is-loaded");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", triggerEntrance, { once: true });
  } else {
    triggerEntrance();
  }

  /* ------------------------------------------------------------------------
     2. Scroll Progress Bar, Sticky Header, Floating Bar & Lightweight Parallax
     ------------------------------------------------------------------------ */
  const header = document.querySelector("[data-site-header]");
  const floatingBar = document.querySelector("[data-floating-bar]");
  const footer = document.querySelector(".site-footer");
  const progressBar = document.querySelector("[data-scroll-progress]");
  const parallaxTargets = Array.from(document.querySelectorAll("[data-parallax]"));

  let ticking = false;

  function updateScrollEffects() {
    ticking = false;
    const y = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    // Top scroll progress bar
    if (progressBar && docHeight > 0) {
      const ratio = Math.min(Math.max(y / docHeight, 0), 1);
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    // Header overlay -> frosted light transition
    if (header && header.classList.contains("site-header--overlay")) {
      header.classList.toggle("is-scrolled", y > 44);
    }

    // Mobile floating CTA bar (hides near top & footer)
    if (floatingBar) {
      let nearFooter = false;
      if (footer) {
        const rect = footer.getBoundingClientRect();
        nearFooter = rect.top < window.innerHeight - 36;
      }
      floatingBar.classList.toggle("is-visible", y > 280 && !nearFooter);
    }

    // Subtle GPU-composited hero parallax (disabled on reduced motion)
    if (!prefersReduced && parallaxTargets.length > 0 && y < window.innerHeight * 1.4) {
      parallaxTargets.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || "0.18");
        const offset = Math.round(y * speed * 10) / 10;
        el.style.transform = `translate3d(0, ${offset}px, 0)`;
      });
    }
  }

  function onScroll() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });
  updateScrollEffects();

  /* ------------------------------------------------------------------------
     3. Mobile Fullscreen Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-drawer]");

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
    drawer.classList.toggle("is-open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("is-locked", isOpen);
    if (header) header.classList.toggle("is-drawer-open", isOpen);
  }

  if (menuToggle && drawer) {
    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Reveal (IntersectionObserver + Scroll Fallback for Fast Flings)
     ------------------------------------------------------------------------ */
  const revealTargets = Array.from(document.querySelectorAll(".reveal, .reveal-left, .reveal-media, .draw-line"));

  function revealVisibleNow() {
    const thresholdY = window.innerHeight * 0.96;
    revealTargets.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= thresholdY) {
        el.classList.add("is-visible");
      }
    });
  }

  if (revealTargets.length > 0) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -4% 0px", threshold: 0.01 }
      );

      revealTargets.forEach((el) => observer.observe(el));
      revealVisibleNow();
      window.addEventListener("scroll", () => requestAnimationFrame(revealVisibleNow), { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     5. Smooth Metric Counter on Viewport Entry
     ------------------------------------------------------------------------ */
  const countTargets = document.querySelectorAll("[data-count-to]");

  function animateCounter(el) {
    const target = parseInt(el.dataset.countTo || "0", 10);
    if (!Number.isFinite(target) || target <= 0) return;

    if (prefersReduced) {
      el.textContent = target.toLocaleString("ja-JP");
      return;
    }

    const duration = 900;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.max(1, Math.round(target * eased));
      el.textContent = current.toLocaleString("ja-JP");
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toLocaleString("ja-JP");
      }
    }

    requestAnimationFrame(step);
  }

  if (countTargets.length > 0) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      countTargets.forEach((el) => animateCounter(el));
    } else {
      const counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.3 }
      );

      countTargets.forEach((el) => counterObserver.observe(el));
    }
  }

  /* ------------------------------------------------------------------------
     6. Accessible Tabs (Keyboard Arrow Support)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-tabs]").forEach((container) => {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

    function activateTab(targetTab) {
      const targetId = targetTab.getAttribute("aria-controls");
      tabs.forEach((tab) => {
        const active = tab === targetTab;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = tabs[(index + 1) % tabs.length];
          activateTab(next);
          next.focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          activateTab(prev);
          prev.focus();
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     7. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-faq-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     8. Config-Driven Hydration (Profile & Coconala / Lancers Gateways)
     ------------------------------------------------------------------------ */
  const cfg = window.STUDIO_AKASHI_CONFIG;
  if (cfg) {
    // Hydrate profile display name & image
    if (cfg.profile) {
      document.querySelectorAll("[data-profile-name]").forEach((el) => {
        if (cfg.profile.displayName) {
          el.textContent = cfg.profile.displayName;
        }
      });

      document.querySelectorAll("[data-profile-placeholder-note]").forEach((el) => {
        el.hidden = !cfg.profile.isPlaceholderName;
      });

      document.querySelectorAll("[data-profile-img]").forEach((img) => {
        if (cfg.profile.imageSrc) img.src = cfg.profile.imageSrc;
        if (cfg.profile.imageAlt) img.alt = cfg.profile.imageAlt;
      });
    }

    // Hydrate Coconala & Lancers platform slots
    if (cfg.platforms) {
      Object.keys(cfg.platforms).forEach((key) => {
        const item = cfg.platforms[key];
        const hasUrl = typeof item.url === "string" && /^https?:\/\//i.test(item.url.trim());

        document.querySelectorAll(`[data-platform-slot="${key}"]`).forEach((slot) => {
          slot.innerHTML = "";
          if (hasUrl) {
            const link = document.createElement("a");
            link.className = "btn btn-primary btn-full";
            link.href = item.url.trim();
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.innerHTML =
              `<span>${item.ctaLabel}</span>` +
              `<svg class="btn-arrow" viewBox="0 0 24 12" aria-hidden="true"><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.4"/></svg>`;
            slot.appendChild(link);
          } else {
            const pending = document.createElement("span");
            pending.className = "btn-pending btn-full";
            pending.setAttribute("role", "status");
            pending.setAttribute("aria-disabled", "true");
            pending.innerHTML =
              `<span>${item.pendingLabel}</span>` +
              `<span class="btn-pending-badge">準備中</span>`;
            slot.appendChild(pending);
          }
        });

        document.querySelectorAll(`[data-platform-badge="${key}"]`).forEach((badge) => {
          badge.textContent = hasUrl ? "受付中" : "準備中";
          badge.classList.toggle("tag--sea", hasUrl);
          badge.classList.toggle("tag--sand", !hasUrl);
        });

        document.querySelectorAll(`[data-platform-note="${key}"]`).forEach((note) => {
          note.textContent = hasUrl ? item.activeNote : item.pendingNote;
        });
      });
    }
  }
})();
