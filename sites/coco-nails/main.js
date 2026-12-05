// COCO nails — прототип уровня «Бизнес» для студии маникюра в Караганде (ЖК «Амадина»).
// Главное: рабочая запись. В их шапке Instagram ссылки zapis.kz и Dikidi не открываются (проверено 05.12.2026),
// поэтому здесь запись в 3 шага: услуга → день и время → заявка сразу в их WhatsApp.
// Цены — из хайлайта «Прайс» в их Instagram. Педикюра в прайсе нет — цену не выдумываем, «уточним в WhatsApp».
// Фото — их работы из Instagram. Казахский текст — проверить носителю.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa } from '../../shared/config.js';
import { $, $$, money, fill, nextDays, dayKey, busy, toast } from '../../shared/kit.js';

const IMG = (f) => `../../media/coco/${f}.webp`;
const WA = '77479715748'; // номер из шапки их Instagram

// [id, категория, RU, KZ, EN, цена (0 — уточнить)]
const S = [
  ['m-gel', 'mani', 'Маникюр с покрытием гель-лак', 'Гель-лак жабынымен маникюр', 'Manicure + gel polish', 10000],
  ['m-clean', 'mani', 'Маникюр без покрытия', 'Жабынсыз маникюр', 'Manicure, no polish', 6500],
  ['m-arm', 'mani', 'Маникюр с укреплением (армирование)', 'Нығайтумен маникюр (армирлеу)', 'Manicure + strengthening', 13000],
  ['m-ext', 'mani', 'Коррекция нарощенных ногтей', 'Ұзартылған тырнақты түзету', 'Nail extension refill', 15000],
  ['m-men', 'mani', 'Мужской маникюр', 'Ерлер маникюры', "Men's manicure", 7500],
  ['m-off', 'mani', 'Снятие гель-покрытия', 'Гель жабынды алу', 'Gel removal', 2000],
  ['p-pedi', 'pedi', 'Педикюр', 'Педикюр', 'Pedicure', 0],
  ['b-lam', 'brows', 'Долговременная укладка бровей', 'Қасты ұзақ мерзімді сәндеу', 'Brow lamination', 6500],
  ['b-combo', 'brows', 'Комплекс: укладка + окрашивание', 'Кешен: сәндеу + бояу', 'Combo: lamination + tint', 11000],
  ['b-shape', 'brows', 'Оформление: коррекция + окрашивание', 'Қас пішіні: түзету + бояу', 'Brow shaping + tint', 6500],
  ['b-fix', 'brows', 'Коррекция бровей (воск / пинцет)', 'Қас түзету (балауыз / пинцет)', 'Brow shaping (wax / tweezers)', 3500],
  ['b-lip', 'brows', 'Восковая эпиляция «усики»', 'Балауыз эпиляциясы «мұрт»', 'Upper lip wax', 2500],
];
const CAT_IMG = { mani: 'pearl', pedi: 'pedi-milk', brows: 'studio' };
const WORKS = [
  ['nude-french', 'w1'], ['fuchsia', 'w2'], ['pedi-milk', 'w3'], ['shimmer', 'w4'], ['lilac-french', 'w5'], ['french-foil', 'w6'],
  ['fuchsia-milk', 'w7'], ['pink-glitter', 'w8'], ['pedi-speckle', 'w9'], ['red-french', 'w10'], ['long-nude', 'w11'], ['milk-square', 'w12'],
];
const TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];

const dict = {
  ru: {
    meta: { title: 'COCO nails — маникюр, педикюр и брови в Караганде' },
    nav: { price: 'Цены', works: 'Работы', brows: 'Брови', where: 'Адрес', book: 'Записаться' },
    hero: {
      over: 'Студия маникюра · Караганда · ЖК «Амадина»',
      t: 'Маникюр и брови — <em>запись в&nbsp;три касания</em>',
      p: 'Выберите услугу, день и свободное время. Заявка сразу придёт нам в WhatsApp — без переписки «а есть окошко?».',
      cta: 'Выбрать время',
      cta2: 'Смотреть цены',
    },
    facts: [['от 6 500 ₸', 'маникюр'], ['3 шага', 'и вы записаны'], ['ЖК «Амадина»', '137 учётный квартал']],
    price: {
      k: 'Цены',
      t: 'Прайс <em>без «сколько стоит?»</em>',
      p: 'Нажмите «Записаться» у услуги — она сразу появится в записи.',
      cats: { mani: 'Маникюр', pedi: 'Педикюр', brows: 'Брови' },
      caps: { mani: 'Маникюр · гель-лак, укрепление, коррекция', pedi: 'Педикюр', brows: 'Брови · мастер Анжелика' },
      ask: 'уточним в WhatsApp',
      book: 'Записаться',
      in: '✓ В записи',
    },
    book: {
      k: 'Онлайн-запись',
      t: 'Свободное время — <em>сразу видно</em>',
      p: 'Работает с телефона, без приложений и регистрации.',
      s1: 'Услуга',
      s2: 'День и время',
      s3: 'Как к вам обращаться',
      name: 'Ваше имя',
      send: 'Отправить в WhatsApp',
      none: 'Выберите услугу',
      pick: 'Выберите время',
      total: 'Итого',
      note: 'В прототипе занятое время — пример. В рабочей версии подключим ваш реальный график.',
      today: 'Сегодня',
      tomorrow: 'Завтра',
      need: 'Выберите услугу и время',
      msg: 'Здравствуйте! Хочу записаться в COCO nails.\nУслуги: {s}\nКогда: {d}, {t}\nИмя: {n}\n(с сайта)',
    },
    works: { k: 'Работы', t: 'Наши <em>ногти</em>', more: 'Ещё в Instagram' },
    w: { w1: 'Классический френч', w2: 'Фуксия с дизайном', w3: 'Педикюр, молочный', w4: 'Шиммер', w5: 'Лавандовый френч', w6: 'Френч с поталью', w7: 'Фуксия + молочный', w8: 'Розовый блеск', w9: 'Педикюр с крапинкой', w10: 'Красный френч', w11: 'Нюд, длина', w12: 'Молочный квадрат' },
    brows: {
      k: 'Брови',
      t: 'Брови от мастера <em>Анжелики</em>',
      p: 'Коррекция, окрашивание и долговременная укладка — под вашу форму лица.',
      book: 'Записаться',
    },
    where: {
      k: 'Адрес',
      t: 'Ждём вас <em>в&nbsp;«Амадине»</em>',
      p: 'Караганда, 137 учётный квартал, ЖК «Амадина». Вопросы — в WhatsApp или по телефону.',
      wa: 'Написать в WhatsApp',
      map: 'Маршрут в 2ГИС',
    },
    foot: 'Прототип сайта. Цены — из хайлайта «Прайс» в Instagram, фото — работы студии из Instagram.',
  },
  kz: {
    meta: { title: 'COCO nails — Қарағандыдағы маникюр, педикюр және қас' },
    nav: { price: 'Бағалар', works: 'Жұмыстар', brows: 'Қас', where: 'Мекенжай', book: 'Жазылу' },
    hero: {
      over: 'Маникюр студиясы · Қарағанды · «Амадина» ТК',
      t: 'Маникюр мен қас — <em>үш басумен жазылу</em>',
      p: 'Қызметті, күнді және бос уақытты таңдаңыз. Өтінім бізге бірден WhatsApp-қа келеді — «бос орын бар ма?» деп жазудың қажеті жоқ.',
      cta: 'Уақыт таңдау',
      cta2: 'Бағаларды көру',
    },
    facts: [['6 500 ₸ бастап', 'маникюр'], ['3 қадам', 'және сіз жазылдыңыз'], ['«Амадина» ТК', '137 есептік квартал']],
    price: {
      k: 'Бағалар',
      t: '«Қанша тұрады?» деп <em>сұрамай</em>',
      p: 'Қызмет жанындағы «Жазылу» батырмасын басыңыз — ол бірден жазылуға қосылады.',
      cats: { mani: 'Маникюр', pedi: 'Педикюр', brows: 'Қас' },
      caps: { mani: 'Маникюр · гель-лак, нығайту, түзету', pedi: 'Педикюр', brows: 'Қас · шебер Анжелика' },
      ask: 'WhatsApp-та нақтылаймыз',
      book: 'Жазылу',
      in: '✓ Жазылуда',
    },
    book: {
      k: 'Онлайн жазылу',
      t: 'Бос уақыт — <em>бірден көрінеді</em>',
      p: 'Телефоннан жұмыс істейді, қосымша мен тіркеусіз.',
      s1: 'Қызмет',
      s2: 'Күн мен уақыт',
      s3: 'Сізге қалай жүгінейік',
      name: 'Атыңыз',
      send: 'WhatsApp-қа жіберу',
      none: 'Қызметті таңдаңыз',
      pick: 'Уақытты таңдаңыз',
      total: 'Барлығы',
      note: 'Прототипте бос емес уақыт — мысал. Жұмыс нұсқасында нақты кестеңізді қосамыз.',
      today: 'Бүгін',
      tomorrow: 'Ертең',
      need: 'Қызмет пен уақытты таңдаңыз',
      msg: 'Сәлеметсіз бе! COCO nails-ке жазылғым келеді.\nҚызметтер: {s}\nҚашан: {d}, {t}\nАты: {n}\n(сайттан)',
    },
    works: { k: 'Жұмыстар', t: 'Біздің <em>тырнақтар</em>', more: 'Instagram-да көбірек' },
    w: { w1: 'Классикалық френч', w2: 'Дизайнмен фуксия', w3: 'Педикюр, сүтті', w4: 'Шиммер', w5: 'Лаванда френч', w6: 'Потальмен френч', w7: 'Фуксия + сүтті', w8: 'Қызғылт жылтыр', w9: 'Нүктелі педикюр', w10: 'Қызыл френч', w11: 'Нюд, ұзын', w12: 'Сүтті шаршы' },
    brows: {
      k: 'Қас',
      t: 'Шебер <em>Анжеликадан</em> қас',
      p: 'Түзету, бояу және ұзақ мерзімді сәндеу — бет пішініңізге сай.',
      book: 'Жазылу',
    },
    where: {
      k: 'Мекенжай',
      t: '«Амадинада» <em>күтеміз</em>',
      p: 'Қарағанды, 137 есептік квартал, «Амадина» ТК. Сұрақтар — WhatsApp-та немесе телефонмен.',
      wa: 'WhatsApp-қа жазу',
      map: '2ГИС-те бағыт',
    },
    foot: 'Сайт прототипі. Бағалар Instagram-дағы «Прайс» бөлімінен, фотолар — студияның Instagram-дағы жұмыстары.',
  },
  en: {
    meta: { title: 'COCO nails — manicure, pedicure and brows in Karaganda' },
    nav: { price: 'Prices', works: 'Works', brows: 'Brows', where: 'Address', book: 'Book' },
    hero: {
      over: 'Nail studio · Karaganda · Amadina residence',
      t: 'Nails and brows — <em>booked in three taps</em>',
      p: 'Pick a service, a day and a free time. The request goes straight to our WhatsApp — no “any free slots?” chats.',
      cta: 'Pick a time',
      cta2: 'See prices',
    },
    facts: [['from 6,500 ₸', 'manicure'], ['3 steps', 'and you’re booked'], ['Amadina', 'block 137']],
    price: {
      k: 'Prices',
      t: 'Prices <em>without asking</em>',
      p: 'Tap “Book” next to a service — it goes straight into your booking.',
      cats: { mani: 'Manicure', pedi: 'Pedicure', brows: 'Brows' },
      caps: { mani: 'Manicure · gel polish, strengthening, refills', pedi: 'Pedicure', brows: 'Brows · by Anzhelika' },
      ask: 'ask on WhatsApp',
      book: 'Book',
      in: '✓ Added',
    },
    book: {
      k: 'Online booking',
      t: 'Free times — <em>at a glance</em>',
      p: 'Works on your phone, no apps, no sign-up.',
      s1: 'Service',
      s2: 'Day and time',
      s3: 'Your name',
      name: 'Your name',
      send: 'Send to WhatsApp',
      none: 'Pick a service',
      pick: 'Pick a time',
      total: 'Total',
      note: 'Busy times in this prototype are an example. The live version will use your real schedule.',
      today: 'Today',
      tomorrow: 'Tomorrow',
      need: 'Pick a service and a time',
      msg: 'Hello! I’d like to book at COCO nails.\nServices: {s}\nWhen: {d}, {t}\nName: {n}\n(from the website)',
    },
    works: { k: 'Works', t: 'Our <em>nails</em>', more: 'More on Instagram' },
    w: { w1: 'Classic French', w2: 'Fuchsia with art', w3: 'Milky pedicure', w4: 'Shimmer', w5: 'Lavender French', w6: 'French with foil', w7: 'Fuchsia + milk', w8: 'Pink glitter', w9: 'Speckled pedicure', w10: 'Red French', w11: 'Long nude', w12: 'Milky square' },
    brows: {
      k: 'Brows',
      t: 'Brows by <em>Anzhelika</em>',
      p: 'Shaping, tinting and lamination — to suit your face.',
      book: 'Book',
    },
    where: {
      k: 'Address',
      t: 'See you <em>at Amadina</em>',
      p: 'Karaganda, block 137, Amadina residence. Questions — on WhatsApp or by phone.',
      wa: 'Message on WhatsApp',
      map: 'Route in 2GIS',
    },
    foot: 'Website prototype. Prices are from the “Price” highlight on Instagram, photos are the studio’s own work.',
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'COCO nails');
const t = i18n.t;
const L = () => ({ ru: 2, kz: 3, en: 4 })[i18n.lang] || 2;
const nm = (s) => s[L()];
const cost = (s) => (s[5] ? money(s[5]) : t('price.ask'));
const byId = (id) => S.find((s) => s[0] === id);

const st = { cat: 'mani', svc: new Set(), day: 0, time: '' };
const days = nextDays(7);
const locale = () => ({ ru: 'ru-RU', kz: 'kk-KZ', en: 'en-GB' })[i18n.lang] || 'ru-RU';
const dayLabel = (i) => (i === 0 ? t('book.today') : i === 1 ? t('book.tomorrow') : days[i].toLocaleDateString(locale(), { weekday: 'short' }));
// вечером сегодняшние окошки уже прошли — сразу показываем завтра
{
  const n = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
  if (n.getHours() * 60 + n.getMinutes() + 30 >= 19 * 60) st.day = 1;
}
const dayFull = (i) => `${dayLabel(i)}, ${days[i].toLocaleDateString(locale(), { day: 'numeric', month: 'long' })}`;

function drawFacts() {
  $('#facts').innerHTML = t('facts').map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
}

function drawTabs() {
  $('#tabs').innerHTML = Object.keys(CAT_IMG)
    .map((c) => `<button type="button" role="tab" data-cat="${c}" aria-selected="${c === st.cat}" class="${c === st.cat ? 'on' : ''}">${t('price.cats.' + c)}</button>`)
    .join('');
}

function addBtn(s) {
  const on = st.svc.has(s[0]);
  return `<button type="button" class="add${on ? ' on' : ''}" data-svc="${s[0]}" aria-pressed="${on}">${on ? t('price.in') : t('price.book')}</button>`;
}

function drawList() {
  $('#plist').innerHTML = S.filter((s) => s[1] === st.cat)
    .map((s) => `<li><b>${nm(s)}</b><em class="${s[5] ? '' : 'ask'}">${cost(s)}</em>${addBtn(s)}</li>`)
    .join('');
  const img = $('#catImg');
  const src = IMG(CAT_IMG[st.cat]);
  if (!img.src.endsWith(src.slice(5))) {
    img.classList.add('swap');
    setTimeout(() => {
      img.src = src;
      img.classList.remove('swap');
    }, 180);
  }
  $('#catCap').textContent = t('price.caps.' + st.cat);
}

function drawBrows() {
  $('#browList').innerHTML = S.filter((s) => s[1] === 'brows')
    .map((s) => `<li><span>${nm(s)}</span><em>${cost(s)}</em>${addBtn(s)}</li>`)
    .join('');
}

function drawWorks() {
  $('#worksList').innerHTML = WORKS.map(([f, k], i) => `<figure class="wk rv" style="--i:${i % 4}"><img src="${IMG(f)}" alt="" loading="lazy" /><figcaption>${t('w.' + k)}</figcaption></figure>`).join('');
}

function drawBook() {
  $('#bSvc').innerHTML = S.filter((s) => s[0] !== 'm-off' || st.svc.has('m-off'))
    .map((s) => `<button type="button" class="chip${st.svc.has(s[0]) ? ' on' : ''}" data-svc="${s[0]}">${nm(s)}</button>`)
    .join('');
  $('#bDays').innerHTML = days
    .map((d, i) => `<button type="button" class="day${i === st.day ? ' on' : ''}" data-day="${i}"><small>${dayLabel(i)}</small><b>${d.getDate()}</b></button>`)
    .join('');
  const now = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
  const key = dayKey(days[st.day]);
  $('#bSlots').innerHTML = TIMES.map((tm) => {
    const [h, m] = tm.split(':').map(Number);
    const past = st.day === 0 && h * 60 + m <= now.getHours() * 60 + now.getMinutes() + 30;
    const off = past || busy(key + tm, 40);
    if (off && st.time === tm) st.time = '';
    return `<button type="button" class="slot${off ? ' off' : ''}${st.time === tm ? ' on' : ''}" data-time="${tm}" ${off ? 'disabled' : ''}>${tm}</button>`;
  }).join('');
  const list = [...st.svc].map(byId);
  const sum = list.reduce((a, s) => a + s[5], 0);
  const ask = list.some((s) => !s[5]);
  $('#bSum').innerHTML = !list.length
    ? `<span class="muted">${t('book.none')}</span>`
    : `<span>${t('book.total')}</span><b>${money(sum)}${ask ? ' + ' + t('price.ask') : ''}</b><span class="muted">${st.time ? dayFull(st.day) + ', ' + st.time : t('book.pick')}</span>`;
  $('#bSend').classList.toggle('dim', !(list.length && st.time));
}

function toggleSvc(id) {
  if (st.svc.has(id)) st.svc.delete(id);
  else st.svc.add(id);
  drawList();
  drawBrows();
  drawBook();
}

function drawAll() {
  drawFacts();
  drawTabs();
  drawList();
  drawBrows();
  drawWorks();
  drawBook();
  $('#waLink').href = wa(WA, t('book.msg').split('\n')[0]);
  reveal();
}

document.addEventListener('click', (e) => {
  const sv = e.target.closest('[data-svc]');
  if (sv) {
    const fromPrice = !sv.classList.contains('chip');
    const was = st.svc.has(sv.dataset.svc);
    toggleSvc(sv.dataset.svc);
    if (fromPrice && !was) {
      toast(t('price.in').replace('✓ ', '✓ '));
      if (st.svc.size === 1) setTimeout(() => $('#book').scrollIntoView({ behavior: 'smooth' }), 350);
    }
    return;
  }
  const tab = e.target.closest('[data-cat]');
  if (tab) {
    st.cat = tab.dataset.cat;
    drawTabs();
    drawList();
    return;
  }
  const d = e.target.closest('[data-day]');
  if (d) {
    st.day = +d.dataset.day;
    drawBook();
    return;
  }
  const tm = e.target.closest('[data-time]');
  if (tm && !tm.disabled) {
    st.time = tm.dataset.time;
    drawBook();
  }
});

$('#bSend').addEventListener('click', () => {
  if (!st.svc.size || !st.time) {
    toast(t('book.need'));
    return;
  }
  const s = [...st.svc].map((id) => `${nm(byId(id))} (${cost(byId(id))})`).join(', ');
  const msg = fill(t('book.msg'), { s, d: dayFull(st.day), t: st.time, n: $('#bName').value.trim() || '—' });
  window.open(wa(WA, msg), '_blank', 'noopener');
});

// мобильная кнопка «Записаться» прячется, когда блок записи на экране
const seen = new Map();
const io = new IntersectionObserver((es) => {
  es.forEach((e) => seen.set(e.target, e.isIntersecting));
  $('#mbar').classList.toggle('hide', [...seen.values()].some(Boolean));
}, { threshold: 0.15 });
[$('.hero .ctas'), $('#book')].forEach((el) => io.observe(el));

i18n.on(drawAll);
i18n.apply();
$$('.hero-ph img').forEach((im, i) => (im.style.animationDelay = `${i * 0.12}s`));
