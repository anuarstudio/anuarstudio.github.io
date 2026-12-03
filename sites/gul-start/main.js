// GÜL — уровень «Старт»: одна страница, букеты с ценами, как заказать, доставка, заказ в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { BOUQ, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'GÜL — цветы и подарки в Астане' },
    nav: { order: 'Заказать' },
    hero: { k: 'Цветочная студия · Астана', h: 'Цветы, которые<br/><em>говорят за вас</em>', t: 'Свежие букеты каждый день. Пришлём фото букета перед доставкой — вы увидите, что дарите.', cta: 'Выбрать букет', dl: '🚚 Доставка от 2 часов' },
    cat: { h: 'Букеты<br/><em>дня</em>', order: 'Заказать' },
    how: { h: 'Как<br/><em>заказать</em>', s: [['Выберите букет', 'Нажмите «Заказать» — сообщение уже готово'], ['Напишите адрес и время', 'Доставим за 2 часа или к нужному времени'], ['Получите фото', 'Покажем букет до отправки']] },
    ct: { h: 'Заходите<br/><em>в студию</em>', hk: 'Часы', hv: 'Каждый день 8:00–22:00', dk: 'Доставка', dv: '2 000 ₸, от 30 000 ₸ — бесплатно', ak: 'Адрес', av: 'Астана, концепт-адрес', pk: 'Оплата', pv: 'Kaspi, карта', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    hi: 'Здравствуйте! Хочу заказать цветы в GÜL.',
    msg: 'Здравствуйте! Хочу заказать в GÜL: «{n}» ({p}).',
    foot: 'GÜL · концепт сайта цветочной студии (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'GÜL — Астанадағы гүлдер мен сыйлықтар' },
    nav: { order: 'Тапсырыс' },
    hero: { k: 'Гүл студиясы · Астана', h: 'Сіздің орныңызға<br/><em>сөйлейтін гүлдер</em>', t: 'Күн сайын жаңа гүл шоқтары. Жеткізер алдында шоқтың суретін жібереміз — не сыйлайтыныңызды көресіз.', cta: 'Шоқ таңдау', dl: '🚚 2 сағаттан жеткізу' },
    cat: { h: 'Күннің<br/><em>гүл шоқтары</em>', order: 'Тапсырыс' },
    how: { h: 'Қалай<br/><em>тапсырыс беру</em>', s: [['Шоқты таңдаңыз', '«Тапсырыс» басыңыз — хабарлама дайын'], ['Мекенжай мен уақытты жазыңыз', '2 сағатта не керек уақытқа жеткіземіз'], ['Суретін алыңыз', 'Жібермес бұрын шоқты көрсетеміз']] },
    ct: { h: 'Студияға<br/><em>келіңіз</em>', hk: 'Уақыт', hv: 'Күн сайын 8:00–22:00', dk: 'Жеткізу', dv: '2 000 ₸, 30 000 ₸-ден — тегін', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', pk: 'Төлем', pv: 'Kaspi, карта', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    hi: 'Сәлеметсіз бе! GÜL-ден гүл тапсырыс бергім келеді.',
    msg: 'Сәлеметсіз бе! GÜL-ден тапсырыс бергім келеді: «{n}» ({p}).',
    foot: 'GÜL · гүл студиясы сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'GÜL — flowers & gifts in Astana' },
    nav: { order: 'Order' },
    hero: { k: 'Flower studio · Astana', h: 'Flowers that<br/><em>say it for you</em>', t: 'Fresh bouquets every day. We send a photo before delivery — you see exactly what you’re giving.', cta: 'Choose a bouquet', dl: '🚚 Delivery from 2 hours' },
    cat: { h: 'Today’s<br/><em>bouquets</em>', order: 'Order' },
    how: { h: 'How<br/><em>to order</em>', s: [['Pick a bouquet', 'Tap “Order” — the message is ready'], ['Send address and time', 'Delivered in 2 hours or on time'], ['Get a photo', 'We show the bouquet before it leaves']] },
    ct: { h: 'Visit<br/><em>the studio</em>', hk: 'Hours', hv: 'Daily 8:00–22:00', dk: 'Delivery', dv: '2 000 ₸, free from 30 000 ₸', ak: 'Address', av: 'Astana, concept address', pk: 'Payment', pv: 'Kaspi, card', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    hi: 'Hello! I’d like to order flowers at GÜL.',
    msg: 'Hello! I’d like to order at GÜL: “{n}” ({p}).',
    foot: 'GÜL · flower studio website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'GÜL');
levelBar(i18n, 'gul', 'start');

function render(l) {
  const li = LI[l];
  $('#grid').innerHTML = BOUQ.map((b) => `<article class="bq rv"><div class="pic"><img src="${IMG(b.img)}" alt="${b.n[li]}" loading="lazy" /></div><h3>${b.n[li]}</h3><p>${b.d[li]}</p><div class="bb"><b>${money(b.p)}</b><a class="btn sm" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('msg').replace('{n}', b.n[li]).replace('{p}', money(b.p)))}">${t('cat.order')}</a></div></article>`).join('');
  $('#how').innerHTML = t('how.s').map(([a, b]) => `<li><b>${a}</b><p>${b}</p></li>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('hi'))));
  reveal();
}
i18n.on(render);
i18n.apply();
