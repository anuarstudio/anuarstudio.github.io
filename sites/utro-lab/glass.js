// Стакан с жидкостью (SVG): слои наливаются, поверхность остаётся горизонтальной при наклоне стакана
// и плещется (пружина), кубики льда падают и плавают, сверху — пар или посыпка.
import { gsap } from 'gsap';

const NS = 'http://www.w3.org/2000/svg';
const W = 400, H = 480;
const TOP = 70, BOT = 430, LT = 112, RT = 288, LB = 132, RB = 268; // внутренность стакана
const CX = 200;
const el = (tag, a = {}, p) => { const n = document.createElementNS(NS, tag); for (const k in a) n.setAttribute(k, a[k]); p?.append(n); return n; };

export function createGlass(svg, uid) {
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = '';
  const defs = el('defs', {}, svg);
  const clip = el('clipPath', { id: 'gc' + uid }, defs);
  el('path', { d: `M${LT} ${TOP} L${RT} ${TOP} L${RB} ${BOT} Q${CX} ${BOT + 14} ${LB} ${BOT} Z` }, clip);
  const shine = el('linearGradient', { id: 'gs' + uid, x1: 0, x2: 1 }, defs);
  el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0.55 }, shine);
  el('stop', { offset: 0.25, 'stop-color': '#fff', 'stop-opacity': 0.05 }, shine);
  el('stop', { offset: 0.8, 'stop-color': '#fff', 'stop-opacity': 0 }, shine);
  el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0.3 }, shine);

  const root = el('g', {}, svg); // наклоняется весь стакан
  el('ellipse', { cx: CX, cy: BOT + 26, rx: 110, ry: 12, fill: '#000', opacity: 0.12 }, svg).parentNode.insertBefore(svg.lastChild, root);
  const inner = el('g', { 'clip-path': `url(#gc${uid})` }, root);
  el('rect', { x: 0, y: 0, width: W, height: H, fill: '#fff', opacity: 0.18 }, inner);
  const liquid = el('g', {}, inner);
  const iceG = el('g', {}, inner);
  const topG = el('g', {}, inner);
  const stream = el('rect', { x: CX - 7, y: -20, width: 14, height: 0, rx: 7, opacity: 0 }, root);
  // стекло
  el('path', { d: `M${LT - 10} ${TOP - 16} L${RT + 10} ${TOP - 16} L${RB + 8} ${BOT + 4} Q${CX} ${BOT + 26} ${LB - 8} ${BOT + 4} Z`, fill: `url(#gs${uid})`, stroke: 'rgba(255,255,255,.9)', 'stroke-width': 4, 'stroke-linejoin': 'round' }, root);
  el('path', { d: `M${LT + 6} ${TOP + 10} L${LB + 6} ${BOT - 20}`, stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', opacity: 0.45 }, root);
  const steamG = el('g', { opacity: 0 }, svg);
  for (let i = 0; i < 3; i++) el('path', { d: `M${170 + i * 30} 40 c -14 -20, 14 -30, 0 -50 c -14 -20, 14 -30, 0 -50`, fill: 'none', stroke: '#fff', 'stroke-width': 6, 'stroke-linecap': 'round', opacity: 0.7, class: 'stm' }, steamG);

  // состояние
  let layers = []; // { key, color, h, node }
  let ice = [];
  let tilt = 0, tiltTarget = 0, slosh = 0, sloshV = 0, t0 = 0;
  let top = { kind: 'none', node: null };
  let sprinkle = null;

  const level = () => BOT - layers.reduce((a, l) => a + l.h, 0);
  function draw() {
    let y = BOT + 20;
    const surf = level();
    layers.forEach((l, i) => {
      const yTop = y - l.h - (i === 0 ? 20 : 0);
      const isTop = i === layers.length - 1;
      if (isTop) {
        // волна на поверхности
        const amp = Math.min(14, Math.abs(sloshV) * 30 + 1.5);
        let d = `M-100 ${y} L-100 ${yTop}`;
        for (let x = -100; x <= 500; x += 20) d += ` L${x} ${(yTop + Math.sin(x / 38 + t0 * 3) * amp).toFixed(1)}`;
        d += ` L500 ${y} Z`;
        l.node.setAttribute('d', d);
      } else l.node.setAttribute('d', `M-100 ${y} L-100 ${yTop} L500 ${yTop} L500 ${y} Z`);
      y = yTop;
    });
    liquid.setAttribute('transform', `rotate(${(-tilt - slosh).toFixed(2)} ${CX} ${surf})`);
    topG.setAttribute('transform', `rotate(${(-tilt - slosh).toFixed(2)} ${CX} ${surf})`);
    if (top.node) top.node.setAttribute('transform', `translate(0 ${surf - BOT})`);
    if (sprinkle) sprinkle.setAttribute('transform', `translate(0 ${surf - BOT - (top.kind === 'none' ? 0 : top.kind === 'cream' ? 34 : 18)})`);
    root.setAttribute('transform', `rotate(${tilt.toFixed(2)} ${CX} ${BOT})`);
    ice.forEach((c) => {
      const floor = layers.length ? surf - 18 + c.off : BOT - 40 - c.off;
      if (c.y < floor) { c.vy += 0.9; c.y += c.vy; if (c.y >= floor) { c.y = floor; c.vy *= -0.35; } }
      else c.y = floor + Math.sin(t0 * 2 + c.ph) * 3;
      c.node.setAttribute('transform', `translate(${c.x} ${c.y}) rotate(${c.r + Math.sin(t0 + c.ph) * 6 - tilt})`);
    });
  }
  gsap.ticker.add((time, dt) => {
    t0 = time;
    const k = Math.min(dt, 50) / 16.7;
    const prev = tilt;
    tilt += (tiltTarget - tilt) * 0.08 * k;
    // пружина: жидкость отстаёт от стакана
    sloshV += (-(slosh) * 0.06 - (tilt - prev) * 0.5) * k;
    sloshV *= 0.92;
    slosh += sloshV * k;
    draw();
  });

  function pour(color, dur = 0.6) {
    stream.setAttribute('fill', color);
    gsap.killTweensOf(stream);
    gsap.timeline()
      .set(stream, { attr: { y: -20, height: 0 }, opacity: 1 })
      .to(stream, { attr: { height: level() + 20 }, duration: 0.25, ease: 'power2.in' })
      .to(stream, { attr: { y: level(), height: 0 }, duration: 0.3, delay: dur, ease: 'power2.out' })
      .set(stream, { opacity: 0 });
    sloshV += 0.6;
  }
  return {
    // recipe: [{key,color,h}] снизу вверх
    setLayers(next, animate = true) {
      const keep = [];
      next.forEach((n, i) => {
        const old = layers[i];
        if (old && old.key === n.key) {
          old.color = n.color;
          old.node.setAttribute('fill', n.color);
          gsap.to(old, { h: n.h, duration: animate ? 0.6 : 0, ease: 'power2.out' });
          keep.push(old);
        } else {
          const node = el('path', { fill: n.color }, liquid);
          const l = { key: n.key, color: n.color, h: animate ? 0 : n.h, node };
          keep.push(l);
          if (animate) { pour(n.color); gsap.to(l, { h: n.h, duration: 0.8, delay: 0.15, ease: 'power2.out' }); }
        }
      });
      layers.filter((l) => !keep.includes(l)).forEach((l) => gsap.to(l.node, { opacity: 0, duration: animate ? 0.3 : 0, onComplete: () => l.node.remove() }));
      // порядок узлов = порядок слоёв
      keep.forEach((l) => liquid.append(l.node));
      layers = keep;
    },
    setIce(n) {
      while (ice.length > n) ice.pop().node.remove();
      while (ice.length < n) {
        const node = el('g', {}, iceG);
        el('rect', { x: -22, y: -22, width: 44, height: 44, rx: 10, fill: '#eef9ff', opacity: 0.75, stroke: '#fff', 'stroke-width': 3 }, node);
        el('path', { d: 'M-12 -10 L6 -14', stroke: '#fff', 'stroke-width': 4, 'stroke-linecap': 'round' }, node);
        const i = ice.length;
        ice.push({ node, x: 160 + (i % 3) * 40 + (i > 2 ? 20 : 0), y: -60 - i * 50, vy: 0, r: i * 23, off: (i % 2) * 18 + Math.floor(i / 3) * 30, ph: i });
      }
    },
    setTop(kind, color = '#fffaf0') {
      if (top.kind === kind && top.node) { top.node.querySelector('path').setAttribute('fill', color); return; }
      if (top.node) { const n = top.node; gsap.to(n, { opacity: 0, duration: 0.3, onComplete: () => n.remove() }); }
      top = { kind, node: null };
      if (kind === 'none') return;
      const node = el('g', {}, topG);
      const d = kind === 'cream'
        ? `M${LT - 10} ${BOT + 4} C 140 ${BOT - 40}, 160 ${BOT - 70}, ${CX} ${BOT - 76} C 240 ${BOT - 70}, 260 ${BOT - 40}, ${RT + 10} ${BOT + 4} Z`
        : `M-100 ${BOT + 6} L-100 ${BOT - 26} Q ${CX} ${BOT - 40} 500 ${BOT - 26} L500 ${BOT + 6} Z`;
      el('path', { d, fill: color }, node);
      if (kind === 'cream') for (let i = 0; i < 5; i++) el('circle', { cx: 150 + i * 25, cy: BOT - 40 - Math.sin((i / 4) * Math.PI) * 30, r: 16, fill: color }, node);
      top.node = node;
      gsap.from(node, { opacity: 0, duration: 0.6 });
    },
    setSprinkle(color) {
      if (sprinkle) sprinkle.remove();
      sprinkle = null;
      if (!color) return;
      sprinkle = el('g', {}, topG);
      for (let i = 0; i < 60; i++) {
        const x = 150 + ((i * 47) % 100), y = BOT - 6 - ((i * 13) % 14);
        el('circle', { cx: x, cy: y, r: 2 + (i % 3) * 0.6, fill: color }, sprinkle);
      }
      gsap.from(sprinkle.children, { attr: { cy: BOT - 160 }, opacity: 0, duration: 0.8, stagger: 0.008, ease: 'bounce.out' });
    },
    setSteam(on) { gsap.to(steamG, { opacity: on ? 1 : 0, duration: 0.6 }); },
    tilt(a) { tiltTarget = Math.max(-16, Math.min(16, a)); },
    nudge(v) { sloshV += v; },
  };
}
