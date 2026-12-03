// Вырезка вещей с однотонного (хромакей-зелёного) фона и нарезка сетки на отдельные webp с прозрачностью.
// node tools/cutout.mjs <in.png> <outDir> <name1,name2,...> [maxH=720]
// Вещи ищутся как связные области (порядок: сверху вниз, слева направо), фон удаляется заливкой от краёв.
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

const FF = 'Z:/NoCapTools/ffmpeg/';
const [inp, outDir, namesArg, maxHArg] = process.argv.slice(2);
if (!namesArg) throw new Error('usage: cutout.mjs in.png outDir a,b,c [maxH]');
const names = namesArg.split(',');
const maxH = +(maxHArg || 720);
mkdirSync(outDir, { recursive: true });

const [W, H] = execFileSync(FF + 'ffprobe.exe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', inp])
  .toString().trim().split(',').map(Number);
const px = execFileSync(FF + 'ffmpeg.exe', ['-v', 'error', '-i', inp, '-f', 'rawvideo', '-pix_fmt', 'rgba', '-'], { maxBuffer: 1 << 30 });

// цвет фона — медиана по рамке
const border = [];
for (let x = 0; x < W; x += 4) border.push(x, x + (H - 1) * W);
for (let y = 0; y < H; y += 4) border.push(y * W, y * W + W - 1);
const med = (c) => { const v = border.map((i) => px[i * 4 + c]).sort((a, b) => a - b); return v[v.length >> 1]; };
const bg = [med(0), med(1), med(2)];
const dist = (i) => Math.hypot(px[i * 4] - bg[0], px[i * 4 + 1] - bg[1], px[i * 4 + 2] - bg[2]);
const T_IN = 70, T_SOFT = 140;

// заливка фона от краёв
const isBg = new Uint8Array(W * H);
const stack = [];
for (const i of border) if (dist(i) < T_IN) { isBg[i] = 1; stack.push(i); }
for (let x = 0; x < W; x++) for (const y of [0, H - 1]) { const i = y * W + x; if (!isBg[i] && dist(i) < T_IN) { isBg[i] = 1; stack.push(i); } }
for (let y = 0; y < H; y++) for (const x of [0, W - 1]) { const i = y * W + x; if (!isBg[i] && dist(i) < T_IN) { isBg[i] = 1; stack.push(i); } }
while (stack.length) {
  const i = stack.pop(), x = i % W, y = (i / W) | 0;
  for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
    if (j >= 0 && !isBg[j] && dist(j) < T_IN) { isBg[j] = 1; stack.push(j); }
  }
}
// дыры внутри (между рукавом и телом): замкнутые области почти точного цвета фона
for (let i = 0; i < W * H; i++) if (!isBg[i] && dist(i) < 28) isBg[i] = 2;

// альфа + подавление зелёного ореола на краях
const alpha = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  if (isBg[i]) continue;
  const x = i % W, y = (i / W) | 0;
  let edge = false;
  for (let dy = -2; dy <= 2 && !edge; dy++) for (let dx = -2; dx <= 2; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && yy >= 0 && xx < W && yy < H && isBg[yy * W + xx]) { edge = true; break; }
  }
  let a = 255;
  if (edge) a = Math.max(0, Math.min(255, ((dist(i) - T_IN * 0.6) / (T_SOFT - T_IN * 0.6)) * 255));
  alpha[i] = a;
  const r = px[i * 4], g = px[i * 4 + 1], b = px[i * 4 + 2];
  const lim = Math.max(r, b) + (edge ? 0 : 18);
  if (g > lim) px[i * 4 + 1] = lim;
}

// связные области переднего плана
const lab = new Int32Array(W * H).fill(-1);
const comps = [];
for (let s = 0; s < W * H; s++) {
  if (lab[s] !== -1 || alpha[s] < 40) continue;
  const c = { n: 0, x0: W, y0: H, x1: 0, y1: 0, id: comps.length };
  lab[s] = c.id; const st = [s];
  while (st.length) {
    const i = st.pop(), x = i % W, y = (i / W) | 0;
    c.n++; if (x < c.x0) c.x0 = x; if (x > c.x1) c.x1 = x; if (y < c.y0) c.y0 = y; if (y > c.y1) c.y1 = y;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1]) {
      if (j >= 0 && lab[j] === -1 && alpha[j] >= 40) { lab[j] = c.id; st.push(j); }
    }
  }
  comps.push(c);
}
comps.sort((a, b) => b.n - a.n);
const big = comps.slice(0, names.length);
if (big.length < names.length || big[big.length - 1].n < W * H * 0.005) console.warn('! найдено меньше вещей, чем имён');
// мелкие куски (шнурки, бирки) — к ближайшей вещи
for (const c of comps.slice(names.length)) {
  if (c.n < 30) continue;
  const cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
  let best = null, bd = 1e9;
  for (const b of big) { const d = Math.max(b.x0 - cx, 0, cx - b.x1) + Math.max(b.y0 - cy, 0, cy - b.y1); if (d < bd) { bd = d; best = b; } }
  if (bd < 40) { best.x0 = Math.min(best.x0, c.x0); best.y0 = Math.min(best.y0, c.y0); best.x1 = Math.max(best.x1, c.x1); best.y1 = Math.max(best.y1, c.y1); (best.extra ||= []).push(c.id); }
}
// порядок: по строкам (центры с разницей по высоте меньше трети вещи — одна строка), слева направо
big.sort((a, b) => {
  const ay = (a.y0 + a.y1) / 2, by = (b.y0 + b.y1) / 2;
  return Math.abs(ay - by) < (a.y1 - a.y0) / 3 ? a.x0 - b.x0 : ay - by;
});

big.forEach((c, k) => {
  const own = new Set([c.id, ...(c.extra || [])]);
  const pad = 6;
  const x0 = Math.max(0, c.x0 - pad), y0 = Math.max(0, c.y0 - pad), x1 = Math.min(W - 1, c.x1 + pad), y1 = Math.min(H - 1, c.y1 + pad);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  const out = Buffer.alloc(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y + y0) * W + x + x0, o = (y * w + x) * 4;
    const mine = own.has(lab[i]) || (lab[i] === -1 && alpha[i] > 0 && nearOwn(i, own));
    out[o] = px[i * 4]; out[o + 1] = px[i * 4 + 1]; out[o + 2] = px[i * 4 + 2]; out[o + 3] = mine ? alpha[i] : 0;
  }
  const file = join(outDir, names[k] + '.webp');
  const vf = h > maxH ? ['-vf', `scale=-2:${maxH}:flags=lanczos`] : [];
  execFileSync(FF + 'ffmpeg.exe', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', '-', ...vf, '-c:v', 'libwebp', '-quality', '86', '-pix_fmt', 'yuva420p', file], { input: out });
  console.log(file, `${w}x${h}`);
});

function nearOwn(i, own) {
  const x = i % W, y = (i / W) | 0;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const xx = x + dx, yy = y + dy;
    if (xx >= 0 && yy >= 0 && xx < W && yy < H && own.has(lab[yy * W + xx])) return true;
  }
  return false;
}
