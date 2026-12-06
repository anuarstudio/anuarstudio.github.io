// Sportmass — прототип уровня «Премиум» для магазина спортпита в Алматы
// (TikTok @sportmass.kz, Instagram @sportmass_kz, 2ГИС, Kaspi-магазин SPORTMASS).
// Товары, цены и фото — из их Kaspi-магазина на 06.12.2026. Отзывы — реальные, с 2ГИС.
// Цифры — только найденные: TikTok 54,5K, 2ГИС 5,0 (333 оценки), Kaspi 1 000+ заказов,
// «6 жылда 60 000+ тұтынушы» — из их же био в Instagram. Казахский текст — проверить носителю.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { $, $$, money, fill, toast, store } from '../../shared/kit.js';
import { wa } from '../../shared/config.js';

const IMG = (f) => `../../media/sportmass/${f}.jpg`;
const WA = '77002703738'; // их номер из био TikTok/Instagram и 2ГИС

// [id, категория, бренд, цена ₸, RU, KZ]
const P = [
  ['spm-whey', 'whey', 'SPM Sportmass', 16000, 'Whey Protein, шоколад, 1 кг', 'Whey Protein, шоколад, 1 кг'],
  ['ps-whey-choco', 'whey', 'Prostrong', 15500, 'Whey Pro, шоколад, 1 кг', 'Whey Pro, шоколад, 1 кг'],
  ['ps-whey-banana', 'whey', 'Prostrong', 15500, 'Whey Pro, банан, 1 кг', 'Whey Pro, банан, 1 кг'],
  ['ps-whey-straw', 'whey', 'Prostrong', 15500, 'Whey Pro, клубника, 1 кг', 'Whey Pro, құлпынай, 1 кг'],
  ['kl-gold-whey', 'whey', 'Kevin Levrone', 44900, 'Gold Whey, шоколад, 2 кг', 'Gold Whey, шоколад, 2 кг'],
  ['kl-anabolic', 'whey', 'Kevin Levrone', 44990, 'Anabolic Prime Pro Whey, шоколад, 2 кг', 'Anabolic Prime Pro Whey, шоколад, 2 кг'],
  ['spm-gainer', 'gainer', 'SPM Sportmass', 7990, 'Mass Gainer, шоколад, 1 кг', 'Mass Gainer, шоколад, 1 кг'],
  ['ps-gainer-choco', 'gainer', 'Prostrong', 7000, 'Mass Gainer, шоколад, 1 кг', 'Mass Gainer, шоколад, 1 кг'],
  ['ps-gainer-straw', 'gainer', 'Prostrong', 7000, 'Mass Gainer, клубника, 1 кг', 'Mass Gainer, құлпынай, 1 кг'],
  ['mut-mass', 'gainer', 'Mutant', 21950, 'Mutant Mass, шоколадный брауни, 2,27 кг', 'Mutant Mass, шоколад брауни, 2,27 кг'],
  ['mut-mass-creakong', 'gainer', 'Mutant', 34000, 'Mutant Mass + Creakong 300 г, 2,27 кг', 'Mutant Mass + Creakong 300 г, 2,27 кг'],
  ['gss-megamass-choco', 'gainer', 'GSS LAB', 25990, 'Mega Mass, шоколад, 5 кг', 'Mega Mass, шоколад, 5 кг'],
  ['gss-megamass-sb', 'gainer', 'GSS LAB', 25990, 'Mega Mass, клубника-банан, 5 кг', 'Mega Mass, құлпынай-банан, 5 кг'],
  ['spm-creatine', 'creatine', 'SPM Sportmass', 7950, 'Creatine Monohydrate, 300 г', 'Creatine Monohydrate, 300 г'],
  ['kl-creatine', 'creatine', 'Kevin Levrone', 11990, 'Gold Creatine, 300 г', 'Gold Creatine, 300 г'],
  ['mut-creakong', 'creatine', 'Mutant', 12000, 'Creakong, 300 г', 'Creakong, 300 г'],
  ['mx-creatine', 'creatine', 'Maxler', 9000, '100% Golden Creatine, 150 г', '100% Golden Creatine, 150 г'],
  ['gss-carnitine-orange', 'cut', 'GSS LAB', 9950, 'L-Carnitine, апельсин', 'L-Carnitine, апельсин'],
  ['gss-carnitine-berry', 'cut', 'GSS LAB', 9950, 'L-Carnitine, лесные ягоды', 'L-Carnitine, орман жидектері'],
  ['ps-isotonic', 'cut', 'Prostrong', 5100, 'Изотоник, ананас, 500 г', 'Изотоник, ананас, 500 г'],
];
const HIT = new Set(['spm-whey', 'kl-creatine', 'ps-whey-choco', 'spm-gainer']);
const SPM = ['spm-whey', 'spm-gainer', 'spm-creatine'];
const BRANDS = ['SPM Sportmass', 'Mutant', 'Prostrong', 'Maxler', 'Kevin Levrone', 'NOW', 'Universal Nutrition', 'GSS LAB'];

const dict = {
  ru: {
    meta: { title: 'Sportmass — спортивное питание в Алматы' },
    nav: { sub: 'спортпит · Алматы', goals: 'Цели', catalog: 'Каталог', coach: 'Подбор', where: 'Адрес' },
    hero: {
      over: 'Алматы · оригинал · Kaspi рассрочка',
      t: 'Набери <em>массу.</em><br>Собери <em>силу.</em>',
      p: 'Протеин, гейнер, креатин и витамины — только оригинал. Тренер бесплатно подберёт набор под твою цель, вес и бюджет.',
      cta: 'Открыть каталог',
      cta2: 'Бесплатный подбор',
      sticker: '0·0·12<br><small>Kaspi Red</small>',
    },
    stats: [['54,5K', 'подписчиков в TikTok'], ['5,0 ★', '333 оценки в 2ГИС'], ['1 000+', 'заказов на Kaspi'], ['60 000+', 'покупателей за 6 лет*']],
    goals: {
      k: 'С чего начать',
      t: 'Выбери <em>цель</em> — покажем, что брать',
      list: [
        ['gainer', 'Набор массы', 'Гейнеры: калории и углеводы, когда не получается есть много', 'от 7 000 ₸'],
        ['whey', 'Чистые мышцы', 'Сывороточный протеин после тренировки или вместо перекуса', 'от 15 500 ₸'],
        ['creatine', 'Сила и объём', 'Креатин: 3–5 г в день, плюс в силовых и объёме', 'от 7 950 ₸'],
        ['cut', 'Сушка и энергия', 'L-карнитин и изотоники для кардио и рельефа', 'от 5 100 ₸'],
      ],
    },
    cat: {
      k: 'Каталог',
      t: 'Оригинал. <em>С ценами.</em>',
      sort: 'Сортировка',
      sorts: ['Популярные', 'Сначала дешевле', 'Сначала дороже'],
      tabs: { all: 'Все', whey: 'Протеин', gainer: 'Гейнер', creatine: 'Креатин', cut: 'Сушка' },
      add: 'В корзину',
      hit: 'Хит',
      kaspi: 'Kaspi ×3: {p}',
      note: 'Цены — из Kaspi-магазина SPORTMASS. В наличии больше 100 позиций: если не нашёл нужное — напиши в WhatsApp.',
    },
    spm: {
      k: 'Свой бренд',
      t: 'SPM <em>Sportmass</em> Nutrition',
      p: 'Собственная линейка магазина: креатин, гейнер и сывороточный протеин. 25 г белка в порции, без ГМО и глютена.',
    },
    coach: {
      k: 'Бесплатно',
      t: 'Подбор от <em>тренера</em> за 5 минут',
      p: 'Ответь на 4 вопроса — заявка уйдёт в WhatsApp, тренер ответит и соберёт набор под тебя.',
      ways: [
        ['WhatsApp', 'Собери корзину — заказ уйдёт одним сообщением'],
        ['Kaspi Red', 'Рассрочка 0·0·12 через Kaspi-магазин'],
        ['Доставка', 'По Алматы и всему Казахстану'],
        ['Магазин', 'ЖК Adele, ежедневно 10:00–22:00'],
      ],
    },
    quiz: {
      h: 'Анкета для подбора',
      goal: 'Цель',
      goals: ['Набрать массу', 'Мышцы', 'Сила', 'Похудеть'],
      exp: 'Стаж тренировок',
      exps: ['Новичок', 'до 1 года', '1–3 года', '3+ года'],
      w: 'Вес, кг',
      budget: 'Бюджет',
      budgets: ['до 15 000 ₸', '15–30 000 ₸', '30–50 000 ₸', '50 000+ ₸'],
      name: 'Имя',
      namePh: 'Как к вам обращаться',
      send: 'Получить подбор в WhatsApp',
      hint: 'Ответ тренера — в WhatsApp, обычно в рабочее время.',
      msg: 'Здравствуйте! Хочу бесплатный подбор с сайта Sportmass.\nЦель: {g}\nСтаж: {e}\nВес: {w} кг\nБюджет: {b}\nИмя: {n}',
      need: 'Выбери цель',
    },
    rev: {
      k: 'Отзывы',
      t: 'Что пишут <em>в 2ГИС</em>',
      src: '333 оценки · 2ГИС',
      list: [
        ['Тегін консультация берді. Креатин оригинал пайдасын беріп жатыр', 'Бесплатно проконсультировали. Креатин оригинальный, эффект есть', 'Zhanybek T.'],
        ['Жақсы набор таңдап берді 👍🏻', 'Подобрали хороший набор 👍🏻', 'Елдос І.'],
        ['Өте сапалы таза өнім', 'Очень качественный, чистый продукт', 'Alihan S.'],
      ],
      tr: 'перевод с казахского',
    },
    where: {
      k: 'Приходи',
      t: 'Магазин в <em>Алматы</em>',
      a: 'Адрес',
      addr: 'ЖК Adele, проспект Райымбека, 348/1 к5 — 1 этаж, 14 кабинет',
      h: 'Часы',
      hours: 'Ежедневно 10:00–22:00',
      d: 'Доставка',
      del: 'По Алматы и Казахстану',
      l2gis: 'Маршрут и отзывы',
      lkaspi: 'Рассрочка 0·0·12',
    },
    cart: {
      open: 'Оформить',
      h: 'Корзина',
      total: 'Итого',
      kaspi: 'В Kaspi Red на 3 мес — примерно {p} в месяц',
      how: 'Как получить',
      hows: ['Заберу в магазине', 'Доставка по Алматы', 'Доставка по Казахстану'],
      name: 'Имя',
      namePh: 'Ваше имя',
      city: 'Город',
      cityPh: 'Алматы',
      send: 'Отправить заказ в WhatsApp',
      empty: 'Корзина пустая',
      added: 'Добавлено в корзину',
      n: '{n} шт.',
      msg: 'Здравствуйте! Заказ с сайта Sportmass:\n{l}\nИтого: {t}\nПолучение: {h}\nИмя: {n}\nГород: {c}',
    },
    foot: '* цифра из профиля Sportmass в Instagram. Прототип — товары и цены из Kaspi-магазина.',
  },
  kz: {
    meta: { title: 'Sportmass — Алматыдағы спорттық тағам' },
    nav: { sub: 'спорт тағамы · Алматы', goals: 'Мақсат', catalog: 'Каталог', coach: 'Таңдау', where: 'Мекенжай' },
    hero: {
      over: 'Алматы · оригинал · Kaspi бөліп төлеу',
      t: 'Салмақ <em>қос.</em><br>Күш <em>жина.</em>',
      p: 'Протеин, гейнер, креатин мен витаминдер — тек оригинал. Тренер мақсатыңа, салмағыңа және бюджетіңе қарай тегін таңдап береді.',
      cta: 'Каталогты ашу',
      cta2: 'Тегін кеңес алу',
      sticker: '0·0·12<br><small>Kaspi Red</small>',
    },
    stats: [['54,5K', 'TikTok жазылушы'], ['5,0 ★', '2ГИС-те 333 баға'], ['1 000+', 'Kaspi-дегі тапсырыс'], ['60 000+', '6 жылда тұтынушы*']],
    goals: {
      k: 'Неден бастау керек',
      t: '<em>Мақсатыңды</em> таңда — не алу керегін көрсетеміз',
      list: [
        ['gainer', 'Салмақ қосу', 'Гейнер: көп тамақ іше алмасаң — калория мен көмірсу', '7 000 ₸-ден'],
        ['whey', 'Таза бұлшықет', 'Сарысу протеині: жаттығудан кейін не тамақтың орнына', '15 500 ₸-ден'],
        ['creatine', 'Күш пен көлем', 'Креатин: күніне 3–5 г, күш пен көлемге әсер етеді', '7 950 ₸-ден'],
        ['cut', 'Арықтау', 'L-карнитин мен изотоник: кардио мен рельефке', '5 100 ₸-ден'],
      ],
    },
    cat: {
      k: 'Каталог',
      t: 'Оригинал. <em>Бағасымен.</em>',
      sort: 'Сұрыптау',
      sorts: ['Танымал', 'Арзанынан', 'Қымбатынан'],
      tabs: { all: 'Барлығы', whey: 'Протеин', gainer: 'Гейнер', creatine: 'Креатин', cut: 'Арықтау' },
      add: 'Себетке',
      hit: 'Хит',
      kaspi: 'Kaspi ×3: {p}',
      note: 'Бағалар SPORTMASS Kaspi-дүкенінен алынды. Дүкенде 100-ден астам тауар бар: керегін таппасаң — WhatsApp-қа жаз.',
    },
    spm: {
      k: 'Өз брендіміз',
      t: 'SPM <em>Sportmass</em> Nutrition',
      p: 'Дүкеннің өз өнімдері: креатин, гейнер және сарысу протеині. Бір порцияда 25 г ақуыз, ГМО мен глютенсіз.',
    },
    coach: {
      k: 'Тегін',
      t: '<em>Тренерден</em> 5 минутта таңдау',
      p: '4 сұраққа жауап бер — өтінім WhatsApp-қа кетеді, тренер саған арнап набор жинап береді.',
      ways: [
        ['WhatsApp', 'Себетті жина — тапсырыс бір хабармен кетеді'],
        ['Kaspi Red', 'Kaspi-дүкен арқылы 0·0·12 бөліп төлеу'],
        ['Жеткізу', 'Алматы мен бүкіл Қазақстан бойынша'],
        ['Дүкен', 'ЖК Adele, күн сайын 10:00–22:00'],
      ],
    },
    quiz: {
      h: 'Таңдауға арналған сауалнама',
      goal: 'Мақсат',
      goals: ['Салмақ қосу', 'Бұлшықет', 'Күш', 'Арықтау'],
      exp: 'Жаттығу тәжірибесі',
      exps: ['Жаңадан', '1 жылға дейін', '1–3 жыл', '3+ жыл'],
      w: 'Салмақ, кг',
      budget: 'Бюджет',
      budgets: ['15 000 ₸-ге дейін', '15–30 000 ₸', '30–50 000 ₸', '50 000+ ₸'],
      name: 'Аты',
      namePh: 'Атыңыз',
      send: 'WhatsApp-та таңдау алу',
      hint: 'Тренер WhatsApp-та жауап береді, әдетте жұмыс уақытында.',
      msg: 'Сәлеметсіз бе! Sportmass сайтынан тегін таңдау керек.\nМақсат: {g}\nТәжірибе: {e}\nСалмақ: {w} кг\nБюджет: {b}\nАты: {n}',
      need: 'Мақсатты таңда',
    },
    rev: {
      k: 'Пікірлер',
      t: '<em>2ГИС-те</em> не жазады',
      src: '333 баға · 2ГИС',
      list: [
        ['Тегін консультация берді. Креатин оригинал пайдасын беріп жатыр', '', 'Zhanybek T.'],
        ['Жақсы набор таңдап берді 👍🏻', '', 'Елдос І.'],
        ['Өте сапалы таза өнім', '', 'Alihan S.'],
      ],
      tr: '',
    },
    where: {
      k: 'Келіңіз',
      t: '<em>Алматыдағы</em> дүкен',
      a: 'Мекенжай',
      addr: 'ЖК Adele, Райымбек даңғылы, 348/1 к5 — 1 қабат, 14 кабинет',
      h: 'Жұмыс уақыты',
      hours: 'Күн сайын 10:00–22:00',
      d: 'Жеткізу',
      del: 'Алматы мен Қазақстан бойынша',
      l2gis: 'Бағыт пен пікірлер',
      lkaspi: '0·0·12 бөліп төлеу',
    },
    cart: {
      open: 'Рәсімдеу',
      h: 'Себет',
      total: 'Барлығы',
      kaspi: 'Kaspi Red-пен 3 айға — айына шамамен {p}',
      how: 'Қалай аласыз',
      hows: ['Дүкеннен өзім алам', 'Алматы бойынша жеткізу', 'Қазақстан бойынша жеткізу'],
      name: 'Аты',
      namePh: 'Атыңыз',
      city: 'Қала',
      cityPh: 'Алматы',
      send: 'Тапсырысты WhatsApp-қа жіберу',
      empty: 'Себет бос',
      added: 'Себетке қосылды',
      n: '{n} дана',
      msg: 'Сәлеметсіз бе! Sportmass сайтынан тапсырыс:\n{l}\nБарлығы: {t}\nАлу тәсілі: {h}\nАты: {n}\nҚала: {c}',
    },
    foot: '* сан Sportmass Instagram парақшасынан алынды. Прототип — тауарлар мен бағалар Kaspi-дүкеннен.',
  },
};

const i18n = createI18n(dict);
const q = new URLSearchParams(location.search);
if (!q.get('lang') && !localStorage.getItem('lang')) i18n.set('kz'); // их аудитория пишет по-казахски
protoBanner(i18n, 'Sportmass');
const t = i18n.t;
const L = () => (i18n.lang === 'kz' ? 5 : 4);
const cart = store('sportmass-cart');
const byId = (id) => P.find((p) => p[0] === id);
const x3 = (n) => money(Math.ceil(n / 3));
const openWA = (text) => window.open(wa(WA, text), '_blank', 'noopener');
let tab = 'all';
let sort = 0;
const state = { goal: -1, exp: 0, budget: 1 };

$('#ticker').innerHTML = [...BRANDS, ...BRANDS].map((b) => `<span>${b}</span><i>✦</i>`).join('');

function card(p) {
  const qn = cart.get()[p[0]] || 0;
  return `<article class="card rv" data-id="${p[0]}">
    <div class="ph"><img src="${IMG(p[0])}" alt="${p[2]} ${p[4]}" loading="lazy" width="750" height="750" />${HIT.has(p[0]) ? `<span class="hit">${t('cat.hit')}</span>` : ''}</div>
    <div class="body">
      <p class="brand">${p[2]}</p>
      <h3>${p[L()]}</h3>
      <div class="price"><b>${money(p[3])}</b><small>${fill(t('cat.kaspi'), { p: x3(p[3]) })}</small></div>
      ${qn ? `<div class="qty"><button type="button" data-d="-1" aria-label="−">−</button><b>${qn}</b><button type="button" data-d="1" aria-label="+">+</button></div>`
           : `<button class="btn btn-red add" type="button" data-d="1">${t('cat.add')}</button>`}
    </div>
  </article>`;
}

function drawGrid() {
  let list = P.filter((p) => tab === 'all' || p[1] === tab);
  if (sort === 1) list = [...list].sort((a, b) => a[3] - b[3]);
  if (sort === 2) list = [...list].sort((a, b) => b[3] - a[3]);
  if (sort === 0) list = [...list].sort((a, b) => HIT.has(b[0]) - HIT.has(a[0]));
  $('#grid').innerHTML = list.map(card).join('');
  $('#spmList').innerHTML = SPM.map(byId).map((p) => `<button type="button" class="spm-item" data-id="${p[0]}"><img src="${IMG(p[0])}" alt="" loading="lazy" /><span><b>${p[L()]}</b><small>${money(p[3])}</small></span><i>+</i></button>`).join('');
  reveal();
  $$('#grid .rv').forEach((el) => el.classList.add('in'));
}

function drawCart() {
  const items = Object.entries(cart.get()).map(([id, n]) => [byId(id), n]).filter(([p]) => p);
  const n = items.reduce((a, [, k]) => a + k, 0);
  const sum = items.reduce((a, [p, k]) => a + p[3] * k, 0);
  $('#cartN').textContent = n;
  $('#bar').hidden = !n;
  document.body.classList.toggle('has-bar', !!n);
  $('#bCount').textContent = fill(t('cart.n'), { n });
  $('#bSum').textContent = money(sum);
  $('#cTotal').textContent = money(sum);
  $('#cKaspi').textContent = sum ? fill(t('cart.kaspi'), { p: x3(sum) }) : '';
  $('#cList').innerHTML = items.length
    ? items.map(([p, k]) => `<li data-id="${p[0]}"><img src="${IMG(p[0])}" alt="" /><span><b>${p[2]}</b> ${p[L()]}<small>${money(p[3])} × ${k}</small></span><div class="qty"><button type="button" data-d="-1">−</button><b>${k}</b><button type="button" data-d="1">+</button></div></li>`).join('')
    : `<li class="none">${t('cart.empty')}</li>`;
}

function chips(box, arr, key) {
  $(box).innerHTML = arr.map((s, i) => `<button type="button" class="chip${state[key] === i ? ' on' : ''}" data-i="${i}">${s}</button>`).join('');
}

function draw() {
  $('#stats').innerHTML = t('stats').map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  $('#goalsGrid').innerHTML = t('goals.list').map(([id, h, p, from], i) => `<button type="button" class="goal g${i} rv" data-tab="${id}"><img src="${IMG(P.find((x) => x[1] === id)[0])}" alt="" loading="lazy" /><span class="gi"><b>${h}</b><small>${p}</small><em>${from} →</em></span></button>`).join('');
  $('#tabs').innerHTML = Object.entries(t('cat.tabs')).map(([k, v]) => `<button type="button" role="tab" class="tab${tab === k ? ' on' : ''}" data-tab="${k}">${v}<small>${k === 'all' ? P.length : P.filter((p) => p[1] === k).length}</small></button>`).join('');
  $('#sort').innerHTML = t('cat.sorts').map((s, i) => `<option value="${i}"${i === sort ? ' selected' : ''}>${s}</option>`).join('');
  $('#ways').innerHTML = t('coach.ways').map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  chips('#qGoal', t('quiz.goals'), 'goal');
  chips('#qExp', t('quiz.exps'), 'exp');
  $('#qBudget').innerHTML = t('quiz.budgets').map((s, i) => `<option value="${i}"${i === state.budget ? ' selected' : ''}>${s}</option>`).join('');
  $('#revs').innerHTML = t('rev.list').map(([kz, ru, who]) => `<figure class="rev rv"><span class="stars">★★★★★</span><blockquote>«${kz}»</blockquote>${ru ? `<p class="tr">${ru} <small>· ${t('rev.tr')}</small></p>` : ''}<figcaption>${who} · <span>2ГИС</span></figcaption></figure>`).join('');
  $('#cHow').innerHTML = t('cart.hows').map((s) => `<option>${s}</option>`).join('');
  $('#waLink').href = wa(WA);
  drawGrid();
  drawCart();
}
i18n.on(draw);
i18n.apply(); // применяет тексты и вызывает draw()

function bump(id, d) {
  const was = cart.get()[id] || 0;
  cart.add(id, d);
  if (d > 0 && !was) {
    toast(t('cart.added'));
    $('#cartBtn').classList.remove('bump');
    void $('#cartBtn').offsetWidth;
    $('#cartBtn').classList.add('bump');
  }
  drawGrid();
  drawCart();
}

$('#grid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-d]');
  if (b) bump(b.closest('[data-id]').dataset.id, +b.dataset.d);
});
$('#spmList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-id]');
  if (b) bump(b.dataset.id, 1);
});
$('#cList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-d]');
  if (b) bump(b.closest('[data-id]').dataset.id, +b.dataset.d);
});
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  $$('#tabs .tab').forEach((x) => x.classList.toggle('on', x === b));
  drawGrid();
});
$('#goalsGrid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  $$('#tabs .tab').forEach((x) => x.classList.toggle('on', x.dataset.tab === tab));
  drawGrid();
  $('#catalog').scrollIntoView({ behavior: 'smooth' });
});
$('#sort').addEventListener('change', (e) => { sort = +e.target.value; drawGrid(); });

for (const [box, key] of [['#qGoal', 'goal'], ['#qExp', 'exp']]) {
  $(box).addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    state[key] = +b.dataset.i;
    $$(box + ' .chip').forEach((x) => x.classList.toggle('on', x === b));
  });
}
$('#qBudget').addEventListener('change', (e) => (state.budget = +e.target.value));
$('#qW').addEventListener('input', (e) => (e.target.value = e.target.value.replace(/\D/g, '')));
$('#quiz').addEventListener('submit', (e) => {
  e.preventDefault();
  if (state.goal < 0) return toast(t('quiz.need'));
  openWA(fill(t('quiz.msg'), {
    g: t('quiz.goals')[state.goal],
    e: t('quiz.exps')[state.exp],
    w: $('#qW').value || '—',
    b: t('quiz.budgets')[state.budget],
    n: $('#qName').value.trim() || '—',
  }));
});

const sheet = $('#sheet');
$('#cartBtn').addEventListener('click', () => sheet.showModal());
$('#bOpen').addEventListener('click', () => sheet.showModal());
$('#cClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
$('#cSend').addEventListener('click', () => {
  const items = Object.entries(cart.get()).map(([id, n]) => [byId(id), n]).filter(([p]) => p);
  if (!items.length) return toast(t('cart.empty'));
  const sum = items.reduce((a, [p, k]) => a + p[3] * k, 0);
  const l = items.map(([p, k]) => `• ${p[2]} ${p[L()]} × ${k} — ${money(p[3] * k)}`).join('\n');
  openWA(fill(t('cart.msg'), { l, t: money(sum), h: $('#cHow').value, n: $('#cName').value.trim() || '—', c: $('#cCity').value.trim() || '—' }));
});
