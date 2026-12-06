// Плашка «Прототип» внизу каждого сайта лида + защита от копирования (guard.js).
// Персональная ссылка: ?for=Название — на концепте вместо выдуманного бренда
// показывается название лида (логотип, заголовок вкладки, тексты, плашка).
// Пример: /sites/kezek-business/?for=Zak%20Barbershop
import { guard } from './guard.js';

const TXT = {
  ru: (b) => [`Прототип сайта для ${b} от Ануара · не официальный сайт`, 'Хочу такой'],
  kz: (b) => [`${b} үшін сайт прототипі · авторы Ануар · ресми сайт емес`, 'Маған да осындай'],
  en: (b) => [`Website prototype for ${b} by Anuar · not the official site`, 'I want one'],
};

// название лида из ?for= — только текст, до 40 символов
function leadName() {
  const raw = new URLSearchParams(location.search).get('for');
  if (!raw) return '';
  return raw.replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
}

// латинские написания брендов в EN-версии
const ALIAS = { Утро: ['Utro'], Сила: ['Sila'], Блеск: ['Blesk'], Улыбка: ['Ulybka'], ШЕБЕР: ['SHEBER'], 'ТӨБЕ Burger': ['TÖBE Burger', 'TÖBE'] };

function personalize(brand, name) {
  const words = [brand, brand.split(' ')[0], ...(ALIAS[brand] || [])].filter((w, i, a) => w.length >= 3 && a.indexOf(w) === i);
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(words.map(esc).sort((a, b) => b.length - a.length).join('|'), 'g');
  let busy = false;
  const run = () => {
    if (busy) return;
    busy = true;
    // логотипы: текст бренда целиком меняем на название, подпись <small> оставляем
    document.querySelectorAll('.logo').forEach((el) => {
      if (el.dataset.lead === name || el.querySelector('img, svg')) return;
      const small = el.querySelector('small');
      el.textContent = name;
      if (small) el.append(small);
      el.dataset.lead = name;
      el.classList.add('logo-lead');
    });
    // остальные тексты: точное совпадение с брендом (с учётом регистра)
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => (n.parentElement?.closest('script, style, .proto-bar, .logo') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      re.lastIndex = 0;
      if (re.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(re, name);
    }
    re.lastIndex = 0;
    if (re.test(document.title)) document.title = document.title.replace(re, name);
    busy = false;
  };
  run();
  // сайты перерисовывают блоки (язык, фильтры, корзина) — подменяем снова
  let t;
  new MutationObserver(() => { clearTimeout(t); t = setTimeout(run, 30); }).observe(document.body, { childList: true, subtree: true, characterData: true });
  // в сообщения WhatsApp тоже подставляем название лида
  const open = window.open;
  window.open = (url, ...rest) => {
    try {
      const u = new URL(url);
      if (u.hostname === 'wa.me' && u.searchParams.has('text')) {
        u.searchParams.set('text', u.searchParams.get('text').replace(re, name));
        url = u.toString();
      }
    } catch { /* не ссылка */ }
    return open.call(window, url, ...rest);
  };
}

export function protoBanner(i18n, brand, portfolioHref = '../../') {
  // ничего не торчит вбок: иначе на телефоне после pinch-zoom страница «разъезжается» шире экрана
  const ox = document.createElement('style');
  ox.textContent = 'html,body{overflow-x:hidden;overflow-x:clip;max-width:100%}';
  document.head.append(ox);
  const lead = leadName();
  const shown = lead || brand;
  const bar = document.createElement('div');
  bar.className = 'proto-bar';
  bar.setAttribute('role', 'note');
  document.body.prepend(bar);
  const draw = (l) => {
    const [a, b] = (TXT[l] || TXT.ru)(shown);
    bar.innerHTML = `<span></span><a href="${portfolioHref}">${b} →</a>`;
    bar.firstChild.textContent = a; // название лида — только как текст
  };
  draw(i18n.lang);
  i18n.on(draw);
  if (lead) personalize(brand, lead);
  guard({ bar });
}
