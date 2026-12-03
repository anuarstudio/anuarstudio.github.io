// Мелкие помощники для концепт-сайтов: деньги, подстановка, тост, демо-занятость слотов записи.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const money = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';
export const fill = (s, o) => String(s).replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');

// время Астаны (UTC+5), независимо от часового пояса посетителя
export const az = () => new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
export const nextDays = (n = 7) => {
  const b = az();
  return Array.from({ length: n }, (_, i) => new Date(b.getFullYear(), b.getMonth(), b.getDate() + i));
};
export const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

// стабильная псевдо-занятость: одно и то же время у одного мастера всегда занято или свободно
export function busy(key, pct = 35) {
  let x = 2166136261;
  for (const c of key) x = Math.imul(x ^ c.charCodeAt(0), 16777619);
  x ^= x >>> 15;
  x = Math.imul(x, 0x2c1b3c6d);
  x ^= x >>> 12;
  return (x >>> 0) % 100 < pct;
}

let toastT;
export function toast(msg, cls = 'toast') {
  let el = document.querySelector('.' + cls);
  if (!el) {
    el = document.createElement('div');
    el.className = cls;
    document.body.append(el);
  }
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 2400);
}

// корзина в localStorage: { id: qty }
export function store(key) {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(key) || '{}'); } catch { s = {}; }
  const save = () => { try { localStorage.setItem(key, JSON.stringify(s)); } catch { /* приватный режим */ } };
  return {
    get: () => s,
    set(id, q) { if (q > 0) s[id] = q; else delete s[id]; save(); },
    add(id, d = 1) { this.set(id, (s[id] || 0) + d); },
    clear() { s = {}; save(); },
    count: () => Object.values(s).reduce((a, b) => a + b, 0),
  };
}
