/* ==========================================================
   waves.js — ondas de fondo con "vida propia".
   Dos cintas de líneas finas (lila y negra translúcida) que
   respiran solas, se apartan del cursor y reaccionan al scroll.
   Con prefers-reduced-motion se dibuja un solo cuadro estático.
   ========================================================== */
window.initWaves = function initWaves() {
  "use strict";
  const canvas = document.querySelector(".waves");
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext("2d");
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const TAU = Math.PI * 2;

  let w = 0, h = 0, dpr = 1;
  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    w = window.innerWidth; h = window.innerHeight;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  // Cintas: color (rgb), opacidad máx., nº de líneas, posición base, amplitud, velocidad, frecuencia, grosor de la cinta
  const ribbons = [
    { rgb: "206,148,247", alpha: 0.75, lines: 22, base: 0.66, amp: 0.12, speed: 0.22, freq: 1.25, spread: 0.11, twist: 1.6 },
    { rgb: "10,10,10", alpha: 0.13, lines: 16, base: 0.3, amp: 0.09, speed: -0.17, freq: 1.7, spread: 0.07, twist: 2.2 },
  ];

  // Cursor (suavizado) y scroll
  const mouse = { x: -9999, y: -9999, sx: -9999, sy: -9999, power: 0, target: 0 };
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.target = 1; }, { passive: true });
  document.addEventListener("pointerleave", () => (mouse.target = 0));
  let scrollY = window.scrollY, scrollV = 0, lastScroll = scrollY;
  // API mínima: otras animaciones pueden "agitar" las olas (0 = calma, 1 = agitadas)
  window.WAVES = { excite: 0 };
  let excite = 0;

  function draw(t) {
    ctx.clearRect(0, 0, w, h);
    const step = Math.max(10, Math.round(w / 110));
    const sigma = Math.min(w, h) * 0.18;

    for (const r of ribbons) {
      // la cinta sube y baja lentamente y se desplaza con el scroll
      const drift = Math.sin(t * 0.13 + r.freq) * 0.04 - (scrollY / Math.max(h, 1)) * 0.03 * (r.speed > 0 ? 1 : -1);
      for (let i = 0; i < r.lines; i++) {
        const k = i / (r.lines - 1);
        const centerWeight = Math.sin(k * Math.PI);            // líneas del centro más visibles
        ctx.beginPath();
        for (let x = -step; x <= w + step; x += step) {
          const nx = x / w;
          const phase = t * r.speed + k * r.twist;
          let y =
            h * (r.base + drift + r.spread * (k - 0.5)) +
            h * r.amp * (1 + excite * 0.9) * (
              Math.sin(nx * r.freq * TAU + phase) * 0.6 +
              Math.sin(nx * r.freq * 0.47 * TAU - phase * 1.3 + 1.7) * 0.4 +
              Math.sin(nx * 5.3 + t * 0.9 + k * 3) * 0.06 * (1 + scrollV)
            );
          // el cursor empuja las líneas como si fuera agua
          if (mouse.power > 0.01) {
            const dx = x - mouse.sx, dy = y - mouse.sy;
            const f = Math.exp(-(dx * dx) / (2 * sigma * sigma)) * Math.exp(-(dy * dy) / (2 * sigma * sigma * 0.6));
            y += Math.sign(dy || 1) * f * 70 * mouse.power;
          }
          if (x === -step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = `rgba(${r.rgb},${(r.alpha * (0.18 + 0.82 * centerWeight)).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  if (reduce) { draw(4); window.addEventListener("resize", () => draw(4)); return; }

  let running = true, t = 0, last = performance.now();
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    excite += (window.WAVES.excite - excite) * 0.04;
    t += dt * (1 + excite * 2.5);          // agitadas = más rápidas
    mouse.sx += (mouse.x - mouse.sx) * 0.08;
    mouse.sy += (mouse.y - mouse.sy) * 0.08;
    mouse.power += (mouse.target - mouse.power) * 0.05;
    const y = window.scrollY;
    scrollV += (Math.min(Math.abs(y - lastScroll) / 30, 4) - scrollV) * 0.08;
    lastScroll = y; scrollY = y;
    draw(t);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Pausa cuando la pestaña no está visible
  document.addEventListener("visibilitychange", () => {
    running = !document.hidden;
    if (running) { last = performance.now(); requestAnimationFrame(frame); }
  });
};
