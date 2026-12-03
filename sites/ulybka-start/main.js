// «Улыбка» — уровень «Старт»: одна страница, цены «от» по услугам, врачи, запись на осмотр в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { SERVICES, DOCS, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'Улыбка — стоматология в Астане' },
    nav: { book: 'Записаться' },
    hero: { k: 'Стоматология · Астана', h: 'Бояться<br/><em>не нужно</em>', t: 'Объясним каждый шаг и покажем смету до начала лечения. Анестезия — современная, лечение — без стресса.', cta: 'Записаться на осмотр', cta2: 'Цены', b: 'Смета — до лечения', ticks: ['Стерильно и современно', 'Взрослые и дети', 'Kaspi рассрочка'] },
    price: { h: 'Цены<br/><em>честно, «от»</em>', from: 'от', book: 'Записаться', note: 'Точная цена — после осмотра и снимка. Цены — пример.' },
    docs: { h: 'Наши<br/><em>врачи</em>' },
    ct: { h: 'Приходите<br/><em>на осмотр</em>', hk: 'Часы', hv: 'Пн–Сб 9:00–20:00', ak: 'Адрес', av: 'Астана, концепт-адрес', pk: 'Оплата', pv: 'Kaspi QR, карта, рассрочка', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    msg: 'Здравствуйте! Хочу записаться в «Улыбку» на осмотр.',
    svc: 'Здравствуйте! Хочу записаться в «Улыбку»: {s}.',
    foot: '«Улыбка» · концепт сайта стоматологии (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'Улыбка — Астанадағы стоматология' },
    nav: { book: 'Жазылу' },
    hero: { k: 'Стоматология · Астана', h: 'Қорқудың<br/><em>қажеті жоқ</em>', t: 'Әр қадамды түсіндіреміз және емдеуге дейін сметаны көрсетеміз. Заманауи анестезия, күйзеліссіз емдеу.', cta: 'Тексеруге жазылу', cta2: 'Бағалар', b: 'Смета — емдеуге дейін', ticks: ['Стерильді әрі заманауи', 'Ересектер мен балалар', 'Kaspi бөліп төлеу'] },
    price: { h: 'Бағалар<br/><em>адал, «бастап»</em>', from: '', book: 'Жазылу', note: 'Нақты баға — тексеру мен суреттен кейін. Бағалар — мысал.' },
    docs: { h: 'Біздің<br/><em>дәрігерлер</em>' },
    ct: { h: 'Тексеруге<br/><em>келіңіз</em>', hk: 'Уақыт', hv: 'Дс–Сн 9:00–20:00', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', pk: 'Төлем', pv: 'Kaspi QR, карта, бөліп төлеу', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    msg: 'Сәлеметсіз бе! «Улыбка»-ға тексеруге жазылғым келеді.',
    svc: 'Сәлеметсіз бе! «Улыбка»-ға жазылғым келеді: {s}.',
    foot: '«Улыбка» · стоматология сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'Ulybka — dental clinic in Astana' },
    nav: { book: 'Book' },
    hero: { k: 'Dental clinic · Astana', h: 'Nothing<br/><em>to fear</em>', t: 'We explain every step and show the estimate before treatment starts. Modern anaesthesia, stress-free care.', cta: 'Book a check-up', cta2: 'Prices', b: 'Estimate before treatment', ticks: ['Sterile and modern', 'Adults and kids', 'Kaspi instalments'] },
    price: { h: 'Honest<br/><em>“from” prices</em>', from: 'from', book: 'Book', note: 'Exact price after a check-up and X-ray. Sample prices.' },
    docs: { h: 'Our<br/><em>dentists</em>' },
    ct: { h: 'Come in<br/><em>for a check-up</em>', hk: 'Hours', hv: 'Mon–Sat 9:00–20:00', ak: 'Address', av: 'Astana, concept address', pk: 'Payment', pv: 'Kaspi QR, card, instalments', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    msg: 'Hello! I’d like to book a check-up at Ulybka.',
    svc: 'Hello! I’d like to book at Ulybka: {s}.',
    foot: 'Ulybka · dental clinic website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Улыбка');
levelBar(i18n, 'ulybka', 'start');

function render(l) {
  const li = LI[l];
  const from = t('price.from');
  $('#plist').innerHTML = SERVICES.map((s) => `<a class="pi rv" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('svc').replace('{s}', s.n[li]))}"><div><b>${s.n[li]}</b><small>${s.d[li]}</small></div><span>${from ? from + ' ' : ''}${money(s.p)}</span></a>`).join('');
  $('#docList').innerHTML = DOCS.map((d) => `<article class="doc rv"><img src="${IMG(d.img)}" alt="" loading="lazy" /><b>${d.n[li]}</b><small>${d.s[li]}</small></article>`).join('');
  $('#ticks').innerHTML = t('hero.ticks').map((x) => `<li>${x}</li>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('msg'))));
  reveal();
}
i18n.on(render);
i18n.apply();
