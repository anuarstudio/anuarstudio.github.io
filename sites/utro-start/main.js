// «Утро» — уровень «Старт»: одна страница, меню с ценами, статус «открыто», заказ позиции в WhatsApp, адрес и 2ГИС.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, az } from '../../shared/kit.js';
import { MENU, CATS, LI } from './data.js';

const T = {
  ru: {
    meta: { title: 'Утро — кофейня у дома' },
    hero: { k: 'Кофейня · Астана', h: 'Кофе,<br/>который <em>ждёшь</em>', t: 'Свежий помол, своя выпечка и бариста, который помнит твой заказ. С 7 утра.', cta: 'Меню' },
    open: 'Открыто до 22:00', closed: 'Закрыто · откроемся в 7:00',
    menu: { h: 'Меню', hot: 'Горячий кофе', cold: 'Холодное', food: 'К кофе', note: 'Альтернативное молоко +300 ₸. Цены — пример.', order: 'Заказать' },
    find: { h: 'Заходи<br/>по пути', hk: 'Часы', h1: 'Каждый день 7:00–22:00', ak: 'Адрес', a: 'Астана, концепт-адрес', pk: 'Оплата', p: 'Kaspi QR, карта', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    msg: 'Здравствуйте! Хочу заказать в «Утро»: ',
    hi: 'Здравствуйте! Вопрос к кофейне «Утро».',
    foot: '«Утро» · концепт сайта кофейни (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'Утро — үй жанындағы кофехана' },
    hero: { k: 'Кофехана · Астана', h: '<em>Күткен</em><br/>кофе', t: 'Жаңа ұнтақ, өз нанымыз және тапсырысыңды есте сақтайтын бариста. Таңғы 7-ден.', cta: 'Мәзір' },
    open: '22:00-ге дейін ашық', closed: 'Жабық · 7:00-де ашамыз',
    menu: { h: 'Мәзір', hot: 'Ыстық кофе', cold: 'Салқын', food: 'Кофеге', note: 'Балама сүт +300 ₸. Бағалар — мысал.', order: 'Тапсырыс' },
    find: { h: 'Жол-жөнекей<br/>кіріп шық', hk: 'Уақыт', h1: 'Күн сайын 7:00–22:00', ak: 'Мекенжай', a: 'Астана, концепт-мекенжай', pk: 'Төлем', p: 'Kaspi QR, карта', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    msg: 'Сәлеметсіз бе! «Утро»-дан тапсырыс бергім келеді: ',
    hi: 'Сәлеметсіз бе! «Утро» кофеханасына сұрақ.',
    foot: '«Утро» · кофехана сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'Utro — your neighbourhood coffee' },
    hero: { k: 'Coffee shop · Astana', h: 'Coffee<br/>worth <em>waking</em> for', t: 'Fresh grind, our own pastries and a barista who remembers your order. From 7 am.', cta: 'Menu' },
    open: 'Open till 22:00', closed: 'Closed · opens at 7:00',
    menu: { h: 'Menu', hot: 'Hot coffee', cold: 'Cold', food: 'With coffee', note: 'Plant milk +300 ₸. Sample prices.', order: 'Order' },
    find: { h: 'Drop by<br/>on your way', hk: 'Hours', h1: 'Daily 7:00–22:00', ak: 'Address', a: 'Astana, concept address', pk: 'Payment', p: 'Kaspi QR, card', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    msg: 'Hello! I’d like to order at Utro: ',
    hi: 'Hello! A question for Utro coffee.',
    foot: 'Utro · coffee shop website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Утро');
levelBar(i18n, 'utro', 'start');

function render(l) {
  const li = LI[l];
  $('#cols').innerHTML = CATS.map((c) => `<div class="col rv"><h3>${t('menu.' + c)}</h3><ul>${MENU.filter((m) => m.cat === c).map((m) =>
    `<li><img src="../../media/utro/${m.img}.webp" alt="" loading="lazy" /><div><b>${m.n[li]}</b><small>${m.d[li]} · ${m.v}</small></div><span>${money(m.p)}</span><a class="ord" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('msg') + m.n[li])}" aria-label="${t('menu.order')}">+</a></li>`).join('')}</ul></div>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('hi'))));
  const h = az().getHours();
  const isOpen = h >= 7 && h < 22;
  $('#open').textContent = isOpen ? t('open') : t('closed');
  $('#open').classList.toggle('off', !isOpen);
  reveal();
}
i18n.on(render);
i18n.apply();
