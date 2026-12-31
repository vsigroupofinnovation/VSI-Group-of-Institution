(() => {
  "use strict";

  const intro = document.getElementById("intro");
  const site = document.getElementById("site");
  const openButton = document.getElementById("openBtn");
  const digitalButton = document.getElementById("digitalBtn");
  const ribbonCut = document.getElementById("ribbonCut");
  const cutRibbonButton = document.getElementById("cutRibbonButton");
  const petalLayer = document.getElementById("petalLayer");
  const partyLayer = document.getElementById("partyLayer");
  const skipButton = document.getElementById("skipIntro");
  const grandReveal = document.getElementById("grandReveal");
  const year = document.getElementById("year");
  const menuToggle = document.getElementById("menuToggle");
  const primaryNav = document.getElementById("primaryNav");
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (year) year.textContent = new Date().getFullYear();
  document.body.classList.add("intro-active");

  function enterWebsite() {
    if (!intro || !site) return;
    intro.classList.add("is-finished");
    intro.setAttribute("aria-hidden", "true");
    site.classList.add("visible");
    document.body.classList.remove("intro-active");
    window.setTimeout(() => {
      intro.hidden = true;
      const main = document.getElementById("main");
      main?.setAttribute("tabindex", "-1");
      main?.focus({ preventScroll: true });
    }, reducedMotion ? 0 : 850);
  }

  openButton?.addEventListener("click", () => {
    if (!intro) return;
    intro.classList.add("open");
    window.setTimeout(() => {
      intro.classList.add("curtain-open");
      grandReveal?.setAttribute("aria-hidden", "false");
    }, reducedMotion ? 0 : 900);
  });

  digitalButton?.addEventListener("click", () => {
    if (!intro || !site || !ribbonCut || !cutRibbonButton) {
      enterWebsite();
      return;
    }

    digitalButton.disabled = true;
    intro.classList.add("ribbon-ready");
    ribbonCut.setAttribute("aria-hidden", "false");
    cutRibbonButton.disabled = false;
    cutRibbonButton.focus({ preventScroll: true });
  });

  cutRibbonButton?.addEventListener("click", () => {
    if (!intro || cutRibbonButton.disabled || !ribbonCut) return;

    cutRibbonButton.disabled = true;
    intro.classList.remove("ribbon-ready");
    intro.classList.add("ribbon-cutting");

    // A generous, varied shower of petals, created only after the visitor activates the ribbon.
    if (petalLayer) {
      petalLayer.replaceChildren();
      const petalCount = reducedMotion ? 24 : 104;
      for (let index = 0; index < petalCount; index += 1) {
        const petal = document.createElement("span");
        petal.className = `petal petal-${index % 4}`;
        petal.style.setProperty("--petal-start-x", `${Math.round(Math.random() * 100)}vw`);
        petal.style.setProperty("--petal-drift", `${Math.round((Math.random() - 0.5) * 125)}vw`);
        petal.style.setProperty("--petal-fall", `${72 + Math.round(Math.random() * 42)}vh`);
        petal.style.setProperty("--petal-spin", `${Math.round((Math.random() - 0.5) * 1440)}deg`);
        petal.style.setProperty("--petal-delay", `${Math.round(Math.random() * (reducedMotion ? 0 : 950))}ms`);
        petalLayer.appendChild(petal);
      }
    }

    // Confetti originates from both lower corners, like two party poppers firing inward.
    if (partyLayer) {
      partyLayer.replaceChildren();
      const confettiCount = reducedMotion ? 28 : 116;
      for (let index = 0; index < confettiCount; index += 1) {
        const fromLeft = index % 2 === 0;
        const confetti = document.createElement("span");
        confetti.className = `confetti confetti-${index % 7}`;
        confetti.style.setProperty("--popper-x", `${fromLeft ? 3 + Math.random() * 7 : 90 + Math.random() * 7}%`);
        confetti.style.setProperty("--burst-x", `${(fromLeft ? 1 : -1) * (24 + Math.random() * 57)}vw`);
        confetti.style.setProperty("--burst-y", `${-(34 + Math.random() * 45)}vh`);
        confetti.style.setProperty("--burst-spin", `${Math.round((Math.random() - 0.5) * 1100)}deg`);
        confetti.style.setProperty("--confetti-delay", `${Math.round(Math.random() * (reducedMotion ? 0 : 420))}ms`);
        partyLayer.appendChild(confetti);
      }
    }

    // Keep the celebration visible before the existing intro is dismissed.
    window.setTimeout(() => {
      ribbonCut.setAttribute("aria-hidden", "true");
      enterWebsite();
    }, reducedMotion ? 2600 : 5600);
  });
  skipButton?.addEventListener("click", enterWebsite);

  // Mobile navigation: close after selecting a section or pressing Escape.
  function closeMenu() {
    primaryNav?.classList.remove("is-open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
  }
  menuToggle?.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    primaryNav?.classList.toggle("is-open", !isOpen);
  });
  primaryNav?.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", closeMenu);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  // Scroll effects are passive and kept in one handler.
  let ticking = false;
  function updateScrollUI() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.width = `${maxScroll > 0 ? (scrollTop / maxScroll) * 100 : 0}%`;
    header?.classList.toggle("scrolled", scrollTop > 12);
    backToTop?.classList.toggle("visible", scrollTop > 500);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  });

  // Reveal content as it enters the viewport; show all when unsupported.
  const revealItems = document.querySelectorAll(".reveal-item");
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -25px 0px" });
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  // Highlight the current section in the desktop/mobile navigation.
  if ("IntersectionObserver" in window) {
    const sections = document.querySelectorAll("main section[id]");
    const navLinks = primaryNav?.querySelectorAll('a[href^="#"]') || [];
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          const active = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("active", active);
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    sections.forEach(section => sectionObserver.observe(section));
  }
})();