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
    rotator, wavyQuote, scramble, rollLinks, waveTitles, traits, portrait, programs,
    splitChars, splitLines, preloader, heroPrepare, heroIntro, heroScroll,
    textReveals, imageReveals, rowReveals, workPreview, marquee, contactPanel,
    magnetic, curtainIn, curtainOut,
  };
})();
