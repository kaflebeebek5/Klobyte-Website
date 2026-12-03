/* Klobyte Labs — site interactions (vanilla JS, no dependencies) */
(function () {
  "use strict";

  const $ = (sel, scope = document) => scope.querySelector(sel);
  const $$ = (sel, scope = document) => Array.from(scope.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasIO = "IntersectionObserver" in window;

  /* ---------- Footer year ---------- */
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Header, scroll progress, back to top ---------- */
  const header = $("#siteHeader");
  const progress = $("#scrollProgress");
  const backToTop = $("#backToTop");
  let ticking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("scrolled", y > 20);
    backToTop.classList.toggle("show", y > 700);
    if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(y / max, 1) : 0})`;
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
  }, { passive: true });
  onScroll();

  backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  /* ---------- Mobile navigation ---------- */
  const menuToggle = $("#menuToggle");
  const mainNav = $("#mainNav");

  function setMenu(open) {
    mainNav.classList.toggle("open", open);
    header.classList.toggle("menu-open", open);
    menuToggle.classList.toggle("active", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuToggle.addEventListener("click", () => setMenu(!mainNav.classList.contains("open")));
  $$("a", mainNav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mainNav.classList.contains("open")) { setMenu(false); menuToggle.focus(); }
  });
  document.addEventListener("click", (e) => {
    if (mainNav.classList.contains("open") && !header.contains(e.target)) setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 1024 && mainNav.classList.contains("open")) setMenu(false);
  });

  /* ---------- Active nav link ---------- */
  const navLinks = $$("a:not(.btn)", mainNav);
  if (hasIO) {
    const sections = navLinks.map((a) => $(a.getAttribute("href"))).filter(Boolean);
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => navObserver.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$(".reveal");
  if (hasIO && !reduceMotion) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.style.transitionDelay = (Number(entry.target.dataset.delay) || 0) + "ms";
        entry.target.classList.add("visible");
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    const target = Number(el.dataset.count || 0);
    if (reduceMotion) { el.textContent = String(target); return; }
    const duration = 1600;
    const start = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 4);
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = String(Math.round(target * ease(p)));
      if (p < 1) requestAnimationFrame(step);
    }
    el.textContent = "0";
    requestAnimationFrame(step);
  }
  const counters = $$("[data-count]");
  if (hasIO) {
    const countObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => countObserver.observe(el));
  }

  /* ---------- Service card spotlight ---------- */
  if (canHover) {
    $$(".service-card").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      });
    });
  }

  /* ---------- Hero dashboard tilt ---------- */
  const tilt = $(".tilt");
  const heroVisual = $(".hero-visual");
  if (tilt && heroVisual && canHover && !reduceMotion) {
    heroVisual.addEventListener("pointermove", (e) => {
      if (window.innerWidth <= 1024) return;
      const r = heroVisual.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `rotateY(${x * 10 - 4}deg) rotateX(${-y * 8 + 2}deg)`;
    });
    heroVisual.addEventListener("pointerleave", () => { tilt.style.transform = ""; });
  }

  /* ---------- Testimonial carousel ---------- */
  const track = $("#testimonialTrack");
  if (track) {
    const cards = $$(".testimonial", track);
    const dotsWrap = $("#carouselDots");
    const carousel = track.closest(".carousel");
    let index = 0;
    let timer;

    const perView = () => (window.innerWidth <= 720 ? 1 : window.innerWidth <= 1024 ? 2 : 3);
    const maxIndex = () => Math.max(0, cards.length - perView());

    function buildDots() {
      dotsWrap.innerHTML = "";
      for (let i = 0; i <= maxIndex(); i++) {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.setAttribute("aria-label", `Go to testimonial ${i + 1}`);
        dot.addEventListener("click", () => { goTo(i); restart(); });
        dotsWrap.appendChild(dot);
      }
      update();
    }
    function update() {
      index = Math.min(index, maxIndex());
      const gap = parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap) || 0;
      const step = cards[0].getBoundingClientRect().width + gap;
      track.style.transform = `translateX(${-index * step}px)`;
      cards.forEach((card, i) => {
        const visible = i >= index && i < index + perView();
        card.setAttribute("aria-hidden", String(!visible));
      });
      $$("button", dotsWrap).forEach((d, i) => {
        d.classList.toggle("active", i === index);
        d.setAttribute("aria-current", i === index ? "true" : "false");
      });
    }
    function goTo(i) {
      const n = maxIndex() + 1;
      index = ((i % n) + n) % n;
      update();
    }
    function start() { if (!reduceMotion) { stop(); timer = setInterval(() => goTo(index + 1), 6000); } }
    function stop() { clearInterval(timer); }
    function restart() { start(); }

    $("#testiPrev").addEventListener("click", () => { goTo(index - 1); restart(); });
    $("#testiNext").addEventListener("click", () => { goTo(index + 1); restart(); });
    carousel.addEventListener("mouseenter", stop);
    carousel.addEventListener("mouseleave", start);
    carousel.addEventListener("focusin", stop);
    carousel.addEventListener("focusout", start);

    // Touch swipe
    let startX = null;
    track.addEventListener("touchstart", (e) => { startX = e.touches[0].clientX; stop(); }, { passive: true });
    track.addEventListener("touchend", (e) => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 40) goTo(index + (dx < 0 ? 1 : -1));
      startX = null;
      start();
    });

    let resizeTimer;
    window.addEventListener("resize", () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(buildDots, 150);
    });

    buildDots();
    start();
  }

  /* ---------- FAQ: one open at a time, smooth height ---------- */
  const faqItems = $$(".faq-item");
  faqItems.forEach((item) => {
    const summary = $("summary", item);
    const body = $(".faq-body", item);
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      const opening = !item.open;
      if (opening) {
        faqItems.forEach((other) => { if (other !== item && other.open) collapse(other); });
        expand(item, body);
      } else {
        collapse(item);
      }
    });
  });
  function expand(item, body) {
    item.open = true;
    if (reduceMotion) return;
    const h = body.scrollHeight;
    body.animate([{ height: "0px", opacity: 0 }, { height: h + "px", opacity: 1 }], { duration: 350, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  function collapse(item) {
    const body = $(".faq-body", item);
    if (reduceMotion) { item.open = false; return; }
    const anim = body.animate([{ height: body.scrollHeight + "px", opacity: 1 }, { height: "0px", opacity: 0 }], { duration: 280, easing: "ease-in" });
    anim.onfinish = () => { item.open = false; };
  }
})();
