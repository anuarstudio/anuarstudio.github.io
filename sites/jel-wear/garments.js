// Вещи рисуются кодом (SVG): цвет меняется на лету, поэтому выбор цвета перекрашивает саму вещь.
// Координаты: ширина 200, крючок вешалки в (100, -30). Верх: плечи ~y=34. Низ: пояс ~y=26.

// ---------- геометрия ----------
// Catmull-Rom → кривые Безье; точка с третьим элементом 1 — острый угол.
function smooth(pts) {
  const n = pts.length;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n];
    const p1 = pts[i];
    const p2 = pts[(i + 1) % n];
    const p3 = pts[(i + 2) % n];
    const c1 = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d + 'Z';
}
// левая половина (от центра сверху до центра снизу) → вся фигура
const sym = (left) => smooth([...left, ...left.slice(1, -1).reverse().map(([x, y, s]) => [200 - x, y, s])]);
const mir = (d) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${200 - +x} ${y}`).replace(/H(-?\d+(?:\.\d+)?)/g, (_, x) => `H${200 - +x}`);
const both = (d) => d + ' ' + mir(d);

// ---------- цвет ----------
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const lum = (h) => { const [r, g, b] = rgb(h); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
const ink = (h) => (lum(h) > 0.55 ? '#141414' : '#fffaf0');

// ---------- общие детали ----------
export const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="gSide" x1="0" x2="1" y1="0" y2="0">
<stop offset="0" stop-color="#000" stop-opacity=".34"/><stop offset=".22" stop-color="#000" stop-opacity=".04"/>
<stop offset=".5" stop-color="#fff" stop-opacity=".13"/><stop offset=".78" stop-color="#000" stop-opacity=".05"/>
<stop offset="1" stop-color="#000" stop-opacity=".36"/></linearGradient>
<linearGradient id="gTop" x1="0" x2="0" y1="0" y2="1">
<stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/>
<stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>
<linearGradient id="gWood" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e3b27a"/><stop offset="1" stop-color="#a8703d"/></linearGradient>
<linearGradient id="gSkin" x1="0" x2="1"><stop offset="0" stop-color="#bdb6ab"/><stop offset=".5" stop-color="#ebe6de"/><stop offset="1" stop-color="#b3ab9f"/></linearGradient>
<pattern id="pRib" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="2" height="4" fill="#000" opacity=".16"/></pattern>
<filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
</defs></svg>`;

const HOOK = `<path d="M100 8V-4C100-20 120-22 121-10" fill="none" stroke="#c9c9d1" stroke-width="3.2" stroke-linecap="round"/>`;
const HANGER_TOP = HOOK + `<path d="M100 6 28 37Q20 42 30 43H170Q180 42 172 37Z" fill="url(#gWood)"/>`;
const HANGER_CLIP = HOOK + `<rect x="44" y="6" width="112" height="9" rx="4.5" fill="url(#gWood)"/>
<rect x="56" y="12" width="12" height="22" rx="3" fill="#2a2a2e"/><rect x="132" y="12" width="12" height="22" rx="3" fill="#2a2a2e"/>`;

const fold = (d, o = 0.2) => `<path d="${d}" fill="none" stroke="#000" stroke-opacity="${o}" stroke-width="2.2" stroke-linecap="round"/>`;
const shine = (d, o = 0.16) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${o}" stroke-width="2.6" stroke-linecap="round"/>`;
const shade = (d) => `<path d="${d}" fill="url(#gSide)"/><path d="${d}" fill="url(#gTop)"/>`;
const band = (d, fill = '#000', o = 0.16) => `<path d="${d}" fill="${fill}" fill-opacity="${o}"/><path d="${d}" fill="url(#pRib)"/>`;
const logo = (x, y, c, s = 15) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="900" font-size="${s}" fill="${ink(c)}" fill-opacity=".9">JEL</text>`;

// ---------- вещи ----------
const G = {
  hoodie(c, a) {
    const body = sym([[100, 48], [86, 42], [72, 31, 1], [56, 34], [40, 42], [30, 60], [24, 110], [20, 170], [18, 184, 1], [20, 197, 1], [45, 197, 1], [44, 184], [46, 150], [50, 100], [54, 84, 1], [55, 120], [54, 190], [54, 214, 1], [100, 215]]);
    return `<path d="M66 32Q100 6 134 32Q130 70 100 78Q70 70 66 32Z" fill="${c}"/><path d="M66 32Q100 6 134 32Q130 70 100 78Q70 70 66 32Z" fill="#000" fill-opacity=".32"/>
<path d="${body}" fill="${c}"/>
${band(both('M19 184H44L45 197H20Z'))}${band('M54 200H146V214Q100 216 54 214Z')}
<path d="M68 142H132L140 194H60Z" fill="#000" fill-opacity=".07"/>${fold('M68 142H132L140 194M68 142 60 194', 0.22)}
${logo(100, 118, c, 17)}
${shade(body)}
${fold(both('M34 82Q30 120 33 166M70 122Q74 160 69 196'), 0.16)}${shine(both('M44 60Q40 100 42 150'), 0.12)}
<path d="M92 54 90 104M108 54 110 102" stroke="${a}" stroke-width="3" stroke-linecap="round"/><rect x="87.5" y="101" width="5" height="10" rx="2" fill="#c9c9d1"/><rect x="107.5" y="99" width="5" height="10" rx="2" fill="#c9c9d1"/>
<path d="M72 31Q100 60 128 31" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2.4"/>`;
  },
  tee(c, a) {
    const body = sym([[100, 42], [86, 37], [74, 29, 1], [54, 32], [36, 40], [24, 60], [16, 90, 1], [41, 99, 1], [50, 82, 1], [54, 104], [54, 170], [54, 208, 1], [100, 209]]);
    return `<path d="${body}" fill="${c}"/>
<path d="M74 29Q100 56 126 29" fill="none" stroke="${a}" stroke-width="5"/><path d="M74 29Q100 56 126 29" fill="none" stroke="url(#pRib)" stroke-width="5"/>
${logo(100, 92, c, 22)}<text x="100" y="108" text-anchor="middle" font-family="Manrope, sans-serif" font-weight="800" font-size="7" letter-spacing="2" fill="${ink(c)}" fill-opacity=".6">ASTANA · STEPPE</text>
${shade(body)}${fold(both('M66 120Q70 160 65 204M28 64Q34 80 38 96'), 0.14)}${shine('M100 130Q104 170 100 200', 0.1)}`;
  },
  longsleeve(c, a) {
    const body = sym([[100, 42], [86, 37], [74, 29, 1], [54, 32], [36, 40], [28, 64], [24, 120], [21, 190, 1], [39, 194, 1], [42, 150], [48, 96], [52, 84, 1], [54, 110], [54, 208, 1], [100, 209]]);
    return `<path d="${body}" fill="${c}"/>
<path d="M74 29Q100 56 126 29" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="5"/>
${band(both('M21 178H41L39 194H21Z'))}
<path d="M88 74H112" stroke="${a}" stroke-width="3"/>${logo(100, 96, c, 11)}
${shade(body)}${fold(both('M32 80Q30 130 30 176M68 120Q72 160 66 204'), 0.15)}`;
  },
  track(c, a) {
    const body = sym([[100, 46], [80, 38], [72, 28, 1], [56, 33], [40, 41], [30, 60], [24, 110], [20, 170], [18, 182, 1], [20, 195, 1], [45, 195, 1], [44, 182], [46, 150], [50, 100], [54, 84, 1], [55, 120], [54, 190], [54, 210, 1], [100, 211]]);
    return `<path d="${body}" fill="${c}"/>
${band(both('M19 182H44L45 195H20Z'))}${band('M54 198H146V210Q100 212 54 210Z')}
<path d="${both('M46 38Q30 60 25 110Q21 150 19 182')}" fill="none" stroke="${a}" stroke-width="5"/>
<path d="${both('M54 38Q38 60 33 110Q29 150 27 182')}" fill="none" stroke="#fff" stroke-opacity=".9" stroke-width="2.2"/>
<path d="M72 28Q72 16 100 16Q128 16 128 28L126 42Q100 50 74 42Z" fill="${c}"/><path d="M72 28Q72 16 100 16Q128 16 128 28L126 42Q100 50 74 42Z" fill="#000" fill-opacity=".16"/>
<path d="M100 18V210" stroke="#1b1b1d" stroke-width="2.4"/><path d="M100 18V210" stroke="#d9d9de" stroke-width="1" stroke-dasharray="2 2"/><rect x="96" y="56" width="8" height="16" rx="2" fill="#d9d9de"/>
<text x="128" y="80" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="900" font-size="9" fill="${a}">JEL</text>
${shade(body)}${fold(both('M70 120Q74 160 68 196M34 84Q32 120 33 160'), 0.15)}`;
  },
  bomber(c, a) {
    const body = sym([[100, 46], [78, 32, 1], [54, 35], [36, 45], [26, 70], [19, 120], [14, 168], [14, 180, 1], [16, 194, 1], [45, 194, 1], [44, 180], [46, 140], [50, 92, 1], [52, 100], [50, 170], [50, 196, 1], [100, 198]]);
    return `<path d="${body}" fill="${c}"/>
${band(both('M15 180H44L45 194H16Z'), a, 1)}${band('M50 182H150V196Q100 199 50 196Z', a, 1)}
<path d="M78 32Q100 60 122 32L126 38Q100 72 74 38Z" fill="${a}"/><path d="M78 32Q100 60 122 32L126 38Q100 72 74 38Z" fill="url(#pRib)"/>
<rect x="30" y="74" width="16" height="22" rx="3" fill="#000" fill-opacity=".14" transform="rotate(-6 38 85)"/><path d="M31 78H46" stroke="#d9d9de" stroke-width="1.4" transform="rotate(-6 38 85)"/>
<path d="M100 50V182" stroke="#1b1b1d" stroke-width="2.4"/><rect x="96" y="62" width="8" height="15" rx="2" fill="#d9d9de"/>
${shade(body)}
${fold(both('M56 80Q76 86 92 80M56 120Q76 127 92 120M56 158Q76 165 92 158M24 100Q32 104 44 100M20 140Q30 144 44 140'), 0.18)}${shine(both('M60 70Q78 74 92 70M60 108Q78 112 92 108'), 0.14)}`;
  },
  cargo(c, a) {
    const body = sym([[100, 26], [58, 26, 1], [56, 44], [52, 120], [48, 190], [46, 252, 1], [92, 253, 1], [95, 160], [98, 120], [100, 114, 1]]);
    return `<path d="${body}" fill="${c}"/>
<path d="M57 26H143L144 42H56Z" fill="#000" fill-opacity=".2"/><rect x="66" y="24" width="5" height="20" rx="1.5" fill="#000" fill-opacity=".18"/><rect x="129" y="24" width="5" height="20" rx="1.5" fill="#000" fill-opacity=".18"/>
<path d="M100 42V104Q100 112 92 114" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="2"/>
<path d="${both('M49 140H75V184Q62 190 48 184Z')}" fill="#000" fill-opacity=".12"/><path d="${both('M48 136H76V148H48Z')}" fill="#000" fill-opacity=".1"/>
${fold(both('M49 140H75V184Q62 190 48 184Z'), 0.22)}<circle cx="62" cy="144" r="2" fill="${a}"/><circle cx="138" cy="144" r="2" fill="${a}"/>
${shade(body)}${fold(both('M60 200Q72 206 88 200M58 224Q70 230 88 224M84 60Q88 90 86 116'), 0.18)}${shine(both('M80 130Q76 180 72 240'), 0.1)}`;
  },
  sweats(c, a) {
    const body = sym([[100, 26], [58, 26, 1], [56, 44], [52, 120], [53, 190], [58, 234], [60, 250, 1], [90, 251, 1], [92, 234], [95, 150], [100, 116, 1]]);
    return `<path d="${body}" fill="${c}"/>
${band('M57 26H143L144 44H56Z', '#000', 0.12)}${band(both('M58 236H92L90 251H60Z'), '#000', 0.14)}
<path d="M95 44Q92 64 90 78M105 44Q108 64 110 76" stroke="${a}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
<text x="70" y="70" text-anchor="middle" font-family="Unbounded, sans-serif" font-weight="900" font-size="8" fill="${ink(c)}" fill-opacity=".8">JEL</text>
${shade(body)}${fold(both('M62 200Q72 206 88 200M64 218Q74 224 90 218M60 180Q72 186 86 180M86 60Q88 90 86 116'), 0.17)}`;
  },
  shorts(c, a) {
    const body = sym([[100, 26], [58, 26, 1], [56, 44], [50, 90], [46, 130, 1], [94, 134, 1], [97, 104], [100, 96, 1]]);
    return `<path d="${body}" fill="${c}"/>
${band('M57 26H143L144 42H56Z', '#000', 0.14)}
<path d="M47 122H94M153 122H106" stroke="${a}" stroke-width="4"/>
<path d="M96 42Q93 58 91 68M104 42Q107 58 109 66" stroke="#fff" stroke-opacity=".85" stroke-width="2.2" stroke-linecap="round" fill="none"/>
${logo(70, 112, c, 9)}
${shade(body)}${fold(both('M58 70Q70 80 84 74M80 92Q84 110 82 128'), 0.16)}`;
  },
};

export const TOPS = ['hoodie', 'tee', 'longsleeve', 'track', 'bomber'];
export const isTop = (t) => TOPS.includes(t);

// ---------- фото (Gemini, вырезаны с фона: public/media/jel/) ----------
// ключ «тип|цвет» → файл; нет фото — рисуется вектор выше.
const PHOTO = {
  'hoodie|#efe6d6': 'ayaz-0', 'hoodie|#1c1c1f': 'ayaz-1', 'hoodie|#ff5b23': 'ayaz-2', 'hoodie|#ff8fc8': 'ayaz-3',
  'track|#2443ff': 'dauyl-0', 'track|#1c1c1f': 'dauyl-1', 'track|#d8291c': 'dauyl-2',
  'cargo|#1c1c1f': 'tau-0', 'cargo|#b79d6e': 'tau-1', 'cargo|#9a9aa0': 'tau-2',
  'tee|#f6f4ef': 'dala-0', 'tee|#1c1c1f': 'dala-1', 'tee|#6b7240': 'dala-2',
  'bomber|#6b7240': 'qys-0', 'bomber|#1c1c1f': 'qys-1', 'bomber|#ff8fc8': 'qys-2',
  'sweats|#9a9aa0': 'jel-0', 'sweats|#1c1c1f': 'jel-1', 'sweats|#2443ff': 'jel-2',
  'longsleeve|#9a9aa0': 'kok-0', 'longsleeve|#efe6d6': 'kok-1', 'longsleeve|#1c1c1f': 'kok-2',
  'shorts|#1c1c1f': 'jaz-0', 'shorts|#2443ff': 'jaz-1', 'shorts|#b79d6e': 'jaz-2',
};
export const PHOTOS_ON = true;
const MEDIA = '../../media/jel/';
// куда вписывается фото в координатах вещи (как у вектора)
const BOX = {
  hoodie: [6, 14, 188, 206], track: [6, 14, 188, 200], bomber: [4, 22, 192, 180], tee: [10, 22, 180, 190], longsleeve: [10, 22, 180, 190],
  cargo: [40, 22, 120, 234], sweats: [42, 22, 116, 232], shorts: [40, 22, 120, 114],
};
export const photoOf = (type, c) => (PHOTOS_ON && PHOTO[`${type}|${c}`] ? MEDIA + PHOTO[`${type}|${c}`] + '.webp' : null);
const img = (href, [x, y, w, h], extra = '') =>
  `<image href="${href}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMin meet"${extra}/>`;
const PH_HANGER_TOP = img(MEDIA + 'hanger-top.webp', [40, -34, 120, 67]);
const PH_HANGER_CLIP = img(MEDIA + 'hanger-clip.webp', [43, -20, 114, 57]);

// содержимое <g> вещи; opts.hanger=false — без вешалки (для примерки)
export function garment(type, c, a, opts = {}) {
  const ph = photoOf(type, c);
  if (ph) {
    const shadow = opts.shadow === false ? '' : img(ph, BOX[type], ' opacity=".28" transform="translate(9 12)" style="filter:brightness(0) blur(6px)"');
    if (opts.hanger === false) return shadow + img(ph, BOX[type]);
    // плечики — под вещью, прищепки — поверх пояса
    return isTop(type) ? PH_HANGER_TOP + shadow + img(ph, BOX[type]) : shadow + img(ph, BOX[type]) + PH_HANGER_CLIP;
  }
  const hanger = opts.hanger === false ? '' : isTop(type) ? HANGER_TOP : HANGER_CLIP;
  const shadow = opts.shadow === false ? '' : `<ellipse cx="100" cy="${isTop(type) ? 150 : 160}" rx="70" ry="100" fill="#000" opacity=".22" filter="url(#fSoft)" transform="translate(10 14)"/>`;
  return hanger + shadow + G[type](c, a);
}

export function garmentSVG(type, c, a, opts = {}) {
  const vb = opts.hanger === false ? '0 0 200 260' : '0 -34 200 294';
  return `<svg viewBox="${vb}" class="gsvg" aria-hidden="true">${garment(type, c, a, opts)}</svg>`;
}

// манекен для примерки (viewBox 0 0 200 500): верх ставится translate(0 66), низ translate(0 220)
export const MANNEQUIN = `
<ellipse cx="100" cy="494" rx="62" ry="8" fill="#000" opacity=".18"/>
<path d="M58 106Q44 112 42 142L34 252Q32 266 40 274L52 272Q54 262 54 250L62 150ZM142 106Q156 112 158 142L166 252Q168 266 160 274L148 272Q146 262 146 250L138 150Z" fill="url(#gSkin)"/>
<ellipse cx="45" cy="280" rx="9" ry="13" fill="url(#gSkin)"/><ellipse cx="155" cy="280" rx="9" ry="13" fill="url(#gSkin)"/>
<path d="M66 246H134Q142 300 132 340L124 472H106L102 344H98L94 472H76L68 340Q58 300 66 246Z" fill="url(#gSkin)"/>
<path d="M60 104Q100 92 140 104L144 150Q141 210 134 250H66Q59 210 56 150Z" fill="url(#gSkin)"/>
<rect x="90" y="70" width="20" height="34" rx="8" fill="url(#gSkin)"/>
<ellipse cx="100" cy="48" rx="23" ry="28" fill="url(#gSkin)"/>
<path d="M70 470H98Q100 488 92 490H66Q62 480 70 470ZM102 470H130Q138 480 134 490H108Q100 488 102 470Z" fill="#17171a"/>`;
