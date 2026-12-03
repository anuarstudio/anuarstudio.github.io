// «Сила» — уровень «Старт»: одна страница, направления, цены абонементов, тренеры, пробная тренировка в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { DIRS, COACHES, PASSES, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'Сила — фитнес-клуб в Астане' },
    nav: { trial: 'Пробная' },
    hero: { k: 'Фитнес-клуб · Астана', h: 'Не жди<br/><em>понедельника</em>', t: 'Силовая, функционал, бокс, кардио и растяжка. Тренер рядом, свой темп. Первая тренировка — бесплатно.', cta: 'Записаться на пробную', cta2: 'Цены' },
    dirs: { h: 'Пять<br/><em>направлений</em>' },
    price: { h: 'Цены<br/><em>без звёздочек</em>', buy: 'Хочу', note: 'Заморозка абонемента — до 14 дней. Цены — пример.' },
    team: { h: 'Тренеры' },
    ct: { h: 'Приходи<br/><em>сегодня</em>', hk: 'Часы', hv: 'Пн–Пт 7:00–23:00, Сб–Вс 9:00–21:00', ak: 'Адрес', av: 'Астана, концепт-адрес', pk: 'С собой', pv: 'Форма, кроссовки, вода. Полотенце дадим', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    trial: 'Здравствуйте! Хочу записаться на пробную тренировку в «Сила».',
    pass: 'Здравствуйте! Интересует абонемент «{n}» в «Сила».',
    coach: 'Здравствуйте! Хочу тренироваться с тренером {n} в «Сила».',
    foot: '«Сила» · концепт сайта фитнес-клуба (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'Сила — Астанадағы фитнес-клуб' },
    nav: { trial: 'Сынақ' },
    hero: { k: 'Фитнес-клуб · Астана', h: 'Дүйсенбіні<br/><em>күтпе</em>', t: 'Күш, функционал, бокс, кардио және созылу. Жаттықтырушы жаныңда, өз қарқының. Алғашқы жаттығу — тегін.', cta: 'Сынақ жаттығуға жазылу', cta2: 'Бағалар' },
    dirs: { h: 'Бес<br/><em>бағыт</em>' },
    price: { h: 'Жасырын<br/><em>шартсыз баға</em>', buy: 'Қалаймын', note: 'Абонементті 14 күнге дейін тоқтатуға болады. Бағалар — мысал.' },
    team: { h: 'Жаттықтырушылар' },
    ct: { h: 'Бүгін<br/><em>кел</em>', hk: 'Уақыт', hv: 'Дс–Жм 7:00–23:00, Сн–Жс 9:00–21:00', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', pk: 'Өзіңмен', pv: 'Киім, кроссовка, су. Сүлгі береміз', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    trial: 'Сәлеметсіз бе! «Сила»-ға сынақ жаттығуға жазылғым келеді.',
    pass: 'Сәлеметсіз бе! «Сила»-дағы «{n}» абонементі қызықтырады.',
    coach: 'Сәлеметсіз бе! «Сила»-да {n} жаттықтырушымен жаттыққым келеді.',
    foot: '«Сила» · фитнес-клуб сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'Sila — fitness club in Astana' },
    nav: { trial: 'Free trial' },
    hero: { k: 'Fitness club · Astana', h: 'Don’t wait<br/><em>for Monday</em>', t: 'Strength, functional, boxing, cardio and stretch. A coach by your side, your own pace. First session is free.', cta: 'Book a free trial', cta2: 'Prices' },
    dirs: { h: 'Five<br/><em>ways to train</em>' },
    price: { h: 'Prices<br/><em>with no fine print</em>', buy: 'I want it', note: 'Freeze your pass for up to 14 days. Sample prices.' },
    team: { h: 'Coaches' },
    ct: { h: 'Come in<br/><em>today</em>', hk: 'Hours', hv: 'Mon–Fri 7:00–23:00, Sat–Sun 9:00–21:00', ak: 'Address', av: 'Astana, concept address', pk: 'Bring', pv: 'Kit, trainers, water. Towels on us', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    trial: 'Hello! I’d like to book a free trial session at Sila.',
    pass: 'Hello! I’m interested in the “{n}” pass at Sila.',
    coach: 'Hello! I’d like to train with {n} at Sila.',
    foot: 'Sila · fitness club website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Сила');
levelBar(i18n, 'sila', 'start');

function render(l) {
  const li = LI[l];
  $('#dirList').innerHTML = DIRS.map((d, i) => `<article class="dir rv" style="--c:${d.c}"><img src="${IMG(d.img)}" alt="" loading="lazy" /><div><span>0${i + 1}</span><h3>${d.n[li]}</h3><p>${d.d[li]}</p></div></article>`).join('');
  $('#passList').innerHTML = PASSES.map((p) => `<article class="pass rv${p.hit ? ' hit' : ''}"><h3>${p.n[li]}</h3><p>${p.d[li]}</p><b>${money(p.p)}</b><a class="btn${p.hit ? '' : ' ghost'}" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('pass').replace('{n}', p.n[li]))}">${t('price.buy')}</a></article>`).join('');
  $('#teamList').innerHTML = COACHES.map((c) => `<a class="coach rv" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('coach').replace('{n}', c.n[li]))}"><img src="${IMG(c.img)}" alt="" loading="lazy" /><b>${c.n[li]}</b><small>${c.s[li]}</small></a>`).join('');
  $$('.js-trial').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('trial'))));
  reveal();
}
i18n.on(render);
i18n.apply();
