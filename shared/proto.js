// Плашка «Прототип» внизу каждого сайта лида + защита от копирования (guard.js).
import { guard } from './guard.js';

const TXT = {
  ru: (b) => [`Прототип сайта для ${b} от Ануара · не официальный сайт`, 'Хочу такой'],
  kz: (b) => [`${b} үшін сайт прототипі · авторы Ануар · ресми сайт емес`, 'Маған да осындай'],
  en: (b) => [`Website prototype for ${b} by Anuar · not the official site`, 'I want one'],
};

export function protoBanner(i18n, brand, portfolioHref = '../../') {
  const bar = document.createElement('div');
  bar.className = 'proto-bar';
  bar.setAttribute('role', 'note');
  document.body.prepend(bar);
  const draw = (l) => {
    const [a, b] = (TXT[l] || TXT.ru)(brand);
    bar.innerHTML = `<span>${a}</span><a href="${portfolioHref}">${b} →</a>`;
  };
  draw(i18n.lang);
  i18n.on(draw);
  guard({ bar });
}
