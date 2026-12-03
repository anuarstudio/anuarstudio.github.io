// «Блеск» — уровень «Старт»: одна страница, таблица цен по классу машины, работы, запись в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { SVC, CLS, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'Блеск — детейлинг в Астане' },
    nav: { book: 'Записаться' },
    hero: { k: 'Детейлинг · Астана', h: 'Машина заслуживает<br/><em>лучшего</em>', t: 'Мойка, химчистка, полировка, керамика и тонировка. Каждая деталь — вручную, с фотоотчётом.', cta: 'Записаться на детейлинг', cta2: 'Цены' },
    price: { h: 'Цены<br/><em>по классу машины</em>', svc: 'Услуга', note: 'Цены «от» — точная после осмотра машины. Цены — пример.', book: 'Записаться' },
    ct: { h: 'Заезжайте<br/><em>сегодня</em>', hk: 'Часы', hv: 'Каждый день 9:00–21:00', ak: 'Адрес', av: 'Астана, концепт-адрес', pk: 'Ожидание', pv: 'Лаунж с кофе и Wi-Fi', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    msg: 'Здравствуйте! Хочу записаться в «Блеск» на детейлинг.',
    svc: 'Здравствуйте! Хочу записаться в «Блеск»: {s}, {c}.',
    foot: '«Блеск» · концепт сайта детейлинга (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'Блеск — Астанадағы детейлинг' },
    nav: { book: 'Жазылу' },
    hero: { k: 'Детейлинг · Астана', h: 'Көлігіңіз<br/><em>ең жақсысына лайық</em>', t: 'Жуу, химтазалау, жылтырату, керамика және тонировка. Әр бөлшек — қолмен, фотоесеппен.', cta: 'Детейлингке жазылу', cta2: 'Бағалар' },
    price: { h: 'Көлік класы<br/><em>бойынша баға</em>', svc: 'Қызмет', note: '«Бастап» бағалар — нақтысы көлікті қарағаннан кейін. Бағалар — мысал.', book: 'Жазылу' },
    ct: { h: 'Бүгін<br/><em>келіңіз</em>', hk: 'Уақыт', hv: 'Күн сайын 9:00–21:00', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', pk: 'Күту', pv: 'Кофе мен Wi-Fi бар лаунж', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    msg: 'Сәлеметсіз бе! «Блеск»-ке детейлингке жазылғым келеді.',
    svc: 'Сәлеметсіз бе! «Блеск»-ке жазылғым келеді: {s}, {c}.',
    foot: '«Блеск» · детейлинг сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'Blesk — car detailing in Astana' },
    nav: { book: 'Book' },
    hero: { k: 'Car detailing · Astana', h: 'Your car deserves<br/><em>the best</em>', t: 'Washing, interior cleaning, polishing, ceramic and tint. Every detail by hand, with a photo report.', cta: 'Book detailing', cta2: 'Prices' },
    price: { h: 'Prices<br/><em>by car class</em>', svc: 'Service', note: '“From” prices — exact after we see the car. Sample prices.', book: 'Book' },
    ct: { h: 'Drive in<br/><em>today</em>', hk: 'Hours', hv: 'Daily 9:00–21:00', ak: 'Address', av: 'Astana, concept address', pk: 'Waiting', pv: 'Lounge with coffee and Wi-Fi', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    msg: 'Hello! I’d like to book detailing at Blesk.',
    svc: 'Hello! I’d like to book at Blesk: {s}, {c}.',
    foot: 'Blesk · car detailing website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Блеск');
levelBar(i18n, 'blesk', 'start');
const r500 = (n) => Math.round(n / 500) * 500;

function render(l) {
  const li = LI[l];
  $('#tbl').innerHTML = `<div class="tr th"><span>${t('price.svc')}</span>${CLS.map((c) => `<span>${c.n[li]}</span>`).join('')}</div>` +
    SVC.map((s) => `<div class="tr"><span><b>${s.n[li]}</b><small>${s.d[li]}</small></span>${CLS.map((c) => `<a target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('svc').replace('{s}', s.n[li]).replace('{c}', c.n[li].toLowerCase()))}" data-c="${c.n[li]}">${money(r500(s.p * c.k))}</a>`).join('')}</div>`).join('');
  $('#pics').innerHTML = ['foam', 'polish', 'interior', 'headlight'].map((p) => `<img class="rv" src="${IMG(p)}" alt="" loading="lazy" />`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('msg'))));
  reveal();
}
i18n.on(render);
i18n.apply();
