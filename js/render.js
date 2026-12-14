/* ==========================================================
   render.js — construye el HTML a partir de js/data.js
   (índice de proyectos, experiencia, redes, página de proyecto).
   ========================================================== */
(function () {
  "use strict";

  const SITE = window.SITE || {};
  const PROJECTS = window.PROJECTS || [];
  const EXPERIENCE = window.EXPERIENCE || [];
  const PROGRAMS_LIST = window.PROGRAMS || [];

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const pad = (n, l = 2) => String(n).padStart(l, "0");
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Portada generativa (cuando no hay imagen) ---------- */
  function coverHTML(p, i, opts = {}) {
    const inv = i % 2 === 1 ? " cover--inv" : "";
    const img = p.images && p.images[0];
    if (img && !opts.forceGlyph) {
      return `<div class="cover cover--img"><img src="${esc(img.src)}" alt="${esc(img.alt || p.title)}" width="${img.w || 1600}" height="${img.h || 1000}" ${opts.eager ? "" : 'loading="lazy"'} decoding="async"></div>`;
    }
    return `<div class="cover cover--${i % 5}${inv}" role="img" aria-label="portada de ${esc(p.title)}">
      <span class="cover__num mono">${pad(i + 1)}</span>
      <span class="cover__cat mono">${esc(p.category)}</span>
      <span class="cover__glyph">${esc(p.glyph || p.title)}</span>
      <span class="cover__title mono">${esc(p.title)} — ${esc(p.year)}</span>
      <span class="cover__sq"></span>
    </div>`;
  }

  /* ---------- Marco de formato (pieza de ejemplo) ---------- */
  function markHTML(f, p) {
    const g = esc(p.glyph || "");
    const t = esc(p.title);
    switch (f.mark) {
      case "story":
        return `<div class="mk mk--story"><div class="mk__bars"><i></i><i></i><i></i></div>
          <b class="mk__big">${g}</b><span class="mk__line">${t}</span><span class="mono mk__cta">desliza ↑</span></div>`;
      case "grid":
        return `<div class="mk mk--grid">${Array.from({ length: 9 }, (_, k) =>
          `<i class="${k % 3 === 1 ? "on" : ""}">${k % 4 === 0 ? g : ""}</i>`).join("")}</div>`;
      case "palette":
        return `<div class="mk mk--palette"><i style="background:var(--c-black)"><em>#0A0A0A</em></i><i style="background:var(--c-white)"><em>#FFFFFF</em></i><i style="background:var(--c-gray)"><em>#B0B0B0</em></i><i style="background:var(--c-accent)"><em>#CE94F7</em></i><b>Aa — Inter Tight</b></div>`;
      case "desktop":
      case "content":
        return `<div class="mk mk--web"><div class="mk__bar"><i></i><i></i><i></i></div>
          <b class="mk__big">${f.mark === "content" ? t : g}</b><div class="mk__rows"><i></i><i></i><i></i></div></div>`;
      case "mobile":
        return `<div class="mk mk--mobile"><div class="mk__bar"></div><b class="mk__big">${g}</b><div class="mk__rows"><i></i><i></i></div></div>`;
      case "link":
        return `<div class="mk mk--link"><div class="mk__media"><b class="mk__big">${g}</b></div><div class="mk__cap"><span>${t}</span><span class="mono">más información →</span></div></div>`;
      case "ad":
        return `<div class="mk mk--ad"><span class="mono">patrocinado</span><b class="mk__big">${g}</b><span class="mk__line">${esc(p.summary)}</span></div>`;
      case "card":
      case "letter":
        return `<div class="mk mk--paper"><b class="mk__logo">${g}</b><div class="mk__rows"><i></i><i></i><i></i></div></div>`;
      case "banner":
      case "poster":
        return `<div class="mk mk--poster"><b class="mk__big">${g}</b><span class="mk__line">${esc(p.summary)}</span></div>`;
      case "tag":
      case "burst":
        return `<div class="mk mk--burst"><b class="mk__big">%</b><span class="mono">oferta — punto de venta</span></div>`;
      case "logo":
        return `<div class="mk mk--logo"><b class="mk__big">${g}</b><span class="mono">marca — versión principal</span></div>`;
      default:
        return `<div class="mk mk--post"><b class="mk__big">${g}</b><span class="mk__line">${esc(p.summary)}</span></div>`;
    }
  }

  function frameClass(ar) {
    if (ar >= 1.3) return "frame--wide";
    if (ar <= 0.62) return "frame--tall";
    if (ar < 0.95) return "frame--port";
    return "frame--sq";
  }

  function galleryHTML(p) {
    // Imágenes reales: tienen prioridad sobre los marcos de ejemplo
    if (p.images && p.images.length) {
      return p.images.map((img, k) => {
        const ar = (img.w || 16) / (img.h || 10);
        return `<figure class="frame ${frameClass(ar)}" data-reveal-img>
          <div class="frame__media" style="aspect-ratio:${img.w || 16}/${img.h || 10}"><div class="frame__inner" data-parallax>
            <img src="${esc(img.src)}" alt="${esc(img.alt || p.title)}" width="${img.w || 1600}" height="${img.h || 1000}" loading="lazy" decoding="async">
          </div></div>
          <figcaption class="mono"><span>${pad(k + 1)}</span><span>${esc(img.alt || "")}</span></figcaption>
        </figure>`;
      }).join("");
    }
    return (p.formats || []).map((f, k) => {
      const ar = f.w / f.h;
      return `<figure class="frame ${frameClass(ar)}${f.size ? " frame--" + f.size : ""}" data-reveal-img>
        <div class="frame__media" style="aspect-ratio:${f.w}/${f.h}"><div class="frame__inner" data-parallax>${markHTML(f, p)}</div></div>
        <figcaption class="mono"><span>${pad(k + 1)} — ${esc(f.label)}</span><span>${f.w} × ${f.h} ${esc(f.unit)}</span></figcaption>
      </figure>`;
      // TODO: reemplazar marcos de ejemplo por imágenes reales en data.js → images
    }).join("");
  }

  /* ---------- Datos generales (correo, ciudad, año, redes) ---------- */
  // Íconos de contacto: trazos SVG en currentColor (se ven nítidos en pantallas retina)
  const svg = (inner) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  const ICONS = {
    mail: svg('<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M3.5 6.8 12 13l8.5-6.2"/>'),
    whatsapp: svg('<path d="M12 3.2a8.8 8.8 0 0 0-7.6 13.2L3.2 20.8l4.5-1.2A8.8 8.8 0 1 0 12 3.2z"/>' +
      '<path stroke="none" fill="currentColor" transform="translate(7.1 7.1) scale(0.41)" d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>'),
    linkedin: svg('<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="3.6"/><path d="M8 10.6v6"/><path d="M11.6 16.6v-6M11.6 13.4a2.6 2.6 0 0 1 5.2 0v3.2"/><circle cx="8" cy="7.6" r="0.6" fill="currentColor"/>'),
    instagram: svg('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/>'),
    link: svg('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>'),
  };

  function renderCommon() {
    $$("[data-city]").forEach((el) => (el.textContent = SITE.city || ""));
    $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

    $$("[data-email]").forEach((a) => (a.href = "mailto:" + SITE.email));
    $$("[data-email-text]").forEach((el) => (el.textContent = SITE.email));

    // Contacto: una tarjeta por canal (correo, WhatsApp y redes con URL), cada una con su ícono vectorial
    const social = $("[data-social]");
    if (social) {
      const phone = (SITE.phone || "").replace(/\D/g, "");
      const pretty = phone.length === 10 ? `${phone.slice(0, 3)} ${phone.slice(3, 6)} ${phone.slice(6)}` : phone;
      const NAMES = { linkedin: "LinkedIn", instagram: "Instagram", behance: "Behance" };
      const VALUES = { linkedin: SITE.fullName || SITE.name };
      const items = [];
      if (SITE.email) items.push({ icon: "mail", label: "Correo", value: SITE.email, href: "mailto:" + SITE.email, ext: false, cursor: "escribir" });
      if (phone) items.push({ icon: "whatsapp", label: "WhatsApp", value: pretty, href: "https://wa.me/57" + phone, ext: true, cursor: "chatear" });
      (SITE.social || []).filter((s) => s.url).forEach((s) => {
        const key = s.label.toLowerCase();
        items.push({ icon: key, label: NAMES[key] || s.label, value: VALUES[key] || s.handle || s.label, href: s.url, ext: true, cursor: "abrir" });
      });
      social.innerHTML = items.map((it) => `
        <li><a class="channel" href="${esc(it.href)}" data-cursor="${it.cursor}"${it.ext ? ' target="_blank" rel="noopener noreferrer"' : ""}>
          <span class="channel__icon" aria-hidden="true">${ICONS[it.icon] || ICONS.link}</span>
          <span class="channel__arrow" aria-hidden="true">↗</span>
          <span class="channel__label mono">${esc(it.label)}</span>
          <span class="channel__value">${esc(it.value)}</span>
        </a></li>`).join("");
    }

    // CV: el botón solo aparece si hay una ruta configurada en data.js
    const cv = $("[data-cv]");
    if (cv) {
      if (SITE.cv) cv.href = SITE.cv;
      else cv.hidden = true;
    }
  }

  /* ---------- Página de inicio ---------- */
  function renderHome() {
    const list = $("[data-work-list]");
    if (list) {
      list.innerHTML = PROJECTS.map((p, i) => `
        <li class="work__item" data-index="${i}">
          <a class="work__link" href="./proyecto.html?id=${encodeURIComponent(p.slug)}" data-transition data-cursor="ver">
            <span class="work__num mono">${pad(i + 1)}</span>
            <span class="work__title"><span class="work__title-in">${esc(p.title)}</span></span>
            <span class="work__cat mono hide-sm">${esc(p.category)}</span>
            <span class="work__year mono">(${esc(p.year)})</span>
            <span class="work__arrow" aria-hidden="true">→</span>
            <span class="work__thumb" aria-hidden="true">${coverHTML(p, i)}</span>
          </a>
        </li>`).join("");
    }
    const count = $("[data-work-count]");
    if (count) count.textContent = pad(PROJECTS.length);

    const prev = $("[data-preview]");
    if (prev) prev.innerHTML = PROJECTS.map((p, i) => `<div class="preview__item">${coverHTML(p, i)}</div>`).join("");

    const exp = $("[data-exp-list]");
    if (exp) {
      exp.innerHTML = EXPERIENCE.map((e, i) => `
        <li class="exp__item" data-reveal-row>
          <span class="exp__num mono">${pad(i + 1)} / ${pad(EXPERIENCE.length)}</span>
          <div class="exp__main">
            <h3 class="exp__area">${esc(e.area)}</h3>
            ${e.role ? `<p class="exp__role mono">${esc(e.period || "")} — ${esc(e.role)} · ${esc(e.company || "")}</p>` : ""}
          </div>
          <ul class="exp__items">${e.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        </li>`).join("");
    }

    const progs = $("[data-programs-list]");
    if (progs) {
      progs.innerHTML = PROGRAMS_LIST.map((p, i) => `
        <li class="prog" data-prog="${i}">
          <button class="prog__icon" type="button" data-prog-btn="${i}" aria-label="ver para qué uso ${esc(p.name)}" data-cursor="saltar">${esc(p.code)}</button>
          <div class="prog__info">
            <h3 class="prog__name">${esc(p.name)}</h3>
            <ul class="prog__uses">${p.uses.map((u) => `<li>${esc(u)}</li>`).join("")}</ul>
          </div>
        </li>`).join("");
    }
  }

  /* ---------- Página de proyecto ---------- */
  function renderProject() {
    const root = $("[data-project]");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const i = PROJECTS.findIndex((p) => p.slug === id);

    if (i < 0) {
      document.title = "proyecto no encontrado — Natalia Rincón";
      root.innerHTML = `<section class="project__head">
        <div class="project__meta mono"><span>error</span><span>—</span></div>
        <h1 class="project__title"><span data-split="chars">no existe.</span></h1>
        <p class="project__summary">ese proyecto no está en el índice. <a class="link" href="./index.html#trabajo" data-transition>volver al índice →</a></p>
      </section>`;
      return;
    }

    const p = PROJECTS[i];
    const next = PROJECTS[(i + 1) % PROJECTS.length];
    const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
    document.title = `${p.title} — Natalia Rincón`;
    const md = $('meta[name="description"]');
    if (md) md.setAttribute("content", `${p.title}: ${p.summary}`);

    const n = p.images && p.images.length ? p.images.length : (p.formats || []).length;

    root.innerHTML = `
      <section class="project__head">
        <div class="project__meta mono">
          <span data-fade>proyecto ${pad(i + 1)} / ${pad(PROJECTS.length)}</span>
          <span data-fade>${esc(p.category)}</span>
          <span data-fade>(${esc(p.year)})</span>
        </div>
        <h1 class="project__title" data-design="underline" data-design-name="${esc(p.id)}" aria-label="${esc(p.title)}"><span data-split="chars">${esc(p.title)}</span></h1>
        <p class="project__summary" data-split="lines">${esc(p.summary)}</p>
      </section>

      <figure class="project__cover" data-reveal-img>
        <div class="project__cover-inner" data-parallax>${coverHTML(p, i, { eager: true })}</div>
      </figure>

      <section class="project__info">
        <dl class="project__facts">
          <div data-fade><dt class="mono">cliente</dt><dd>${esc(p.client)}</dd></div>
          <div data-fade><dt class="mono">rol</dt><dd>${esc(p.role)}</dd></div>
          <div data-fade><dt class="mono">año</dt><dd>${esc(p.year)}</dd></div>
          <div data-fade><dt class="mono">categoría</dt><dd>${esc(p.category)}</dd></div>
        </dl>
        <div class="project__desc">
          <p data-split="lines">${esc(p.description)}</p>
          <h2 class="mono label">alcance</h2>
          <ul class="taglist" data-reveal-list>${(p.scope || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        </div>
      </section>

      <section class="project__gallery" aria-label="piezas">
        <header class="gallery__head mono"><span>piezas (${pad(n)})</span><span>formatos reales — escala proporcional</span></header>
        <div class="gallery">${galleryHTML(p)}</div>
      </section>

      <nav class="pager" aria-label="otros proyectos">
        <a class="pager__next" href="./proyecto.html?id=${encodeURIComponent(next.slug)}" data-transition data-cursor="siguiente">
          <span class="mono">siguiente proyecto — ${pad(((i + 1) % PROJECTS.length) + 1)} / ${pad(PROJECTS.length)}</span>
          <span class="pager__row">
            <span class="pager__title">${esc(next.title)}</span>
            <span class="pager__circle" aria-hidden="true">→</span>
          </span>
        </a>
        <a class="go pager__prev magnetic" href="./proyecto.html?id=${encodeURIComponent(prev.slug)}" data-transition>
          <span class="magnetic__inner"><span class="go__arrow go__arrow--back" aria-hidden="true">←</span> anterior: <span class="keep-case">${esc(prev.title)}</span></span>
        </a>
      </nav>`;
  }

  renderCommon();
  if (document.body.dataset.page === "home") renderHome();
  if (document.body.dataset.page === "project") renderProject();
})();
