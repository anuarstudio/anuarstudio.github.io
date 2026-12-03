// Голова в профиль (SVG), волосы рисуются кодом: фейд — градиент на висках и затылке,
// верх — пряди по дуге черепа, борода — три формы. set({fadeY, fadeW, top, part, beard}) перерисовывает.
const NS = 'http://www.w3.org/2000/svg';
const CX = 190, CY = 200, RX = 118, RY = 128;
const N = 64; // прядей

const SKULL = 'M190 72 C270 72 312 128 308 186 L314 222 C320 236 318 244 313 251 L336 292 L317 304 C320 312 321 318 315 325 C319 331 317 339 309 345 C305 362 291 373 270 375 C242 377 224 362 213 342 L212 440 L128 440 L127 332 C90 302 72 252 72 200 C72 120 120 72 190 72 Z';
const HAIR = 'M72 200 C72 120 120 72 190 72 C262 72 302 122 302 176 L266 186 L258 250 L236 262 C222 236 196 226 170 236 L160 300 L128 334 C90 302 72 252 72 200 Z';
const BEARD = {
  stubble: 'M262 236 L258 300 C266 330 284 352 306 344 C310 352 300 370 270 374 C244 376 226 362 214 340 L214 300 C228 290 240 268 246 244 Z',
  short: 'M264 232 L260 296 C266 326 288 346 312 344 C316 360 300 384 268 386 C238 388 220 368 210 344 L212 300 C226 290 240 266 246 240 Z',
  full: 'M266 228 L262 292 C270 322 292 342 316 342 C324 372 306 418 262 424 C226 428 206 396 202 352 L208 300 C224 290 238 264 244 236 Z',
};
const MUST = 'M300 306 C308 306 318 310 322 316 C314 316 306 318 298 322 Z';

const el = (tag, attrs = {}, parent) => {
  const n = document.createElementNS(NS, tag);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  parent?.append(n);
  return n;
};

export function createHead(svg, uid) {
  svg.innerHTML = '';
  const defs = el('defs', {}, svg);
  const grad = el('linearGradient', { id: `fd${uid}`, x1: 0, x2: 0, y1: 200, y2: 260, gradientUnits: 'userSpaceOnUse' }, defs);
  const g0 = el('stop', { offset: 0, 'stop-color': '#2e221b' }, grad);
  el('stop', { offset: 0.55, 'stop-color': '#2e221b', 'stop-opacity': 0.55 }, grad);
  const g2 = el('stop', { offset: 1, 'stop-color': '#2e221b', 'stop-opacity': 0 }, grad);
  const skin = el('linearGradient', { id: `sk${uid}`, x1: 0, x2: 1, y1: 0, y2: 0 }, defs);
  el('stop', { offset: 0, 'stop-color': '#a8714c' }, skin);
  el('stop', { offset: 1, 'stop-color': '#d39a70' }, skin);
  const dots = el('pattern', { id: `st${uid}`, width: 5, height: 5, patternUnits: 'userSpaceOnUse' }, defs);
  el('circle', { cx: 2.5, cy: 2.5, r: 1.3, fill: '#2e221b' }, dots);
  const clip = el('clipPath', { id: `cl${uid}` }, defs);
  el('path', { d: SKULL }, clip);

  el('path', { d: SKULL, fill: `url(#sk${uid})` }, svg);
  // тень под скулой и шея
  el('path', { d: 'M213 342 C222 380 214 410 212 440 L180 440 C190 400 200 370 213 342 Z', fill: '#000', opacity: 0.12 }, svg);
  // глаз, бровь
  el('path', { d: 'M286 236 C292 232 300 232 306 236', stroke: '#3a2418', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, svg);
  el('path', { d: 'M282 222 C292 214 304 214 312 220', stroke: '#2e221b', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round' }, svg);
  const g = el('g', { 'clip-path': `url(#cl${uid})` }, svg);
  const hair = el('path', { d: HAIR, fill: `url(#fd${uid})` }, g);
  const stub = el('path', { d: HAIR, fill: `url(#st${uid})`, opacity: 0.25 }, g);
  const beards = Object.fromEntries(Object.entries(BEARD).map(([k, d]) => [k, el('path', { d, fill: k === 'stubble' ? `url(#st${uid})` : '#2e221b', opacity: 0 }, svg)]));
  const must = el('path', { d: MUST, fill: '#2e221b', opacity: 0 }, svg);
  // ухо поверх волос
  el('path', { d: 'M196 222 C214 212 226 228 222 250 C220 268 206 276 196 268 C190 252 188 236 196 222 Z', fill: '#c48a62', stroke: '#9a6442', 'stroke-width': 2 }, svg);
  el('path', { d: 'M204 236 C212 234 214 246 208 254', stroke: '#9a6442', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' }, svg);
  const partLine = el('path', { d: 'M178 76 C210 74 246 84 270 104', stroke: '#d39a70', 'stroke-width': 3, fill: 'none', opacity: 0 }, svg);
  const strandsG = el('g', {}, svg);
  const strands = Array.from({ length: N }, (_, i) => {
    const s = i / (N - 1);
    const shade = 44 + ((i * 37) % 7) * 6;
    const p = el('path', { fill: 'none', stroke: `rgb(${shade + 8},${shade},${shade - 4})`, 'stroke-width': 7 + ((i * 13) % 4), 'stroke-linecap': 'round' }, strandsG);
    return { p, s, j: ((i * 53) % 11) / 11 - 0.5 };
  });

  let cur = { fadeY: 330, fadeW: 40, top: 9, part: 'none', beard: 'full', sway: 0 };
  function draw() {
    const { fadeY, fadeW, top, part, sway } = cur;
    grad.setAttribute('y1', fadeY - fadeW);
    grad.setAttribute('y2', fadeY);
    stub.setAttribute('opacity', fadeY < 200 ? 0.35 : 0.2);
    strands.forEach(({ p, s, j }) => {
      // от затылка (θ=196°) через макушку к линии лба (θ=330°)
      const th = ((196 + s * 134) * Math.PI) / 180;
      const x = CX + RX * Math.cos(th) * 0.96, y = CY + RY * Math.sin(th) * 0.96;
      if (y > fadeY - fadeW * 0.5) return p.setAttribute('d', '');
      // длина: на макушке — top, к затылку и вискам короче, если там фейд
      const edge = Math.max(0, Math.min(1, (fadeY - fadeW - y) / 60));
      const len = (top * 7 + 4) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, s * 1.15))) * (0.25 + 0.75 * edge) * (1 + j * 0.25);
      const nx = Math.cos(th), ny = Math.sin(th);
      // зачёс вперёд (по часовой) и чуть вверх, на пробор — в сторону
      const sideBias = part === 'none' ? 0.9 : s < 0.45 ? -0.4 : 1.1;
      const tx = -ny * sideBias, ty = nx * sideBias;
      const bend = 0.3 + top / 28 + sway * j;
      const mx = x + nx * len * 0.6 + tx * len * 0.3, my = y + ny * len * 0.6 + ty * len * 0.3;
      const ex = x + nx * len * (1 - bend * 0.5) + tx * len * bend, ey = y + ny * len * (1 - bend * 0.5) + ty * len * bend + len * 0.12;
      p.setAttribute('d', `M${x.toFixed(1)} ${y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`);
    });
    partLine.setAttribute('opacity', part === 'hard' ? 1 : 0);
    for (const k in beards) beards[k].setAttribute('opacity', cur.beard === k ? (k === 'stubble' ? 0.6 : 1) : 0);
    must.setAttribute('opacity', cur.beard === 'full' || cur.beard === 'short' ? 1 : 0);
    hair.setAttribute('opacity', 1);
  }
  draw();
  return {
    get: () => cur,
    set(p) { cur = { ...cur, ...p }; draw(); },
  };
}

// Параметры фейда: где заканчивается переход (y) и его ширина
export const FADES = { none: [330, 30], low: [300, 50], mid: [262, 56], high: [222, 60], skin: [205, 40] };
