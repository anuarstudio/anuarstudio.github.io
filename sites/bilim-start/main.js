// BILIM — уровень «Старт»: одна страница, курсы с ценой в месяц, преподаватели, пробный урок в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money } from '../../shared/kit.js';
import { COURSES, TEACHERS, LI, IMG } from './data.js';

const T = {
  ru: {
    meta: { title: 'BILIM — курсы для детей и подростков в Астане' },
    nav: { cta: 'Пробный урок' },
    hero: { k: 'Учебный центр · Астана', h: 'Учиться —<br/><em>интересно</em>', t: 'Английский, математика, ЕНТ и программирование в маленьких группах. Первый урок — бесплатно, чтобы понять, подходит ли.', cta: 'Записаться на пробный урок', cta2: 'Курсы и цены', f: ['Группы до 8 человек', 'Отчёт родителям каждый месяц', 'Онлайн и в центре'] },
    c: { h: 'Курсы<br/><em>и цены</em>', age: '{a} лет', les: '{n} уроков в месяц', mo: 'в месяц', go: 'Записаться', note: 'Цены — пример. Второй ребёнок в семье — −10%.' },
    t: { h: 'Препода&shy;ватели' },
    ct: { h: 'Приходите<br/><em>знакомиться</em>', hk: 'Часы', hv: 'Пн–Сб 9:00–20:00', gk: 'Формат', gv: 'В центре и онлайн', ak: 'Адрес', av: 'Астана, концепт-адрес', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    msg: 'Здравствуйте! Хочу записаться на пробный урок в BILIM.',
    cmsg: 'Здравствуйте! Хочу на пробный урок BILIM: «{n}».',
    foot: 'BILIM · концепт сайта учебного центра (уровень «Старт») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'BILIM — Астанадағы балалар мен жасөспірімдер курстары' },
    nav: { cta: 'Сынақ сабақ' },
    hero: { k: 'Оқу орталығы · Астана', h: 'Оқу —<br/><em>қызық</em>', t: 'Ағылшын, математика, ҰБТ және бағдарламалау шағын топтарда. Алғашқы сабақ — тегін, сәйкес келетінін білу үшін.', cta: 'Сынақ сабаққа жазылу', cta2: 'Курстар мен бағалар', f: ['Топта 8 адамға дейін', 'Ата-анаға ай сайын есеп', 'Онлайн және орталықта'] },
    c: { h: 'Курстар<br/><em>мен бағалар</em>', age: '{a} жас', les: 'айына {n} сабақ', mo: 'айына', go: 'Жазылу', note: 'Бағалар — мысал. Отбасындағы екінші балаға −10%.' },
    t: { h: 'Мұғалімдер' },
    ct: { h: 'Танысуға<br/><em>келіңіз</em>', hk: 'Уақыт', hv: 'Дс–Сн 9:00–20:00', gk: 'Формат', gv: 'Орталықта және онлайн', ak: 'Мекенжай', av: 'Астана, концепт-мекенжай', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    msg: 'Сәлеметсіз бе! BILIM-ге сынақ сабаққа жазылғым келеді.',
    cmsg: 'Сәлеметсіз бе! BILIM сынақ сабағына жазылғым келеді: «{n}».',
    foot: 'BILIM · оқу орталығы сайтының концепті («Старт» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'BILIM — courses for kids and teens in Astana' },
    nav: { cta: 'Free trial' },
    hero: { k: 'Learning centre · Astana', h: 'Learning<br/><em>is fun</em>', t: 'English, maths, UNT prep and coding in small groups. The first lesson is free, so you can see if it fits.', cta: 'Book a free trial lesson', cta2: 'Courses & prices', f: ['Groups of up to 8', 'Monthly report to parents', 'Online and on site'] },
    c: { h: 'Courses<br/><em>& prices</em>', age: 'ages {a}', les: '{n} lessons a month', mo: 'a month', go: 'Sign up', note: 'Sample prices. Second child in the family — −10%.' },
    t: { h: 'Teachers' },
    ct: { h: 'Come and<br/><em>meet us</em>', hk: 'Hours', hv: 'Mon–Sat 9:00–20:00', gk: 'Format', gv: 'On site and online', ak: 'Address', av: 'Astana, concept address', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    msg: 'Hello! I’d like to book a free trial lesson at BILIM.',
    cmsg: 'Hello! I’d like a BILIM trial lesson: “{n}”.',
    foot: 'BILIM · learning centre website concept (Start level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'BILIM');
levelBar(i18n, 'bilim', 'start');

function render(l) {
  const li = LI[l];
  $('#facts').innerHTML = t('hero.f').map((x) => `<li>${x}</li>`).join('');
  $('#grid').innerHTML = COURSES.map((c) => `<article class="crs rv" style="--c:${c.c}"><div class="pic"><img src="${IMG(c.img)}" alt="" loading="lazy" /><span>${t('c.age').replace('{a}', c.age)}</span></div><h3>${c.n[li]}</h3><p>${c.d[li]}</p><small>${t('c.les').replace('{n}', c.les)}</small><div class="cb"><b>${money(c.p)} <i>${t('c.mo')}</i></b><a class="btn sm" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('cmsg').replace('{n}', c.n[li]))}">${t('c.go')}</a></div></article>`).join('');
  $('#team').innerHTML = TEACHERS.map((x) => `<article class="tch rv"><img src="${IMG(x.img)}" alt="" loading="lazy" /><b>${x.n[li]}</b><small>${x.s[li]}</small></article>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('msg'))));
  reveal();
}
i18n.on(render);
i18n.apply();
