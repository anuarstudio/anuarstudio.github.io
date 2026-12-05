// «Тараз Сдоба» — прототип уровня «Бизнес» для пекарни в Таразе (Instagram @taraz_sdoba).
// Каталог по категориям из их ленты и хайлайтов, корзина → заказ в их WhatsApp,
// раздел для магазинов и супермаркетов с оптовой заявкой, «25 лет», два адреса.
// Цены: в профиле нашлась только пахлава (175 ₸ на ценнике); остальное — «цена по запросу», впишем из их прайса.
// Фото — из их Instagram. Казахский текст — проверить носителю.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { $, $$, money, fill, toast, store } from '../../shared/kit.js';
import { wa } from '../../shared/config.js';

const IMG = (f) => `../../media/taraz/${f}.webp`;
const WA = '77059131783'; // номер из их постов: «Обращаться по номеру +7 705 913 1783»

// [id, категория, фото, цена (0 — по запросу), RU, KZ, EN]
const P = [
  ['forma', 'bread', 'forma', 0, 'Хлеб формовой', 'Қалыпқа салынған нан', 'Tin loaf'],
  ['president', 'bread', 'president', 0, 'Хлеб «Президентский»', '«Президентский» наны', '“Presidential” bread'],
  ['derevensky', 'bread', 'derevensky', 0, 'Бидай нан «Деревенский»', '«Деревенский» бидай наны', '“Derevensky” wheat bread'],
  ['baton', 'bread', 'baton', 0, 'Батон с отрубями', 'Кебекті батон', 'Bran loaf'],
  ['toast', 'bread', 'toast', 0, 'Хлеб тостовый', 'Тостқа арналған нан', 'Toast bread'],
  ['zerno', 'bread', 'zerno', 0, 'Хлеб «Зёрнышко» с цельным зерном', 'Тұтас дәнді «Зёрнышко» наны', '“Zernyshko” whole-grain bread'],
  ['garlic', 'bread', 'garlic', 0, 'Хлеб с чесноком', 'Сарымсақты нан', 'Garlic bread'],
  ['suhari', 'bread', 'sliced', 0, 'Сухари', 'Кептірілген нан', 'Rusks'],
  ['velvet', 'cake', 'velvet', 0, 'Торт «Красный бархат»', '«Қызыл барқыт» торты', '“Red Velvet” cake'],
  ['cake', 'cake', 'cake', 0, 'Торт на заказ с надписью', 'Жазуы бар тапсырыс торт', 'Custom cake with lettering'],
  ['coffee', 'cake', 'coffee', 0, 'Пирожное «Coffee»', 'Пирожное «Coffee»', '“Coffee” pastry'],
  ['kartoshka', 'cake', 'kartoshka', 0, 'Пирожное «Картошка»', 'Пирожное «Картошка»', '“Kartoshka” truffle cake'],
  ['trubochki', 'cake', 'trubochki', 0, 'Трубочки с кремом', 'Кремді түтікшелер', 'Cream horns'],
  ['beze', 'cake', 'beze', 0, 'Пирожное с безе', 'Безелі пирожное', 'Meringue pastry'],
  ['pahlava', 'pie', 'pahlava', 175, 'Пахлава с маком', 'Көкнәрлі пахлава', 'Poppy seed pakhlava'],
  ['bulochki', 'pie', 'bulochki', 0, 'Сдобные булочки с творогом и повидлом', 'Сүзбе мен джемді тоқаштар', 'Sweet buns with curd and jam'],
  ['pletenka', 'pie', 'pletenka', 0, 'Плетёнка с маком и орехами', 'Көкнәр мен жаңғақты өрме нан', 'Braid with poppy seeds and nuts'],
  ['sdoba', 'pie', 'sdoba', 0, 'Сдобный пирог', 'Тәтті бәліш', 'Sweet pull-apart pie'],
  ['keks', 'pie', 'keks', 0, 'Кекс с шоколадом', 'Шоколадты кекс', 'Chocolate muffin'],
  ['kekspack', 'pie', 'keks-pack', 0, 'Кексы в фирменной упаковке', 'Фирмалық қаптамадағы кекстер', 'Packed muffins'],
  ['croissant', 'bake', 'croissant', 0, 'Круассан', 'Круассан', 'Croissant'],
  ['pesochnoe', 'bake', 'pesochnoe', 0, 'Песочное печенье', 'Құмды печенье', 'Shortbread cookies'],
  ['oreshki', 'bake', 'oreshki', 0, 'Орешки и корзиночки', 'Жаңғақшалар мен себетшелер', 'Nut cookies and tartlets'],
  ['gift', 'bake', 'gift', 0, 'Подарочный набор', 'Сыйлық жиынтығы', 'Gift box'],
];
const CATS = ['bread', 'cake', 'pie', 'bake'];
const GAL = ['forma', 'velvet', 'pletenka', 'zerno', 'trubochki', 'interior', 'bulochki', 'market', 'oreshki', 'seller'];

const dict = {
  ru: {
    meta: { title: 'Тараз Сдоба — пекарня в Таразе' },
    nav: { sub: 'пекарня · Тараз', catalog: 'Каталог', opt: 'Магазинам', about: 'О нас', where: 'Адреса' },
    hero: {
      over: 'Пекарня · Тараз · более 25 лет',
      t: 'Хлеб, который Тараз ест <em>больше 25&nbsp;лет</em>',
      p: 'Свой цех, большой ассортимент хлеба, тортов и выпечки. Соберите заказ на сайте — он сразу уйдёт нам в WhatsApp.',
      cta: 'Собрать заказ',
      cta2: 'Для магазинов',
    },
    stats: [['25+', 'лет на рынке'], ['1000+', 'буханок каждый день'], ['№1', 'производство х/б изделий года'], ['2', 'магазина в Таразе']],
    ticker: ['Свежий хлеб каждый день', 'Торты на заказ', 'Работаем с супермаркетами', 'Пироги и сдоба', 'Есть в Magnum в Алматы'],
    cat: {
      k: 'Каталог',
      t: 'Всё, что печём, — <em>на одной странице</em>',
      p: 'Выберите категорию, добавьте в корзину и отправьте заказ в WhatsApp. Заберёте в любом нашем магазине.',
      cats: { bread: 'Хлеб', cake: 'Торты и пирожные', pie: 'Пироги и сдоба', bake: 'Выпечка и печенье' },
      ask: 'цена по запросу',
      add: 'В корзину',
      note: 'В прототипе есть только цена пахлавы с ценника. Остальные цены впишем из вашего прайса.',
    },
    opt: {
      k: 'Для магазинов и супермаркетов',
      t: 'Поставим хлеб <em>на ваши полки</em>',
      p: 'Мы уже работаем с супермаркетами и магазинами — в Таразе и в Алматы. Оставьте заявку, и менеджер пришлёт оптовый прайс и условия доставки.',
      pluses: ['Своё производство в Таразе', 'Хлеб, торты, пироги, выпечка — одним поставщиком', 'Фирменная упаковка с логотипом', 'Наша продукция уже есть в Magnum в Алматы'],
      cap: 'Полка «Тараз Сдоба» в магазине',
      form: 'Оптовая заявка',
      shop: 'Магазин или сеть',
      shopPh: 'Например, «Продукты на Абая»',
      city: 'Город',
      cityPh: 'Тараз',
      name: 'Ваше имя',
      namePh: 'Как к вам обращаться',
      phone: 'Телефон',
      what: 'Что интересует',
      freq: 'Как часто нужны поставки',
      freqs: ['Каждый день', '2–3 раза в неделю', 'Раз в неделю', 'Пока просто узнать прайс'],
      comment: 'Комментарий',
      commentPh: 'Объём, адрес точки, удобное время',
      send: 'Отправить заявку в WhatsApp',
      hint: 'Заявка откроется в WhatsApp уже заполненной — останется нажать «Отправить».',
      need: 'Заполните название магазина, имя и телефон',
      msg: 'Здравствуйте! Оптовая заявка с сайта «Тараз Сдоба».\nМагазин: {shop}\nГород: {city}\nИмя: {name}\nТелефон: {phone}\nИнтересует: {cats}\nПоставки: {freq}\n{comment}',
    },
    about: {
      k: 'О нас',
      t: 'Больше 25 лет <em>у печи</em>',
      p: 'Каждый день в нашем цеху замешивают тесто и выпекают несколько тысяч буханок. Это семейное дело: опыт передаётся от поколения к поколению. Новое направление — хлеб «Зёрнышко» с цельным зерном.',
      award: 'Номинация <b>«Производство хлебобулочных изделий года»</b> — премия «Выбор страны», 2025',
      facts: ['Натуральные ингредиенты', 'Свежая выпечка каждый день', 'Свой цех на Кыпшакбаева, 18', 'Продукция в супермаркетах Тараза и Алматы'],
    },
    where: {
      k: 'Адреса',
      t: 'Два магазина <em>в Таразе</em>',
      map: 'Маршрут в 2ГИС',
      wa: 'Написать в WhatsApp',
    },
    shops: [['ул. Кыпшакбаева, 18', 'Цех и фирменный магазин', 'shop1'], ['ул. Балуан Шолака, 106', 'Фирменный магазин', 'shop2']],
    cart: {
      open: 'Оформить',
      h: 'Ваш заказ',
      total: 'Сумма',
      ask: 'Цены по запросу уточним в WhatsApp.',
      pick: 'Где заберёте',
      when: 'Когда',
      whenPh: 'Завтра к 9:00',
      name: 'Имя',
      namePh: 'Как к вам обращаться',
      send: 'Отправить заказ в WhatsApp',
      n: '{n} шт.',
      added: 'Добавлено в корзину',
      empty: 'Корзина пуста',
      plus: '+ по запросу',
      msg: 'Здравствуйте! Заказ с сайта «Тараз Сдоба»:\n{l}\nСумма: {t}\nЗаберу: {s}\nКогда: {w}\nИмя: {n}',
    },
    foot: 'Прототип сайта. Ассортимент, адреса и фото — из Instagram @taraz_sdoba; цены — по запросу, кроме цены с ценника.',
  },
  // Казахский — проверить носителю
  kz: {
    meta: { title: 'Тараз Сдоба — Таразадағы наубайхана' },
    nav: { sub: 'наубайхана · Тараз', catalog: 'Каталог', opt: 'Дүкендерге', about: 'Біз туралы', where: 'Мекенжай' },
    hero: {
      over: 'Наубайхана · Тараз · 25 жылдан астам',
      t: 'Тараз <em>25 жылдан бері</em> жейтін нан',
      p: 'Өз цехымыз, нан, торт пен тоқаштың үлкен таңдауы. Тапсырысты сайтта жинаңыз — ол бірден WhatsApp-қа келеді.',
      cta: 'Тапсырыс жинау',
      cta2: 'Дүкендерге',
    },
    stats: [['25+', 'жыл нарықта'], ['1000+', 'бөлке күн сайын'], ['№1', 'жылдың нан өндірісі'], ['2', 'дүкен Таразда']],
    ticker: ['Күн сайын жаңа нан', 'Тапсырыспен торт', 'Супермаркеттермен жұмыс', 'Бәліш пен тоқаш', 'Алматыдағы Magnum-да бар'],
    cat: {
      k: 'Каталог',
      t: 'Пісіретініміздің бәрі — <em>бір бетте</em>',
      p: 'Санатты таңдап, себетке қосып, тапсырысты WhatsApp-қа жіберіңіз. Кез келген дүкенімізден аласыз.',
      cats: { bread: 'Нан', cake: 'Торт пен пирожный', pie: 'Бәліш пен тоқаш', bake: 'Тоқаш пен печенье' },
      ask: 'бағасы сұрау бойынша',
      add: 'Себетке',
      note: 'Прототипте тек пахлаваның бағасы бар. Қалған бағаларды прайсыңыздан енгіземіз.',
    },
    opt: {
      k: 'Дүкендер мен супермаркеттерге',
      t: 'Нанды <em>сөрелеріңізге</em> жеткіземіз',
      p: 'Біз Тараз бен Алматыдағы супермаркеттер мен дүкендермен жұмыс істейміз. Өтінім қалдырыңыз — менеджер көтерме прайс пен жеткізу шартын жібереді.',
      pluses: ['Таразда өз өндірісіміз', 'Нан, торт, бәліш, тоқаш — бір жеткізушіден', 'Логотипі бар фирмалық қаптама', 'Өніміміз Алматыдағы Magnum-да бар'],
      cap: 'Дүкендегі «Тараз Сдоба» сөресі',
      form: 'Көтерме өтінім',
      shop: 'Дүкен немесе желі',
      shopPh: 'Мысалы, «Абай көшесіндегі азық-түлік»',
      city: 'Қала',
      cityPh: 'Тараз',
      name: 'Атыңыз',
      namePh: 'Сізге қалай жүгінейік',
      phone: 'Телефон',
      what: 'Не қызықтырады',
      freq: 'Жеткізу жиілігі',
      freqs: ['Күн сайын', 'Аптасына 2–3 рет', 'Аптасына бір рет', 'Әзірге прайсты білу'],
      comment: 'Пікір',
      commentPh: 'Көлемі, нүкте мекенжайы, ыңғайлы уақыт',
      send: 'Өтінімді WhatsApp-қа жіберу',
      hint: 'Өтінім WhatsApp-та толтырылған күйде ашылады — «Жіберу» түймесін басу ғана қалады.',
      need: 'Дүкен атауын, атыңызды және телефонды толтырыңыз',
      msg: 'Сәлеметсіз бе! «Тараз Сдоба» сайтынан көтерме өтінім.\nДүкен: {shop}\nҚала: {city}\nАты: {name}\nТелефон: {phone}\nҚызықтырады: {cats}\nЖеткізу: {freq}\n{comment}',
    },
    about: {
      k: 'Біз туралы',
      t: '25 жылдан астам <em>пеш басында</em>',
      p: 'Цехымызда күн сайын бірнеше мың бөлке нан пісіріледі. Бұл — отбасылық іс: тәжірибе ұрпақтан ұрпаққа беріледі. Жаңа бағыт — тұтас дәнді «Зёрнышко» наны.',
      award: '<b>«Жылдың нан-тоқаш өнімдерін өндіру»</b> номинациясы — «Ел таңдауы» сыйлығы, 2025',
      facts: ['Табиғи ингредиенттер', 'Күн сайын жаңа піскен өнім', 'Қыпшақбаев к-сі, 18 — өз цехымыз', 'Тараз бен Алматы супермаркеттерінде'],
    },
    where: {
      k: 'Мекенжай',
      t: 'Таразда <em>екі дүкен</em>',
      map: '2ГИС-те бағыт',
      wa: 'WhatsApp-қа жазу',
    },
    shops: [['Қыпшақбаев к-сі, 18', 'Цех және фирмалық дүкен', 'shop1'], ['Балуан Шолақ к-сі, 106', 'Фирмалық дүкен', 'shop2']],
    cart: {
      open: 'Рәсімдеу',
      h: 'Сіздің тапсырысыңыз',
      total: 'Сомасы',
      ask: 'Сұрау бойынша бағаларды WhatsApp-та нақтылаймыз.',
      pick: 'Қай жерден аласыз',
      when: 'Қашан',
      whenPh: 'Ертең 9:00-ге',
      name: 'Аты',
      namePh: 'Сізге қалай жүгінейік',
      send: 'Тапсырысты WhatsApp-қа жіберу',
      n: '{n} дана',
      added: 'Себетке қосылды',
      empty: 'Себет бос',
      plus: '+ сұрау бойынша',
      msg: 'Сәлеметсіз бе! «Тараз Сдоба» сайтынан тапсырыс:\n{l}\nСомасы: {t}\nАламын: {s}\nҚашан: {w}\nАты: {n}',
    },
    foot: 'Сайт прототипі. Ассортимент, мекенжай мен фото — Instagram @taraz_sdoba парақшасынан; бағалар сұрау бойынша.',
  },
  en: {
    meta: { title: 'Taraz Sdoba — bakery in Taraz' },
    nav: { sub: 'bakery · Taraz', catalog: 'Catalogue', opt: 'For shops', about: 'About', where: 'Locations' },
    hero: {
      over: 'Bakery · Taraz · 25+ years',
      t: 'The bread Taraz has eaten <em>for 25+ years</em>',
      p: 'Our own bakery and a wide range of bread, cakes and pastries. Build your order here — it goes straight to our WhatsApp.',
      cta: 'Build an order',
      cta2: 'For shops',
    },
    stats: [['25+', 'years in business'], ['1000+', 'loaves a day'], ['#1', 'bakery producer of the year'], ['2', 'shops in Taraz']],
    ticker: ['Fresh bread every day', 'Cakes to order', 'We supply supermarkets', 'Pies and sweet buns', 'Sold at Magnum in Almaty'],
    cat: {
      k: 'Catalogue',
      t: 'Everything we bake — <em>on one page</em>',
      p: 'Pick a category, add to cart and send the order to WhatsApp. Collect it at any of our shops.',
      cats: { bread: 'Bread', cake: 'Cakes & pastries', pie: 'Pies & buns', bake: 'Cookies & more' },
      ask: 'price on request',
      add: 'Add',
      note: 'Only the pakhlava price is taken from a price tag. We’ll add the rest from your price list.',
    },
    opt: {
      k: 'For shops and supermarkets',
      t: 'We’ll put our bread <em>on your shelves</em>',
      p: 'We already supply supermarkets and shops in Taraz and Almaty. Send a request and our manager will share the wholesale price list and delivery terms.',
      pluses: ['Our own production in Taraz', 'Bread, cakes, pies, pastries — one supplier', 'Branded packaging', 'Already sold at Magnum in Almaty'],
      cap: 'A Taraz Sdoba shelf in a store',
      form: 'Wholesale request',
      shop: 'Shop or chain',
      shopPh: 'e.g. “Grocery on Abay St”',
      city: 'City',
      cityPh: 'Taraz',
      name: 'Your name',
      namePh: 'How should we call you',
      phone: 'Phone',
      what: 'Interested in',
      freq: 'Delivery frequency',
      freqs: ['Every day', '2–3 times a week', 'Once a week', 'Just the price list for now'],
      comment: 'Comment',
      commentPh: 'Volume, store address, best time',
      send: 'Send request via WhatsApp',
      hint: 'WhatsApp opens with the request filled in — just press Send.',
      need: 'Please fill in shop, name and phone',
      msg: 'Hello! Wholesale request from the Taraz Sdoba website.\nShop: {shop}\nCity: {city}\nName: {name}\nPhone: {phone}\nInterested in: {cats}\nDeliveries: {freq}\n{comment}',
    },
    about: {
      k: 'About',
      t: '25+ years <em>by the oven</em>',
      p: 'Every day our bakery mixes dough and bakes several thousand loaves. It’s a family business, passed down through generations. Our newest line is “Zernyshko” whole-grain bread.',
      award: '<b>“Bakery Producer of the Year”</b> nomination — “Choice of the Country” award, 2025',
      facts: ['Natural ingredients', 'Baked fresh every day', 'Own bakery at 18 Kypshakbayev St', 'On supermarket shelves in Taraz and Almaty'],
    },
    where: {
      k: 'Locations',
      t: 'Two shops <em>in Taraz</em>',
      map: 'Route in 2GIS',
      wa: 'Message on WhatsApp',
    },
    shops: [['18 Kypshakbayev St', 'Bakery and shop', 'shop1'], ['106 Baluan Sholak St', 'Shop', 'shop2']],
    cart: {
      open: 'Checkout',
      h: 'Your order',
      total: 'Total',
      ask: 'We’ll confirm “on request” prices in WhatsApp.',
      pick: 'Pick-up at',
      when: 'When',
      whenPh: 'Tomorrow by 9:00',
      name: 'Name',
      namePh: 'How should we call you',
      send: 'Send order to WhatsApp',
      n: '{n} pcs',
      added: 'Added to cart',
      empty: 'Cart is empty',
      plus: '+ on request',
      msg: 'Hello! Order from the Taraz Sdoba website:\n{l}\nTotal: {t}\nPick-up: {s}\nWhen: {w}\nName: {n}',
    },
    foot: 'Website prototype. Range, addresses and photos are from Instagram @taraz_sdoba; prices on request unless shown.',
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'Тараз Сдоба');
const t = i18n.t;
const L = () => ({ ru: 4, kz: 5, en: 6 })[i18n.lang] || 4;
const byId = (id) => P.find((p) => p[0] === id);
const cart = store('taraz-cart');
const st = { cat: 'bread' };
const optCats = new Set();
const openWA = (text) => window.open(wa(WA, text), '_blank', 'noopener');
const price = (p) => (p[3] ? money(p[3]) : t('cat.ask'));

function drawStats() {
  $('#stats').innerHTML = t('stats').map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
  const one = t('ticker').map((x) => `<span>${x}</span><i>✦</i>`).join('');
  $('#ticker').innerHTML = one + one;
}

function drawTabs() {
  $('#tabs').innerHTML = CATS.map((c) => `<button type="button" role="tab" data-cat="${c}" aria-selected="${c === st.cat}" class="${c === st.cat ? 'on' : ''}">${t('cat.cats.' + c)}</button>`).join('');
}

function qtyCtl(id) {
  const q = cart.get()[id] || 0;
  return q
    ? `<div class="qty"><button type="button" data-dec="${id}" aria-label="−">−</button><b>${q}</b><button type="button" data-inc="${id}" aria-label="+">+</button></div>`
    : `<button type="button" class="btn btn-red add" data-inc="${id}">+ ${t('cat.add')}</button>`;
}

function drawGrid() {
  $('#grid').innerHTML = P.filter((p) => p[1] === st.cat)
    .map((p, i) => `<article class="card" style="--i:${i}">
      <div class="pic"><img src="${IMG(p[2])}" alt="${p[L()]}" loading="lazy" /></div>
      <div class="card-in"><h3>${p[L()]}</h3>
      <div class="card-b"><span class="${p[3] ? 'pr' : 'pr ask'}">${price(p)}</span>${qtyCtl(p[0])}</div></div>
    </article>`)
    .join('');
}

function drawOpt() {
  $('#pluses').innerHTML = t('opt.pluses').map((x) => `<li>${x}</li>`).join('');
  $('#optCats').innerHTML = CATS.map((c) => `<button type="button" class="chip${optCats.has(c) ? ' on' : ''}" data-oc="${c}" aria-pressed="${optCats.has(c)}">${t('cat.cats.' + c)}</button>`).join('');
  const f = $('#optFreq');
  const v = f.selectedIndex;
  f.innerHTML = t('opt.freqs').map((x) => `<option>${x}</option>`).join('');
  if (v > 0) f.selectedIndex = v;
}

function drawAbout() {
  $('#facts').innerHTML = t('about.facts').map((x) => `<li>${x}</li>`).join('');
}

function drawShops() {
  $('#shops').innerHTML = t('shops')
    .map(([addr, kind, img]) => `<article class="shop rv">
      <img src="${IMG(img)}" alt="" loading="lazy" />
      <div><h3>${addr}</h3><p>${kind}</p>
      <a class="btn btn-line" href="https://2gis.kz/taraz/search/${encodeURIComponent('Тараз Сдоба ' + dict.ru.shops[img === 'shop1' ? 0 : 1][0])}" target="_blank" rel="noopener">${t('where.map')}</a></div>
    </article>`)
    .join('');
  $('#waLink').href = wa(WA);
  const s = $('#cShop');
  const v = s.selectedIndex;
  s.innerHTML = t('shops').map(([a]) => `<option>${a}</option>`).join('');
  if (v > 0) s.selectedIndex = v;
}

function drawGal() {
  const one = GAL.map((g) => `<img src="${IMG(g)}" alt="" loading="lazy" />`).join('');
  $('#gal').innerHTML = one + one;
}

function totals() {
  const items = Object.entries(cart.get()).map(([id, q]) => [byId(id), q]).filter(([p]) => p);
  const sum = items.reduce((a, [p, q]) => a + p[3] * q, 0);
  const ask = items.some(([p]) => !p[3]);
  const txt = sum ? money(sum) + (ask ? ' ' + t('cart.plus') : '') : t('cat.ask');
  return { items, n: items.reduce((a, [, q]) => a + q, 0), txt, ask };
}

function drawCart() {
  const { items, n, txt, ask } = totals();
  $('#cartN').textContent = n;
  $('#bar').hidden = !n;
  document.body.classList.toggle('has-bar', n > 0);
  $('#bCount').textContent = fill(t('cart.n'), { n });
  $('#bSum').textContent = txt;
  $('#cTotal').textContent = txt;
  $('#cAsk').hidden = !ask;
  $('#cList').innerHTML = items.length
    ? items.map(([p, q]) => `<li><img src="${IMG(p[2])}" alt="" /><span>${p[L()]}<small>${price(p)}</small></span>${qtyCtl(p[0])}</li>`).join('')
    : `<li class="none">${t('cart.empty')}</li>`;
}

function drawAll() {
  drawStats();
  drawTabs();
  drawGrid();
  drawOpt();
  drawAbout();
  drawShops();
  drawCart();
  reveal();
}

document.addEventListener('click', (e) => {
  const inc = e.target.closest('[data-inc]');
  const dec = e.target.closest('[data-dec]');
  if (inc || dec) {
    const id = (inc || dec).dataset.inc || (inc || dec).dataset.dec;
    const was = cart.get()[id] || 0;
    cart.add(id, inc ? 1 : -1);
    if (inc && !was) {
      toast(t('cart.added'));
      $('#cartBtn').classList.remove('bump');
      void $('#cartBtn').offsetWidth;
      $('#cartBtn').classList.add('bump');
    }
    drawGrid();
    drawCart();
    return;
  }
  const tab = e.target.closest('[data-cat]');
  if (tab) {
    st.cat = tab.dataset.cat;
    drawTabs();
    drawGrid();
    return;
  }
  const oc = e.target.closest('[data-oc]');
  if (oc) {
    const c = oc.dataset.oc;
    if (optCats.has(c)) optCats.delete(c);
    else optCats.add(c);
    drawOpt();
  }
});

const sheet = $('#sheet');
$('#cartBtn').addEventListener('click', () => sheet.showModal());
$('#bOpen').addEventListener('click', () => sheet.showModal());
$('#cClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => e.target === sheet && sheet.close());
$('#cSend').addEventListener('click', () => {
  const { items, txt } = totals();
  if (!items.length) return toast(t('cart.empty'));
  const l = items.map(([p, q]) => `• ${p[L()]} × ${q}${p[3] ? ` — ${money(p[3] * q)}` : ''}`).join('\n');
  openWA(fill(t('cart.msg'), { l, t: txt, s: $('#cShop').value, w: $('#cWhen').value.trim() || '—', n: $('#cName').value.trim() || '—' }));
});

$('#optForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = new FormData(e.target);
  const v = (k) => String(f.get(k) || '').trim();
  if (!v('shop') || !v('name') || v('phone').replace(/\D/g, '').length < 10) {
    toast(t('opt.need'));
    return;
  }
  openWA(fill(t('opt.msg'), {
    shop: v('shop'),
    city: v('city') || '—',
    name: v('name'),
    phone: v('phone'),
    cats: optCats.size ? [...optCats].map((c) => t('cat.cats.' + c)).join(', ') : '—',
    freq: $('#optFreq').value,
    comment: v('comment'),
  }).trim());
});

drawGal();
i18n.on(drawAll);
i18n.apply();
