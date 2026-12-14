/* ==========================================================
   animations.js — todas las animaciones (GSAP + ScrollTrigger).
   Duraciones 0.6–1.2 s · easing expo.out / power4.out.
   Cada función recibe `reduce` (prefers-reduced-motion) y,
   si está activo, se limita a fundidos simples.
   ========================================================== */
window.ANIM = (function () {
  "use strict";
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const EASE = "expo.out";

  /* ---------- Utilidades de división de texto ---------- */

  // Letras: cada palabra queda en un bloque sin salto interno; cada letra es animable.
  function splitChars(el) {
    if (el.dataset.splitDone) return $$(".ch", el);
    const text = el.textContent.trim();
    el.setAttribute("aria-label", text);
    el.innerHTML = text.split(" ").map((w) =>
      `<span class="wd" aria-hidden="true">${Array.from(w).map((c) => `<span class="ch">${c}</span>`).join("")}</span>`
    ).join('<span class="sp" aria-hidden="true"> </span>');
    el.dataset.splitDone = "1";
    return $$(".ch", el);
  }

  // Líneas: agrupa palabras por posición vertical y envuelve cada línea en una máscara.
  function splitLines(el) {
    const original = el.innerHTML;
    const words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map((w) => `<span class="w">${w}</span>`).join(" ");
    const lines = [];
    let lastTop = null;
    $$(".w", el).forEach((w) => {
      const top = w.offsetTop;
      if (lastTop === null || Math.abs(top - lastTop) > 4) { lines.push([]); lastTop = top; }
      lines[lines.length - 1].push(w.textContent);
    });
    el.innerHTML = lines.map((l) => `<span class="ln"><span class="ln__in">${l.join(" ")}</span></span>`).join("");
    return { lines: $$(".ln__in", el), revert: () => (el.innerHTML = original) };
  }

  /* ---------- 1. Preloader ---------- */
  function preloader(onDone) {
    const pre = $(".preloader");
    if (!pre) { onDone(); return; }
    const num = $(".preloader__num", pre);
    const bar = $(".preloader__bar span", pre);
    const counter = { v: 0 };
    const tl = gsap.timeline({
      onComplete: () => { pre.remove(); },
    });
    tl.to(counter, {
      v: 100, duration: 1.8, ease: "power2.inOut",
      onUpdate: () => {
        num.textContent = String(Math.round(counter.v)).padStart(3, "0");
        bar.style.transform = `scaleX(${counter.v / 100})`;
      },
    })
      .to(".preloader__count, .preloader__top, .preloader__bar", { yPercent: -40, opacity: 0, duration: 0.6, ease: "power3.in" }, "+=0.1")
      .to(pre, { clipPath: "inset(0 0 100% 0)", duration: 1.1, ease: "expo.inOut" }, "-=0.2")
      .add(onDone, "-=0.75");
  }

  /* ---------- 2. Hero ---------- */
  function heroIntro(reduce) {
    const lines = $$("[data-hero-line] [data-split='chars']");
    const metas = $$("[data-hero-meta]");
    if (reduce) {
      gsap.fromTo([...lines, ...metas], { opacity: 0 }, { opacity: 1, duration: 0.8, stagger: 0.05 });
      return;
    }
    const tl = gsap.timeline();
    lines.forEach((l, i) => {
      const chars = splitChars(l);
      tl.fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: EASE, stagger: 0.035 }, i * 0.12);
    });
    tl.fromTo(metas, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.06 }, 0.45);
  }

  function heroPrepare(reduce) {
    if (reduce) return;
    $$("[data-hero-line] [data-split='chars']").forEach((l) => gsap.set(splitChars(l), { yPercent: 110 }));
    gsap.set("[data-hero-meta]", { opacity: 0 });
  }

  // Al hacer scroll, las dos líneas del nombre se separan y el hero se desvanece.
  function heroScroll(reduce) {
    const hero = $(".hero");
    if (!hero || reduce) return;
    const [a, b] = $$("[data-hero-line]");
    const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    tl.to(a, { xPercent: -12, ease: "none" }, 0)
      .to(b, { xPercent: 10, ease: "none" }, 0)
      .to(".hero__title", { yPercent: 30, opacity: 0.15, ease: "none" }, 0)
      .to(".hero__foot, .hero__meta", { opacity: 0, ease: "none" }, 0);
  }

  /* ---------- 4. Reveal de textos ---------- */
  function textReveals(reduce, scope = document) {
    $$("[data-split='lines']", scope).forEach((el) => {
      if (el.closest("[data-hero-line]")) return;
      if (reduce) {
        gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.8, scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        return;
      }
      const { lines, revert } = splitLines(el);
      gsap.fromTo(lines, { yPercent: 110 }, {
        yPercent: 0, duration: 1.1, ease: EASE, stagger: 0.08,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onComplete: revert, // restaura el texto para que vuelva a fluir en resize
      });
    });

    $$("[data-split='chars']", scope).forEach((el) => {
      if (el.closest("[data-hero-line]")) return;
      if (reduce) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.8 }); return; }
      const chars = splitChars(el);
      gsap.fromTo(chars, { yPercent: 110 }, {
        yPercent: 0, duration: 1.2, ease: EASE, stagger: 0.03,
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    $$("[data-fade]", scope).forEach((el, i) => {
      gsap.fromTo(el, { opacity: 0, y: reduce ? 0 : 24 }, {
        opacity: 1, y: 0, duration: 1, ease: EASE, delay: (i % 4) * 0.06,
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    $$("[data-reveal-list]", scope).forEach((ul) => {
      gsap.fromTo(ul.children, { opacity: 0, y: reduce ? 0 : 16 }, {
        opacity: 1, y: 0, duration: 0.8, ease: EASE, stagger: 0.05,
        scrollTrigger: { trigger: ul, start: "top 90%", once: true },
      });
    });

    $$(".sec-head", scope).forEach((h) => {
      const bits = $$(".sec-head__idx, .sec-head__count", h);
      if (!bits.length) return;
      gsap.fromTo(bits, { opacity: 0 }, { opacity: 1, duration: 1, stagger: 0.1, scrollTrigger: { trigger: h, start: "top 85%", once: true } });
    });
  }

  /* ---------- 5. Imágenes: clip-path + parallax interno ---------- */
  function imageReveals(reduce, scope = document) {
    $$("[data-reveal-img]", scope).forEach((fig) => {
      if (reduce) {
        gsap.fromTo(fig, { opacity: 0 }, { opacity: 1, duration: 0.8, scrollTrigger: { trigger: fig, start: "top 90%", once: true } });
        return;
      }
      gsap.fromTo(fig, { clipPath: "inset(100% 0% 0% 0%)" }, {
        clipPath: "inset(0% 0% 0% 0%)", duration: 1.2, ease: "expo.inOut",
        scrollTrigger: { trigger: fig, start: "top 85%", once: true },
      });
      const inner = $("[data-parallax]", fig);
      if (inner) {
        gsap.fromTo(inner, { yPercent: -5, scale: 1.1 }, {
          yPercent: 5, scale: 1.1, ease: "none",
          scrollTrigger: { trigger: fig, start: "top bottom", end: "bottom top", scrub: true },
        });
      }
    });
  }

  /* ---------- Filas: índice de trabajo y experiencia ---------- */
  function rowReveals(reduce) {
    const rows = $$(".work__item, [data-reveal-row]");
    rows.forEach((row) => {
      gsap.fromTo(row, { "--line": 0, opacity: reduce ? 0 : 1 }, {
        "--line": 1, opacity: 1, duration: 1.2, ease: "expo.inOut",
        scrollTrigger: { trigger: row, start: "top 92%", once: true },
      });
      if (reduce) return;
      const parts = row.querySelectorAll(".work__num, .work__title-in, .work__cat, .work__year, .work__arrow, .exp__num, .exp__area, .exp__items li");
      gsap.fromTo(parts, { yPercent: 100, opacity: 0 }, {
        yPercent: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.03,
        scrollTrigger: { trigger: row, start: "top 92%", once: true },
      });
    });
  }

  /* ---------- 6. Vista previa flotante que sigue al cursor ---------- */
  function workPreview(reduce) {
    const preview = $(".preview");
    const inner = $("[data-preview]");
    const list = $("[data-work-list]");
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!preview || !list || !fine) { if (preview) preview.remove(); return; }

    const xTo = gsap.quickTo(preview, "x", { duration: reduce ? 0.01 : 0.7, ease: "power3.out" });
    const yTo = gsap.quickTo(preview, "y", { duration: reduce ? 0.01 : 0.7, ease: "power3.out" });
    const rTo = gsap.quickTo(preview, "rotation", { duration: 0.9, ease: "power3.out" });
    gsap.set(preview, { xPercent: -50, yPercent: -50, scale: 0, opacity: 0 });

    let lastX = 0;
    list.addEventListener("pointermove", (e) => {
      xTo(e.clientX); yTo(e.clientY);
      if (!reduce) rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.5));
      lastX = e.clientX;
    });
    list.addEventListener("pointerenter", (e) => {
      gsap.set(preview, { x: e.clientX, y: e.clientY });
      gsap.to(preview, { scale: 1, opacity: 1, duration: reduce ? 0.2 : 0.7, ease: EASE });
    });
    list.addEventListener("pointerleave", () => {
      gsap.to(preview, { scale: 0, opacity: 0, rotation: 0, duration: 0.6, ease: "power3.out" });
      list.classList.remove("is-hovering");
    });
    $$(".work__item", list).forEach((item) => {
      const on = () => {
        const i = +item.dataset.index;
        gsap.to(inner, { yPercent: -100 * i, duration: reduce ? 0.01 : 0.8, ease: "expo.out" });
        list.classList.add("is-hovering");
        $$(".work__item", list).forEach((el) => el.classList.toggle("is-active", el === item));
      };
      item.addEventListener("pointerenter", on);
      item.querySelector("a").addEventListener("focus", on);
    });
  }

  /* ---------- 8. Marquee que responde a la velocidad del scroll ---------- */
  function marquee(reduce) {
    const track = $("[data-marquee]");
    if (!track) return;
    const chunk = track.firstElementChild;
    // Duplicamos el contenido hasta cubrir dos veces el ancho de la pantalla
    const reps = Math.max(2, Math.ceil((window.innerWidth * 2) / chunk.offsetWidth) + 1);
    for (let i = 1; i < reps; i++) track.appendChild(chunk.cloneNode(true));
    if (reduce) return;
    const dist = chunk.offsetWidth;
    const loop = gsap.to(track, { x: -dist, duration: dist / 90, ease: "none", repeat: -1 });
    let dir = 1;
    ScrollTrigger.create({
      trigger: ".marquee", start: "top bottom", end: "bottom top",
      onUpdate: (self) => {
        const v = self.getVelocity();
        if (self.direction !== dir) dir = self.direction;
        const boost = gsap.utils.clamp(1, 6, 1 + Math.abs(v) / 400);
        gsap.to(loop, { timeScale: dir * boost, duration: 0.2, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.2, ease: "power2.out" });
      },
    });
    gsap.fromTo(".marquee", { skewY: 0 }, {
      skewY: -2, ease: "none",
      scrollTrigger: { trigger: ".marquee", start: "top bottom", end: "bottom top", scrub: true },
    });
  }

  /* ---------- Contacto: el panel blanco se expande al entrar ---------- */
  function contactPanel(reduce) {
    const c = $(".contact");
    if (!c || reduce) return;
    gsap.fromTo(c, { clipPath: "inset(6% 4% 0% 4%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", ease: "none",
      scrollTrigger: { trigger: c, start: "top bottom", end: "top 30%", scrub: true },
    });
    gsap.fromTo(".contact__mail", { yPercent: 40, opacity: 0 }, {
      yPercent: 0, opacity: 1, duration: 1.2, ease: EASE,
      scrollTrigger: { trigger: ".contact__mail", start: "top 92%", once: true },
    });
  }

  /* ---------- 9. Botones magnéticos ---------- */
  function magnetic(reduce) {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduce || !fine) return;
    $$(".magnetic").forEach((btn) => {
      const inner = btn.querySelector(".magnetic__inner") || btn;
      const xTo = gsap.quickTo(btn, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.6, ease: "power3.out" });
      const ixTo = gsap.quickTo(inner, "x", { duration: 0.6, ease: "power3.out" });
      const iyTo = gsap.quickTo(inner, "y", { duration: 0.6, ease: "power3.out" });
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        xTo(dx * 0.35); yTo(dy * 0.45); ixTo(dx * 0.15); iyTo(dy * 0.2);
      });
      btn.addEventListener("pointerleave", () => {
        gsap.to([btn, inner], { x: 0, y: 0, duration: 1, ease: "elastic.out(1, 0.35)" });
      });
    });
  }

  /* ---------- 10. Transición entre páginas (telón) ---------- */
  function curtainIn(reduce) {
    const c = $(".curtain");
    if (!c) return;
    const covering = c.classList.contains("is-covering") || document.documentElement.classList.contains("is-transitioning");
    if (!covering) return;
    gsap.fromTo(c, { scaleY: 1, transformOrigin: "50% 0%" }, {
      scaleY: 0, duration: reduce ? 0.4 : 1, ease: "expo.inOut", delay: 0.05,
      onComplete: () => {
        c.classList.remove("is-covering");
        document.documentElement.classList.remove("is-transitioning");
        gsap.set(c, { clearProps: "transform" });
      },
    });
  }

  function curtainOut(href, reduce) {
    const c = $(".curtain");
    sessionStorage.setItem("lr-transition", "1");
    if (!c) { location.href = href; return; }
    gsap.fromTo(c, { scaleY: 0, transformOrigin: "50% 100%" }, {
      scaleY: 1, duration: reduce ? 0.3 : 0.8, ease: "expo.inOut",
      onComplete: () => (location.href = href),
    });
  }

  return {
    splitChars, splitLines, preloader, heroPrepare, heroIntro, heroScroll,
    textReveals, imageReveals, rowReveals, workPreview, marquee, contactPanel,
    magnetic, curtainIn, curtainOut,
  };
})();
