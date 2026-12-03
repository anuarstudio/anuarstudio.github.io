// JEL — уровень «Старт»: одна страница, каталог с ценами, таблица размеров, WhatsApp. Без анимации вещей.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { DEFS, garmentSVG } from '../jel-wear/garments.js';
import { C, KIND, P, fmt } from '../jel-business/catalog.js';

document.getElementById('defs').innerHTML = DEFS;
const col = (p, i) => C[p.cols[i][0]][0];
document.getElementById('heroPics').innerHTML = ['ayaz', 'dauyl', 'tau']
  .map((id) => P.find((p) => p.id === id))
  .map((p) => `<div>${garmentSVG(p.type, col(p, 0), p.cols[0][1], { shadow: false })}</div>`)
  .join('');
document.getElementById('grid').innerHTML = P.map((p) => {
  const name = `${KIND[p.type][0]} «${p.name}»`;
  return `<article class="item rv"><div class="pic">${garmentSVG(p.type, col(p, 0), p.cols[0][1], { hanger: false, shadow: false })}</div>
    <h3>${name}</h3>
    <p class="cols">${p.cols.map(([k]) => `<i style="background:${C[k][0]}" title="${C[k][1]}"></i>`).join('')}</p>
    <div class="buy"><b>${fmt(p.p)}</b><a target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, `Здравствуйте! Хочу заказать: ${name}. Подскажите размер.`)}">Заказать</a></div></article>`;
}).join('');
const link = wa(CONTACT.whatsapp, 'Здравствуйте! Хочу заказать одежду JEL.');
document.querySelectorAll('.js-wa').forEach((a) => (a.href = link));

const i18n = createI18n({ ru: {} });
protoBanner(i18n, 'JEL');
levelBar(i18n, 'jel', 'start');
reveal('.rv');
