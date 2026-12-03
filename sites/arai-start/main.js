// ARAI — уровень «Старт»: одна страница, прайс по категориям, мастера, запись в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { CATS, SVC, MASTERS, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'ARAI — салон красоты в Астане' },
    nav: { book: 'Записаться' },
    hero: { k: 'Салон красоты · Астана', h: 'Время<br/><em>для себя</em>', t: 'Волосы, ногти, брови и уход за лицом в одном месте. Открытые цены и запись в пару сообщений.', cta: 'Записаться в WhatsApp', cta2: 'Прайс' },
    price: { h: 'Прайс', from: 'от', min: 'мин', note: 'Цены «от» — точная стоимость зависит от длины и объёма работы. Цены — пример.' },
    team: { h: 'Мастера' },
    ct: { h: 'Ждём<br/><em>вас</em>', hk: 'Часы', hv: 'Каждый день 9:00–21:00', ak: 'Адрес', av: 'Астана, концепт-адрес', pk: 'Оплата', pv: 'Kaspi, карта, сертификат', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    msg: 'Здравствуйте! Хочу записаться в ARAI.',
    smsg: 'Здравствуйте! Хочу записаться в ARAI: {s}.',
    foot: 'ARAI · концепт сайта салона красоты (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'ARAI — Астанадағы сұлулық салоны' },
    nav: { book: 'Жазылу' },
    hero: { k: 'Сұлулық салоны · Астана', h: 'Өзіңізге<br/><em>уақыт</em>', t: 'Шаш, тырнақ, қас және бет күтімі бір жерде. Ашық бағалар және екі хабарламада жазылу.', cta: 'WhatsApp арқылы жазылу', cta2: 'Баға' },
    price: { h: 'Баға', from: '', min: 'мин', note: '«Бастап» бағалар — нақты құны шаш ұзындығы мен жұмыс көлеміне байланысты. Бағалар — мысал.' },
    team: { h: 'Шеберлер' },
    ct: { h: 'Сізді<br/><em>күтеміз</em>', hk: 'Уақыт', hv: 'Күн сайын 9:00–21:00', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', pk: 'Төлем', pv: 'Kaspi, карта, сертификат', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    msg: 'Сәлеметсіз бе! ARAI-ға жазылғым келеді.',
    smsg: 'Сәлеметсіз бе! ARAI-ға жазылғым келеді: {s}.',
    foot: 'ARAI · сұлулық салоны сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'ARAI — beauty salon in Astana' },
    nav: { book: 'Book' },
    hero: { k: 'Beauty salon · Astana', h: 'Time<br/><em>for you</em>', t: 'Hair, nails, brows and facials in one place. Open prices and booking in a couple of messages.', cta: 'Book on WhatsApp', cta2: 'Prices' },
    price: { h: 'Prices', from: 'from', min: 'min', note: '“From” prices — the final cost depends on hair length and the amount of work. Sample prices.' },
    team: { h: 'Our team' },
    ct: { h: 'We’re<br/><em>waiting for you</em>', hk: 'Hours', hv: 'Daily 9:00–21:00', ak: 'Address', av: 'Astana, concept address', pk: 'Payment', pv: 'Kaspi, card, gift card', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    msg: 'Hello! I’d like to book at ARAI.',
    smsg: 'Hello! I’d like to book at ARAI: {s}.',
    foot: 'ARAI · beauty salon website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'ARAI');
levelBar(i18n, 'arai', 'start');

function render(l) {
  const li = LI[l];
  const from = t('price.from') ? t('price.from') + ' ' : '';
  $('#cats').innerHTML = CATS.map((c) => `<article class="cat rv"><div class="pic"><img src="${IMG(c.img)}" alt="" loading="lazy" /><h3>${c.n[li]}</h3></div><ul>${SVC.filter((s) => s.cat === c.id).map((s) => `<li><a target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('smsg').replace('{s}', s.n[li]))}"><span>${s.n[li]}<small>${s.min} ${t('price.min')}</small></span><b>${from}${money(s.p)}</b></a></li>`).join('')}</ul></article>`).join('');
  $('#team').innerHTML = MASTERS.map((m) => `<article class="m rv"><img src="${IMG(m.img)}" alt="" loading="lazy" /><b>${m.n[li]}</b><small>${m.s[li]}</small></article>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('msg'))));
  reveal();
}
i18n.on(render);
i18n.apply();
