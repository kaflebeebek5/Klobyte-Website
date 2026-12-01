/* Klobyte Labs — static site interactions (vanilla JS) */
(function () {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ---------- Header / back to top ---------- */
  const header = $("#siteHeader");
  const backToTop = $("#backToTop");

  function onScroll() {
    const scrolled = window.scrollY > 30;
    header.classList.toggle("scrolled", scrolled);
    backToTop.classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Mobile navigation ---------- */
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");

  menuToggle.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });

  $$("a", mainNav).forEach((link) => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open menu");
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960 && mainNav.classList.contains("open")) {
      mainNav.classList.remove("open");
      menuToggle.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });

  /* ---------- Active nav link ---------- */
  const navLinks = $$("a", mainNav);
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);
  if ("IntersectionObserver" in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        entry.target.style.transitionDelay = delay + "ms";
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Progress bars + counters ---------- */
  function animateProgress(track) {
    const bar = $("span", track);
    if (!bar || bar.dataset.animated) return;
    bar.dataset.animated = "true";
    requestAnimationFrame(() => { bar.style.width = bar.dataset.progress + "%"; });
  }

  function animateCount(el) {
    if (el.dataset.animated) return;
    el.dataset.animated = "true";
    const target = Number(el.dataset.count || 0);
    const duration = 1100;
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.round(target * progress));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ("IntersectionObserver" in window) {
    const animationObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target.classList.contains("progress-track")) animateProgress(entry.target);
        if (entry.target.classList.contains("stat-number") || entry.target.hasAttribute("data-count")) {
          // counters may be inside hero metrics too
          if (entry.target.hasAttribute("data-count")) animateCount(entry.target);
        }
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    $$(".progress-track").forEach((el) => animationObserver.observe(el));
    $$("[data-count]").forEach((el) => animationObserver.observe(el));
  } else {
    $$(".progress-track").forEach(animateProgress);
    $$("[data-count]").forEach(animateCount);
  }

  /* ---------- Testimonial carousel ---------- */
  const track = $("#testimonialTrack");
  if (track) {
    const cards = $$(".testimonial-card", track);
    const dotsWrap = $("#carouselDots");
    const prev = $("#testiPrev");
    const next = $("#testiNext");
    const carousel = track.closest(".carousel");
    let index = 0;
    let autoTimer;

    function visibleCards() {
      return window.innerWidth <= 960 ? 1 : 2;
    }
    function maxIndex() {
      return Math.max(0, cards.length - visibleCards());
    }
    function buildDots() {
      dotsWrap.innerHTML = "";
      for (let i = 0; i <= maxIndex(); i++) {
        const dot = document.createElement("i");
        dot.addEventListener("click", () => goTo(i));
        dotsWrap.appendChild(dot);
      }
      update();
    }
    function update() {
      index = Math.min(index, maxIndex());
      const gap = parseFloat(getComputedStyle(track).gap) || 0;
      const step = cards[0].getBoundingClientRect().width + gap;
      track.style.transform = `translateX(-${index * step}px)`;
      cards.forEach((card, i) => card.classList.toggle("is-active", i >= index && i < index + visibleCards()));
      $$("i", dotsWrap).forEach((dot, i) => dot.classList.toggle("active", i === index));
    }
    function goTo(i) {
      index = (i + maxIndex() + 1) % (maxIndex() + 1);
      update();
    }
    function startAuto() {
      stopAuto();
      autoTimer = setInterval(() => goTo(index + 1), 5000);
    }
    function stopAuto() {
      if (autoTimer) clearInterval(autoTimer);
    }

    prev.addEventListener("click", () => { goTo(index - 1); startAuto(); });
    next.addEventListener("click", () => { goTo(index + 1); startAuto(); });
    carousel.addEventListener("mouseenter", stopAuto);
    carousel.addEventListener("mouseleave", startAuto);
    carousel.addEventListener("focusin", stopAuto);
    carousel.addEventListener("focusout", startAuto);

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildDots, 150);
    });

    buildDots();
    startAuto();
  }

  /* ---------- Contact form ---------- */
  const form = $("#contactForm");
  const formMessage = $("#formMessage");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const email = String(data.get("email") || "").trim();
      const message = String(data.get("message") || "").trim();

      formMessage.classList.remove("show", "error");
      if (!name || !email || !message) {
        formMessage.textContent = "Please fill in name, email, and message.";
        formMessage.classList.add("show", "error");
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        formMessage.textContent = "Please enter a valid email address.";
        formMessage.classList.add("show", "error");
        return;
      }
      formMessage.textContent = "Thanks! We'll get back to you within 24 hours.";
      formMessage.classList.add("show");
      form.reset();
    });
  }
})();