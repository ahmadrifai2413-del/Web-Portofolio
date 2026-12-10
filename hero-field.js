export function mountParticleField(host, canvas, reduced, sparks = false) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const pointer = { x: 0, y: 0, active: false };
  let width, height, points = [], visible = false, frame = 0, previous = 0;

  function draw(time) {
    frame = 0;
    if (!visible || document.hidden) return;
    const easing = 1 - Math.exp(-Math.min(50, time - previous || 16) / 95);
    previous = time;
    ctx.clearRect(0, 0, width, height);
    const nearby = [];
    let moving = false;
    for (const p of points) {
      const dx = pointer.x - p.x, dy = pointer.y - p.y;
      const reach = Math.min(200, width * .32);
      const pull = pointer.active && !reduced.matches ? Math.max(0, 1 - Math.hypot(dx, dy) / reach) : 0;
      const target = pull * pull;
      p.light += (target - p.light) * easing;
      p.ox += (dx * pull * .32 - p.ox) * easing;
      p.oy += (dy * pull * .32 - p.oy) * easing;
      moving ||= Math.abs(target - p.light) > .002 || Math.abs(dx * pull * .32 - p.ox) + Math.abs(dy * pull * .32 - p.oy) > .06;
      const x = p.x + p.ox, y = p.y + p.oy;
      if (!sparks && p.light > .015) {
        for (const q of nearby) {
          const distance = Math.hypot(q.x - x, q.y - y);
          if (distance > 88) continue;
          ctx.strokeStyle = 'rgba(218,228,240,' + Math.min(.53, Math.sqrt(q.light * p.light) * (1 - distance / 88)) + ')';
          ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(x, y); ctx.stroke();
        }
        nearby.push({ x, y, light: p.light });
      }
      if (sparks && p.light > .02) {
        const angle = Math.atan2(dy, dx) + .55;
        const tail = p.light * 10;
        ctx.strokeStyle = 'rgba(' + p.tint + ',' + Math.min(.9, .12 + p.light) + ')';
        ctx.lineWidth = 1.45;
        ctx.beginPath(); ctx.moveTo(x, y);
        ctx.lineTo(x - Math.cos(angle) * tail, y - Math.sin(angle) * tail); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(227,232,239,' + Math.min(1, p.alpha + p.light * .68) + ')';
      ctx.beginPath(); ctx.arc(x, y, p.radius + p.light * .8, 0, 2 * Math.PI); ctx.fill();
    }
    if (moving) requestDraw();
  }

  function requestDraw() {
    if (visible && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function resize() {
    width = canvas.clientWidth; height = canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    points = [];
    let seed = 731;
    function random() { seed = (Math.imul(1664525, seed) + 1013904223) >>> 0; return seed / 4294967296; }
    const spacing = Math.max(32, Math.sqrt(width * height / 780));
    for (let row = 0; row < height; row += spacing) {
      for (let col = 0; col < width; col += spacing) {
        const x = col + random() * spacing, y = row + random() * spacing;
        const underTitle = !sparks && x < width * (width < 700 ? .8 : .5) && Math.abs(y / height - .49) < .16;
        if (underTitle && random() < .75) continue;
        points.push({ tint: sparks && random() < .35 ? '167,164,255' : '154,220,255', x, y, ox: 0, oy: 0, light: 0, radius: .45 + random() * .75, alpha: (underTitle ? .33 : 1) * (.16 + random() * .4) });
      }
    }
    requestDraw();
  }
  function track(event) {
    if (!visible || reduced.matches || event.target.closest('.lanyard-grip')) { release(); return; }
    const rect = (sparks ? canvas : canvas.parentElement).getBoundingClientRect();
    pointer.x = event.clientX - rect.left;
    pointer.y = event.clientY - rect.top;
    pointer.active = true;
    requestDraw();
  }
  function release() { pointer.active = false; requestDraw(); }
  host.addEventListener('pointermove', track, { passive: true });
  host.addEventListener('pointerdown', track, { passive: true });
  host.addEventListener('pointerleave', release);
  host.addEventListener('pointercancel', release);
  host.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') release(); });
  document.addEventListener('visibilitychange', release);
  reduced.addEventListener('change', () => { pointer.active = false; resize(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; release(); }).observe(sparks ? canvas : host);
}
