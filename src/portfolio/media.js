// Работы из соседних чатов: манифесты видео и бренда. Нет файла — пустой список, город покажет «скоро».
import * as THREE from 'three';

const VIDEO_KINDS_2D = ['2d', 'explainer', 'logo-anim', 'logo', 'infographic', 'character', 'animation'];

function resolve(base, src) {
  if (!src) return '';
  if (/^(https?:)?\/\//.test(src) || src.startsWith('data:')) return src;
  if (src.startsWith('./')) src = src.slice(2);
  if (src.startsWith('/')) src = src.slice(1);
  if (src.startsWith('media/')) return './' + src;
  return `./media/${base}/${src}`;
}

async function readManifest(base, keys) {
  try {
    const r = await fetch(`./media/${base}/manifest.json`, { cache: 'no-cache' });
    if (!r.ok) return [];
    const j = await r.json();
    let list = Array.isArray(j) ? j : null;
    if (!list) for (const k of keys) if (Array.isArray(j?.[k])) list = j[k];
    if (!list) return [];
    // формат бренд-чата: brands[] с preview.{logo,sign,avatar}
    if (list.some((x) => x?.preview && !x.src && !x.file)) {
      const out = [];
      list.forEach((b) => {
        const p = b.preview || {};
        const desc = b.tagline || b.niche;
        if (p.logo) out.push({ id: b.id, kind: 'logo', title: b.name, src: p.logo, color: b.colors?.accent, desc, niche: b.niche });
        if (p.sign) out.push({ id: b.id + '-sign', kind: 'mockup', title: b.name, src: p.sign, desc, niche: b.niche });
        if (p.avatar) out.push({ id: b.id + '-avatar', kind: 'avatar', title: b.name, src: p.avatar, desc, niche: b.niche });
      });
      list = out;
    }
    return list
      .filter((x) => x && (x.src || x.file || x.url))
      .map((x, i) => ({
        ...x,
        id: x.id || `${base}-${i}`,
        kind: String(x.kind || x.category || x.type || '').toLowerCase(),
        tier: x.tier || x.level,
        src: resolve(base, x.src || x.file || x.url),
        poster: resolve(base, x.poster || x.cover || x.thumb),
      }));
  } catch {
    return [];
  }
}

export async function loadMedia() {
  const [video, brand] = await Promise.all([
    readManifest('video', ['items', 'videos', 'reels']),
    readManifest('brand', ['items', 'logos', 'brands']),
  ]);
  const isVideo = (x) => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(x.src);
  const v = video.filter(isVideo);
  return {
    reels: v.filter((x) => !VIDEO_KINDS_2D.includes(x.kind)),
    anim: v.filter((x) => VIDEO_KINDS_2D.includes(x.kind)),
    logos: brand.filter((x) => !['mockup', 'avatar', 'post'].includes(x.kind) && !isVideo(x)),
    mockups: brand.filter((x) => ['mockup', 'avatar', 'post'].includes(x.kind) || isVideo(x)),
  };
}

const pickLang = (o, lang) => (o && typeof o === 'object' ? o[lang] || (lang === 'kz' ? o.kk : '') || o.ru || Object.values(o)[0] : o || '');
export const titleOf = (x, lang) => pickLang(x?.title, lang);
export const descOf = (x, lang) => pickLang(x?.desc, lang);

// ---------- Экраны в городе ----------
// Видеотекстура создаётся только когда квартал рядом; далеко — пауза.
export function makeVideoScreen(item) {
  const video = document.createElement('video');
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.preload = 'none';
  video.crossOrigin = 'anonymous';
  let tex = null;
  let playing = false;
  return {
    item,
    get texture() {
      if (!tex) {
        // на экраны в городе — лёгкое превью (8 с, ~150 КБ); полный ролик открывается по клику
        const prev = item.src.replace(/\.mp4$/i, '.prev.mp4');
        if (prev !== item.src) video.addEventListener('error', () => video.src !== item.src && (video.src = item.src), { once: true });
        video.src = prev;
        tex = new THREE.VideoTexture(video);
        tex.colorSpace = THREE.SRGBColorSpace;
      }
      return tex;
    },
    play() {
      if (playing) return;
      playing = true;
      void this.texture;
      video.play().catch(() => (playing = false));
    },
    pause() {
      if (!playing) return;
      playing = false;
      video.pause();
    },
    get ready() {
      return video.readyState >= 2;
    },
  };
}

// Заглушка «скоро» в стиле квартала. style: tokyo | drawn | tech
export function placeholderCanvas(style, theme, lines, w = 288, h = 512) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawPlaceholder(c, style, theme, lines);
  return c;
}

export function drawPlaceholder(c, style, theme, lines) {
  const x = c.getContext('2d');
  const W = c.width;
  const H = c.height;
  const [big, small, jp] = lines;
  x.clearRect(0, 0, W, H);
  const day = theme === 'day';
  const blue = theme === 'blueprint';
  if (blue) {
    x.fillStyle = '#0d47a8';
    x.fillRect(0, 0, W, H);
    x.strokeStyle = 'rgba(255,255,255,0.18)';
    for (let i = 0; i < W; i += 16) x.strokeRect(i, -1, 16, H + 2);
    for (let i = 0; i < H; i += 16) x.strokeRect(-1, i, W + 2, 16);
    x.strokeStyle = '#fff';
    x.lineWidth = 3;
    x.strokeRect(10, 10, W - 20, H - 20);
  } else if (style === 'drawn') {
    x.fillStyle = day ? '#fffdf6' : '#fff3c4';
    x.fillRect(0, 0, W, H);
    // штриховка «от руки»
    x.strokeStyle = day ? 'rgba(20,20,20,0.12)' : 'rgba(60,40,0,0.14)';
    x.lineWidth = 2;
    for (let i = -H; i < W; i += 14) {
      x.beginPath();
      x.moveTo(i, H);
      x.lineTo(i + H * 0.6, 0);
      x.stroke();
    }
    x.strokeStyle = '#141414';
    x.lineWidth = 7;
    x.beginPath();
    x.moveTo(14, 16);
    x.lineTo(W - 12, 12);
    x.lineTo(W - 16, H - 14);
    x.lineTo(12, H - 18);
    x.closePath();
    x.stroke();
  } else {
    const g = x.createLinearGradient(0, 0, 0, H);
    if (day) {
      g.addColorStop(0, '#f6f2ea');
      g.addColorStop(1, '#ddd5c7');
    } else if (style === 'tech') {
      g.addColorStop(0, '#06140f');
      g.addColorStop(1, '#120a22');
    } else {
      g.addColorStop(0, '#1a0626');
      g.addColorStop(1, '#030612');
    }
    x.fillStyle = g;
    x.fillRect(0, 0, W, H);
    if (!day) {
      x.fillStyle = 'rgba(255,255,255,0.05)';
      for (let i = 0; i < H; i += 4) x.fillRect(0, i, W, 1);
    }
  }
  const ink = blue ? '#ffffff' : style === 'drawn' ? '#141414' : day ? '#1b1a17' : style === 'tech' ? '#39ff88' : '#ff4fb0';
  const ink2 = blue ? '#bcd2ff' : style === 'drawn' ? '#e0342c' : day ? '#e0342c' : style === 'tech' ? '#c6a6ff' : '#4ff0ff';
  x.textAlign = 'center';
  // значок play
  x.fillStyle = ink2;
  x.beginPath();
  const cy = H * 0.38;
  x.moveTo(W / 2 - 22, cy - 28);
  x.lineTo(W / 2 + 30, cy);
  x.lineTo(W / 2 - 22, cy + 28);
  x.closePath();
  x.fill();
  if (!day && !blue && style !== 'drawn') {
    x.shadowColor = ink;
    x.shadowBlur = 18;
  }
  x.fillStyle = ink;
  x.font = `800 ${Math.round(W * 0.17)}px "Inter Tight", sans-serif`;
  x.fillText(big, W / 2, H * 0.62);
  x.shadowBlur = 0;
  x.fillStyle = blue ? '#fff' : style === 'drawn' ? '#333' : day ? '#6b665d' : 'rgba(255,255,255,0.75)';
  x.font = `600 ${Math.round(W * 0.062)}px "JetBrains Mono", monospace`;
  (small || '').split('\n').forEach((l, i) => x.fillText(l, W / 2, H * 0.72 + i * W * 0.085));
  if (jp) {
    x.fillStyle = ink2;
    x.font = `700 ${Math.round(W * 0.09)}px "Hiragino Sans","Yu Gothic","Meiryo","Noto Sans JP",sans-serif`;
    x.fillText(jp, W / 2, H * 0.16);
  }
}

// Логотип из SVG/PNG в canvas-текстуру (для вывесок)
export function imageTexture(src, onReady) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  img.onload = () => {
    const x = c.getContext('2d');
    x.clearRect(0, 0, 256, 256);
    const s = Math.min(220 / img.naturalWidth || 1, 220 / img.naturalHeight || 1);
    const w = (img.naturalWidth || 220) * s;
    const h = (img.naturalHeight || 220) * s;
    x.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
    tex.needsUpdate = true;
    onReady?.(c);
  };
  img.src = src;
  return { tex, canvas: c, img };
}
