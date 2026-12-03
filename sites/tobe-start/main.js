// ТӨБЕ — уровень «Старт»: одна страница, меню с ценами, WhatsApp, 2ГИС, плавное появление блоков.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';

const MENU = [
  ['classic', 'Төбе Классик', '290 г', 2490],
  ['double', 'Дабл Төбе', '420 г', 3690],
  ['spicy', 'Спайси Дала', '300 г', 2790],
  ['bbq', 'BBQ Бекон', '360 г', 3290],
  ['chicken', 'Криспи Чикен', '280 г', 2290],
  ['mushroom', 'Грибной Свисс', '320 г', 2990],
  ['fries', 'Картофель фри', '150 г', 990],
  ['rings', 'Луковые кольца', '160 г', 1190],
  ['nuggets', 'Наггетсы', '9 шт', 1490],
  ['cola', 'Кола со льдом', '500 мл', 690],
  ['shake', 'Шоколадный шейк', '400 мл', 1490],
  ['ayran', 'Айран', '400 мл', 590],
];
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';

document.getElementById('grid').innerHTML = MENU.map(
  ([img, n, w, p]) => `<article class="item rv"><img src="../../media/tobe/menu/${img}.webp" alt="${n}" loading="lazy" width="400" height="400" />
  <h3>${n}</h3><p><span>${w}</span><b>${fmt(p)}</b></p></article>`,
).join('');

const link = wa(CONTACT.whatsapp, 'Здравствуйте! Хочу заказать в ТӨБЕ Burger.');
document.querySelectorAll('.js-wa').forEach((a) => (a.href = link));

const i18n = createI18n({ ru: {} });
protoBanner(i18n, 'ТӨБЕ Burger');
levelBar(i18n, 'tobe', 'start');
reveal('.rv');
