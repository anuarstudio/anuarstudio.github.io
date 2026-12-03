import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const IMG = (n) => `../../media/tobe/${n}.webp`;
const MI = (n) => `../../media/tobe/menu/${n}.webp`;
const fmt = (n) => n.toLocaleString('ru-RU').replace(/ /g, ' ') + ' ₸';

// ======================= тексты =======================
const T = {
  ru: {
    meta: { title: 'ТӨБЕ Burger — бургерная на Левом берегу, Астана' },
    nav: { menu: 'Меню', combo: 'Комбо', build: 'Собрать', about: 'О нас', contacts: 'Контакты' },
    hero: { t: 'Бургер, собранный<br>на совесть.', cta: 'Смотреть меню', cta2: 'Собрать свой', f1a: '40 мин', f1b: 'доставка по Астане', f2a: '180 г', f2b: 'говядины в котлете', f3a: 'до 02:00', f3b: 'каждый день' },
    tk: ['Левый берег', 'Доставка 40 минут', 'Говядина 180 г', 'Своя бриошь', 'Открыто до 02:00'],
    ex: { t: '7 слоёв.<br><em>Ни одного лишнего.</em>' },
    lb: { bunTop: ['Бриошь', 'печём сами, с кунжутом'], pickles: ['Огурчики', 'хрустят'], onion: ['Красный лук', 'сладкий, не злой'], tomato: ['Томаты', 'режем утром'], lettuce: ['Айсберг', 'ледяной хруст'], patty: ['Говядина 180 г', '+ тающий чеддер'], bunBottom: ['Бриошь', 'обжарена на масле'] },
    b: { k: 'Конструктор', t: 'Собери <em>свой</em>', add: 'В корзину', name: 'Свой бургер', no: 'без', items: { patty2: 'Двойная котлета', lettuce: 'Салат', tomato: 'Томаты', onion: 'Лук', pickles: 'Огурцы' } },
    menu: { k: 'Меню', t: 'Что <em>берём?</em>', tabs: { burgers: 'Бургеры', sides: 'Закуски', drinks: 'Напитки' }, add: 'Добавить', added: 'Добавлено', g: 'г', ml: 'мл', pcs: 'шт' },
    combo: { k: 'Выгоднее вместе', t: 'Комбо <em>дня</em>', left: 'ещё', add: 'Взять комбо' },
    rev: { k: 'Гости говорят', t: 'Нас <em>советуют</em>', note: 'Примеры отзывов для прототипа' },
    about: { k: 'О нас', t: 'Маленькая кухня, <em>большой</em> бургер', p: 'ТӨБЕ — бургерная на Левом берегу. Котлеты жарим на открытом огне, бриошь печём каждое утро, соусы варим сами. «Төбе» значит «вершина» — так мы и готовим: без компромиссов.', min: 'мин', n1: 'свежей говядины в каждой котлете', n2: 'среднее время доставки', n3: 'заморозки — только охлаждённое мясо' },
    ct: { k: 'Контакты', t: 'Заходи <em>в гости</em>', addrL: 'Адрес', addr: 'Астана, Левый берег, ул. Сыганак, 10 (пример)', hoursL: 'Часы', hours: 'Каждый день 11:00 – 02:00<br>Кухня до 01:30', delivL: 'Доставка', deliv: 'По всей Астане, бесплатно от 7 000 ₸', wa: 'Написать в WhatsApp', route: 'Маршрут в 2ГИС' },
    cart: { t: 'Корзина', empty: 'Пока пусто. Добавьте что-нибудь вкусное 🍔', name: 'Ваше имя', addr: 'Адрес доставки', deliv: 'Доставка', total: 'Итого', send: 'Оформить в WhatsApp', free: 'Доставка бесплатно!', left: 'До бесплатной доставки: {n}', added: 'добавлено в корзину', freeW: 'бесплатно' },
    districts: ['Есиль', 'Алматинский', 'Сарыарка', 'Байконыр', 'Нура'],
    msg: { hi: 'Здравствуйте! Хочу заказать в ТӨБЕ Burger:', d: 'Район', a: 'Адрес', n: 'Имя', s: 'Итого' },
    foot: 'ТӨБЕ Burger · Астана · концепт сайта бургерной',
  },
  kz: {
    meta: { title: 'ТӨБЕ Burger — Сол жағалаудағы бургерхана, Астана' },
    nav: { menu: 'Мәзір', combo: 'Комбо', build: 'Жинау', about: 'Біз туралы', contacts: 'Байланыс' },
    hero: { t: 'Адал жиналған<br>бургер.', cta: 'Мәзірді көру', cta2: 'Өзіңдікін жина', f1a: '40 мин', f1b: 'Астана бойынша жеткізу', f2a: '180 г', f2b: 'котлеттегі сиыр еті', f3a: '02:00-ге дейін', f3b: 'күн сайын' },
    tk: ['Сол жағалау', '40 минутта жеткізу', 'Сиыр еті 180 г', 'Өз бриошіміз', '02:00-ге дейін ашық'],
    ex: { t: '7 қабат.<br><em>Біреуі де артық емес.</em>' },
    lb: { bunTop: ['Бриошь', 'өзіміз пісіреміз, кунжутпен'], pickles: ['Қияр', 'қытырлақ'], onion: ['Қызыл пияз', 'тәтті, ащы емес'], tomato: ['Қызанақ', 'таңертең туралған'], lettuce: ['Айсберг', 'мұздай балғын'], patty: ['Сиыр еті 180 г', '+ еріген чеддер'], bunBottom: ['Бриошь', 'майға қуырылған'] },
    b: { k: 'Конструктор', t: 'Өзіңдікін <em>жина</em>', add: 'Себетке', name: 'Өз бургерім', no: 'жоқ', items: { patty2: 'Қос котлета', lettuce: 'Салат', tomato: 'Қызанақ', onion: 'Пияз', pickles: 'Қияр' } },
    menu: { k: 'Мәзір', t: 'Не <em>аламыз?</em>', tabs: { burgers: 'Бургерлер', sides: 'Тағамдар', drinks: 'Сусындар' }, add: 'Қосу', added: 'Қосылды', g: 'г', ml: 'мл', pcs: 'дана' },
    combo: { k: 'Бірге тиімдірек', t: 'Күн <em>комбосы</em>', left: 'қалды', add: 'Комбо алу' },
    rev: { k: 'Қонақтар пікірі', t: 'Бізді <em>ұсынады</em>', note: 'Прототипке арналған пікір үлгілері' },
    about: { k: 'Біз туралы', t: 'Шағын ас үй, <em>үлкен</em> бургер', p: 'ТӨБЕ — Сол жағалаудағы бургерхана. Котлетті ашық отта қуырамыз, бриошьті күнде таңертең пісіреміз, тұздықтарды өзіміз дайындаймыз. «Төбе» — шың деген сөз: біз де солай, мәмілесіз дайындаймыз.', min: 'мин', n1: 'әр котлеттегі балғын сиыр еті', n2: 'орташа жеткізу уақыты', n3: 'мұздатылған ет жоқ — тек салқындатылған' },
    ct: { k: 'Байланыс', t: 'Қонаққа <em>кел</em>', addrL: 'Мекенжай', addr: 'Астана, Сол жағалау, Сығанақ к-сі, 10 (үлгі)', hoursL: 'Уақыты', hours: 'Күн сайын 11:00 – 02:00<br>Ас үй 01:30-ға дейін', delivL: 'Жеткізу', deliv: 'Бүкіл Астана бойынша, 7 000 ₸-ден тегін', wa: 'WhatsApp-қа жазу', route: '2ГИС-те бағыт' },
    cart: { t: 'Себет', empty: 'Әзірге бос. Дәмді бірдеңе қосыңыз 🍔', name: 'Атыңыз', addr: 'Жеткізу мекенжайы', deliv: 'Жеткізу', total: 'Барлығы', send: 'WhatsApp арқылы рәсімдеу', free: 'Жеткізу тегін!', left: 'Тегін жеткізуге дейін: {n}', added: 'себетке қосылды', freeW: 'тегін' },
    districts: ['Есіл', 'Алматы', 'Сарыарқа', 'Байқоңыр', 'Нұра'],
    msg: { hi: 'Сәлеметсіз бе! ТӨБЕ Burger-ге тапсырыс бергім келеді:', d: 'Аудан', a: 'Мекенжай', n: 'Атым', s: 'Барлығы' },
    foot: 'ТӨБЕ Burger · Астана · бургерхана сайтының концепті',
  },
  en: {
    meta: { title: 'TÖBE Burger — burger joint on the Left Bank, Astana' },
    nav: { menu: 'Menu', combo: 'Combos', build: 'Build', about: 'About', contacts: 'Contacts' },
    hero: { t: 'A burger built<br>the honest way.', cta: 'See the menu', cta2: 'Build yours', f1a: '40 min', f1b: 'delivery across Astana', f2a: '180 g', f2b: 'of beef in every patty', f3a: 'till 2 am', f3b: 'every day' },
    tk: ['Left Bank', '40-minute delivery', 'Beef 180 g', 'In-house brioche', 'Open till 2 am'],
    ex: { t: '7 layers.<br><em>Not one too many.</em>' },
    lb: { bunTop: ['Brioche', 'baked in-house, sesame'], pickles: ['Pickles', 'crunchy'], onion: ['Red onion', 'sweet, not sharp'], tomato: ['Tomatoes', 'sliced this morning'], lettuce: ['Iceberg', 'ice-cold crunch'], patty: ['Beef 180 g', '+ melting cheddar'], bunBottom: ['Brioche', 'butter-toasted'] },
    b: { k: 'Builder', t: 'Build <em>yours</em>', add: 'Add to cart', name: 'Custom burger', no: 'no', items: { patty2: 'Double patty', lettuce: 'Lettuce', tomato: 'Tomatoes', onion: 'Onion', pickles: 'Pickles' } },
    menu: { k: 'Menu', t: 'What are <em>we having?</em>', tabs: { burgers: 'Burgers', sides: 'Sides', drinks: 'Drinks' }, add: 'Add', added: 'Added', g: 'g', ml: 'ml', pcs: 'pcs' },
    combo: { k: 'Better together', t: 'Combo <em>of the day</em>', left: 'left', add: 'Get the combo' },
    rev: { k: 'Guests say', t: 'People <em>recommend us</em>', note: 'Sample reviews for the prototype' },
    about: { k: 'About', t: 'Small kitchen, <em>big</em> burger', p: 'TÖBE is a burger joint on the Left Bank. We grill patties over open fire, bake brioche every morning and make our own sauces. "Töbe" means "the top" in Kazakh — that is how we cook: no compromises.', min: 'min', n1: 'of fresh beef in every patty', n2: 'average delivery time', n3: 'frozen meat — chilled only' },
    ct: { k: 'Contacts', t: 'Come <em>say hi</em>', addrL: 'Address', addr: 'Astana, Left Bank, 10 Syganak St (sample)', hoursL: 'Hours', hours: 'Every day 11:00 – 02:00<br>Kitchen till 01:30', delivL: 'Delivery', deliv: 'All over Astana, free from 7 000 ₸', wa: 'Message on WhatsApp', route: 'Route in 2GIS' },
    cart: { t: 'Cart', empty: 'Empty for now. Add something tasty 🍔', name: 'Your name', addr: 'Delivery address', deliv: 'Delivery', total: 'Total', send: 'Order via WhatsApp', free: 'Free delivery!', left: 'Until free delivery: {n}', added: 'added to cart', freeW: 'free' },
    districts: ['Yesil', 'Almaty', 'Saryarka', 'Baikonur', 'Nura'],
    msg: { hi: 'Hello! I would like to order at TÖBE Burger:', d: 'District', a: 'Address', n: 'Name', s: 'Total' },
    foot: 'TÖBE Burger · Astana · burger joint website concept',
  },
};

// ======================= меню =======================
// n: [ru, kz, en], d: [ru, kz, en]
const MENU = [
  { id: 'classic', cat: 'burgers', img: 'classic', p: 2490, w: '290 г', badge: 'hit', n: ['Төбе Классик', 'Төбе Классик', 'Töbe Classic'], d: ['Говядина 180 г, чеддер, айсберг, томаты, огурцы, соус Төбе', 'Сиыр еті 180 г, чеддер, айсберг, қызанақ, қияр, Төбе тұздығы', 'Beef 180 g, cheddar, iceberg, tomato, pickles, Töbe sauce'] },
  { id: 'double', cat: 'burgers', img: 'double', p: 3690, w: '420 г', n: ['Дабл Төбе', 'Дабл Төбе', 'Double Töbe'], d: ['Две котлеты, двойной чеддер, лук, огурцы — для голодных', 'Екі котлета, қос чеддер, пияз, қияр — аш адамдарға', 'Two patties, double cheddar, onion, pickles — for the hungry'] },
  { id: 'spicy', cat: 'burgers', img: 'spicy', p: 2790, w: '300 г', badge: 'hot', n: ['Спайси Дала', 'Спайси Дала', 'Spicy Dala'], d: ['Халапеньо, перечный сыр, острый соус чили — жжёт по-честному', 'Халапеньо, бұрышты ірімшік, ащы чили тұздығы', 'Jalapeños, pepper jack, red chili sauce — honest heat'] },
  { id: 'bbq', cat: 'burgers', img: 'bbq', p: 3290, w: '360 г', n: ['BBQ Бекон', 'BBQ Бекон', 'BBQ Bacon'], d: ['Хрустящий бекон, луковые кольца, дымный соус BBQ', 'Қытырлақ бекон, пияз сақиналары, BBQ тұздығы', 'Crispy bacon, onion rings, smoky BBQ sauce'] },
  { id: 'chicken', cat: 'burgers', img: 'chicken', p: 2290, w: '280 г', n: ['Криспи Чикен', 'Криспи Чикен', 'Crispy Chicken'], d: ['Хрустящее куриное филе, коул-слоу, медово-горчичный соус', 'Қытырлақ тауық еті, коул-слоу, бал-қыша тұздығы', 'Crispy chicken fillet, coleslaw, honey mustard'] },
  { id: 'mushroom', cat: 'burgers', img: 'mushroom', p: 2990, w: '320 г', badge: 'new', n: ['Грибной Свисс', 'Саңырауқұлақ Свисс', 'Mushroom Swiss'], d: ['Жареные шампиньоны, швейцарский сыр, трюфельный майонез', 'Қуырылған шампиньон, швейцар ірімшігі, трюфель майонезі', 'Sautéed mushrooms, Swiss cheese, truffle mayo'] },
  { id: 'fries', cat: 'sides', img: 'fries', p: 990, w: '150 г', badge: 'hit', n: ['Картофель фри', 'Фри картобы', 'French fries'], d: ['Хрустящий снаружи, мягкий внутри, с морской солью', 'Сырты қытырлақ, іші жұмсақ, теңіз тұзымен', 'Crispy outside, fluffy inside, sea salt'] },
  { id: 'rings', cat: 'sides', img: 'rings', p: 1190, w: '160 г', n: ['Луковые кольца', 'Пияз сақиналары', 'Onion rings'], d: ['В пивном кляре, с соусом ранч', 'Сыра қамырында, ранч тұздығымен', 'Beer-battered, with ranch dip'] },
  { id: 'nuggets', cat: 'sides', img: 'nuggets', p: 1490, w: '9 шт', n: ['Наггетсы', 'Наггетс', 'Nuggets'], d: ['Куриное филе в панировке, сырный соус', 'Панировкадағы тауық еті, ірімшік тұздығы', 'Breaded chicken fillet, cheese dip'] },
  { id: 'cola', cat: 'drinks', img: 'cola', p: 690, w: '500 мл', n: ['Кола со льдом', 'Мұзды кола', 'Cola on ice'], d: ['Классика к любому бургеру', 'Кез келген бургерге классика', 'The classic with any burger'] },
  { id: 'shake', cat: 'drinks', img: 'shake', p: 1490, w: '400 мл', badge: 'new', n: ['Шоколадный шейк', 'Шоколад шейк', 'Chocolate shake'], d: ['Густой, со взбитыми сливками', 'Қою, кілегеймен', 'Thick, with whipped cream'] },
  { id: 'ayran', cat: 'drinks', img: 'ayran', p: 590, w: '400 мл', n: ['Айран', 'Айран', 'Ayran'], d: ['Холодный, домашний — лучший друг острого бургера', 'Салқын, үй айраны — ащы бургердің досы', 'Ice-cold homemade — best friend of a spicy burger'] },
];
const BADGE = { hit: ['Хит', 'Хит', 'Hit'], hot: ['Острый', 'Ащы', 'Spicy'], new: ['Новинка', 'Жаңа', 'New'] };
const COMBOS = [
  { id: 'combo1', imgs: ['fries', 'classic', 'cola'], p: 3590, old: 4170, n: ['Комбо «Төбе»', '«Төбе» комбосы', 'Töbe combo'], d: ['Төбе Классик + картофель фри + кола 0,5. Идеальный обед на Левом берегу.', 'Төбе Классик + фри + кола 0,5. Сол жағалаудағы тамаша түскі ас.', 'Töbe Classic + fries + cola 0.5. The perfect Left Bank lunch.'] },
  { id: 'family', imgs: ['nuggets', 'double', 'chicken'], p: 12990, old: 15460, n: ['Семейный сет', 'Отбасылық сет', 'Family set'], d: ['2 Классика, Дабл, 2 Чикена, 2 фри, наггетсы и 4 напитка. На всю семью.', '2 Классик, Дабл, 2 Чикен, 2 фри, наггетс және 4 сусын. Бүкіл отбасыға.', '2 Classics, Double, 2 Chickens, 2 fries, nuggets and 4 drinks. For the whole family.'], alt: true },
];
const REVIEWS = {
  ru: [['Айгерим', 'Есиль', 'Брали Дабл на двоих — не осилили. Котлета реально сочная, бриошь мягкая. Доставили за 35 минут.'], ['Данияр', 'Алматинский', 'Спайси Дала — огонь в прямом смысле. Айран к нему — гениально.'], ['Мария', 'Нура', 'Семейный сет на выходных — дети в восторге от наггетсов, мы от BBQ Бекона.'], ['Ержан', 'Сарыарка', 'Собрал свой бургер на сайте без лука — привезли ровно как заказал. Удобно.'], ['Алина', 'Есиль', 'Лучшая картошка фри в городе, без шуток. Хрустит даже после доставки.']],
  kz: [['Айгерім', 'Есіл', 'Екеуміз Дабл алдық — жей алмадық. Котлетасы шырынды, бриошы жұмсақ. 35 минутта жеткізді.'], ['Данияр', 'Алматы', 'Спайси Дала — нағыз от. Қасына айран — керемет шешім.'], ['Мария', 'Нұра', 'Демалыста отбасылық сет алдық — балалар наггетске риза, біз BBQ Беконға.'], ['Ержан', 'Сарыарқа', 'Сайтта пиязсыз өз бургерімді жинадым — дәл солай әкелді. Ыңғайлы.'], ['Алина', 'Есіл', 'Қаладағы ең дәмді фри, шын айтам. Жеткізгеннен кейін де қытырлақ.']],
  en: [['Aigerim', 'Yesil', 'We shared a Double — could not finish it. Juicy patty, soft brioche. Delivered in 35 minutes.'], ['Daniyar', 'Almaty', 'Spicy Dala is literally fire. Ayran with it — genius.'], ['Maria', 'Nura', 'Family set on the weekend — kids loved the nuggets, we loved the BBQ Bacon.'], ['Yerzhan', 'Saryarka', 'Built my own burger without onion on the site — got exactly that. Convenient.'], ['Alina', 'Yesil', 'Best fries in town, no joke. Still crunchy after delivery.']],
};
const AVC = ['#d8291c', '#f2b21b', '#2b5d7a', '#151210', '#6b8f3a'];
const LI = { ru: 0, kz: 1, en: 2 };

// ======================= новые блоки: акции, заказ, упаковка, карточка блюда =======================
const X = {
  ru: {
    promo: { lk: 'Будни · 12:00–16:00', lt: 'Бизнес-<em>ланч</em>', ld: 'Төбе Классик + картофель фри + айран. Успел в обед — заплатил меньше.', ladd: '+ Взять ланч', on: 'Действует · ещё {t}', off: 'В будни с 12:00 до 16:00', sk: 'Карта гостя', st: '7-й бургер — <em>в подарок</em>', s0: 'Каждый бургер — штамп. Собери 6, седьмой за наш счёт.', sN: 'Бургеров в корзине: {n}. До подарка ещё {k}.', sFull: 'Следующий бургер — в подарок! 🎉', ck: 'Первый заказ', ct: '−15% <em>по промокоду</em>', cd: 'Нажми — код скопируется и сразу применится в корзине.', copy: 'Скопировать', copied: 'Промокод TOBE15 применён: −15%' },
    order: { k: 'Как заказать', t: 'Заказ <em>за 2 минуты</em>', s1: 'Собери корзину', s1d: 'Бургеры, допы, комбо — прямо на сайте, без регистрации.', s2: 'Нажми «Оформить»', s2d: 'Заказ улетает в WhatsApp готовым списком — ничего не надо печатать.', s3: 'Бот подтвердит', s3d: 'Пришлёт сумму, способ оплаты и время, когда приедет курьер.', replay: '▶ Показать ещё раз', kt: 'Новый заказ на кухне', bot: 'бот · онлайн', b1: 'Заказ №{n} принят ✅\nСумма: {s}\nУже готовим 🔥', b2: 'Как удобнее оплатить?', pay1: 'Kaspi', pay2: 'Наличными', b3: 'Оплата получена 🙌\nКурьер будет в {t} 🛵', sample: ['Төбе Классик × 2', 'Картофель фри × 1', 'Айран × 2'] },
    sheet: { with: 'Часто берут вместе', extra: 'Добавить', remove: 'Убрать', sauce: 'Соус', size: 'Объём', add: 'В корзину · {s}' },
    brand: { k: 'Фирменный стиль', t: 'Упаковка, которую <em>фоткают</em>', p: 'Пакет, стакан, коробка и наклейка в одном стиле — ТӨБЕ узнают в сторис раньше, чем увидят логотип.', bag: 'Крафт-пакет', cup: 'Стакан 0,5 л', box: 'Коробка для бургера', sticker: 'Наклейка-пломба' },
    open: { on: 'Открыто до 02:00', off: 'Закрыто · откроемся в 11:00', eta: 'доставка ~{n} мин' },
    cartX: { promo: 'Промокод', apply: 'ОК', disc: 'Скидка −15%', bar: 'Корзина', bad: 'Такого промокода нет', eta: '🛵 Привезём примерно через {n} мин', etaOff: '🌙 Сейчас закрыто — привезём к открытию, к 11:30', lunchOff: 'Ланч доступен в будни с 12:00 до 16:00' },
    ctX: { aggr: 'Мы также есть в', aggrN: 'На сайте дешевле: без наценки агрегатора.' },
    footCase: 'Кейс: как сделан этот сайт →',
  },
  kz: {
    promo: { lk: 'Жұмыс күндері · 12:00–16:00', lt: 'Бизнес-<em>ланч</em>', ld: 'Төбе Классик + фри + айран. Түскі асқа үлгерсең — арзанырақ.', ladd: '+ Ланч алу', on: 'Жүріп жатыр · {t} қалды', off: 'Жұмыс күндері 12:00–16:00', sk: 'Қонақ картасы', st: '7-ші бургер — <em>сыйлық</em>', s0: 'Әр бургер — бір мөр. 6 жина, жетіншісі біздің есебімізден.', sN: 'Себетте бургер: {n}. Сыйлыққа дейін тағы {k}.', sFull: 'Келесі бургер — сыйлық! 🎉', ck: 'Алғашқы тапсырыс', ct: '−15% <em>промокодпен</em>', cd: 'Бас — код көшіріледі де, себетте бірден қолданылады.', copy: 'Көшіру', copied: 'TOBE15 промокоды қолданылды: −15%' },
    order: { k: 'Қалай тапсырыс беру', t: 'Тапсырыс <em>2 минутта</em>', s1: 'Себетті жина', s1d: 'Бургер, қосымшалар, комбо — бәрі сайтта, тіркелусіз.', s2: '«Рәсімдеу» бас', s2d: 'Тапсырыс WhatsApp-қа дайын тізіммен кетеді.', s3: 'Бот растайды', s3d: 'Соманы, төлем тәсілін және курьердің уақытын жібереді.', replay: '▶ Тағы көрсету', kt: 'Ас үйге жаңа тапсырыс', bot: 'бот · онлайн', b1: '№{n} тапсырыс қабылданды ✅\nСома: {s}\nДайындап жатырмыз 🔥', b2: 'Қалай төлейсіз?', pay1: 'Kaspi', pay2: 'Қолма-қол', b3: 'Төлем түсті 🙌\nКурьер {t}-де келеді 🛵', sample: ['Төбе Классик × 2', 'Фри × 1', 'Айран × 2'] },
    sheet: { with: 'Бірге жиі алады', extra: 'Қосу', remove: 'Алып тастау', sauce: 'Тұздық', size: 'Көлемі', add: 'Себетке · {s}' },
    brand: { k: 'Фирмалық стиль', t: 'Суретке түсіретін <em>қаптама</em>', p: 'Пакет, стақан, қорап және жапсырма бір стильде — ТӨБЕ-ні стористен логотипсіз-ақ таниды.', bag: 'Крафт пакет', cup: 'Стақан 0,5 л', box: 'Бургер қорабы', sticker: 'Жапсырма-пломба' },
    open: { on: '02:00-ге дейін ашық', off: 'Жабық · 11:00-де ашамыз', eta: 'жеткізу ~{n} мин' },
    cartX: { promo: 'Промокод', apply: 'ОК', disc: 'Жеңілдік −15%', bar: 'Себет', bad: 'Мұндай промокод жоқ', eta: '🛵 Шамамен {n} минутта жеткіземіз', etaOff: '🌙 Қазір жабық — ашылғанда, 11:30-ға жеткіземіз', lunchOff: 'Ланч жұмыс күндері 12:00–16:00' },
    ctX: { aggr: 'Бізді мына жерден де табасыз', aggrN: 'Сайтта арзанырақ: агрегатор үстемесі жоқ.' },
    footCase: 'Кейс: сайт қалай жасалды →',
  },
  en: {
    promo: { lk: 'Weekdays · 12:00–16:00', lt: 'Business <em>lunch</em>', ld: 'Töbe Classic + fries + ayran. Make it by lunch — pay less.', ladd: '+ Get lunch', on: 'On now · {t} left', off: 'Weekdays 12:00 to 16:00', sk: 'Guest card', st: '7th burger <em>on us</em>', s0: 'Every burger is a stamp. Collect 6 — the 7th is free.', sN: 'Burgers in cart: {n}. {k} more to a free one.', sFull: 'Your next burger is free! 🎉', ck: 'First order', ct: '−15% <em>with a code</em>', cd: 'Tap — the code is copied and applied to your cart.', copy: 'Copy', copied: 'Code TOBE15 applied: −15%' },
    order: { k: 'How to order', t: 'Order <em>in 2 minutes</em>', s1: 'Fill your cart', s1d: 'Burgers, extras, combos — right on the site, no sign-up.', s2: 'Tap “Order”', s2d: 'Your order goes to WhatsApp as a ready list — nothing to type.', s3: 'The bot confirms', s3d: 'It sends the total, payment options and courier time.', replay: '▶ Play again', kt: 'New order in the kitchen', bot: 'bot · online', b1: 'Order #{n} accepted ✅\nTotal: {s}\nCooking now 🔥', b2: 'How would you like to pay?', pay1: 'Kaspi', pay2: 'Cash', b3: 'Payment received 🙌\nCourier arrives at {t} 🛵', sample: ['Töbe Classic × 2', 'French fries × 1', 'Ayran × 2'] },
    sheet: { with: 'Often ordered together', extra: 'Add', remove: 'Remove', sauce: 'Sauce', size: 'Size', add: 'Add to cart · {s}' },
    brand: { k: 'Brand identity', t: 'Packaging people <em>post</em>', p: 'Bag, cup, box and seal sticker in one style — people spot TÖBE in stories before they see the logo.', bag: 'Kraft bag', cup: 'Cup 0.5 L', box: 'Burger box', sticker: 'Seal sticker' },
    open: { on: 'Open till 02:00', off: 'Closed · opens at 11:00', eta: 'delivery ~{n} min' },
    cartX: { promo: 'Promo code', apply: 'OK', disc: 'Discount −15%', bar: 'Cart', bad: 'No such promo code', eta: '🛵 Delivery in about {n} min', etaOff: '🌙 Closed now — we will deliver at opening, by 11:30', lunchOff: 'Lunch is served weekdays 12:00–16:00' },
    ctX: { aggr: 'Also on', aggrN: 'Cheaper on our site: no aggregator markup.' },
    footCase: 'Case study: how this site was made →',
  },
};
for (const l in X) {
  const { cartX, ctX, ...rest } = X[l];
  Object.assign(T[l], rest);
  Object.assign(T[l].cart, cartX);
  Object.assign(T[l].ct, ctX);
}
T.ru.nav.combo = 'Акции';
T.kz.nav.combo = 'Акциялар';
T.en.nav.combo = 'Deals';
T.ru.msg.promo = T.kz.msg.promo = T.en.msg.promo = 'Promo: TOBE15 (−15%)';
const EXTRA = [{ id: 'lunch', img: 'classic', p: 2990, w: '', n: ['Бизнес-ланч', 'Бизнес-ланч', 'Business lunch'] }];
const MODS = {
  cheese: { p: 300, n: ['Ещё чеддер', 'Қосымша чеддер', 'Extra cheddar'] },
  bacon: { p: 450, n: ['Бекон', 'Бекон', 'Bacon'] },
  jal: { p: 200, n: ['Халапеньо', 'Халапеньо', 'Jalapeños'] },
  patty: { p: 1190, n: ['Ещё котлета', 'Қосымша котлета', 'Extra patty'] },
  noOnion: { p: 0, n: ['Без лука', 'Пиязсыз', 'No onion'] },
  noPick: { p: 0, n: ['Без огурцов', 'Қиярсыз', 'No pickles'] },
  noSauce: { p: 0, n: ['Без соуса', 'Тұздықсыз', 'No sauce'] },
  sTobe: { p: 0, n: ['Төбе', 'Төбе', 'Töbe'] },
  sBbq: { p: 0, n: ['Соус BBQ', 'BBQ тұздығы', 'BBQ sauce'] },
  sCheese: { p: 0, n: ['Сырный соус', 'Ірімшік тұздығы', 'Cheese sauce'] },
  sGarlic: { p: 0, n: ['Чесночный соус', 'Сарымсақ тұздығы', 'Garlic sauce'] },
  sMore: { p: 250, n: ['Ещё соус', 'Қосымша тұздық', 'Extra dip'] },
  std: { p: 0, n: ['Обычный', 'Қалыпты', 'Regular'] },
  big: { p: 300, n: ['Большой +200 мл', 'Үлкен +200 мл', 'Large +200 ml'] },
  noIce: { p: 0, n: ['Без льда', 'Мұзсыз', 'No ice'] },
};
const GROUPS = {
  burgers: [{ k: 'extra', ids: ['cheese', 'bacon', 'jal', 'patty'] }, { k: 'remove', ids: ['noOnion', 'noPick', 'noSauce'] }],
  sides: [{ k: 'sauce', radio: true, ids: ['sTobe', 'sBbq', 'sCheese', 'sGarlic'] }, { k: 'extra', ids: ['sMore'] }],
  drinks: [{ k: 'size', radio: true, ids: ['std', 'big'] }, { k: 'extra', ids: ['noIce'] }],
};
const UPSELL = { burgers: ['fries', 'cola', 'ayran', 'rings'], sides: ['cola', 'shake', 'classic'], drinks: ['fries', 'nuggets', 'classic'] };
// время в Астане (UTC+5), чтобы статус был честным у любого посетителя
const az = () => { const d = new Date(Date.now() + 5 * 36e5); return { h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds(), wd: d.getUTCDay(), d }; };
const isOpen = () => { const { h } = az(); return h >= 11 || h < 2; };
const etaMin = () => { const { h } = az(); return (h >= 12 && h < 14) || (h >= 19 && h < 21) ? 55 : h >= 23 || h < 2 ? 35 : 40; };
const lunchOn = () => { const { h, wd } = az(); return wd >= 1 && wd <= 5 && h >= 12 && h < 16; };
const hhmm = (d) => `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;

const i18n = createI18n(T);
protoBanner(i18n, 'ТӨБЕ Burger');
levelBar(i18n, 'tobe', 'premium');
const tt = () => T[i18n.lang];
const li = () => LI[i18n.lang];

// ======================= фото-слои главного бургера =======================
const META = {
  bunTop: { f: 'bun-top', x: 164, y: 30, w: 694, h: 284, c: 0.5 },
  pickles: { f: 'pickles', x: 186, y: 330, w: 661, h: 109, c: 0.42 },
  onion: { f: 'onion', x: 175, y: 448, w: 671, h: 146, c: 0.42 },
  tomato: { f: 'tomato', x: 172, y: 599, w: 682, h: 147, c: 0.38 },
  lettuce: { f: 'lettuce', x: 122, y: 742, w: 780, h: 214, c: 0.42 },
  patty: { f: 'patty', x: 169, y: 949, w: 691, h: 363, c: 0.12 },
  patty2: { f: 'patty', x: 169, y: 949, w: 691, h: 363, c: 0.12 },
  bunBottom: { f: 'bun-bottom', x: 168, y: 1301, w: 687, h: 204, c: 0.34 },
};
const STORY = ['bunBottom', 'patty', 'lettuce', 'tomato', 'onion', 'pickles', 'bunTop'];
const burger = $('#burger');
const shadow = document.createElement('div');
shadow.className = 'shadow';
burger.append(shadow);
const L = {};
['bunBottom', 'patty', 'patty2', 'lettuce', 'tomato', 'onion', 'pickles', 'bunTop'].forEach((id) => {
  const m = META[id];
  const img = new Image(m.w, m.h);
  img.src = IMG(m.f);
  img.alt = '';
  img.decoding = 'async';
  Object.assign(img.style, { left: m.x + 'px', top: m.y + 'px', opacity: 0 });
  burger.append(img);
  L[id] = { id, img, ...m, ay: m.y, dy: 0, ox: 0, r: 0, vis: false };
});
const LB = {};
STORY.forEach((id, i) => {
  const el = document.createElement('div');
  el.className = 'lb ' + (i % 2 ? 'l' : 'r');
  el.style.top = META[id].y + META[id].h * 0.32 + 'px';
  burger.append(el);
  LB[id] = el;
});

function assemble(ids) {
  let surface = 0;
  let top = 0;
  const pos = {};
  ids.forEach((id, i) => {
    const m = META[id];
    const y = i === 0 ? -m.h : surface - m.h;
    pos[id] = y;
    surface = y + m.c * m.h;
    top = Math.min(top, y);
  });
  const shift = 768 - top / 2;
  Object.keys(pos).forEach((id) => (pos[id] += shift));
  return { pos, h: -top };
}
const storyH = assemble(STORY).h;

// ---------- звук ----------
let actx = null;
let soundOn = false;
function blip(f1, f2, len, vol, type = 'sine', delay = 0) {
  if (!soundOn) return;
  actx ||= new AudioContext();
  const t = actx.currentTime + delay;
  const o = actx.createOscillator();
  const g = actx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f1, t);
  o.frequency.exponentialRampToValueAtTime(f2, t + len * 0.8);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(actx.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
const thud = () => blip(170, 52, 0.2, 0.28);
const pop = () => { blip(520, 880, 0.09, 0.12, 'triangle'); blip(880, 1320, 0.08, 0.08, 'triangle', 0.07); };
$('#snd').addEventListener('click', (e) => {
  soundOn = !soundOn;
  e.currentTarget.setAttribute('aria-pressed', soundOn);
  thud();
});

// ---------- сборка/разборка стопки ----------
let list = [];
function setList(ids, intro) {
  const added = ids.filter((id) => !list.includes(id));
  const removed = list.filter((id) => !ids.includes(id));
  const A = assemble(ids);
  removed.forEach((id, i) => {
    const l = L[id];
    const dir = i % 2 ? -1 : 1;
    gsap.to(l, { ox: dir * 1300, r: dir * 30, dy: -120, duration: 0.6, ease: 'power3.in', onComplete: () => !list.includes(id) && (l.vis = false) });
  });
  ids.forEach((id) => {
    const l = L[id];
    const k = intro ? ids.indexOf(id) : added.indexOf(id);
    if (added.includes(id)) {
      gsap.killTweensOf(l);
      Object.assign(l, { vis: true, ox: 0, ay: A.pos[id], dy: -1500 - k * 90, r: (k % 2 ? -1 : 1) * 10 });
      // падение с ускорением + маленький отскок: мягко, без «резинки»
      gsap
        .timeline({ delay: k * (intro ? 0.1 : 0.07) })
        .to(l, { dy: 0, r: 0, duration: 0.55, ease: 'power2.in', onComplete: thud })
        .to(l, { dy: -22, duration: 0.13, ease: 'power1.out' })
        .to(l, { dy: 0, duration: 0.16, ease: 'power1.in' });
    } else gsap.to(l, { ay: A.pos[id], duration: 0.6, ease: 'power3.out' });
  });
  list = [...ids];
}

// ---------- состояние сцены ----------
const st = { p: 0, s: 1, x: 0, y: 0, spin: 0 };
if (import.meta.env.DEV) window.__st = st;
const vw = () => innerWidth;
const vh = () => innerHeight;
const S = {
  hero: () => Math.min((vh() * (mobile ? 0.42 : 0.6)) / storyH, (vw() * (mobile ? 0.78 : 0.4)) / 1024),
  ex: () => Math.min((vh() * 0.86) / 1480, (vw() * (mobile ? 0.9 : 0.4)) / 1024),
  build: () => (mobile ? Math.min((vh() * 0.3) / storyH, (vw() * 0.62) / 1024) : Math.min((vh() * 0.6) / storyH, (vw() * 0.38) / 1024)),
};
const P = {
  heroY: () => (mobile ? -vh() * 0.08 : -vh() * 0.03),
  buildX: () => (mobile ? 0 : vw() * 0.21),
  buildY: () => (mobile ? -vh() * 0.3 : vh() * 0.02),
};
st.s = S.hero();
st.y = P.heroY();

let mx = 0, my = 0, tmx = 0, tmy = 0;
addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  tmx = e.clientX / vw() - 0.5;
  tmy = e.clientY / vh() - 0.5;
});

// ---------- плавный фон: цвет считается из положения секций ----------
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
let zones = [];
function measure() {
  zones = $$('[data-bg]').map((s) => {
    const r = s.getBoundingClientRect();
    return { a: r.top + scrollY, b: r.bottom + scrollY, c: hex(s.dataset.bg) };
  });
}
const smooth = (x) => x * x * (3 - 2 * x);
function bgAt(y) {
  const band = vh() * 0.45; // зона перетекания цветов
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    const n = zones[i + 1];
    if (y < z.b || !n) {
      if (n && y > z.b - band / 2) {
        const t = smooth(Math.min(1, (y - (z.b - band / 2)) / band));
        return z.c.map((v, k) => v + (n.c[k] - v) * t);
      }
      const pz = zones[i - 1];
      if (pz && y < z.a + band / 2) {
        const t = smooth(Math.max(0, (y - (z.a - band / 2)) / band));
        return pz.c.map((v, k) => v + (z.c[k] - v) * t);
      }
      return z.c;
    }
  }
  return zones[0]?.c || [216, 41, 28];
}
const nav = $('.nav');
const stage = $('#stage');
const clamp = (v) => Math.max(0, Math.min(1, v));
let t0 = performance.now();
let buildEnd = 1e9;

(function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  const dt = Math.min(0.05, (now - t0) / 1000 || 0);
  t0 = now;
  const t = now / 1000;
  // фон и цвет шапки
  const c = bgAt(scrollY + vh() * 0.5).map(Math.round);
  const bg = `rgb(${c})`;
  document.body.style.backgroundColor = bg;
  const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  nav.style.setProperty('--fg', lum > 0.62 ? '#151210' : '#fff3e0');
  nav.style.setProperty('--bgc', bg);
  nav.classList.toggle('solid', scrollY > vh() * 0.6);

  // бургер уезжает вверх вместе со страницей после конструктора
  const past = Math.max(0, scrollY - buildEnd);
  stage.style.transform = past ? `translate3d(0, ${-past}px, 0)` : '';
  if (past > vh() * 1.2) return;

  if (mobile) {
    tmx = Math.sin(t * 0.6) * 0.22;
    tmy = Math.cos(t * 0.45) * 0.12;
  }
  mx += (tmx - mx) * Math.min(1, dt * 4);
  my += (tmy - my) * Math.min(1, dt * 4);
  const p = st.p;
  const pe = Math.min(1, p);
  burger.style.transform = `translate3d(${st.x + mx * 40}px, ${st.y + my * 26}px, 0) perspective(2400px) rotateY(${mx * 14 + st.spin}deg) rotateX(${-my * 8}deg) scale(${st.s})`;
  const n = list.length;
  let bottomY = 0;
  list.forEach((id, i) => {
    const l = L[id];
    if (!l.vis) return;
    const depth = i - (n - 1) / 2;
    const y = l.ay + (l.y - l.ay) * pe + l.dy + Math.sin(t * 1.4 + i * 0.9) * 8 * pe - (p > 1 ? (p - 1) * depth * 60 : 0);
    const x = l.ox + mx * depth * (4 + 30 * pe);
    l.img.style.transform = `translate3d(${x}px, ${y - l.y}px, 0) rotate(${l.r + mx * depth * pe}deg)`;
    l.img.style.opacity = 1;
    if (id === 'bunBottom') bottomY = y + l.h;
  });
  Object.values(L).forEach((l) => {
    if (!l.vis) l.img.style.opacity = 0;
    else if (!list.includes(l.id)) l.img.style.transform = `translate3d(${l.ox}px, ${l.ay + l.dy - l.y}px, 0) rotate(${l.r}deg)`;
  });
  shadow.style.transform = `translate3d(${mx * -20}px, ${bottomY - 46}px, 0) scale(${1 - pe * 0.2})`;
  shadow.style.opacity = L.bunBottom.vis && L.bunBottom.dy > -40 ? 1 - pe * 0.5 : 0;
  STORY.forEach((id, i) => {
    const o = clamp((p - 0.55 - i * 0.05) / 0.25);
    LB[id].style.opacity = o;
    LB[id].style.transform = `translate3d(${(1 - o) * (i % 2 ? -40 : 40) + mx * (i - 3) * 26}px, ${Math.sin(t * 1.4 + i * 0.9) * 8}px, 0)`;
  });
})(t0);

// ======================= скролл =======================
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((x) => lenis.raf(x * 1000));
gsap.ticker.lagSmoothing(0);

const exH = mobile ? 2 : 2.6;
const endB = mobile ? 0.9 : 0.8;
gsap
  .timeline({ scrollTrigger: { trigger: '#explode', start: 'top bottom', endTrigger: '#build', end: mobile ? 'top 10%' : 'top 20%', scrub: 1, invalidateOnRefresh: true } })
  .fromTo(st, { p: 0, s: () => S.hero(), x: 0, y: () => P.heroY() }, { p: 1, s: () => S.ex(), x: 0, y: 0, ease: 'power2.inOut', duration: 1 }, 0)
  .to(st, { p: 1.12, spin: 12, ease: 'none', duration: exH - 1 }, 1)
  .to(st, { p: 0, spin: 0, s: () => S.build(), x: () => P.buildX(), y: () => P.buildY(), ease: 'power2.inOut', duration: endB }, exH);
let inBuild = false;
ScrollTrigger.create({
  trigger: '#build',
  start: 'top 35%',
  onEnter: () => { inBuild = true; setList(buildList()); },
  onLeaveBack: () => { inBuild = false; setList(STORY); },
});
gsap.to('.giant span', { yPercent: 28, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
// появление блоков
function reveal() {
  $$('.card, .cb, .pm, .steps li, .phone-wrap, .pack, .swatches, .rev-track, .nums div, .ct-list, .about-pics, .map').forEach((el) => {
    if (el.dataset.rvw) return;
    el.dataset.rvw = 1;
    gsap.from(el, { y: 50, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
}
function refresh() {
  // плашка корзины встаёт над полоской «Прототип», если та внизу экрана
  const pb = document.querySelector('.proto-bar');
  const r = pb && getComputedStyle(pb).display !== 'none' ? pb.getBoundingClientRect() : null;
  document.body.style.setProperty('--pb', r && r.top > vh() / 2 ? Math.ceil(vh() - r.top) + 'px' : '0px');
  ScrollTrigger.refresh();
  measure();
  const b = $('#build').getBoundingClientRect();
  buildEnd = b.bottom + scrollY - vh();
}
addEventListener('resize', () => requestAnimationFrame(refresh));

// ======================= конструктор =======================
const BP = { base: 2490, patty2: 1190, lettuce: 150, tomato: 200, onion: 100, pickles: 150 };
const cfg = { patty2: 0, lettuce: 1, tomato: 1, onion: 1, pickles: 1 };
const THUMB = { patty2: 'patty', lettuce: 'lettuce', tomato: 'tomato', onion: 'onion', pickles: 'pickles' };
function buildList() {
  const ids = ['bunBottom', 'patty'];
  if (cfg.patty2) ids.push('patty2');
  ['lettuce', 'tomato', 'onion', 'pickles'].forEach((id) => cfg[id] && ids.push(id));
  ids.push('bunTop');
  return ids;
}
const buildPrice = () => BP.base + cfg.patty2 * BP.patty2 - ['lettuce', 'tomato', 'onion', 'pickles'].reduce((s, k) => s + (cfg[k] ? 0 : BP[k]), 0);
function renderBuild() {
  const t = tt().b;
  $('#chips').innerHTML = Object.keys(cfg)
    .map((k) => `<button class="chip ${cfg[k] ? 'on' : ''}" data-k="${k}" type="button"><img src="${IMG(META[THUMB[k]].f)}" alt="" />${t.items[k]}<small>${k === 'patty2' ? '+' + BP[k] : cfg[k] ? '' : '−' + BP[k]}</small></button>`)
    .join('');
  $('#bTotal').textContent = fmt(buildPrice());
}
$('#chips').addEventListener('click', (e) => {
  const b = e.target.closest('.chip');
  if (!b) return;
  cfg[b.dataset.k] ^= 1;
  renderBuild();
  gsap.fromTo('#bTotal', { scale: 1.15 }, { scale: 1, duration: 0.45, ease: 'back.out(3)' });
  if (inBuild) setList(buildList());
});
$('#bAdd').addEventListener('click', (e) => {
  const key = 'b:' + Object.values(cfg).join('');
  addToCart(key, e.currentTarget, IMG('patty'));
});

// ======================= меню =======================
let tab = 'burgers';
function renderMenu() {
  const t = tt().menu;
  $('#tabs').innerHTML = Object.entries(t.tabs).map(([k, v]) => `<button type="button" data-t="${k}" class="${k === tab ? 'on' : ''}">${v}</button>`).join('');
  $('#grid').innerHTML = MENU.filter((m) => m.cat === tab)
    .map(
      (m) => `<article class="card" data-id="${m.id}">
      ${m.badge ? `<span class="badge ${m.badge === 'hot' ? 'hot' : ''}">${BADGE[m.badge][li()]}</span>` : ''}
      <div class="ph"><img src="${MI(m.img)}" alt="${m.n[li()]}" loading="lazy" /></div>
      <h3>${m.n[li()]}</h3>
      <p>${m.d[li()]}</p>
      <div class="foot-c"><div class="pr">${fmt(m.p)}<small>${m.w}</small></div><button class="add" type="button" data-id="${m.id}">+ ${t.add}</button></div>
    </article>`,
    )
    .join('');
  reveal();
}
$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.t === tab) return;
  tab = b.dataset.t;
  gsap.to('#grid', {
    opacity: 0, y: 16, duration: 0.2, ease: 'power2.in',
    onComplete: () => {
      renderMenu();
      $$('#grid .card').forEach((c) => (c.dataset.rvw = 1));
      gsap.fromTo('#grid', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'expo.out' });
      gsap.from('#grid .card', { y: 30, opacity: 0, stagger: 0.06, duration: 0.6, ease: 'expo.out' });
      ScrollTrigger.refresh();
      measure();
    },
  });
});
$('#grid').addEventListener('click', (e) => {
  const b = e.target.closest('.add');
  if (!b) {
    const c = e.target.closest('.card');
    if (c) openSheet(c.dataset.id);
    return;
  }
  const img = b.closest('.card').querySelector('.ph img');
  addToCart(b.dataset.id, b, img.src, img);
  b.classList.add('done');
  b.textContent = '✓ ' + tt().menu.added;
  setTimeout(() => {
    b.classList.remove('done');
    b.textContent = '+ ' + tt().menu.add;
  }, 1300);
});

// ======================= карточка блюда: допы + «часто берут вместе» =======================
const sh = { m: null, sel: new Set(), q: 1 };
const shPrice = () => (sh.m.p + [...sh.sel].reduce((s, k) => s + MODS[k].p, 0)) * sh.q;
const shKey = () => {
  const radios = new Set(GROUPS[sh.m.cat].filter((g) => g.radio).map((g) => g.ids[0]));
  const mods = [...sh.sel].filter((k) => !radios.has(k)).sort();
  return mods.length ? `${sh.m.id}~${mods.join('.')}` : sh.m.id;
};
function renderSheet() {
  const m = sh.m;
  const t = tt().sheet;
  $('#shImg').src = MI(m.img);
  $('#shName').textContent = m.n[li()];
  $('#shW').textContent = m.w;
  $('#shDesc').textContent = m.d[li()];
  $('#shMods').innerHTML = GROUPS[m.cat]
    .map((g) => {
      const ids = g.ids.filter((k) => !(k === 'noIce' && m.id === 'shake'));
      return `<div class="grp"><h4>${t[g.k]}</h4><div class="opts">${ids
        .map((k) => `<button type="button" class="opt ${g.radio ? 'radio' : ''} ${sh.sel.has(k) ? 'on' : ''}" data-k="${k}" data-g="${g.k}"><i></i>${MODS[k].n[li()]}${MODS[k].p ? `<small>+${fmt(MODS[k].p)}</small>` : ''}</button>`)
        .join('')}</div></div>`;
    })
    .join('');
  $('#shUp').innerHTML = UPSELL[m.cat]
    .filter((id) => id !== m.id)
    .slice(0, 3)
    .map((id) => {
      const u = MENU.find((x) => x.id === id);
      return `<button type="button" class="up" data-id="${id}"><img src="${MI(u.img)}" alt="" /><span>${u.n[li()]}</span><b>+ ${fmt(u.p)}</b></button>`;
    })
    .join('');
  $('#shQ').textContent = sh.q;
  $('#shAdd').textContent = t.add.replace('{s}', fmt(shPrice()));
}
function openSheet(id) {
  const m = MENU.find((x) => x.id === id);
  if (!m) return;
  sh.m = m;
  sh.q = 1;
  sh.sel = new Set(GROUPS[m.cat].filter((g) => g.radio).map((g) => g.ids[0]));
  renderSheet();
  $('#sheet .sh-scroll').scrollTop = 0;
  document.body.classList.add('sheet-open');
  $('#sheet').setAttribute('aria-hidden', 'false');
  lenis.stop();
  gsap.fromTo('#shImg', { scale: 0.6, rotation: -12, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: 0.8, ease: 'back.out(1.6)', delay: 0.1 });
}
function closeSheet() {
  if (!document.body.classList.contains('sheet-open')) return;
  document.body.classList.remove('sheet-open');
  $('#sheet').setAttribute('aria-hidden', 'true');
  if (!document.body.classList.contains('cart-open')) lenis.start();
}
$('#shClose').addEventListener('click', closeSheet);
$('#sheetBg').addEventListener('click', closeSheet);
$('#shMods').addEventListener('click', (e) => {
  const b = e.target.closest('.opt');
  if (!b) return;
  const k = b.dataset.k;
  const g = GROUPS[sh.m.cat].find((x) => x.k === b.dataset.g);
  if (g.radio) { g.ids.forEach((x) => sh.sel.delete(x)); sh.sel.add(k); }
  else sh.sel.has(k) ? sh.sel.delete(k) : sh.sel.add(k);
  pop();
  renderSheet();
  gsap.fromTo('#shAdd', { scale: 1.05 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' });
});
$('#sheet .qty').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  sh.q = Math.max(1, Math.min(20, sh.q + +b.dataset.q));
  renderSheet();
});
$('#shUp').addEventListener('click', (e) => {
  const b = e.target.closest('.up');
  if (!b) return;
  const img = b.querySelector('img');
  addToCart(b.dataset.id, b, img.src, img);
  b.classList.add('done');
  setTimeout(() => b.classList.remove('done'), 900);
});
$('#shAdd').addEventListener('click', () => {
  const img = $('#shImg');
  addToCart(shKey(), img, img.src, img, sh.q);
  setTimeout(closeSheet, 120);
});

// ======================= комбо =======================
function renderCombos() {
  const t = tt().combo;
  $('#combos').innerHTML = COMBOS.map(
    (c) => `<article class="cb ${c.alt ? 'alt' : ''}">
      <span class="timer" data-timer></span>
      <div class="pics">
        <img src="${MI(c.imgs[0])}" alt="" loading="lazy" style="left:2%;height:58%" />
        <img src="${MI(c.imgs[1])}" alt="" loading="lazy" style="left:24%;height:92%;z-index:2" />
        <img src="${MI(c.imgs[2])}" alt="" loading="lazy" style="right:4%;height:${c.alt ? 66 : 80}%" />
      </div>
      <div><h3>${c.n[li()]}</h3><p>${c.d[li()]}</p></div>
      <div class="row-c"><div class="pr">${fmt(c.p)}<s>${fmt(c.old)}</s></div><button class="add" type="button" data-id="${c.id}">+ ${t.add}</button></div>
    </article>`,
  ).join('');
  tick();
  reveal();
}
function tick() {
  const now = new Date();
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  const s = Math.floor((end - now) / 1000);
  const v = [s / 3600, (s / 60) % 60, s % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
  $$('[data-timer]').forEach((el) => (el.textContent = `⏱ ${tt().combo.left} ${v}`));
}
setInterval(tick, 1000);
$('#combos').addEventListener('click', (e) => {
  const b = e.target.closest('.add');
  if (!b) return;
  const img = b.closest('.cb').querySelector('.pics img:nth-child(2)');
  addToCart(b.dataset.id, b, img.src, img);
});

// ======================= отзывы =======================
function renderReviews() {
  const r = REVIEWS[i18n.lang];
  const card = ([n, d, txt], i) => `<div class="rvw"><div class="st">★★★★★</div><p>${txt}</p><div class="who"><span class="av" style="background:${AVC[i % AVC.length]}">${n[0]}</span><div><b>${n}</b><span>${d}</span></div></div></div>`;
  $('#revRow').innerHTML = [...r, ...r].map(card).join('');
}

// ======================= корзина =======================
const DELIV = [500, 800, 800, 900, 900];
const FREE = 7000;
let cart = {};
try { cart = JSON.parse(localStorage.getItem('tobe-cart') || '{}'); } catch { cart = {}; }
const save = () => localStorage.setItem('tobe-cart', JSON.stringify(cart));
function info(key) {
  if (key.startsWith('b:')) {
    const bits = key.slice(2).split('').map(Number);
    const keys = Object.keys(cfg);
    const t = tt().b;
    const c = Object.fromEntries(keys.map((k, i) => [k, bits[i]]));
    const p = BP.base + c.patty2 * BP.patty2 - ['lettuce', 'tomato', 'onion', 'pickles'].reduce((s, k) => s + (c[k] ? 0 : BP[k]), 0);
    const notes = [c.patty2 ? t.items.patty2 : '', ...['lettuce', 'tomato', 'onion', 'pickles'].filter((k) => !c[k]).map((k) => `${t.no} ${t.items[k].toLowerCase()}`)].filter(Boolean).join(', ');
    return { name: t.name, note: notes, p, img: MI('classic') };
  }
  const [id, ms = ''] = key.split('~');
  const mods = ms ? ms.split('.').filter((x) => MODS[x]) : [];
  const m = MENU.find((x) => x.id === id) || COMBOS.find((x) => x.id === id) || EXTRA.find((x) => x.id === id);
  if (!m) return null;
  return { name: m.n[li()], note: mods.length ? mods.map((x) => MODS[x].n[li()]).join(', ') : m.w || '', mods: mods.length > 0, p: m.p + mods.reduce((s, x) => s + MODS[x].p, 0), img: MI(m.img || m.imgs[1]) };
}
let promo = localStorage.getItem('tobe-promo') === '1';
const subtotal = () => Object.entries(cart).reduce((s, [k, q]) => s + (info(k)?.p || 0) * q, 0);
const discount = () => (promo ? Math.round((subtotal() * 0.15) / 10) * 10 : 0);
const delivery = () => (subtotal() >= FREE || !subtotal() ? 0 : DELIV[$('#fDist').selectedIndex || 0]);
// сколько бургеров в корзине — для карты штампов
const burgersIn = () =>
  Object.entries(cart).reduce((s, [k, q]) => {
    const id = k.split('~')[0];
    const per = k.startsWith('b:') || id === 'lunch' || id === 'combo1' || MENU.find((m) => m.id === id)?.cat === 'burgers' ? 1 : id === 'family' ? 5 : 0;
    return s + per * q;
  }, 0);
let lastStamps = -1;
function renderStamps() {
  const n = burgersIn();
  const t = tt().promo;
  const f = Math.min(n, 6);
  $('#stamps').innerHTML = Array.from({ length: 7 }, (_, i) => `<span class="${i < 6 ? (i < f ? 'on' : '') : n >= 6 ? 'gift on' : 'gift'}">${i < 6 ? (i < f ? '✺' : i + 1) : '🎁'}</span>`).join('');
  $('#stampsTxt').textContent = !n ? t.s0 : n >= 6 ? t.sFull : t.sN.replace('{n}', n).replace('{k}', 6 - n);
  if (lastStamps >= 0 && f > lastStamps) gsap.from(`#stamps span:nth-child(${f})`, { scale: 2.2, rotation: -30, duration: 0.6, ease: 'back.out(2)' });
  lastStamps = f;
}
function renderCart() {
  const t = tt().cart;
  const keys = Object.keys(cart).filter((k) => cart[k] > 0 && info(k));
  const n = keys.reduce((s, k) => s + cart[k], 0);
  const sub = subtotal();
  $('#cartN').textContent = n;
  $('#cartSum').textContent = fmt(sub - discount());
  $('#cartBtn').classList.toggle('has', n > 0);
  document.body.classList.toggle('has-cart', n > 0);
  $('#barN').textContent = n;
  $('#barSum').textContent = fmt(sub - discount() + delivery());
  $('#eta').textContent = isOpen() ? t.eta.replace('{n}', etaMin()) : t.etaOff;
  $('#discRow').style.display = promo && sub ? '' : 'none';
  $('#dDisc').textContent = '−' + fmt(discount());
  $('#fPromo').value = promo ? 'TOBE15' : $('#fPromo').value;
  $('#fPromo').classList.toggle('ok', promo);
  renderStamps();
  $('#drItems').innerHTML = keys.length
    ? keys.map((k) => { const it = info(k); return `<div class="ci"><img src="${it.img}" alt="" /><div><b>${it.name}</b><small>${it.note ? it.note + ' · ' : ''}${fmt(it.p)}</small></div><div class="qty"><button type="button" data-k="${k}" data-d="-1">−</button>${cart[k]}<button type="button" data-k="${k}" data-d="1">+</button></div></div>`; }).join('')
    : `<p class="empty">${t.empty}</p>`;
  const left = FREE - sub;
  $('#freeTxt').textContent = left <= 0 ? t.free : t.left.replace('{n}', fmt(left));
  $('#freeBar').style.width = Math.min(100, (sub / FREE) * 100) + '%';
  const ds = $('#fDist');
  const v = Math.max(0, ds.selectedIndex);
  ds.innerHTML = tt().districts.map((d, i) => `<option>${d} — ${fmt(DELIV[i])}</option>`).join('');
  ds.selectedIndex = v;
  $('#dDeliv').textContent = delivery() ? fmt(delivery()) : t.freeW;
  $('#dTotal').textContent = fmt(sub - discount() + delivery());
  $('#send').disabled = !n;
  $('#send').style.opacity = n ? 1 : 0.4;
}
let toastT;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => el.classList.remove('on'), 1800);
}
function addToCart(key, btn, src, fromImg, q = 1) {
  cart[key] = (cart[key] || 0) + q;
  save();
  pop();
  const bar = $('#bar');
  const target = (getComputedStyle(bar).display !== 'none' && document.body.classList.contains('has-cart') ? bar : $('#cartBtn')).getBoundingClientRect();
  const from = (fromImg || btn).getBoundingClientRect();
  const fly = new Image();
  fly.src = src;
  fly.className = 'fly';
  const size = Math.min(140, from.width);
  Object.assign(fly.style, { left: from.left + from.width / 2 - size / 2 + 'px', top: from.top + from.height / 2 - size / 2 + 'px', width: size + 'px', height: size + 'px' });
  document.body.append(fly);
  const dx = target.left + target.width / 2 - (from.left + from.width / 2);
  const dy = target.top + target.height / 2 - (from.top + from.height / 2);
  gsap
    .timeline({ onComplete: () => { fly.remove(); renderCart(); bump(); } })
    .to(fly, { x: dx, duration: 0.7, ease: 'power1.in' }, 0)
    .to(fly, { y: dy, duration: 0.7, ease: 'back.in(1.6)' }, 0)
    .to(fly, { scale: 0.15, rotation: 200, duration: 0.7, ease: 'power2.in' }, 0);
  const it = info(key);
  toast(`${it.name} — ${tt().cart.added}`);
}
function bump() {
  const b = $('#cartBtn');
  b.classList.add('bump');
  setTimeout(() => b.classList.remove('bump'), 260);
}
const openCart = (on) => {
  if (on) closeSheet();
  document.body.classList.toggle('cart-open', on);
  $('#drawer').setAttribute('aria-hidden', !on);
  if (on) renderCart();
  on ? lenis.stop() : lenis.start();
};
$('#cartBtn').addEventListener('click', () => openCart(true));
$('#bar').addEventListener('click', () => openCart(true));
$('#drClose').addEventListener('click', () => openCart(false));
$('#drawerBg').addEventListener('click', () => openCart(false));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  closeSheet();
  openCart(false);
});
function applyPromo(code) {
  const ok = /^(TOBE|ТӨБЕ|ТОБЕ)15$/i.test(code.trim().replace(/\s/g, ''));
  if (!ok) { toast(tt().cart.bad); gsap.fromTo('#fPromo', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' }); return; }
  promo = true;
  localStorage.setItem('tobe-promo', '1');
  pop();
  toast(tt().promo.copied);
  renderCart();
}
$('#promoBtn').addEventListener('click', () => applyPromo($('#fPromo').value));
$('#fPromo').addEventListener('keydown', (e) => e.key === 'Enter' && applyPromo($('#fPromo').value));
$('#codeBtn').addEventListener('click', (e) => {
  navigator.clipboard?.writeText('TOBE15').catch(() => {});
  applyPromo('TOBE15');
  e.currentTarget.classList.add('done');
});
$('#lunchAdd').addEventListener('click', (e) => {
  if (!lunchOn()) { toast(tt().cart.lunchOff); return; }
  const img = $('.pm-img');
  addToCart('lunch', e.currentTarget, img.src, img);
});
$('#drItems').addEventListener('click', (e) => {
  const b = e.target.closest('[data-d]');
  if (!b) return;
  const k = b.dataset.k;
  cart[k] = Math.max(0, (cart[k] || 0) + +b.dataset.d);
  if (!cart[k]) delete cart[k];
  save();
  renderCart();
});
$('#fDist').addEventListener('change', renderCart);
$('#send').addEventListener('click', () => {
  const t = tt();
  const lines = Object.keys(cart).filter((k) => info(k)).map((k) => { const it = info(k); return `• ${it.name}${it.note && (k.startsWith('b:') || it.mods) ? ' (' + it.note + ')' : ''} × ${cart[k]} — ${fmt(it.p * cart[k])}`; });
  const msg = [t.msg.hi, ...lines, ...(promo ? [t.msg.promo] : []), `${t.msg.d}: ${t.districts[$('#fDist').selectedIndex]}`, `${t.msg.a}: ${$('#fAddr').value.trim() || '—'}`, `${t.msg.n}: ${$('#fName').value.trim() || '—'}`, `${t.msg.s}: ${fmt(subtotal() - discount() + delivery())}`, '(демо-сайт)'].join('\n');
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});
$('#ctWa').addEventListener('click', (e) => {
  e.preventDefault();
  window.open(wa(CONTACT.whatsapp, tt().msg.hi + ' (демо-сайт)'), '_blank', 'noopener');
});

// ======================= статус «открыто» и ланч =======================
function renderStatus() {
  const o = tt().open;
  const on = isOpen();
  $$('[data-status]').forEach((el) => {
    el.classList.toggle('off', !on);
    el.querySelector('span').textContent = on ? `${o.on} · ${o.eta.replace('{n}', etaMin())}` : o.off;
  });
  const t = tt().promo;
  const { h, m, s } = az();
  const left = (15 - h) * 3600 + (59 - m) * 60 + (60 - s);
  const v = [left / 3600, (left / 60) % 60, left % 60].map((x) => String(Math.floor(x)).padStart(2, '0')).join(':');
  const ls = $('#lunchSt');
  ls.textContent = lunchOn() ? t.on.replace('{t}', v) : t.off;
  ls.classList.toggle('live', lunchOn());
  $('#lunchAdd').classList.toggle('off', !lunchOn());
}
setInterval(renderStatus, 1000);

// ======================= демо чата с ботом =======================
let chatRun = 0;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
async function playChat() {
  const run = ++chatRun;
  const o = tt().order;
  const chat = $('#chat');
  chat.innerHTML = '';
  $('#kitchen').classList.remove('on');
  const keys = Object.keys(cart).filter((k) => cart[k] > 0 && info(k));
  const lines = keys.length ? keys.slice(0, 4).map((k) => `• ${info(k).name} × ${cart[k]}`) : o.sample.map((x) => '• ' + x);
  const sum = fmt(keys.length ? subtotal() - discount() + delivery() : 2 * 2490 + 990 + 2 * 590 + 500);
  const num = 1042 + keys.length;
  const now = az().d;
  const arrive = hhmm(new Date(now.getTime() + etaMin() * 6e4));
  const stamp = hhmm(now);
  const add = (who, html) => {
    const el = document.createElement('div');
    el.className = 'msg ' + who;
    el.innerHTML = `${html}<time>${stamp}${who === 'me' ? ' ✓✓' : ''}</time>`;
    chat.append(el);
    gsap.from(el, { y: 20, opacity: 0, scale: 0.94, transformOrigin: who === 'me' ? '100% 100%' : '0 100%', duration: 0.45, ease: 'back.out(1.8)' });
    pop();
    return el;
  };
  const typing = async (ms) => {
    const el = document.createElement('div');
    el.className = 'msg bot typing';
    el.innerHTML = '<i></i><i></i><i></i>';
    chat.append(el);
    await wait(ms);
    el.remove();
  };
  const br = (s) => s.replace(/\n/g, '<br>');
  await wait(500);
  if (run !== chatRun) return;
  add('me', `<p>${br(tt().msg.hi + '\n' + lines.join('\n'))}</p>`);
  await typing(1300);
  if (run !== chatRun) return;
  add('bot', `<p>${br(o.b1.replace('{n}', num).replace('{s}', sum))}</p>`);
  $('#kitchenTxt').textContent = `№${num} · ${sum} · ${tt().districts[$('#fDist').selectedIndex || 0]}`;
  $('#kitchen').classList.add('on');
  await typing(1000);
  if (run !== chatRun) return;
  const q = add('bot', `<p>${o.b2}</p><div class="qr"><span>${o.pay1}</span><span>${o.pay2}</span></div>`);
  await wait(1300);
  if (run !== chatRun) return;
  q.querySelector('.qr span').classList.add('on');
  add('me', `<p>${o.pay1}</p>`);
  await typing(1300);
  if (run !== chatRun) return;
  add('bot', `<p>${br(o.b3.replace('{t}', arrive))}</p>`);
}
ScrollTrigger.create({ trigger: '#order', start: 'top 55%', once: true, onEnter: playChat });
$('#chatReplay').addEventListener('click', playChat);

// ======================= язык и старт =======================
i18n.on(() => {
  renderStatus();
  renderBuild();
  renderMenu();
  renderCombos();
  renderReviews();
  renderCart();
  $('#tk').innerHTML = [...tt().tk, ...tt().tk, ...tt().tk].map((s) => `<span>${s}</span>`).join('');
  STORY.forEach((id) => (LB[id].innerHTML = `${tt().lb[id][0]}<small>${tt().lb[id][1]}</small>`));
  requestAnimationFrame(refresh);
});
i18n.apply();

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id === '#top' ? 0 : id, { duration: 1.6, offset: id === '#build' ? 0 : -60 });
  }),
);

// вход: слои падают друг на друга
Promise.all(Object.values(L).map((l) => l.img.decode().catch(() => {}))).then(() => {
  if (scrollY < vh()) setList(STORY, true);
  else setList(inBuild ? buildList() : STORY);
  gsap.from('.giant span', { yPercent: 30, opacity: 0, duration: 1.2, ease: 'expo.out' });
  gsap.from('.hero-l > *, .facts li', { y: 30, opacity: 0, duration: 0.9, stagger: 0.08, delay: 0.6, ease: 'expo.out' });
});
addEventListener('load', refresh);
