// Изометрическая квартира (SVG): плита → стены растут → пол → покраска → мебель.
// draw(svg, { walls, floor, paint, furn } 0..1, rooms: {id: {floor, wall}}, sel)
export const ROOMS = [
  { id: 'living', x: 0, y: 0, w: 6, d: 5, area: 30 },
  { id: 'bed', x: 6, y: 0, w: 4, d: 5, area: 20 },
  { id: 'kitchen', x: 0, y: 5, w: 4, d: 3, area: 12 },
  { id: 'bath', x: 4, y: 5, w: 2, d: 3, area: 6 },
  { id: 'hall', x: 6, y: 5, w: 4, d: 3, area: 12 },
];
const S = 40, C = Math.cos(Math.PI / 6), N = Math.sin(Math.PI / 6);
const P = (x, y, z = 0) => [((x - y) * C * S).toFixed(1), ((x + y) * N * S - z * S).toFixed(1)];
const poly = (pts, fill, extra = '') => `<polygon points="${pts.map((p) => P(...p).join(',')).join(' ')}" fill="${fill}" ${extra}/>`;
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k)))); return `rgb(${c.join(',')})`; };
function box(x, y, w, d, h, z, col) {
  return poly([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]], shade(col, 0.82)) +
    poly([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]], shade(col, 0.68)) +
    poly([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]], col);
}
// стены: [x1,y1,x2,y2]; дверные проёмы опущены для простоты
const WALLS = [[0, 0, 10, 0], [0, 0, 0, 8], [6, 0, 6, 5], [0, 5, 6, 5], [4, 5, 4, 8], [6, 5, 6, 6.5]];
const FURN = {
  living: (f) => box(0.6, 3.4, 3, 1.1, 0.7, 0, '#3d4b6b') + box(0.6, 3.4, 3, 0.35, 1.1, 0, '#34405c') + box(1.6, 1.8, 1.2, 0.8, 0.35, 0, '#d9a066') + box(4.6, 0.2, 1.1, 0.4, 1.1, 0, '#22252b'),
  bed: () => box(6.6, 0.4, 2.4, 3, 0.55, 0, '#f2f0ea') + box(6.6, 0.4, 2.4, 0.35, 1.2, 0, '#8a6b52') + box(9.2, 0.4, 0.6, 0.6, 0.6, 0, '#8a6b52'),
  kitchen: () => box(0.2, 5.2, 0.7, 2.6, 0.9, 0, '#ffffff') + box(1.6, 6.2, 1.4, 1, 0.75, 0, '#d9a066'),
  bath: () => box(4.2, 5.3, 1.6, 0.8, 0.6, 0, '#ffffff') + box(4.3, 7.1, 0.6, 0.6, 0.8, 0, '#ffffff'),
  hall: () => box(9.3, 5.4, 0.6, 2.2, 2.1, 0, '#c9b49a'),
};

export function draw(svg, p, rooms, sel) {
  const H = 2.6 * Math.min(1, p.walls);
  let h = '';
  // плита
  h += poly([[-0.4, -0.4, -0.3], [10.4, -0.4, -0.3], [10.4, 8.4, -0.3], [-0.4, 8.4, -0.3]], '#8d9096');
  h += poly([[-0.4, 8.4, -0.3], [10.4, 8.4, -0.3], [10.4, 8.4, 0], [-0.4, 8.4, 0]], '#6c6f75') + poly([[10.4, -0.4, -0.3], [10.4, 8.4, -0.3], [10.4, 8.4, 0], [10.4, -0.4, 0]], '#5a5d63');
  h += poly([[-0.4, -0.4, 0], [10.4, -0.4, 0], [10.4, 8.4, 0], [-0.4, 8.4, 0]], '#a7aab0');
  // пол по комнатам
  ROOMS.forEach((r) => {
    const col = rooms[r.id].floor;
    const k = Math.max(0, Math.min(1, p.floor * 1.4 - ROOMS.indexOf(r) * 0.08));
    if (k > 0) h += `<g opacity="${k.toFixed(2)}">${poly([[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.d], [r.x, r.y + r.d]], col, `class="rm${sel === r.id ? ' sel' : ''}" data-room="${r.id}"`)}</g>`;
    else h += poly([[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.d], [r.x, r.y + r.d]], 'transparent', `class="rm" data-room="${r.id}"`);
  });
  // стены (сзади наперёд)
  if (H > 0.02) {
    const wallCol = (x, y) => { const r = ROOMS.find((q) => x >= q.x - 0.01 && x <= q.x + q.w + 0.01 && y >= q.y - 0.01 && y <= q.y + q.d + 0.01); return r ? rooms[r.id].wall : '#ddd'; };
    [...WALLS].sort((a, b) => a[0] + a[1] - (b[0] + b[1])).forEach(([x1, y1, x2, y2]) => {
      const raw = '#c7c3bb';
      const painted = wallCol((x1 + x2) / 2 + 0.1, (y1 + y2) / 2 + 0.1);
      const col = p.paint > 0.5 ? painted : raw;
      const t = 0.15;
      if (y1 === y2) h += box(x1, y1 - t, x2 - x1, t, H, 0, col);
      else h += box(x1 - t, y1, t, y2 - y1, H, 0, col);
    });
  }
  // мебель падает сверху
  ROOMS.forEach((r, i) => {
    const k = Math.max(0, Math.min(1, p.furn * 1.6 - i * 0.12));
    if (k > 0) h += `<g transform="translate(0 ${((1 - k) * -120).toFixed(1)})" opacity="${k.toFixed(2)}">${FURN[r.id]()}</g>`;
  });
  svg.innerHTML = h;
}
export const VIEWBOX = '-300 -120 660 510';
