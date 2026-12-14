/* ==========================================================
   main.js — inicialización: Lenis + GSAP/ScrollTrigger, navegación,
   reloj, menú móvil, transiciones y orden de animaciones.
   ========================================================== */
(function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const page = document.body.dataset.page;
  const SITE = window.SITE || {};

  /* ---------- Reloj local (Bogotá por defecto) ---------- */
  function clock() {
    const els = $$("[data-clock]");
    if (!els.length) return;
    const fmt = new Intl.DateTimeFormat("es-CO", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: SITE.timezone || "America/Bogota" });
    const tick = () => els.forEach((el) => (el.textContent = fmt.format(new Date())));
    tick();
    setInterval(tick, 15000);
  }
  clock();

  // Ondas de fondo: no dependen de GSAP
  window.initWaves && window.initWaves();

  /* ---------- Respaldo: si las librerías no cargan, el sitio sigue funcionando ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    $$(".preloader, .curtain").forEach((el) => el.remove());
    document.documentElement.classList.remove("is-transitioning");
    basicUI(null);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: "expo.out", duration: 1 });

  /* ---------- 3. Scroll suave (Lenis) conectado a ScrollTrigger ---------- */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.lenis = lenis;
  }

  const scrollToTarget = (target, immediate = false) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, immediate, duration: 1.4 });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: immediate || reduce ? "auto" : "smooth" });
    else target.scrollIntoView({ behavior: immediate || reduce ? "auto" : "smooth" });
  };

  ANIM.rollLinks();
  basicUI(scrollToTarget);

  /* ---------- Navegación: se oculta al bajar y reaparece al subir ---------- */
  const nav = $(".nav");
  if (nav) {
    let last = 0;
    const onScroll = (y) => {
      nav.classList.toggle("is-scrolled", y > 40);
      if (!reduce && !document.body.classList.contains("menu-open")) {
        nav.classList.toggle("is-hidden", y > last && y > window.innerHeight * 0.6);
      }
      last = y;
    };
    if (lenis) lenis.on("scroll", (e) => onScroll(e.scroll));
    else window.addEventListener("scroll", () => onScroll(window.scrollY), { passive: true });
  }

  /* ---------- Cursor ---------- */
  window.initCursor && window.initCursor();

  /* ---------- Transiciones: interceptar enlaces internos ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-transition]");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    // Mismo documento con ancla → solo scroll
    if (url.pathname === location.pathname && url.search === location.search && url.hash) {
      const t = $(url.hash);
      if (t) { e.preventDefault(); scrollToTarget(t); }
      return;
    }
    e.preventDefault();
    ANIM.curtainOut(url.href, reduce);
  });

  // Volver con el botón "atrás" (bfcache): quitar el telón
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      const c = $(".curtain");
      if (c) gsap.set(c, { scaleY: 0 });
    }
  });

  /* ---------- Secuencia por página ---------- */
  const fromTransition = sessionStorage.getItem("lr-transition") === "1";
  sessionStorage.removeItem("lr-transition");

  function startScrollAnimations() {
    ANIM.textReveals(reduce);
    ANIM.imageReveals(reduce);
    ANIM.rowReveals(reduce);
    ANIM.magnetic(reduce);
    ANIM.contactPanel(reduce);
    ANIM.scramble(reduce);
    ANIM.waveTitles(reduce);
    if (ANIM.designTitles) ANIM.designTitles(reduce);
    if (ANIM.ambient) ANIM.ambient(reduce);
    ScrollTrigger.refresh();
  }

  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();

  if (page === "home") {
    ANIM.heroPrepare(reduce);
    fontsReady.then(() => {
      ANIM.marquee(reduce);
      ANIM.workPreview(reduce);
      ANIM.rotator(reduce);
      ANIM.wavyQuote(reduce);
      ANIM.traits(reduce);
      ANIM.portrait(reduce);
      ANIM.programs(reduce);
      ANIM.heroScroll(reduce);
      startScrollAnimations();

      // Ancla al llegar desde otra página (p. ej. index.html#trabajo)
      if (location.hash && $(location.hash)) scrollToTarget($(location.hash), true);

      const intro = () => { ANIM.heroIntro(reduce); if (ANIM.portfolioLife) ANIM.portfolioLife(reduce); if (ANIM.nameLife) ANIM.nameLife(reduce); };
      if (reduce || fromTransition) {
        $(".preloader") && $(".preloader").remove();
        ANIM.curtainIn(reduce);
        intro();
      } else {
        if (lenis) lenis.stop();
        ANIM.preloader(() => { if (lenis) lenis.start(); intro(); });
      }
    });
  } else {
    fontsReady.then(() => {
      startScrollAnimations();
      ANIM.curtainIn(reduce);
    });
  }

  /* ---------- UI básica que no depende de animaciones ---------- */
  function basicUI(scrollTo) {
    const go = scrollTo || ((t) => (typeof t === "number" ? window.scrollTo(0, t) : t.scrollIntoView()));

    // Enlaces de ancla con scroll suave
    $$("a[data-scroll]").forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const t = id === "#top" ? 0 : $(id);
        if (t === null) return;
        e.preventDefault();
        closeMenu();
        go(t);
        if (t !== 0) history.replaceState(null, "", id);
      });
    });

    $$("[data-to-top]").forEach((b) => b.addEventListener("click", () => go(0)));

    // Menú móvil
    const toggle = $(".nav__toggle");
    const menu = $(".menu");
    function openMenu() {
      menu.hidden = false;
      document.body.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.textContent = "cerrar";
      if (window.lenis) window.lenis.stop();
      if (window.gsap && !reduce) {
        gsap.fromTo(menu, { clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0 0 0% 0)", duration: 0.9, ease: "expo.inOut" });
        gsap.fromTo($$("a", menu), { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, stagger: 0.06, delay: 0.3, ease: "expo.out" });
      }
    }
    function closeMenu() {
      if (!menu || menu.hidden) return;
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "menú";
      if (window.lenis) window.lenis.start();
      menu.hidden = true;
    }
    if (toggle && menu) {
      toggle.addEventListener("click", () => (menu.hidden ? openMenu() : closeMenu()));
      document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());
    }
  }
})();
