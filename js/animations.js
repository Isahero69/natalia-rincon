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
    const word = $(".preloader__word [data-split='chars']", pre);
    const chars = word ? splitChars(word) : [];
    const tl = gsap.timeline({
      onComplete: () => { pre.remove(); },
    });
    if (chars.length) tl.fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 1, ease: EASE, stagger: 0.05 }, 0);
    tl.to(counter, {
      v: 100, duration: 1.8, ease: "power2.inOut",
      onUpdate: () => {
        num.textContent = String(Math.round(counter.v)).padStart(3, "0");
        bar.style.transform = `scaleX(${counter.v / 100})`;
      },
    }, 0)
      .to(chars, { yPercent: -110, duration: 0.6, ease: "power3.in", stagger: 0.025 }, "+=0.05")
      .to(".preloader__top, .preloader__foot", { opacity: 0, duration: 0.4 }, "<")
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
    tl.to("[data-hero-line] [data-write]", { clipPath: "inset(-40% -8% -40% -12%)", duration: 1.8, ease: "power2.inOut" }, 0.35);
    tl.fromTo(metas, { yPercent: 100, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1, ease: EASE, stagger: 0.06 }, 0.45);
  }

  function heroPrepare(reduce) {
    if (reduce) return;
    gsap.set("[data-hero-line] [data-write]", { clipPath: "inset(-40% 100% -40% -12%)" });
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
      if (el.closest("[data-hero-line]") || el.closest(".preloader")) return;
      if (reduce) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.8 }); return; }
      const chars = splitChars(el);
      gsap.fromTo(chars, { yPercent: 110 }, {
        yPercent: 0, duration: 1.2, ease: EASE, stagger: 0.03,
        scrollTrigger: { trigger: el, start: "top 92%", once: true },
      });
    });

    // Nombre en caligrafía fuera del hero: se "escribe" al entrar en pantalla
    $$("[data-write]", scope).forEach((el) => {
      if (el.closest("[data-hero-line]")) return;
      if (reduce) { gsap.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.8, scrollTrigger: { trigger: el, start: "top 90%", once: true } }); return; }
      gsap.fromTo(el, { clipPath: "inset(-40% 100% -40% -12%)" }, {
        clipPath: "inset(-40% -8% -40% -12%)", duration: 1.6, ease: "power2.inOut",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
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
    if (!c) return;
    // "¡" y "!" en lila, dando saltitos de emoción
    const t = $(".contact__title [data-split]");
    const chars = t ? splitChars(t) : [];
    const bangs = chars.length > 1 ? [chars[0], chars[chars.length - 1]] : [];
    bangs.forEach((b) => b.classList.add("ch--bang"));
    if (reduce) return;
    if (bangs.length) {
      gsap.timeline({ repeat: -1, repeatDelay: 1.6, delay: 1 })
        .to(bangs, { scale: 1.35, rotation: (k) => (k ? 16 : -16), yPercent: -14, duration: 0.22, ease: "power2.out", stagger: 0.08 })
        .to(bangs, { scale: 1, rotation: 0, yPercent: 0, duration: 0.9, ease: "elastic.out(1.1, 0.35)", stagger: 0.08 })
        .to(bangs, { rotation: (k) => (k ? -10 : 10), duration: 0.12, ease: "power1.inOut", yoyo: true, repeat: 3, stagger: 0.08 }, "+=0.3");
    }
    gsap.fromTo(c, { clipPath: "inset(6% 4% 0% 4%)" }, {
      clipPath: "inset(0% 0% 0% 0%)", ease: "none",
      scrollTrigger: { trigger: c, start: "top bottom", end: "top 30%", scrub: true },
    });
    const cards = $$(".channel", c);
    if (cards.length) gsap.fromTo(cards, { y: 60, opacity: 0, rotation: (k) => (k % 2 ? 3 : -3) }, {
      y: 0, opacity: 1, rotation: 0, duration: 1.1, ease: "back.out(1.6)", stagger: 0.12,
      scrollTrigger: { trigger: ".channels", start: "top 92%", once: true },
    });
  }


  /* ---------- Títulos que se "diseñan": selección, cinta, lápiz y esfero ---------- */
  // Herramientas dibujadas en SVG (negro, blanco y lila de la paleta)
  const TOOL_SVG = {
    // Puntero de mouse: la punta está en la esquina superior izquierda
    mouse: '<svg viewBox="0 0 32 40"><path d="M3 2 L3 31 L10.5 24 L15.5 36 L21 33.5 L16 22 L26 22 Z" fill="#fff" stroke="#0a0a0a" stroke-width="2.6" stroke-linejoin="round"/></svg>',
    // Lápiz: la punta está en la esquina inferior izquierda
    pencil: '<svg viewBox="0 0 64 64"><g stroke="#0a0a0a" stroke-width="2.6" stroke-linejoin="round">' +
      '<path d="M44 6 L58 20 L22 56 L8 42 Z" fill="#ce94f7"/><path d="M44 6 L58 20 L52 26 L38 12 Z" fill="#fff"/>' +
      '<path d="M8 42 L22 56 L3 61 Z" fill="#fff"/><path d="M3 61 L6.5 50.5 L13.5 57.5 Z" fill="#0a0a0a"/></g></svg>',
    // Esfero: cuerpo negro, punta inferior izquierda
    pen: '<svg viewBox="0 0 64 64"><g stroke="#0a0a0a" stroke-width="2.6" stroke-linejoin="round">' +
      '<path d="M46 4 L60 18 L24 54 L10 40 Z" fill="#0a0a0a"/><path d="M50 8 L56 14" stroke="#ce94f7" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M10 40 L24 54 L14 58 L6 50 Z" fill="#fff"/><path d="M6 50 L14 58 L3 61 Z" fill="#ce94f7"/></g></svg>',
  };
  const STAR = "M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z";

  function designTitles(reduce) {
    $$("[data-design]").forEach((h) => {
      if (h.querySelector(".dz")) return;
      const variant = h.dataset.design === "circle" ? "circle" : "underline";
      const INK = {
        underline: { vb: 60, d: "M6 38 C 140 14, 280 52, 450 30 S 760 10, 994 34" },
        // óvalo hecho a mano alrededor del título (cierra con un pequeño cruce)
        circle: { vb: 100, d: "M90 62 C 40 30, 260 6, 520 6 C 780 6, 990 22, 980 52 C 970 86, 700 97, 470 95 C 230 93, 14 82, 24 54 C 32 30, 170 14, 300 10" },
      }[variant];
      const dz = document.createElement("span");
      dz.className = "dz";
      dz.setAttribute("aria-hidden", "true");
      dz.innerHTML =
        // cinta con las puntas cortadas en "V"
        '<svg class="dz__ribbon" viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 10 L1000 0 L972 50 L1000 100 L0 90 L28 50 Z"/></svg>' +
        // trazo del lápiz
        '<svg class="dz__ink dz__ink--' + variant + '" viewBox="0 0 1000 ' + INK.vb + '" preserveAspectRatio="none"><path d="' + INK.d + '"/></svg>' +
        // caja de selección con sus 8 manijas y la etiqueta del programa de diseño
        '<span class="dz__sel">' + ["tl", "tc", "tr", "ml", "mr", "bl", "bc", "br"].map((k) => '<i class="dz__h dz__h--' + k + '"></i>').join("") +
        '<span class="dz__tag">' + (h.dataset.designName || h.id.replace("t-", "") || "titulo") + '.ai · 800</span></span>' +
        // destellos que dibuja el esfero
        [0, 1, 2].map((k) => '<svg class="dz__spark dz__spark--' + k + '" viewBox="0 0 24 24"><path d="' + STAR + '"/></svg>').join("") +
        '<span class="dz__tool dz__tool--mouse">' + TOOL_SVG.mouse + "</span>" +
        '<span class="dz__tool dz__tool--pencil">' + TOOL_SVG.pencil + "</span>" +
        '<span class="dz__tool dz__tool--pen">' + TOOL_SVG.pen + "</span>";
      dz.classList.add("dz--" + variant);
      h.prepend(dz);

      const ribbon = $(".dz__ribbon", dz), inkPath = $(".dz__ink path", dz), ink = $(".dz__ink", dz);
      const sel = $(".dz__sel", dz), handles = $$(".dz__h", dz), tag = $(".dz__tag", dz);
      const sparks = $$(".dz__spark", dz), sparkPaths = $$(".dz__spark path", dz);
      const mouse = $(".dz__tool--mouse", dz), pencil = $(".dz__tool--pencil", dz), pen = $(".dz__tool--pen", dz);
      const inkLen = inkPath.getTotalLength();
      gsap.set(inkPath, { strokeDasharray: inkLen });
      sparkPaths.forEach((p) => gsap.set(p, { strokeDasharray: p.getTotalLength() }));

      // Estado final (también es el de movimiento reducido): cinta, subrayado y destellos
      if (reduce) {
        gsap.set(inkPath, { strokeDashoffset: 0 });
        gsap.set([sel, mouse, pencil, pen], { autoAlpha: 0 });
        return;
      }

      // Posiciones en píxeles relativas al título (se recalculan en cada animación)
      const box = () => dz.getBoundingClientRect();
      const at = (fx, fy) => { const b = box(); return { x: b.width * fx, y: b.height * fy }; };
      const inkPoint = (prog) => {
        const b = box(), r = ink.getBoundingClientRect();
        const pt = inkPath.getPointAtLength(inkLen * prog);
        return { x: r.left - b.left + (pt.x / 1000) * r.width, y: r.top - b.top + (pt.y / INK.vb) * r.height };
      };
      const sparkPoint = (el) => { const b = box(), r = el.getBoundingClientRect(); return { x: r.left - b.left + r.width * 0.5, y: r.top - b.top + r.height * 0.5 }; };

      gsap.set([mouse, pencil, pen], { autoAlpha: 0 });
      gsap.set(sel, { autoAlpha: 0 });
      gsap.set(ribbon, { clipPath: "inset(0% 100% 0% 0%)", rotation: -7 });
      gsap.set(inkPath, { strokeDashoffset: inkLen });
      sparkPaths.forEach((p) => gsap.set(p, { strokeDashoffset: p.getTotalLength(), fillOpacity: 0 }));
      gsap.set(sparks, { scale: 0.4, transformOrigin: "50% 50%" });

      const pencilFollow = { p: 0 };
      const movePencil = () => { const q = inkPoint(pencilFollow.p); gsap.set(pencil, { x: q.x, y: q.y }); };

      const stir = () => {
        if (window.WAVES) gsap.to(window.WAVES, { excite: 0.7, duration: 0.6, ease: "power2.out", yoyo: true, repeat: 1, repeatDelay: 1.6, overwrite: "auto" });
        h.dispatchEvent(new CustomEvent("design:play", { bubbles: true }));
      };
      function build() {
        const tl = gsap.timeline({ defaults: { ease: "power2.inOut" } });
        tl.add(stir, 0);
        const start = at(1.15, 1.6), a = at(-0.015, -0.04), z = at(1.015, 1.12);

        // 1) El mouse entra, arrastra una selección sobre el título y suelta
        tl.set(mouse, { x: start.x, y: start.y, rotation: 0, scale: 1 })
          .to(mouse, { autoAlpha: 1, duration: 0.2 }, 0)
          .to(mouse, { x: a.x, y: a.y, duration: 0.75, ease: "power3.out" }, 0)
          .to(mouse, { scale: 0.82, duration: 0.1 }, 0.75)                                        // clic
          .set(sel, { autoAlpha: 1, clipPath: "inset(0% 100% 100% 0%)" }, 0.8)
          .set(handles, { scale: 0 }, 0.8)
          .set(tag, { autoAlpha: 0, y: 6 }, 0.8)
          .to(mouse, { x: z.x, y: z.y, duration: 0.7 }, 0.82)
          .to(sel, { clipPath: "inset(0% -2% -2% 0%)", duration: 0.7 }, 0.82)
          .to(mouse, { scale: 1, duration: 0.12 }, 1.52)                                           // suelta
          .to(handles, { scale: 1, duration: 0.35, ease: "back.out(3)", stagger: 0.03 }, 1.5)
          .to(tag, { autoAlpha: 1, y: 0, duration: 0.35, ease: "back.out(2)" }, 1.55)
          .to(mouse, { x: z.x + 60, y: z.y + 70, autoAlpha: 0, duration: 0.5, ease: "power2.in" }, 1.75)

        // 2) La cinta se "pega" detrás del texto, de izquierda a derecha, y se asienta
          .to(ribbon, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "power3.inOut" }, 1.8)
          .to(ribbon, { rotation: -1.6, duration: 1.2, ease: "elastic.out(1, 0.45)" }, 2.25)

        // 3) El lápiz entra y subraya siguiendo la curva
          .add(() => { pencilFollow.p = 0; movePencil(); }, 2.2)
          .fromTo(pencil, { autoAlpha: 0, rotation: -18 }, { autoAlpha: 1, rotation: 0, duration: 0.25 }, 2.2)
          .to(pencilFollow, { p: 1, duration: 1.05, ease: "power1.inOut", onUpdate: movePencil }, 2.4)
          .to(inkPath, { strokeDashoffset: 0, duration: 1.05, ease: "power1.inOut" }, 2.4)
          .to(pencil, { rotation: 8, duration: 0.15, yoyo: true, repeat: 5, ease: "sine.inOut" }, 2.45)  // vaivén de la mano
          .to(pencil, { autoAlpha: 0, y: "-=60", x: "+=40", duration: 0.45, ease: "power2.in" }, 3.5)

        // 4) La selección se apaga: el diseño quedó listo
          .to(sel, { autoAlpha: 0, duration: 0.4 }, 3.55);

        // 5) El esfero dibuja tres destellos
        let t = 3.55;
        sparks.forEach((s, k) => {
          const path = sparkPaths[k];
          tl.add(() => { const q = sparkPoint(s); gsap.set(pen, { x: q.x - 4, y: q.y + 6 }); }, t)
            .to(pen, { autoAlpha: 1, duration: 0.15 }, t)
            .to(pen, { x: "+=10", y: "-=12", rotation: -10, duration: 0.18, yoyo: true, repeat: 1, ease: "sine.inOut" }, t + 0.05)
            .to(path, { strokeDashoffset: 0, duration: 0.4, ease: "power1.inOut" }, t + 0.05)
            .to(s, { scale: 1, duration: 0.5, ease: "back.out(3)" }, t + 0.25)
            .to(path, { fillOpacity: 1, duration: 0.25 }, t + 0.4);
          t += 0.42;
        });
        tl.to(pen, { autoAlpha: 0, y: "-=50", x: "+=30", duration: 0.4, ease: "power2.in" }, t);
        return tl;
      }

      let tl = null, busy = false;
      const play = () => {
        if (busy) return; busy = true;
        if (tl) tl.kill();
        gsap.set(sel, { autoAlpha: 0 });
        tl = build().eventCallback("onComplete", () => { busy = false; startIdle(); });
      };
      // Después de diseñarse: la cinta ondea y los destellos titilan
      let idle = null;
      const startIdle = () => {
        if (idle) return;
        idle = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", duration: 2.2 } })
          .to(ribbon, { rotation: -0.6, y: -2, skewX: -2 }, 0)
          .to(sparks, { rotation: (k) => (k % 2 ? 25 : -25), scale: (k) => (k === 1 ? 0.7 : 1.2), stagger: 0.4 }, 0);
        ScrollTrigger.create({ trigger: h, start: "top bottom", end: "bottom top", onToggle: (st) => (st.isActive ? idle.resume() : idle.pause()) });
      };

      ScrollTrigger.create({ trigger: h, start: "top 82%", once: true, onEnter: () => gsap.delayedCall(0.35, play) });
      // Al pasar el mouse: el lápiz vuelve a repasar el subrayado
      h.addEventListener("pointerenter", () => {
        if (busy || !idle) return; busy = true;
        stir();
        pencilFollow.p = 0; movePencil();
        gsap.timeline({ onComplete: () => (busy = false) })
          .set(inkPath, { strokeDashoffset: inkLen })
          .fromTo(pencil, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 })
          .to(pencilFollow, { p: 1, duration: 0.7, ease: "power1.inOut", onUpdate: movePencil }, 0.1)
          .to(inkPath, { strokeDashoffset: 0, duration: 0.7, ease: "power1.inOut" }, 0.1)
          .to(sparks, { scale: 1.5, rotation: "+=90", duration: 0.3, ease: "back.out(3)", yoyo: true, repeat: 1, stagger: 0.06 }, 0.2)
          .to(pencil, { autoAlpha: 0, y: "-=40", duration: 0.3 }, 0.85);
      });
    });
  }


  /* ---------- "PORTAFOLIO" se diseña a sí mismo (ciclo continuo) ----------
     Guías de tipografía, un mouse que selecciona letras, las rellena de lila,
     ajusta su inclinación y al final "renderiza" la palabra completa. */
  function portfolioLife(reduce) {
    const line = $(".hero__line--outline");
    const word = line && $("[data-split='chars']", line);
    if (!word || reduce) return;
    const chars = splitChars(word);
    if (!chars.length) return;

    const pz = document.createElement("span");
    pz.className = "pz";
    pz.setAttribute("aria-hidden", "true");
    pz.innerHTML =
      '<i class="pz__guide pz__guide--cap"><b>cap height</b></i>' +
      '<i class="pz__guide pz__guide--base"><b>baseline</b></i>' +
      '<i class="pz__vguide"></i>' +
      '<span class="pz__sel">' + ["tl", "tr", "bl", "br"].map((k) => '<i class="dz__h dz__h--' + k + '"></i>').join("") +
      '<span class="pz__tag"></span></span>' +
      '<span class="pz__mouse">' + TOOL_SVG.mouse + "</span>";
    line.appendChild(pz);
    const capG = $(".pz__guide--cap", pz), baseG = $(".pz__guide--base", pz), vG = $(".pz__vguide", pz);
    const sel = $(".pz__sel", pz), tag = $(".pz__tag", pz), mouse = $(".pz__mouse", pz);
    gsap.set([capG, baseG], { scaleX: 0, autoAlpha: 0 });
    gsap.set([vG, sel, mouse], { autoAlpha: 0 });

    // Medidas relativas a la línea (se recalculan en cada ciclo por si cambia el tamaño)
    const rel = (el) => {
      const L = line.getBoundingClientRect(), r = el.getBoundingClientRect();
      return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height };
    };
    let visible = true;
    ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (st) => (visible = st.isActive) });

    const fills = ["#ce94f7", "#0a0a0a", "#ce94f7"];
    function cycle() {
      if (!visible || document.hidden) { gsap.delayedCall(1.5, cycle); return; }
      const first = rel(chars[0]), last = rel(chars[chars.length - 1]);
      const left = first.x, right = last.x + last.w, h = first.h;
      // Guías: altura de mayúsculas y línea base (proporciones de Inter Tight)
      const capY = first.y + h * 0.1, baseY = first.y + h * 0.9;
      gsap.set(capG, { x: left - h * 0.12, y: capY, width: right - left + h * 0.24 });
      gsap.set(baseG, { x: left - h * 0.12, y: baseY, width: right - left + h * 0.24 });

      // Tres letras al azar, en orden de lectura
      const picks = gsap.utils.shuffle(chars.map((_, k) => k)).slice(0, 3).sort((a, b) => a - b);
      const tl = gsap.timeline({ onComplete: () => gsap.delayedCall(2.2, cycle) });
      tl.to([capG, baseG], { scaleX: 1, autoAlpha: 1, duration: 0.7, ease: "power3.inOut", stagger: 0.12 }, 0);

      // El mouse entra desde abajo a la derecha
      const m0 = { x: right + h * 0.3, y: baseY + h * 0.5 };
      tl.set(mouse, { x: m0.x, y: m0.y, scale: 1 }, 0)
        .to(mouse, { autoAlpha: 1, duration: 0.2 }, 0.3);

      let t = 0.45;
      picks.forEach((k, n) => {
        const ch = chars[k];
        const r = rel(ch);
        const box = { x: r.x - h * 0.03, y: capY - h * 0.05, w: r.w + h * 0.06, h: baseY - capY + h * 0.1 };
        const fill = fills[n % fills.length];
        tl.to(mouse, { x: box.x + box.w * 0.6, y: box.y + box.h * 0.55, duration: 0.6, ease: "power3.inOut" }, t)
          .to(mouse, { scale: 0.8, duration: 0.08, yoyo: true, repeat: 1 }, t + 0.6)                     // clic
          .add(() => { tag.textContent = '"' + ch.textContent + '" · inter tight 800'; }, t + 0.62)
          .to(sel, { autoAlpha: 1, x: box.x, y: box.y, width: box.w, height: box.h, duration: n ? 0.35 : 0.01, ease: "power2.out" }, t + 0.62)
          .to(vG, { autoAlpha: 1, x: r.x + r.w / 2, y: capY - h * 0.15, height: baseY - capY + h * 0.3, duration: 0.3 }, t + 0.62)
          // la letra se "edita": se rellena, se inclina y rebota
          .to(ch, { color: fill, duration: 0.35, ease: "power1.out" }, t + 0.7)
          .to(ch, { scale: 1.12, rotation: n % 2 ? 6 : -6, duration: 0.25, ease: "power2.out" }, t + 0.7)
          .to(ch, { scale: 1, rotation: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" }, t + 0.95);
        t += 1.25;
      });

      // Se suelta la selección y la palabra entera se "renderiza" de izquierda a derecha
      tl.to([sel, vG], { autoAlpha: 0, duration: 0.3 }, t)
        .to(mouse, { x: right + h * 0.2, y: first.y - h * 0.3, autoAlpha: 0, duration: 0.6, ease: "power2.in" }, t)
        .to(chars, { color: "#ce94f7", duration: 0.25, stagger: 0.05 }, t + 0.3)
        .to(chars, { color: "rgba(206, 148, 247, 0)", duration: 0.5, stagger: 0.05 }, t + 0.3 + 0.25 + chars.length * 0.05)
        .to([capG, baseG], { scaleX: 0, autoAlpha: 0, transformOrigin: "100% 50%", duration: 0.6, ease: "power3.in", stagger: 0.1 }, t + 0.6)
        .set([capG, baseG], { transformOrigin: "0% 50%" });
    }
    gsap.delayedCall(2.4, cycle);
  }


  /* ---------- "Natalia Rincón": un trazo bézier vivo, editado con la pluma ----------
     Mientras el nombre se escribe, la pluma lo acompaña; luego dibuja un trazo lila
     con nodos y manijas, y cada cierto tiempo "edita" una manija: la curva se dobla. */
  function nameLife(reduce) {
    const line = $(".hero__line--script");
    const name = line && $(".script", line);
    if (!name) return;
    const NS = "http://www.w3.org/2000/svg";
    const nz = document.createElement("span");
    nz.className = "nz";
    nz.setAttribute("aria-hidden", "true");
    nz.innerHTML = '<svg class="nz__svg"><path class="nz__path"/><g class="nz__handles"></g><g class="nz__nodes"></g></svg>' +
      '<span class="nz__pen">' + TOOL_SVG.pen + "</span>";
    line.appendChild(nz);
    const svg = $(".nz__svg", nz), path = $(".nz__path", nz), gH = $(".nz__handles", nz), gN = $(".nz__nodes", nz), pen = $(".nz__pen", nz);

    // Nodos: posición (fracción del nombre) y manija de salida
    const A = [
      { fx: 0.03, fy: 0.97, ha: -0.25, hl: 0.12 },
      { fx: 0.36, fy: 0.9, ha: 0.12, hl: 0.14 },
      { fx: 0.68, fy: 1.0, ha: -0.18, hl: 0.13 },
      { fx: 0.98, fy: 0.84, ha: -0.4, hl: 0.08 },
    ];
    let pts = [];
    const nodes = A.map(() => { const r = document.createElementNS(NS, "rect"); r.setAttribute("class", "nz__node"); gN.appendChild(r); return r; });
    const hands = A.map(() => {
      const g = document.createElementNS(NS, "g");
      g.innerHTML = '<line class="nz__hl"/><line class="nz__hl"/><circle class="nz__hd" r="4"/><circle class="nz__hd" r="4"/>';
      gH.appendChild(g); return g;
    });
    function layout() {
      const L = line.getBoundingClientRect(), r = name.getBoundingClientRect();
      svg.setAttribute("width", L.width); svg.setAttribute("height", L.height);
      svg.setAttribute("viewBox", "0 0 " + L.width + " " + L.height);
      const ox = r.left - L.left, oy = r.top - L.top;
      pts = A.map((a) => ({ x: ox + r.width * a.fx, y: oy + r.height * a.fy, a }));
      draw();
    }
    function draw() {
      const w = pts.length ? pts[pts.length - 1].x - pts[0].x : 0;
      const H = pts.map((p) => ({ dx: Math.cos(p.a.ha) * w * p.a.hl, dy: Math.sin(p.a.ha) * w * p.a.hl }));
      let d = "M" + pts[0].x + " " + pts[0].y;
      for (let k = 1; k < pts.length; k++) {
        const p0 = pts[k - 1], p1 = pts[k];
        d += " C" + (p0.x + H[k - 1].dx) + " " + (p0.y + H[k - 1].dy) + " " + (p1.x - H[k].dx) + " " + (p1.y - H[k].dy) + " " + p1.x + " " + p1.y;
      }
      path.setAttribute("d", d);
      pts.forEach((p, k) => {
        nodes[k].setAttribute("x", p.x - 5); nodes[k].setAttribute("y", p.y - 5);
        nodes[k].setAttribute("width", 10); nodes[k].setAttribute("height", 10);
        const [l1, l2] = hands[k].querySelectorAll("line"), [c1, c2] = hands[k].querySelectorAll("circle");
        const ax = p.x - H[k].dx, ay = p.y - H[k].dy, bx = p.x + H[k].dx, by = p.y + H[k].dy;
        l1.setAttribute("x1", p.x); l1.setAttribute("y1", p.y); l1.setAttribute("x2", ax); l1.setAttribute("y2", ay);
        l2.setAttribute("x1", p.x); l2.setAttribute("y1", p.y); l2.setAttribute("x2", bx); l2.setAttribute("y2", by);
        c1.setAttribute("cx", ax); c1.setAttribute("cy", ay); c2.setAttribute("cx", bx); c2.setAttribute("cy", by);
      });
    }
    layout();
    window.addEventListener("resize", () => { layout(); gsap.set(path, { strokeDasharray: path.getTotalLength() + 1 }); });

    if (reduce) { gsap.set([gH, gN, pen], { autoAlpha: 0 }); return; }

    const len = () => path.getTotalLength();
    gsap.set(path, { strokeDasharray: len() + 1, strokeDashoffset: len() + 1 });
    gsap.set([...nodes], { scale: 0, transformOrigin: "50% 50%", transformBox: "fill-box" });
    gsap.set(gH, { autoAlpha: 0 });
    gsap.set(pen, { autoAlpha: 0 });
    const L0 = () => line.getBoundingClientRect(), R0 = () => name.getBoundingClientRect();

    // 1) La pluma acompaña la escritura del nombre (mismo tiempo que el recorte del hero)
    const intro = gsap.timeline({ delay: 0.35 });
    const follow = { p: 0 };
    intro.to(pen, { autoAlpha: 1, duration: 0.2 }, 0)
      .to(follow, {
        p: 1, duration: 1.8, ease: "power2.inOut",
        onUpdate: () => {
          const L = L0(), r = R0();
          const x = r.left - L.left + r.width * follow.p;
          const y = r.top - L.top + r.height * (0.55 + 0.18 * Math.sin(follow.p * Math.PI * 9));
          gsap.set(pen, { x, y });
        },
      }, 0)
    // 2) Luego dibuja el trazo bézier de izquierda a derecha y los nodos aparecen a su paso
      .to(pen, { x: () => pts[0].x, y: () => pts[0].y, duration: 0.5, ease: "power2.inOut" }, 1.85);
    const trace = { p: 0 };
    intro.to(trace, {
      p: 1, duration: 1.3, ease: "power1.inOut",
      onUpdate: () => {
        const q = path.getPointAtLength(len() * trace.p);
        gsap.set(pen, { x: q.x, y: q.y });
        gsap.set(path, { strokeDashoffset: (len() + 1) * (1 - trace.p) });
      },
    }, 2.4)
      .to(nodes, { scale: 1, duration: 0.4, ease: "back.out(3)", stagger: 0.38 }, 2.4)
      .to(gH, { autoAlpha: 1, duration: 0.4 }, 3.3)
      .to(pen, { autoAlpha: 0, x: "+=40", y: "-=50", duration: 0.45, ease: "power2.in" }, 3.75)
      .to([gH], { autoAlpha: 0, duration: 0.6 }, 4.6)
      .to(nodes, { scale: 0, duration: 0.4, stagger: 0.06 }, 4.7)
      .add(() => gsap.delayedCall(4, edit), 5.2);

    // 3) Edición periódica: una manija gira, la curva se dobla y el nombre "respira"
    let visible = true;
    ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: (st) => (visible = st.isActive) });
    function edit() {
      if (!visible || document.hidden) { gsap.delayedCall(2, edit); return; }
      layout();
      const k = gsap.utils.random([0, 1, 2, 3]);
      const a = A[k], ha0 = a.ha, hl0 = a.hl;
      gsap.timeline({ onComplete: () => gsap.delayedCall(gsap.utils.random(6, 9), edit) })
        .to(nodes, { scale: 1, duration: 0.35, ease: "back.out(3)", stagger: 0.05 }, 0)
        .to(gH, { autoAlpha: 1, duration: 0.35 }, 0.1)
        .to(a, { ha: ha0 + gsap.utils.random([-0.55, 0.55]), hl: hl0 * 1.6, duration: 0.9, ease: "power2.inOut", onUpdate: draw }, 0.5)
        .to(name, { skewX: -4, scaleY: 1.03, transformOrigin: "50% 100%", duration: 0.9, ease: "power2.inOut" }, 0.5)
        .to(a, { ha: ha0, hl: hl0, duration: 1.4, ease: "elastic.out(1, 0.45)", onUpdate: draw }, 1.5)
        .to(name, { skewX: 0, scaleY: 1, duration: 1.4, ease: "elastic.out(1, 0.45)" }, 1.5)
        .to(gH, { autoAlpha: 0, duration: 0.5 }, 2.9)
        .to(nodes, { scale: 0, duration: 0.35, stagger: 0.05 }, 3);
    }
  }

  /* ---------- Ambiente: retícula de puntos, figuras de diseño y coordenadas ----------
     Todo es sutil, va detrás del contenido y reacciona al cursor y a los títulos. */
  function ambient(reduce) {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // 1) Retícula de puntos (como una mesa de trabajo) que se revela alrededor del cursor
    const grid = document.createElement("div");
    grid.className = "dotgrid";
    grid.setAttribute("aria-hidden", "true");
    document.body.appendChild(grid);
    if (fine && !reduce) {
      const st = { x: innerWidth / 2, y: innerHeight / 2, r: 0 };
      const xTo = gsap.quickTo(st, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = gsap.quickTo(st, "y", { duration: 0.6, ease: "power3.out" });
      const rTo = gsap.quickTo(st, "r", { duration: 0.8, ease: "power3.out" });
      let base = 190;
      addEventListener("pointermove", (e) => { xTo(e.clientX); yTo(e.clientY); rTo(base); }, { passive: true });
      document.addEventListener("pointerleave", () => rTo(0));
      // Sobre los títulos el área se agranda
      $$("h1, h2, h3, [data-design]").forEach((t) => {
        t.addEventListener("pointerenter", () => { base = 320; rTo(base); });
        t.addEventListener("pointerleave", () => { base = 190; rTo(base); });
      });
      gsap.ticker.add(() => {
        grid.style.setProperty("--mx", st.x + "px");
        grid.style.setProperty("--my", st.y + "px");
        grid.style.setProperty("--mr", st.r + "px");
        grid.style.setProperty("--gy", -(window.scrollY * 0.15) % 26 + "px");
      });
    }

    // 2) Figuras de diseño flotando detrás de cada encabezado
    const SHAPES = [
      // círculo con mira
      '<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="30"/><path d="M40 2v18M40 60v18M2 40h18M60 40h18"/></svg>',
      // curva bézier con nodos y manijas
      '<svg viewBox="0 0 120 60"><path d="M8 50 C 30 6, 80 6, 112 40"/><path class="g-thin" d="M8 50 L30 6 M112 40 L80 6"/><rect class="g-node" x="4" y="46" width="8" height="8"/><rect class="g-node" x="108" y="36" width="8" height="8"/><circle class="g-dot" cx="30" cy="6" r="3"/><circle class="g-dot" cx="80" cy="6" r="3"/></svg>',
      // estrella de cuatro puntas
      '<svg viewBox="0 0 24 24"><path d="M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z"/></svg>',
      // marco de selección con manijas
      '<svg viewBox="0 0 90 60"><rect x="6" y="6" width="78" height="48" stroke-dasharray="4 4"/><rect class="g-node" x="2" y="2" width="8" height="8"/><rect class="g-node" x="80" y="2" width="8" height="8"/><rect class="g-node" x="2" y="50" width="8" height="8"/><rect class="g-node" x="80" y="50" width="8" height="8"/></svg>',
      // regla
      '<svg viewBox="0 0 120 24"><rect x="2" y="4" width="116" height="16" rx="2"/><path class="g-thin" d="M12 4v6M22 4v4M32 4v6M42 4v4M52 4v8M62 4v4M72 4v6M82 4v4M92 4v6M102 4v4"/></svg>',
      // mira "+"
      '<svg viewBox="0 0 24 24"><path d="M12 2v20M2 12h20"/></svg>',
    ];
    const hosts = $$(".sec-head, .contact, .project__head");
    hosts.forEach((host, n) => {
      const wrap = document.createElement("div");
      wrap.className = "ghosts";
      wrap.setAttribute("aria-hidden", "true");
      const picks = [n % SHAPES.length, (n + 2) % SHAPES.length, (n + 4) % SHAPES.length];
      // Siempre hacia la derecha y por fuera de los textos
      const spots = host.classList.contains("contact")
        ? [{ l: 70, t: 14 }, { l: 90, t: 30 }, { l: 56, t: 8 }]
        : [{ l: 70, t: -6 }, { l: 92, t: 26 }, { l: 84, t: 70 }];
      wrap.innerHTML = picks.map((s, k) => '<span class="ghost ghost--' + s + '" style="left:' + spots[k].l + "%;top:" + spots[k].t + '%">' + SHAPES[s] + "</span>").join("");
      host.prepend(wrap);
      const gs = $$(".ghost", wrap);
      if (reduce) return;
      gs.forEach((g, k) => {
        gsap.fromTo(g, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 1.2, ease: "back.out(2)", delay: 0.3 + k * 0.2,
          scrollTrigger: { trigger: host, start: "top 85%", once: true } });
        gsap.to(g, { y: k % 2 ? -14 : 14, rotation: k % 2 ? 10 : -10, duration: 4 + k * 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
        // paralaje suave con el scroll
        gsap.to(g.firstElementChild, { yPercent: (k + 1) * -35, ease: "none",
          scrollTrigger: { trigger: host, start: "top bottom", end: "bottom top", scrub: true } });
      });
      // Reaccionan cuando su título se diseña o se toca
      host.addEventListener("design:play", () => {
        gsap.fromTo(gs, { scale: 1 }, { scale: 1.35, rotation: "+=45", duration: 0.5, ease: "back.out(3)", yoyo: true, repeat: 1, stagger: 0.08, overwrite: false });
      });
      // y se apartan un poco del cursor
      if (fine) host.addEventListener("pointermove", (e) => {
        gs.forEach((g) => {
          const r = g.getBoundingClientRect();
          const dx = r.left + r.width / 2 - e.clientX, dy = r.top + r.height / 2 - e.clientY;
          const d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 260) * 36;
          gsap.to(g, { x: (dx / d) * f, duration: 0.8, ease: "power3.out", overwrite: "auto" });
        });
      });
    });

    // 3) Coordenadas junto al cursor, como en un programa de diseño
    if (fine && !reduce) {
      const c = document.createElement("div");
      c.className = "coords mono";
      c.setAttribute("aria-hidden", "true");
      document.body.appendChild(c);
      const cx = gsap.quickTo(c, "x", { duration: 0.25, ease: "power3.out" });
      const cy = gsap.quickTo(c, "y", { duration: 0.25, ease: "power3.out" });
      let shown = false;
      addEventListener("pointermove", (e) => {
        cx(e.clientX + 16); cy(e.clientY + 18);
        c.textContent = "x " + Math.round(e.clientX) + "  y " + Math.round(e.clientY + window.scrollY);
        const onLink = e.target.closest && e.target.closest("a, button, .channel");
        const want = !onLink;
        if (want !== shown) { shown = want; c.classList.toggle("is-on", want); }
      }, { passive: true });
    }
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


  /* ==========================================================
     Palabras secundarias con vida propia
     ========================================================== */

  // Palabra rotativa del hero: solo hay una palabra en pantalla (más la que sale),
  // así nunca se superponen, aunque la pestaña quede en segundo plano.
  function rotator(reduce) {
    $$("[data-rotator]").forEach((box) => {
      const words = (box.dataset.words || "").split("|").filter(Boolean);
      if (words.length < 2) return;
      let i = 0;
      let cur = $(".rotator__word", box);
      const fit = (el) => (box.style.width = el.offsetWidth + parseFloat(getComputedStyle(box).paddingLeft) * 2 + "px");
      fit(cur);
      window.addEventListener("resize", () => fit(cur));
      setInterval(() => {
        if (document.hidden) return;
        // limpieza defensiva: en el rótulo solo queda la palabra actual
        $$(".rotator__word", box).forEach((w) => { if (w !== cur) { gsap.killTweensOf(w); w.remove(); } });
        i = (i + 1) % words.length;
        const old = cur;
        const nw = document.createElement("span");
        nw.className = "rotator__word";
        nw.textContent = words[i];
        box.appendChild(nw);
        cur = nw;
        fit(nw);
        if (reduce) { old.remove(); return; }
        gsap.to(old, { yPercent: -110, duration: 0.6, ease: "expo.inOut", onComplete: () => old.remove() });
        gsap.fromTo(nw, { yPercent: 110 }, { yPercent: 0, duration: 0.6, ease: "expo.inOut" });
      }, 2400);
    });
  }

  // Frase que flota sobre las olas: cada letra sube y baja siguiendo una onda
  // que avanza; la cresta se pinta de lila. Al pasar el cursor, las olas se agitan.
  function wavyQuote(reduce) {
    const q = $("[data-wavy]");
    if (!q) return;
    $$(".wavy__line", q).forEach((line) => {
      line.setAttribute("aria-hidden", "true");
      line.innerHTML = Array.from(line.textContent.trim())
        .map((c) => (c === " " ? " " : '<span class="wavy__ch">' + c + "</span>"))
        .join("");
    });
    if (reduce) return;
    const chars = $$(".wavy__ch", q);
    let xs = [];
    const measure = () => (xs = chars.map((c) => { const r = c.getBoundingClientRect(); return (r.left + r.width / 2) / window.innerWidth; }));
    measure();
    window.addEventListener("resize", measure);

    let boost = 0, target = 0, visible = true;
    q.addEventListener("pointerenter", () => { target = 1; if (window.WAVES) window.WAVES.excite = 1; });
    q.addEventListener("pointerleave", () => { target = 0; if (window.WAVES) window.WAVES.excite = 0; });
    ScrollTrigger.create({ trigger: q, start: "top bottom", end: "bottom top", onToggle: (s) => (visible = s.isActive) });

    gsap.ticker.add((time) => {
      if (!visible) return;
      boost += (target - boost) * 0.06;
      const amp = 5 + boost * 12;
      chars.forEach((c, k) => {
        const ph = xs[k] * Math.PI * 2 * 1.4 - time * 1.8;
        const s = Math.sin(ph);
        c.style.transform = "translateY(" + (s * amp).toFixed(2) + "px) rotate(" + (Math.cos(ph) * (1.5 + boost * 5)).toFixed(2) + "deg)";
        c.classList.toggle("is-crest", s < -0.93);
      });
    });
  }

  // Texto que se "revuelve" al pasar el cursor (solo nodos de texto: conserva <br> y <span>)
  function scramble(reduce) {
    if (reduce) return;
    const glyphs = "abcdefghijklmnñopqrstuvwxyz0123456789/*+—";
    $$("[data-scramble]").forEach((el) => {
      let running = false;
      const run = () => {
        if (running) return; running = true;
        const nodes = [];
        const walk = (n) => n.childNodes.forEach((c) => (c.nodeType === 3 ? nodes.push(c) : walk(c)));
        walk(el);
        const orig = nodes.map((n) => n.nodeValue);
        const state = { p: 0 };
        gsap.to(state, {
          p: 1, duration: 0.6, ease: "none",
          onUpdate: () => nodes.forEach((n, k) => {
            const s = orig[k];
            const done = Math.floor(s.length * state.p);
            n.nodeValue = s.slice(0, done) + s.slice(done).replace(/\S/g, () => glyphs[(Math.random() * glyphs.length) | 0]);
          }),
          onComplete: () => { nodes.forEach((n, k) => (n.nodeValue = orig[k])); running = false; },
        });
      };
      el.addEventListener("pointerenter", run);
    });
  }

  // Enlaces de navegación con texto que rueda (doble línea)
  function rollLinks() {
    $$("[data-roll]").forEach((a) => {
      const t = a.textContent.trim();
      a.setAttribute("aria-label", t);
      a.innerHTML = `<span class="roll" aria-hidden="true"><span class="roll__in"><span>${t}</span><span>${t}</span></span></span>`;
    });
  }

  // Títulos que ondulan al pasar el cursor
  function waveTitles(reduce) {
    if (reduce) return;
    $$("[data-wave]").forEach((h) => {
      const chars = () => $$(".ch", h);
      let busy = false;
      h.addEventListener("pointerenter", () => {
        if (busy || !chars().length) return; busy = true;
        gsap.timeline({ onComplete: () => (busy = false) })
          .to(chars(), { yPercent: -18, rotation: (k) => (k % 2 ? 4 : -4), duration: 0.28, ease: "power2.out", stagger: 0.025 })
          .to(chars(), { yPercent: 0, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.4)", stagger: 0.025 }, 0.2);
      });
    });
  }

  // Cualidades: flotan solas y reaccionan al cursor
  function traits(reduce) {
    const items = $$("[data-trait]");
    if (!items.length || reduce) return;
    items.forEach((el, k) => {
      gsap.to(el, { y: k % 2 ? -4 : 4, rotation: k % 2 ? 1.5 : -1.5, duration: 2.4 + k * 0.3, ease: "sine.inOut", yoyo: true, repeat: -1, delay: k * 0.2 });
      el.addEventListener("pointerenter", () => gsap.to(el, { scale: 1.08, rotation: gsap.utils.random(-6, 6), duration: 0.5, ease: "back.out(3)", overwrite: "auto" }));
      el.addEventListener("pointerleave", () => gsap.to(el, { scale: 1, duration: 0.6, ease: "elastic.out(1, 0.4)" }));
    });
  }

  /* ---------- Retrato: entrada, respiración y giro 3D suave ---------- */
  function portrait(reduce) {
    const fig = $("[data-portrait]");
    if (!fig) return;
    const img = $("[data-portrait-img]", fig);
    const blob = $(".portrait__blob", fig);
    const tags = $$(".portrait__tag", fig);
    if (reduce) {
      gsap.fromTo(fig, { opacity: 0 }, { opacity: 1, duration: 0.8, scrollTrigger: { trigger: fig, start: "top 85%", once: true } });
      return;
    }
    const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 80%", once: true } });
    tl.fromTo(blob, { scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: "expo.out" })
      .fromTo(img, { yPercent: 18, opacity: 0, scale: 0.92 }, { yPercent: 0, opacity: 1, scale: 1, duration: 1.3, ease: "expo.out" }, 0.15)
      .fromTo(tags, { scale: 0, rotation: -12 }, { scale: 1, rotation: 0, duration: 0.9, ease: "back.out(2.2)", stagger: 0.15 }, 0.6);

    // Respiración: un vaivén lento y elegante
    gsap.to(img, { y: -12, duration: 3.2, ease: "sine.inOut", yoyo: true, repeat: -1 });
    tags.forEach((t, k) => gsap.to(t, { y: k ? 8 : -8, x: k ? -4 : 4, duration: 2.6 + k, ease: "sine.inOut", yoyo: true, repeat: -1 }));

    // Giro 3D sutil siguiendo el cursor
    const rx = gsap.quickTo(img, "rotationX", { duration: 0.8, ease: "power3.out" });
    const ry = gsap.quickTo(img, "rotationY", { duration: 0.8, ease: "power3.out" });
    const bx = gsap.quickTo(blob, "x", { duration: 1.2, ease: "power3.out" });
    const by = gsap.quickTo(blob, "y", { duration: 1.2, ease: "power3.out" });
    const area = fig.closest("section") || fig;
    area.addEventListener("pointermove", (e) => {
      const r = fig.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const ny = (e.clientY - (r.top + r.height / 2)) / r.height;
      ry(gsap.utils.clamp(-9, 9, nx * 14)); rx(gsap.utils.clamp(-7, 7, -ny * 10));
      bx(-nx * 24); by(-ny * 18);
    });
    area.addEventListener("pointerleave", () => { rx(0); ry(0); bx(0); by(0); });
  }

  /* ---------- Programas: Natalia salta de ícono en ícono ---------- */
  function programs(reduce) {
    const stage = $("[data-programs]");
    const hopper = $("[data-hopper]");
    const list = $("[data-programs-list]");
    if (!stage || !hopper || !list) return;
    const items = $$(".prog", list);
    if (!items.length) return;
    const body = $(".hopper__body", hopper);
    let current = -1, auto = null, paused = false, inView = false, jumping = null;

    const target = (i) => {
      const icon = $(".prog__icon", items[i]);
      const s = stage.getBoundingClientRect(), r = icon.getBoundingClientRect();
      // En móvil Natalia camina por el borde derecho, a la altura del ícono activo
      if (window.innerWidth < 900) return { x: s.width - hopper.offsetWidth, y: r.bottom - s.top - hopper.offsetHeight };
      return { x: r.left - s.left + r.width / 2 - hopper.offsetWidth / 2, y: r.top - s.top - hopper.offsetHeight + 4 };
    };

    // Partes del cuerpo (rotan sobre hombros y caderas)
    const head = $(".hopper__head", hopper);
    const armL = $(".arm--l", hopper), armR = $(".arm--r", hopper);
    const legL = $(".leg--l", hopper), legR = $(".leg--r", hopper);
    const skirt = $(".skirt", hopper);
    gsap.set(armL, { svgOrigin: "38 13" }); gsap.set(armR, { svgOrigin: "62 13" });
    gsap.set(legL, { svgOrigin: "45 62" }); gsap.set(legR, { svgOrigin: "55 62" });
    gsap.set(skirt, { svgOrigin: "50 46" });

    // Reposo: brazos y cabeza se mecen suavemente
    const idle = gsap.timeline({ repeat: -1, yoyo: true, paused: true, defaults: { duration: 1.2, ease: "sine.inOut" } })
      .to(armL, { rotation: 8 }, 0).to(armR, { rotation: -8 }, 0).to(head, { rotation: 4, y: -2 }, 0)
      .to(skirt, { rotation: 2.5, scaleX: 1.03 }, 0);

    // Saludo con la mano derecha
    const greet = () => gsap.timeline()
      .to(armR, { rotation: -150, duration: 0.35, ease: "back.out(2)" })
      .to(armR, { rotation: -122, duration: 0.18, ease: "sine.inOut", yoyo: true, repeat: 5 })
      .to(head, { rotation: -6, duration: 0.3, ease: "sine.inOut" }, 0.1)
      .to([armR, head], { rotation: 0, duration: 0.45, ease: "power2.inOut" })
      .add(() => idle.restart());

    const showUses = (i) => {
      items.forEach((it, k) => it.classList.toggle("is-active", k === i));
      list.classList.add("is-live");
      const uses = $$(".prog__uses li", items[i]);
      gsap.fromTo(uses, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: reduce ? 0.2 : 0.5, ease: "power3.out", stagger: reduce ? 0 : 0.07 });
      const icon = $(".prog__icon", items[i]);
      if (!reduce) gsap.fromTo(icon, { scaleY: 0.82, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.8, ease: "elastic.out(1, 0.35)" });
    };

    const go = (i, instant = false) => {
      if (i === current && !instant) return;
      const p = target(i);
      if (jumping) jumping.kill();
      if (instant || reduce || current < 0) {
        gsap.set(hopper, { x: p.x, y: p.y, opacity: 1 });
        if (current < 0 && !reduce) {
          gsap.fromTo(hopper, { opacity: 0, y: p.y - 60 }, { opacity: 1, y: p.y, duration: 0.8, ease: "bounce.out" });
          jumping = gsap.timeline({ delay: 0.7 }).add(greet());
        }
        current = i; showUses(i); return;
      }
      idle.pause();
      const from = { x: gsap.getProperty(hopper, "x"), y: gsap.getProperty(hopper, "y") };
      const peak = Math.min(from.y, p.y) - Math.max(70, Math.abs(p.x - from.x) * 0.25);
      const dir = p.x >= from.x ? 1 : -1;
      current = i;
      jumping = gsap.timeline()
        .to(armL, { rotation: -28, duration: 0.14, ease: "power2.in" }, 0)                          // impulso con los brazos
        .to(armR, { rotation: 28, duration: 0.14, ease: "power2.in" }, 0)
        .to(armL, { rotation: 150, duration: 0.3, ease: "power2.out" }, 0.14)                        // brazos arriba
        .to(armR, { rotation: -150, duration: 0.3, ease: "power2.out" }, 0.14)
        .to(legL, { rotation: -14, duration: 0.3, ease: "power2.out" }, 0.14)                        // piernas recogidas
        .to(legR, { rotation: -22, duration: 0.3, ease: "power2.out" }, 0.14)
        .to(skirt, { scaleX: 1.18, scaleY: 0.86, rotation: -4 * dir, duration: 0.3, ease: "power2.out" }, 0.14) // la falda vuela
        .to(skirt, { scaleX: 1, scaleY: 1, rotation: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" }, 0.84)
        .to(head, { rotation: 8 * dir, duration: 0.3 }, 0.14)
        .to([armL, armR, legL, legR, head], { rotation: 0, duration: 0.3, ease: "power2.in" }, 0.55)
        .add(greet(), 1.05)
        .to(body, { scaleY: 0.82, scaleX: 1.1, duration: 0.14, ease: "power2.in" }, 0)                  // se agacha
        .to(body, { scaleY: 1.08, scaleX: 0.94, rotation: 14 * dir, duration: 0.25, ease: "power2.out" })
        .to(hopper, { x: p.x, duration: 0.7, ease: "power1.inOut" }, 0.14)
        .to(hopper, { y: peak, duration: 0.35, ease: "power2.out" }, 0.14)
        .to(hopper, { y: p.y, duration: 0.35, ease: "power2.in" }, 0.49)
        .to(body, { rotation: 0, duration: 0.3, ease: "power2.out" }, 0.55)
        .to(body, { scaleY: 0.8, scaleX: 1.14, duration: 0.1, ease: "power2.out" }, 0.84)        // aterriza
        .add(() => showUses(i), 0.84)
        .to(body, { scaleY: 1, scaleX: 1, duration: 0.6, ease: "elastic.out(1, 0.35)" }, 0.94);
    };

    // Primera aparición: espera a que los íconos terminen de entrar
    let entered = false;
    const enter = () => {
      inView = true;
      if (entered) return;
      entered = true;
      gsap.delayedCall(reduce ? 0 : 1.1, () => { go(0, true); startAuto(); });
    };

    const startAuto = () => {
      if (auto || reduce) return;
      auto = setInterval(() => { if (!paused && inView) go((current + 1) % items.length); }, 3000);
    };

    // Clic en un ícono: salta hasta él y pausa el recorrido automático un momento
    list.addEventListener("click", (e) => {
      const b = e.target.closest("[data-prog-btn]");
      if (!b) return;
      go(+b.dataset.progBtn);
      paused = true; clearTimeout(go._t); go._t = setTimeout(() => (paused = false), 7000);
    });

    ScrollTrigger.create({
      trigger: stage, start: "top 75%", end: "bottom 20%",
      onEnter: () => enter(),
      onEnterBack: () => enter(),
      onLeave: () => (inView = false),
      onLeaveBack: () => (inView = false),
    });

    // Reubicar al cambiar el tamaño de la ventana
    window.addEventListener("resize", () => { if (current >= 0) { if (jumping) jumping.kill(); gsap.set(body, { scale: 1, rotation: 0 }); const p = target(current); gsap.set(hopper, { x: p.x, y: p.y, opacity: 1 }); } });

    // Entrada escalonada de los íconos
    gsap.fromTo($$(".prog__icon", list), { y: reduce ? 0 : 40, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.9, ease: "back.out(1.8)", stagger: 0.08,
      scrollTrigger: { trigger: list, start: "top 85%", once: true },
    });
  }

  return {
    rotator, wavyQuote, scramble, rollLinks, waveTitles, designTitles, portfolioLife, nameLife, ambient, traits, portrait, programs,
    splitChars, splitLines, preloader, heroPrepare, heroIntro, heroScroll,
    textReveals, imageReveals, rowReveals, workPreview, marquee, contactPanel,
    magnetic, curtainIn, curtainOut,
  };
})();
