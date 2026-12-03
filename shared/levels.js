// Переключатель «Старт · Бизнес · Премиум» на концепт-сайтах: один бизнес в трёх уровнях сайта.
// Использование: levelBar(i18n, 'tobe', 'start') — бренд из FAMILIES, текущий уровень.
export const FAMILIES = {
  tobe: { start: 'tobe-start', business: 'tobe-business', premium: 'tobe-burger' },
  jel: { start: 'jel-start', business: 'jel-business', premium: 'jel-wear' },
  kezek: { start: 'kezek-barber', business: 'kezek-business', premium: 'kezek-club' },
  utro: { start: 'utro-start', business: 'utro-business', premium: 'utro-lab' },
  sila: { start: 'sila-start', business: 'sila-business', premium: 'sila-pro' },
  ulybka: { start: 'ulybka-start', business: 'ulybka-business', premium: 'ulybka-pro' },
  blesk: { start: 'blesk-start', business: 'blesk-business', premium: 'blesk-pro' },
  gul: { start: 'gul-start', business: 'gul-business', premium: 'gul-atelier' },
  sheber: { start: 'sheber-start', business: 'sheber-business', premium: 'sheber-pro' },
  bilim: { start: 'bilim-start', business: 'bilim-business', premium: 'bilim-academy' },
  arai: { start: 'arai-start', business: 'arai-business', premium: 'arai-atelier' },
};
// Название бренда для примеров на главной
export const BRANDS = { tobe: 'ТӨБЕ', jel: 'JEL', kezek: 'KEZEK', utro: 'Утро', sila: 'Сила', ulybka: 'Улыбка', blesk: 'Блеск', gul: 'GÜL', sheber: 'ШЕБЕР', bilim: 'BILIM', arai: 'ARAI' };
const NAMES = {
  ru: { start: 'Старт', business: 'Бизнес', premium: 'Премиум', lbl: 'Уровень сайта' },
  kz: { start: 'Старт', business: 'Бизнес', premium: 'Премиум', lbl: 'Сайт деңгейі' },
  en: { start: 'Start', business: 'Business', premium: 'Premium', lbl: 'Site level' },
};
const CSS = `
.lvl-bar{position:fixed;z-index:101;left:12px;bottom:var(--lvl-b,12px);display:flex;align-items:center;gap:2px;padding:4px;border-radius:12px;
background:rgba(7,11,29,.9);backdrop-filter:blur(8px);color:#eef1ff;font:600 12px/1 system-ui,sans-serif;box-shadow:0 10px 30px -10px rgba(0,0,0,.6)}
.lvl-bar span{padding:0 8px;opacity:.6;font-size:11px;letter-spacing:.04em}
.lvl-bar a{padding:8px 11px;border-radius:8px;text-decoration:none;color:inherit;opacity:.75}
.lvl-bar a:hover{opacity:1;background:rgba(140,160,255,.18)}
.lvl-bar a.on{opacity:1;background:#ff3b47;color:#fff}
@media (max-width:700px){.lvl-bar{left:50%;bottom:auto;top:calc(64px + env(safe-area-inset-top));transform:translateX(-50%);padding:3px}.lvl-bar a{padding:6px 10px;font-size:11px}.lvl-bar span{display:none}}`;

export function levelBar(i18n, family, current) {
  const fam = FAMILIES[family];
  if (!fam) return;
  const st = document.createElement('style');
  st.textContent = CSS;
  document.head.append(st);
  const bar = document.createElement('nav');
  bar.className = 'lvl-bar';
  bar.setAttribute('aria-label', 'level');
  document.body.append(bar);
  const draw = (l) => {
    const n = NAMES[l] || NAMES.ru;
    bar.innerHTML = `<span>${n.lbl}</span>` + ['start', 'business', 'premium']
      .map((k) => `<a href="../${fam[k]}/" class="${k === current ? 'on' : ''}">${n[k]}</a>`).join('');
  };
  draw(i18n?.lang || 'ru');
  i18n?.on?.(draw);
  // держим над плашкой «Прототип», если она внизу
  const place = () => {
    const pb = document.querySelector('.proto-bar');
    const r = pb && getComputedStyle(pb).display !== 'none' ? pb.getBoundingClientRect() : null;
    const narrow = innerWidth <= 700;
    bar.style.setProperty('--lvl-b', r && !narrow && r.left < 280 && r.top > innerHeight / 2 ? `${Math.ceil(innerHeight - r.top + 8)}px` : '12px');
  };
  addEventListener('resize', place);
  setTimeout(place, 300);
  place();
}
