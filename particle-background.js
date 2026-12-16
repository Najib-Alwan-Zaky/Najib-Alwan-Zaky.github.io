/* Interactive 3D particle mesh for Najib's portfolio. No dependencies. */
(() => {
  'use strict';
  const canvas = document.createElement('canvas');
  canvas.id = 'engineering-particle-background';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;';
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = { x: 0.5, y: 0.5, targetX: 0.5, targetY: 0.5 };
  let w = 0, h = 0, dpr = 1, raf = 0;
  let cols = 0, rows = 0;
  const coarse = matchMedia('(pointer: coarse)').matches;
  function resize() {
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = w < 650 ? 19 : 34;
    rows = w < 650 ? 16 : 23;
  }
  window.addEventListener('resize', resize, { passive: true });
  if (!coarse && !reduced) {
    window.addEventListener('pointermove', e => {
      mouse.targetX = e.clientX / Math.max(1, w);
      mouse.targetY = e.clientY / Math.max(1, h);
    }, { passive: true });
  }
  function draw(time) {
    if (document.hidden && !reduced) { raf = requestAnimationFrame(draw); return; }
    ctx.clearRect(0, 0, w, h);
    mouse.x += (mouse.targetX - mouse.x) * 0.055;
    mouse.y += (mouse.targetY - mouse.y) * 0.055;
    const t = reduced ? 0 : time * 0.00045;
    const points = [];
    const centerX = w * 0.51;
    const horizon = h * 0.22;
    const width = w * 1.25;
    for (let r = 0; r < rows; r++) {
      const depth = r / (rows - 1);
      const perspective = 0.23 + depth * 0.9;
      const yBase = horizon + Math.pow(depth, 1.55) * h * 0.91;
      const row = [];
      for (let c = 0; c < cols; c++) {
        const u = c / (cols - 1);
        const xBase = centerX + (u - 0.5) * width * perspective;
        const distance = Math.hypot((xBase / w - mouse.x) * 1.25, (yBase / h - mouse.y) * 1.1);
        const influence = Math.exp(-distance * distance * 11);
        const wave = Math.sin(u * 13 + depth * 12 + t * 2.5) * 10 +
                     Math.cos(u * 21 - depth * 8 + t * 1.6) * 5;
        const lift = influence * (65 + 24 * Math.sin(t * 3));
        row.push({
          x: xBase + (u - 0.5) * influence * 18,
          y: yBase + wave * (0.3 + depth) - lift,
          alpha: 0.10 + depth * 0.42 + influence * 0.22,
          radius: 0.75 + depth * 0.8 + influence * 0.55
        });
      }
      points.push(row);
    }
    ctx.lineWidth = 0.7;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = points[r][c];
        if (c + 1 < cols) {
          const q = points[r][c + 1];
          ctx.strokeStyle = `rgba(255,205,17,${Math.min(p.alpha, q.alpha) * 0.32})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        if (r + 1 < rows) {
          const q = points[r + 1][c];
          ctx.strokeStyle = `rgba(14,119,176,${Math.min(p.alpha, q.alpha) * 0.28})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        ctx.fillStyle = `rgba(255,205,17,${p.alpha})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    if (!reduced) raf = requestAnimationFrame(draw);
  }
  resize();
  raf = requestAnimationFrame(draw);
})();
