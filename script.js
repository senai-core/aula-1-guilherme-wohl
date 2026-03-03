(() => {
  const CONFIG = {
    observerThreshold: 0.2,
    parallaxMax: 28,
    mobileBreakpoint: 900
  };

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealElements = Array.from(document.querySelectorAll("[data-animate='reveal']"));
  const parallaxElements = Array.from(document.querySelectorAll("[data-animate='parallax'], [data-animate-parallax]"));
  const counterElements = Array.from(document.querySelectorAll("[data-animate='counter']"));
  const navLinks = Array.from(document.querySelectorAll(".site-nav a[data-nav-target]"));
  const sections = navLinks
    .map((link) => document.getElementById(link.dataset.navTarget))
    .filter(Boolean);
  const progressBar = document.querySelector(".scroll-progress span");
  const menuToggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".site-nav");

  function applyRevealDelays() {
    revealElements.forEach((el) => {
      const delay = Number(el.dataset.delay || 0);
      el.style.setProperty("--delay", `${delay}ms`);
    });
  }

  function initRevealObserver() {
    if (prefersReduced) {
      revealElements.forEach((el) => el.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: CONFIG.observerThreshold }
    );

    revealElements.forEach((el) => observer.observe(el));
  }

  function initCounters() {
    if (!counterElements.length) return;
    const started = new WeakSet();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || started.has(entry.target)) return;
          started.add(entry.target);
          animateCounter(entry.target);
        });
      },
      { threshold: 0.35 }
    );

    counterElements.forEach((el) => observer.observe(el));
  }

  function animateCounter(el) {
    const target = Number(el.dataset.value || 0);
    const suffix = el.dataset.suffix || "";
    const duration = 1300;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function initParallax() {
    if (!parallaxElements.length || prefersReduced) return;

    let ticking = false;

    const update = () => {
      const y = window.scrollY;
      parallaxElements.forEach((el) => {
        const speed = Number(el.dataset.speed || 0.08);
        const offset = Math.max(-CONFIG.parallaxMax, Math.min(CONFIG.parallaxMax, y * speed * 0.18));
        el.style.setProperty("--parallax-y", `${offset}px`);
      });
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      },
      { passive: true }
    );

    update();
  }

  function initTiltCards() {
    if (prefersReduced) return;

    const cards = Array.from(document.querySelectorAll(".tilt-card"));
    cards.forEach((card) => {
      const maxTilt = window.innerWidth < CONFIG.mobileBreakpoint ? 5 : 9;

      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        const rotateX = -y * maxTilt;
        const rotateY = x * maxTilt;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-2px)`;
      });

      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  function initMagneticButtons() {
    if (prefersReduced) return;

    const buttons = Array.from(document.querySelectorAll(".magnetic"));
    buttons.forEach((button) => {
      button.addEventListener("mousemove", (event) => {
        const rect = button.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        button.style.transform = `translate(${x * 0.12}px, ${y * 0.14}px)`;
      });
      button.addEventListener("mouseleave", () => {
        button.style.transform = "";
      });
    });
  }

  function updateScrollProgress() {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    if (progressBar) progressBar.style.width = `${progress}%`;
  }

  function updateActiveSection() {
    let active = sections[0]?.id;
    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.35) active = section.id;
    });

    navLinks.forEach((link) => {
      const isActive = link.dataset.navTarget === active;
      link.classList.toggle("active", isActive);
    });
  }

  function initNav() {
    if (!menuToggle || !nav) return;

    menuToggle.addEventListener("click", () => {
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!expanded));
      nav.classList.toggle("open", !expanded);
    });

    nav.addEventListener("click", (event) => {
      const link = event.target.closest("a");
      if (!link) return;
      nav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  }

  function initScrollUI() {
    const onScroll = () => {
      updateScrollProgress();
      updateActiveSection();
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  applyRevealDelays();
  initRevealObserver();
  initCounters();
  initParallax();
  initTiltCards();
  initMagneticButtons();
  initNav();
  initScrollUI();
})();
