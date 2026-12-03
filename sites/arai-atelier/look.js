// Портрет (SVG) и рука с ногтями для примерочной. set({hair, lips, blush, lash, brow, glow, nails, shape}).
const PORTRAIT = (id) => `
<defs>
  <radialGradient id="sk${id}" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#f6d2bd"/><stop offset="1" stop-color="#e3ab8e"/></radialGradient>
  <linearGradient id="hr${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="h1" stop-color="#3b2418"/><stop offset="1" class="h2" stop-color="#22140d"/></linearGradient>
  <radialGradient id="gl${id}" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
</defs>
<path class="hairBack" d="M70 170 C 60 70, 130 20, 200 22 C 275 24, 342 70, 330 170 C 345 260, 350 360, 320 440 L 80 440 C 50 360, 58 260, 70 170 Z" fill="url(#hr${id})"/>
<path d="M170 330 L 230 330 L 238 400 C 220 420, 180 420, 162 400 Z" fill="#e3ab8e"/>
<path d="M90 450 C 110 400, 160 392, 200 392 C 240 392, 290 400, 310 450 Z" fill="#fff8f4" class="robe"/>
<ellipse cx="200" cy="200" rx="102" ry="128" fill="url(#sk${id})"/>
<path class="bangs" d="M98 190 C 96 110, 150 70, 205 72 C 262 74, 306 112, 302 186 C 280 130, 240 112, 205 118 C 170 112, 120 128, 98 190 Z" fill="url(#hr${id})"/>
<path class="brow" d="M136 170 Q 160 156 184 166" stroke="#3b2418" stroke-width="5" fill="none" stroke-linecap="round"/>
<path class="brow" d="M216 166 Q 240 156 264 170" stroke="#3b2418" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M140 198 Q 162 212 184 198" stroke="#5a3a2c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<path d="M216 198 Q 238 212 260 198" stroke="#5a3a2c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<g class="lash" stroke="#1d120c" stroke-width="2.5" stroke-linecap="round" opacity="0">
  <path d="M146 204 l-4 8 M154 208 l-2 9 M163 210 l0 9 M172 208 l2 9 M180 204 l4 8"/>
  <path d="M220 204 l-4 8 M228 208 l-2 9 M237 210 l0 9 M246 208 l2 9 M254 204 l4 8"/>
</g>
<path d="M200 214 Q 194 246 186 256 Q 200 262 214 256" stroke="#c98d72" stroke-width="3" fill="none" stroke-linecap="round"/>
<ellipse class="blush" cx="146" cy="250" rx="24" ry="13" fill="#ff7a8a" opacity="0"/>
<ellipse class="blush" cx="254" cy="250" rx="24" ry="13" fill="#ff7a8a" opacity="0"/>
<path class="lips" d="M172 290 Q 186 278 200 285 Q 214 278 228 290 Q 214 306 200 306 Q 186 306 172 290 Z" fill="#c9877a"/>
<path d="M174 290 Q 200 296 226 290" stroke="#8a4a44" stroke-width="2" fill="none"/>
<ellipse class="glow" cx="200" cy="170" rx="70" ry="40" fill="url(#gl${id})" opacity="0"/>`;

const HAND = (id) => `
<path d="M60 330 C 50 260, 70 220, 96 200 L 96 120 C 96 104, 122 104, 122 120 L 124 190 L 128 92 C 128 76, 156 76, 156 92 L 156 186 L 160 98 C 160 82, 188 82, 188 98 L 186 192 L 192 128 C 192 112, 218 112, 218 128 L 212 230 C 240 200, 262 196, 270 210 C 276 222, 240 262, 214 300 C 196 326, 170 340, 140 342 Z" fill="#e8b597"/>
<g class="nails">
  <path data-n="0" d="M99 106 Q 109 92 119 106 L 119 128 Q 109 132 99 128 Z"/>
  <path data-n="1" d="M131 78 Q 142 62 153 78 L 153 100 Q 142 104 131 100 Z"/>
  <path data-n="2" d="M163 84 Q 174 68 185 84 L 185 106 Q 174 110 163 106 Z"/>
  <path data-n="3" d="M195 114 Q 205 100 215 114 L 215 134 Q 205 138 195 134 Z"/>
</g>`;
const SHAPES = {
  // [вершина над основанием, ширина кончика]
  round: (x0, x1, y) => `M${x0} ${y + 22} L${x0} ${y + 8} Q ${(x0 + x1) / 2} ${y - 8} ${x1} ${y + 8} L${x1} ${y + 22} Q ${(x0 + x1) / 2} ${y + 26} ${x0} ${y + 22} Z`,
  almond: (x0, x1, y) => `M${x0} ${y + 22} L${x0} ${y + 10} Q ${(x0 + x1) / 2} ${y - 18} ${x1} ${y + 10} L${x1} ${y + 22} Q ${(x0 + x1) / 2} ${y + 26} ${x0} ${y + 22} Z`,
  square: (x0, x1, y) => `M${x0} ${y + 22} L${x0} ${y - 2} L${x1} ${y - 2} L${x1} ${y + 22} Q ${(x0 + x1) / 2} ${y + 26} ${x0} ${y + 22} Z`,
};
const NAILPOS = [[99, 119, 104], [131, 153, 76], [163, 185, 82], [195, 215, 112]];

export function createLook(face, hand, id) {
  face.setAttribute('viewBox', '40 10 320 440');
  face.innerHTML = PORTRAIT(id);
  if (hand) { hand.setAttribute('viewBox', '40 50 250 300'); hand.innerHTML = HAND(id); }
  const q = (s) => face.querySelectorAll(s);
  return {
    set(o) {
      if (o.hair) { const [a, b] = o.hair; face.querySelector('.h1').setAttribute('stop-color', a); face.querySelector('.h2').setAttribute('stop-color', b); q('.brow').forEach((p) => p.setAttribute('stroke', b)); }
      if (o.lips) face.querySelector('.lips').setAttribute('fill', o.lips);
      if (o.blush != null) q('.blush').forEach((e) => e.setAttribute('opacity', o.blush));
      if (o.lash != null) face.querySelector('.lash').setAttribute('opacity', o.lash);
      if (o.glow != null) face.querySelector('.glow').setAttribute('opacity', o.glow);
      if (hand && (o.nails || o.shape)) {
        hand.querySelectorAll('.nails path').forEach((p, i) => {
          if (o.shape) { const [x0, x1, y] = NAILPOS[i]; p.setAttribute('d', SHAPES[o.shape](x0, x1, y)); }
          if (o.nails) p.setAttribute('fill', o.nails);
        });
      }
    },
  };
}
