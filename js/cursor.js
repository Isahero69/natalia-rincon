/* ==========================================================
   cursor.js — punto lila que sigue al puntero y crece sobre enlaces.
   Se desactiva en pantallas táctiles y con prefers-reduced-motion.
   ========================================================== */
window.initCursor = function initCursor() {
  "use strict";
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.querySelector(".cursor");
  if (!el || !fine || reduce || !window.gsap) { if (el) el.remove(); return; }

  document.documentElement.classList.add("has-cursor");
  const label = el.querySelector(".cursor__label");
  // Respuesta rápida: el punto casi no se queda atrás del puntero
  const xTo = gsap.quickTo(el, "x", { duration: 0.12, ease: "power3.out" });
  const yTo = gsap.quickTo(el, "y", { duration: 0.12, ease: "power3.out" });
  gsap.set(el, { xPercent: -50, yPercent: -50 });

  let shown = false;
  window.addEventListener("pointermove", (e) => {
    xTo(e.clientX); yTo(e.clientY);
    if (!shown) { shown = true; gsap.set(el, { x: e.clientX, y: e.clientY }); el.classList.add("is-visible"); }
  }, { passive: true });

  document.addEventListener("pointerleave", () => el.classList.remove("is-visible"));
  document.addEventListener("pointerenter", () => shown && el.classList.add("is-visible"));
  window.addEventListener("pointerdown", () => el.classList.add("is-down"));
  window.addEventListener("pointerup", () => el.classList.remove("is-down"));

  // Delegación: funciona también para elementos creados después (render.js)
  document.addEventListener("pointerover", (e) => {
    const t = e.target.closest("a, button, [data-cursor]");
    if (!t) return;
    const txt = t.getAttribute("data-cursor");
    el.classList.toggle("is-label", !!txt);
    el.classList.toggle("is-link", !txt);
    label.textContent = txt || "";
  });
  document.addEventListener("pointerout", (e) => {
    const t = e.target.closest("a, button, [data-cursor]");
    if (!t || (e.relatedTarget && t.contains(e.relatedTarget))) return;
    el.classList.remove("is-link", "is-label");
  });
};
