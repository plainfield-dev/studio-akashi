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
     8. Config-Driven Hydration (Profile, Instagram DM & Direct Contact Form)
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

    // Hydrate Instagram DM links & Contact Form
    if (cfg.contact) {
      const igUrl =
        typeof cfg.contact.instagramUrl === "string" &&
        /^https?:\/\//i.test(cfg.contact.instagramUrl.trim())
          ? cfg.contact.instagramUrl.trim()
          : "https://www.instagram.com/studioakashijp";
      const igHandle = cfg.contact.instagramHandle || "@studioakashijp";
      const formEndpoint =
        typeof cfg.contact.formEndpoint === "string" &&
        /^https?:\/\//i.test(cfg.contact.formEndpoint.trim())
          ? cfg.contact.formEndpoint.trim()
          : "";

      document.querySelectorAll("[data-instagram-link]").forEach((link) => {
        link.href = igUrl;
      });

      const contactForm = document.querySelector("[data-contact-form]");
      if (contactForm) {
        if (formEndpoint) {
          contactForm.setAttribute("action", formEndpoint);
        }

        const statusEl = contactForm.querySelector("[data-form-status]");
        const submitBtn = contactForm.querySelector("[data-form-submit]");
        const submitLabel = submitBtn ? submitBtn.querySelector("span") : null;
        const defaultBtnText = submitLabel ? submitLabel.textContent : "この内容で送信する";

        const setStatus = (type, message, includeIgLink) => {
          if (!statusEl) return;
          statusEl.hidden = false;
          statusEl.className = `form-status form-status--${type}`;
          statusEl.textContent = message;
          if (includeIgLink) {
            const br = document.createElement("br");
            const a = document.createElement("a");
            a.href = igUrl;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
            a.className = "form-status-link";
            a.textContent = `Instagram DM（${igHandle}）を開く ↗`;
            statusEl.appendChild(br);
            statusEl.appendChild(a);
          }
        };

        contactForm.addEventListener("submit", async (e) => {
          e.preventDefault();

          const fields = [
            { el: contactForm.querySelector('[name="name"]'), label: "お名前" },
            { el: contactForm.querySelector('[name="contact"]'), label: "ご連絡先" },
            { el: contactForm.querySelector('[name="message"]'), label: "ご相談内容" }
          ];

          let firstInvalid = null;
          const missing = [];
          fields.forEach(({ el, label }) => {
            if (!el) return;
            const isEmpty = !el.value.trim();
            el.classList.toggle("is-invalid", isEmpty);
            el.setAttribute("aria-invalid", isEmpty ? "true" : "false");
            if (isEmpty) {
              missing.push(label);
              if (!firstInvalid) firstInvalid = el;
            }
          });

          if (firstInvalid) {
            setStatus("error", `未入力の必須項目があります：${missing.join("・")}`, false);
            firstInvalid.focus();
            return;
          }

          // Honeypot check
          const honeypot = contactForm.querySelector('[name="_gotcha"]');
          if (honeypot && honeypot.value.trim()) {
            contactForm.reset();
            setStatus("success", "お問い合わせを受け付けました。原則24時間以内にご返信いたします。", false);
            return;
          }

          if (!formEndpoint) {
            setStatus(
              "info",
              "現在、問い合わせフォームの受信設定を準備中です。恐れ入りますが、すぐにご連絡いただけるInstagram DMより直接ご相談ください。",
              true
            );
            return;
          }

          if (submitBtn) submitBtn.disabled = true;
          if (submitLabel) submitLabel.textContent = "送信中...";
          setStatus("info", "送信しています。しばらくお待ちください...", false);

          try {
            const res = await fetch(formEndpoint, {
              method: "POST",
              body: new FormData(contactForm),
              headers: { Accept: "application/json" }
            });

            if (res.ok) {
              contactForm.reset();
              setStatus(
                "success",
                "お問い合わせを受け付けました。内容を確認のうえ、原則24時間以内にご返信いたします。",
                false
              );
            } else {
              setStatus(
                "error",
                "送信に失敗しました。時間をおいて再度お試しいただくか、Instagram DMより直接ご連絡ください。",
                true
              );
            }
          } catch (_) {
            setStatus(
              "error",
              "通信エラーが発生しました。ネットワークをご確認のうえ再度お試しいただくか、Instagram DMよりご連絡ください。",
              true
            );
          } finally {
            if (submitBtn) submitBtn.disabled = false;
            if (submitLabel) submitLabel.textContent = defaultBtnText;
          }
        });

        contactForm.querySelectorAll("input, textarea").forEach((el) => {
          el.addEventListener("input", () => {
            if (el.classList.contains("is-invalid") && el.value.trim()) {
              el.classList.remove("is-invalid");
              el.setAttribute("aria-invalid", "false");
            }
          });
        });
      }
    }
  }
})();
