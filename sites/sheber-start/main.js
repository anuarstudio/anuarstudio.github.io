// ШЕБЕР — уровень «Старт»: одна страница, три вида ремонта с ценой за м², что входит, работы, вызов замерщика в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { TYPES, WORKS, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'ШЕБЕР — ремонт квартир в Астане' },
    nav: { cta: 'Вызвать замерщика' },
    hero: { k: 'Ремонт квартир · Астана', h: 'Ремонт<br/><em>без нервов</em>', t: 'Фиксируем смету в договоре, работаем по графику и показываем каждый этап фото в WhatsApp.', cta: 'Вызвать замерщика — бесплатно', cta2: 'Цены за м²', b: 'Смета не растёт' },
    tape: ['Смета в договоре', 'Фото каждого этапа', 'Гарантия 2 года', 'Уборка после ремонта'],
    price: { h: 'Цена<br/><em>за квадратный метр</em>', m2: 'за м²', inc: 'Что входит', go: 'Хочу такой', note: 'Цены — только работы, материалы отдельно по чекам. Точная смета — после замера. Цены — пример.' },
    works: { h: 'Наши<br/><em>работы</em>' },
    ct: { h: 'Замер —<br/><em>бесплатно</em>', gk: 'Гарантия', gv: '2 года на работы', zk: 'Замер', zv: 'В удобный день, 30–60 минут', pk: 'Оплата', pv: 'Поэтапно, после приёмки', wa: 'Написать в WhatsApp' },
    msg: 'Здравствуйте! Хочу вызвать замерщика ШЕБЕР.',
    tmsg: 'Здравствуйте! Интересует {n} ремонт от ШЕБЕР.',
    foot: 'ШЕБЕР · концепт сайта ремонта квартир (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'ШЕБЕР — Астанадағы пәтер жөндеу' },
    nav: { cta: 'Өлшеушіні шақыру' },
    hero: { k: 'Пәтер жөндеу · Астана', h: 'Жүйкесіз<br/><em>жөндеу</em>', t: 'Сметаны шартта бекітеміз, кесте бойынша жұмыс істейміз және әр кезеңді WhatsApp-та фотомен көрсетеміз.', cta: 'Өлшеушіні шақыру — тегін', cta2: 'м² бағасы', b: 'Смета өспейді' },
    tape: ['Смета шартта', 'Әр кезеңнің фотосы', '2 жыл кепілдік', 'Жөндеуден кейін тазалау'],
    price: { h: 'Шаршы метр<br/><em>бағасы</em>', m2: 'м² үшін', inc: 'Не кіреді', go: 'Осындай керек', note: 'Бағалар — тек жұмыс, материалдар чек бойынша бөлек. Нақты смета — өлшеуден кейін. Бағалар — мысал.' },
    works: { h: 'Біздің<br/><em>жұмыстар</em>' },
    ct: { h: 'Өлшеу —<br/><em>тегін</em>', gk: 'Кепілдік', gv: 'Жұмысқа 2 жыл', zk: 'Өлшеу', zv: 'Ыңғайлы күні, 30–60 минут', pk: 'Төлем', pv: 'Кезеңмен, қабылдағаннан кейін', wa: 'WhatsApp-қа жазу' },
    msg: 'Сәлеметсіз бе! ШЕБЕР өлшеушісін шақырғым келеді.',
    tmsg: 'Сәлеметсіз бе! ШЕБЕР-ден {n} жөндеу қызықтырады.',
    foot: 'ШЕБЕР · пәтер жөндеу сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'SHEBER — apartment renovation in Astana' },
    nav: { cta: 'Book a survey' },
    hero: { k: 'Apartment renovation · Astana', h: 'Renovation<br/><em>without stress</em>', t: 'The estimate is fixed in the contract, we work to schedule and send photos of every stage on WhatsApp.', cta: 'Book a free survey', cta2: 'Prices per m²', b: 'The estimate won’t grow' },
    tape: ['Estimate in the contract', 'Photos of every stage', '2-year warranty', 'Post-renovation clean'],
    price: { h: 'Price<br/><em>per square metre</em>', m2: 'per m²', inc: 'Included', go: 'I want this', note: 'Labour only; materials billed separately by receipts. Exact estimate after the survey. Sample prices.' },
    works: { h: 'Our<br/><em>work</em>' },
    ct: { h: 'The survey<br/><em>is free</em>', gk: 'Warranty', gv: '2 years on labour', zk: 'Survey', zv: 'Any day, 30–60 minutes', pk: 'Payment', pv: 'By stage, after sign-off', wa: 'Message on WhatsApp' },
    msg: 'Hello! I’d like to book a SHEBER survey.',
    tmsg: 'Hello! I’m interested in a {n} renovation from SHEBER.',
    foot: 'SHEBER · apartment renovation website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'ШЕБЕР');
levelBar(i18n, 'sheber', 'start');

function render(l) {
  const li = LI[l];
  $('#types').innerHTML = TYPES.map((x, i) => `<article class="type rv${i === 1 ? ' hit' : ''}"><h3>${x.n[li]}</h3><p>${x.d[li]}</p><b>${money(x.p)} <small>${t('price.m2')}</small></b><p class="lbl">${t('price.inc')}</p><ul>${x.inc.map((s) => `<li>${s[li]}</li>`).join('')}</ul><a class="btn${i === 1 ? '' : ' ghost'}" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('tmsg').replace('{n}', x.n[li].toLowerCase()))}">${t('price.go')}</a></article>`).join('');
  $('#works').innerHTML = WORKS.map(([img, n]) => `<figure class="rv"><img src="${IMG(img)}" alt="" loading="lazy" /><figcaption>${n[li]}</figcaption></figure>`).join('');
  const row = t('tape').map((x) => `<span>${x}</span><i>■</i>`).join('');
  $('#tape').innerHTML = row + row + row;
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('msg'))));
  reveal();
}
i18n.on(render);
i18n.apply();
