// KEZEK — уровень «Бизнес»: прайс по вкладкам и уровню мастера, акции (промокод, утро будней, отец+сын, карта штампов),
// несколько услуг в одном визите, магазин косметики, подарочные сертификаты, запись на свободное время в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast, store } from '../../shared/kit.js';

gsap.registerPlugin(ScrollTrigger);
const IMG = (f) => `../../media/kezek/${f}.webp`;

// [id, вкладка, минуты, базовая цена (барбер)]
const SVC = [
  ['cut', 'hair', 45, 5000], ['fade', 'hair', 50, 6000], ['long', 'hair', 60, 7000], ['buzz', 'hair', 25, 3500],
  ['combo', 'beard', 75, 8000], ['beard', 'beard', 30, 4000], ['shave', 'beard', 40, 6000],
  ['gray', 'care', 30, 5000], ['mask', 'care', 20, 3000], ['brows', 'care', 15, 2000],
  ['kid', 'kids', 30, 4000], ['kidfade', 'kids', 40, 4500],
];
const TABS = ['hair', 'beard', 'care', 'kids'];
const LVL = { barber: 1, top: 1.25, art: 1.5 };
// [id, уровень, с какого часа, по какой, фото]
const MASTERS = [['arman', 'top', 10, 20, 'fade'], ['damir', 'barber', 12, 21, 'beard'], ['erlan', 'art', 10, 18, 'clipper'], ['timur', 'barber', 11, 21, 'tools']];
const GOODS = [['wax', 4500], ['oil', 5500], ['shamp', 4900], ['comb', 2500], ['set', 12900]];
const GIFTS = [5000, 10000, 20000];
const PROMO = { KEZEK15: 0.15 };

const T = {
  ru: {
    meta: { title: 'KEZEK — барбершоп в Астане' },
    nav: { price: 'Прайс', deals: 'Акции', shop: 'Магазин', visit: 'Контакты', book: 'Записаться' },
    hero: { over: 'KEZEK · барбершоп · Астана', t: 'Твой мастер.<br/><em>Твоё время.</em>', p: 'Четыре мастера трёх уровней, открытый прайс, акции и косметика, которой работаем сами. Собери визит и отправь запись в WhatsApp.', cta: 'Собрать визит', cta2: 'Прайс', f: ['4 мастера', 'с 10:00 до 22:00', 'Kaspi QR'] },
    deals: { k: 'Акции', t: 'Выгоднее,<br/><em>чем кажется</em>', note: 'Скидки не суммируются — считаем самую большую.' },
    dl: {
      first: ['Первый визит', '−15% на услуги по промокоду KEZEK15', 'Скопировать код'],
      morning: ['Утро будней', '−10% на запись пн–чт до 12:00 — посчитается само', 'Выбрать утро'],
      son: ['Отец + сын', '−10%, если в визите взрослая и детская стрижка', 'Добавить обе'],
      stamp: ['Карта штампов', 'Каждая 6-я стрижка — в подарок. Отметь, сколько уже было:', ''],
    },
    stampLeft: 'До бесплатной стрижки: {n}', stampFree: 'Следующая стрижка — бесплатно!',
    price: { k: 'Прайс', t: 'Цена зависит<br/><em>от мастера</em>', lvl: 'Уровень', min: 'мин', add: 'В визит', added: 'В визите' },
    tab: { hair: 'Стрижки', beard: 'Борода', care: 'Уход', kids: 'Дети' },
    lvl: { barber: 'Барбер', top: 'Топ-барбер', art: 'Арт-директор' },
    svc: { cut: 'Мужская стрижка', fade: 'Фейд', long: 'Стрижка на длинные', buzz: 'Под машинку', combo: 'Стрижка + борода', beard: 'Оформление бороды', shave: 'Королевское бритьё', gray: 'Камуфляж седины', mask: 'Чёрная маска', brows: 'Коррекция бровей', kid: 'Детская стрижка', kidfade: 'Детский фейд' },
    svcD: { cut: 'Мытьё, укладка', fade: 'Плавный переход от кожи', long: 'Ножницы, от 8 см', buzz: 'Одна насадка', combo: 'Самое популярное', beard: 'Форма, контур, уход', shave: 'Опасная бритва, горячее полотенце', gray: 'Естественный тон', mask: 'Очищение кожи', brows: 'Воск и пинцет', kid: 'До 12 лет', kidfade: 'До 12 лет' },
    team: { k: 'Мастера', t: 'Четыре мастера —<br/><em>три уровня</em>', h: '{a}:00–{b}:00', pick: 'Записаться', x: '×{k} к прайсу' },
    m: { arman: ['Арман', 'Фейды и короткие'], damir: ['Дамир', 'Бороды и бритьё'], erlan: ['Ерлан', 'Сложные стрижки'], timur: ['Тимур', 'Классика и дети'] },
    shop: { k: 'Магазин', t: 'Чем работаем —<br/><em>то и продаём</em>', add: 'В корзину', in: 'В корзине: {n}' },
    g: { wax: ['Воск матовый', '100 мл, сильная фиксация'], oil: ['Масло для бороды', '30 мл, кедр и цитрус'], shamp: ['Шампунь 2-в-1', '250 мл, для волос и бороды'], comb: ['Гребень', 'Дерево, ручная работа'], set: ['Набор «Подарок»', 'Воск + масло + гребень в коробке'] },
    gift: { t: 'Подарочный сертификат', p: 'Действует 6 месяцев на любые услуги и косметику. Оформим в WhatsApp — электронный или в конверте.', msg: 'Здравствуйте! Хочу подарочный сертификат KEZEK на {s}.' },
    book: { k: 'Запись', t: 'Собери<br/><em>свой визит</em>', p: 'Добавь услуги из прайса и косметику из магазина. Выбери мастера и свободное время — сообщение уже готово.', master: 'Мастер', any: 'Любой', day: 'День', time: 'Время', name: 'Имя', namePh: 'Как к тебе обращаться', promo: 'Промокод', send: 'Отправить запись в WhatsApp', today: 'Сегодня', tmr: 'Завтра', empty: 'Визит пуст — добавь услугу из прайса', svcs: 'Услуги', goods: 'Косметика', disc: 'Скидка', total: 'Итого', from: 'от', min: 'мин', needS: 'Добавь хотя бы одну услугу', needT: 'Выбери свободное время', needN: 'Напиши имя', late: 'На сегодня свободного времени уже нет', full: 'В этот день всё занято — выбери другой день или мастера', bad: 'Такого промокода нет', ok: 'Промокод принят', dFirst: 'промокод', dMorning: 'утро будней', dSon: 'отец + сын', msg: 'Здравствуйте! Запись в KEZEK.\nУслуги: {s}\nМастер: {m}\nКогда: {d}, {t}\n{g}Сумма: {sum}{disc}\nИмя: {n}' },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    bar: { go: 'К записи', txt: '{n} в визите · {sum}' },
    faq: { k: 'Вопросы', t: 'Коротко<br/><em>о главном</em>', q: [['Можно прийти без записи?', 'Можно, если мастер свободен. Но с записью не ждёшь — кресло уже твоё.'], ['Если опаздываю?', 'Напиши в WhatsApp. До 10 минут подождём, дальше — перенесём на ближайшее окно.'], ['Как отменить?', 'Ответь на сообщение записи. Отмена без штрафов, если за 2 часа.'], ['Чем оплатить?', 'Kaspi QR, карта, наличные. Сертификат — как деньги.']] },
    visit: { k: 'Контакты', t: 'Заходи<br/><em>к своему часу</em>', hk: 'Часы', h: 'Каждый день 10:00–22:00', ak: 'Адрес', a: 'Астана, концепт-адрес', pk: 'Оплата', p: 'Kaspi QR, карта, наличные', kk: 'Парковка', kp: 'Во дворе, бесплатно' },
    foot: 'KEZEK · концепт сайта барбершопа (уровень «Бизнес») · бренд выдуман, фото — Pexels',
  },
  kz: {
    meta: { title: 'KEZEK — Астанадағы барбершоп' },
    nav: { price: 'Баға', deals: 'Акциялар', shop: 'Дүкен', visit: 'Байланыс', book: 'Жазылу' },
    hero: { over: 'KEZEK · барбершоп · Астана', t: 'Өз шеберің.<br/><em>Өз уақытың.</em>', p: 'Үш деңгейдегі төрт шебер, ашық баға, акциялар және өзіміз қолданатын косметика. Сапарыңды жинап, WhatsApp-қа жазыл.', cta: 'Сапар жинау', cta2: 'Баға', f: ['4 шебер', '10:00–22:00', 'Kaspi QR'] },
    deals: { k: 'Акциялар', t: 'Ойлағаннан<br/><em>тиімдірек</em>', note: 'Жеңілдіктер қосылмайды — ең үлкенін есептейміз.' },
    dl: {
      first: ['Алғашқы келу', 'KEZEK15 промокодымен қызметтерге −15%', 'Кодты көшіру'],
      morning: ['Жұмыс күнінің таңы', 'Дс–Бс 12:00-ге дейін −10% — өзі есептеледі', 'Таңды таңдау'],
      son: ['Әке + бала', 'Сапарда ересек және балалар шаш қиюы болса −10%', 'Екеуін қосу'],
      stamp: ['Мөр картасы', 'Әр 6-шы шаш қию — сыйлық. Нешеу болғанын белгіле:', ''],
    },
    stampLeft: 'Тегін шаш қиюға дейін: {n}', stampFree: 'Келесі шаш қию — тегін!',
    price: { k: 'Баға', t: 'Баға<br/><em>шеберге байланысты</em>', lvl: 'Деңгей', min: 'мин', add: 'Сапарға', added: 'Сапарда' },
    tab: { hair: 'Шаш қию', beard: 'Сақал', care: 'Күтім', kids: 'Балалар' },
    lvl: { barber: 'Барбер', top: 'Топ-барбер', art: 'Арт-директор' },
    svc: { cut: 'Ерлер шаш қиюы', fade: 'Фейд', long: 'Ұзын шаш қию', buzz: 'Машинкамен', combo: 'Шаш + сақал', beard: 'Сақал безендіру', shave: 'Корольдік қырыну', gray: 'Ақ шашты бояу', mask: 'Қара маска', brows: 'Қас түзету', kid: 'Балалар шаш қиюы', kidfade: 'Балалар фейді' },
    svcD: { cut: 'Жуу, сәндеу', fade: 'Терiден біркелкі өту', long: 'Қайшы, 8 см-ден', buzz: 'Бір саптама', combo: 'Ең танымал', beard: 'Пішін, контур, күтім', shave: 'Ұстара, ыстық сүлгі', gray: 'Табиғи түс', mask: 'Теріні тазалау', brows: 'Балауыз және пинцет', kid: '12 жасқа дейін', kidfade: '12 жасқа дейін' },
    team: { k: 'Шеберлер', t: 'Төрт шебер —<br/><em>үш деңгей</em>', h: '{a}:00–{b}:00', pick: 'Жазылу', x: 'бағаға ×{k}' },
    m: { arman: ['Арман', 'Фейд және қысқа'], damir: ['Дамир', 'Сақал және қырыну'], erlan: ['Ерлан', 'Күрделі шаш қию'], timur: ['Тимур', 'Классика және балалар'] },
    shop: { k: 'Дүкен', t: 'Немен жұмыс істесек —<br/><em>соны сатамыз</em>', add: 'Себетке', in: 'Себетте: {n}' },
    g: { wax: ['Күңгірт балауыз', '100 мл, күшті бекіту'], oil: ['Сақал майы', '30 мл, балқарағай мен цитрус'], shamp: ['Сусабын 2-в-1', '250 мл, шаш пен сақалға'], comb: ['Тарақ', 'Ағаш, қолдан жасалған'], set: ['«Сыйлық» жиынтығы', 'Балауыз + май + тарақ қорапта'] },
    gift: { t: 'Сыйлық сертификаты', p: '6 ай бойы кез келген қызмет пен косметикаға жарамды. WhatsApp-та рәсімдейміз — электронды немесе конвертте.', msg: 'Сәлеметсіз бе! {s} сомасына KEZEK сыйлық сертификатын алғым келеді.' },
    book: { k: 'Жазылу', t: 'Сапарыңды<br/><em>жина</em>', p: 'Бағадан қызмет, дүкеннен косметика қос. Шебер мен бос уақытты таңда — хабарлама дайын.', master: 'Шебер', any: 'Кез келген', day: 'Күн', time: 'Уақыт', name: 'Атың', namePh: 'Саған қалай жүгінейік', promo: 'Промокод', send: 'Жазылуды WhatsApp-қа жіберу', today: 'Бүгін', tmr: 'Ертең', empty: 'Сапар бос — бағадан қызмет қос', svcs: 'Қызметтер', goods: 'Косметика', disc: 'Жеңілдік', total: 'Барлығы', from: '', min: 'мин', needS: 'Кемінде бір қызмет қос', needT: 'Бос уақытты таңда', needN: 'Атыңды жаз', late: 'Бүгінге бос уақыт қалмады', full: 'Бұл күні бос уақыт жоқ — басқа күнді не шеберді таңда', bad: 'Мұндай промокод жоқ', ok: 'Промокод қабылданды', dFirst: 'промокод', dMorning: 'жұмыс күнінің таңы', dSon: 'әке + бала', msg: 'Сәлеметсіз бе! KEZEK-ке жазылу.\nҚызметтер: {s}\nШебер: {m}\nҚашан: {d}, {t}\n{g}Сома: {sum}{disc}\nАтым: {n}' },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    bar: { go: 'Жазылуға', txt: 'Сапарда {n} · {sum}' },
    faq: { k: 'Сұрақтар', t: 'Ең<br/><em>маңыздысы</em>', q: [['Жазылусыз келуге бола ма?', 'Шебер бос болса — болады. Бірақ жазылсаң күтпейсің.'], ['Кешіксем ше?', 'WhatsApp-қа жаз. 10 минутқа дейін күтеміз, әрі қарай — жақын уақытқа ауыстырамыз.'], ['Қалай болдырмау?', 'Жазылу хабарламасына жауап бер. 2 сағат бұрын болса — айыппұлсыз.'], ['Немен төлеймін?', 'Kaspi QR, карта, қолма-қол. Сертификат — ақша сияқты.']] },
    visit: { k: 'Байланыс', t: 'Өз уақытыңда<br/><em>кел</em>', hk: 'Уақыт', h: 'Күн сайын 10:00–22:00', ak: 'Мекенжай', a: 'Астана, концепт-мекенжай', pk: 'Төлем', p: 'Kaspi QR, карта, қолма-қол', kk: 'Тұрақ', kp: 'Аулада, тегін' },
    foot: 'KEZEK · барбершоп сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото — Pexels',
  },
  en: {
    meta: { title: 'KEZEK — barbershop in Astana' },
    nav: { price: 'Prices', deals: 'Deals', shop: 'Shop', visit: 'Contacts', book: 'Book' },
    hero: { over: 'KEZEK · barbershop · Astana', t: 'Your barber.<br/><em>Your time.</em>', p: 'Four barbers at three levels, open prices, deals and the grooming products we use ourselves. Build your visit and send the booking to WhatsApp.', cta: 'Build a visit', cta2: 'Prices', f: ['4 barbers', '10:00–22:00', 'Kaspi QR'] },
    deals: { k: 'Deals', t: 'Better value<br/><em>than you think</em>', note: 'Discounts don’t stack — we apply the biggest one.' },
    dl: {
      first: ['First visit', '−15% on services with code KEZEK15', 'Copy code'],
      morning: ['Weekday mornings', '−10% Mon–Thu before 12:00 — applied automatically', 'Pick a morning'],
      son: ['Father + son', '−10% when the visit has an adult and a kids cut', 'Add both'],
      stamp: ['Stamp card', 'Every 6th haircut is free. Mark how many you’ve had:', ''],
    },
    stampLeft: 'Until a free haircut: {n}', stampFree: 'Your next haircut is free!',
    price: { k: 'Prices', t: 'Price depends<br/><em>on the barber</em>', lvl: 'Level', min: 'min', add: 'Add', added: 'Added' },
    tab: { hair: 'Haircuts', beard: 'Beard', care: 'Care', kids: 'Kids' },
    lvl: { barber: 'Barber', top: 'Top barber', art: 'Art director' },
    svc: { cut: 'Men’s haircut', fade: 'Fade', long: 'Long hair cut', buzz: 'Buzz cut', combo: 'Haircut + beard', beard: 'Beard trim', shave: 'Royal shave', gray: 'Grey blending', mask: 'Black mask', brows: 'Brow shaping', kid: 'Kids haircut', kidfade: 'Kids fade' },
    svcD: { cut: 'Wash, styling', fade: 'Smooth from skin', long: 'Scissors, 8 cm+', buzz: 'One guard', combo: 'Most popular', beard: 'Shape, line-up, care', shave: 'Straight razor, hot towel', gray: 'Natural tone', mask: 'Skin cleanse', brows: 'Wax and tweezers', kid: 'Under 12', kidfade: 'Under 12' },
    team: { k: 'Barbers', t: 'Four barbers —<br/><em>three levels</em>', h: '{a}:00–{b}:00', pick: 'Book', x: '×{k} to price' },
    m: { arman: ['Arman', 'Fades and short cuts'], damir: ['Damir', 'Beards and shaves'], erlan: ['Yerlan', 'Complex cuts'], timur: ['Timur', 'Classics and kids'] },
    shop: { k: 'Shop', t: 'What we use —<br/><em>is what we sell</em>', add: 'Add to cart', in: 'In cart: {n}' },
    g: { wax: ['Matte wax', '100 ml, strong hold'], oil: ['Beard oil', '30 ml, cedar and citrus'], shamp: ['2-in-1 shampoo', '250 ml, hair and beard'], comb: ['Comb', 'Hand-made wood'], set: ['Gift set', 'Wax + oil + comb in a box'] },
    gift: { t: 'Gift certificate', p: 'Valid 6 months for any service or product. We’ll issue it on WhatsApp — digital or in an envelope.', msg: 'Hello! I’d like a KEZEK gift certificate for {s}.' },
    book: { k: 'Booking', t: 'Build<br/><em>your visit</em>', p: 'Add services from the price list and products from the shop. Pick a barber and a free time — the message is ready.', master: 'Barber', any: 'Any', day: 'Day', time: 'Time', name: 'Name', namePh: 'What should we call you', promo: 'Promo code', send: 'Send booking to WhatsApp', today: 'Today', tmr: 'Tomorrow', empty: 'Your visit is empty — add a service', svcs: 'Services', goods: 'Products', disc: 'Discount', total: 'Total', from: 'from', min: 'min', needS: 'Add at least one service', needT: 'Pick a free time', needN: 'Enter your name', late: 'No free time left today', full: 'Fully booked that day — try another day or barber', bad: 'Unknown promo code', ok: 'Promo code applied', dFirst: 'promo code', dMorning: 'weekday morning', dSon: 'father + son', msg: 'Hello! Booking at KEZEK.\nServices: {s}\nBarber: {m}\nWhen: {d}, {t}\n{g}Total: {sum}{disc}\nName: {n}' },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    bar: { go: 'To booking', txt: '{n} in visit · {sum}' },
    faq: { k: 'FAQ', t: 'The short<br/><em>version</em>', q: [['Can I walk in?', 'Yes, if a barber is free. With a booking you don’t wait — the chair is yours.'], ['Running late?', 'Text us on WhatsApp. We wait up to 10 minutes, then move you to the next free slot.'], ['How do I cancel?', 'Reply to your booking message. Free if 2 hours ahead.'], ['How do I pay?', 'Kaspi QR, card, cash. Certificates work like cash.']] },
    visit: { k: 'Contacts', t: 'Come in<br/><em>at your hour</em>', hk: 'Hours', h: 'Daily 10:00–22:00', ak: 'Address', a: 'Astana, concept address', pk: 'Payment', p: 'Kaspi QR, card, cash', kk: 'Parking', kp: 'In the yard, free' },
    foot: 'KEZEK · barbershop website concept (Business level) · fictional brand, photos — Pexels',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'KEZEK');
levelBar(i18n, 'kezek', 'business');

// ---------- состояние ----------
const visit = new Set(['combo']);
const cart = store('kezek-cart');
const st = { tab: 'hair', lvl: 'barber', master: 'any', day: 0, h: null, promo: '', stamps: 2 };
const round = (n) => Math.round(n / 500) * 500;
const priceAt = (id, lvl) => round(SVC.find((s) => s[0] === id)[3] * LVL[lvl]);
const lvlOf = (m) => MASTERS.find((x) => x[0] === m)[1];
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('book.today') : i === 1 ? t('book.tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);

function slotsFor(m, d, today) {
  const [, , a, b] = MASTERS.find((x) => x[0] === m);
  const now = az();
  const out = [];
  for (let h = a; h <= b; h++) {
    const past = today && h <= now.getHours();
    out.push({ h, free: !past && !busy(`${m}|${dayKey(d)}|${h}`, 38) });
  }
  return out;
}
function slots() {
  const d = days()[st.day];
  const list = st.master === 'any' ? MASTERS.map((m) => m[0]) : [st.master];
  const map = new Map();
  list.forEach((m) => slotsFor(m, d, st.day === 0).forEach((s) => {
    const p = map.get(s.h);
    if (!p || (!p.free && s.free)) map.set(s.h, { ...s, who: s.free ? m : p?.who });
  }));
  return [...map.values()].sort((a, b) => a.h - b.h);
}

// ---------- расчёт визита ----------
function calc() {
  const sl = st.h != null ? slots().find((s) => s.h === st.h) : null;
  const who = st.master === 'any' ? sl?.who : st.master;
  const lvl = who ? lvlOf(who) : 'barber';
  const svcSum = [...visit].reduce((a, id) => a + priceAt(id, lvl), 0);
  const mins = [...visit].reduce((a, id) => a + SVC.find((s) => s[0] === id)[2], 0);
  const goods = GOODS.filter(([id]) => cart.get()[id]).map(([id, p]) => [id, p, cart.get()[id]]);
  const goodsSum = goods.reduce((a, [, p, q]) => a + p * q, 0);
  const d = days()[st.day];
  const opts = [];
  if (PROMO[st.promo]) opts.push(['dFirst', PROMO[st.promo]]);
  if (st.h != null && st.h < 12 && d.getDay() >= 1 && d.getDay() <= 4) opts.push(['dMorning', 0.1]);
  if ([...visit].some((x) => x === 'kid' || x === 'kidfade') && [...visit].some((x) => SVC.find((s) => s[0] === x)[1] !== 'kids')) opts.push(['dSon', 0.1]);
  const best = opts.sort((a, b) => b[1] - a[1])[0];
  const disc = best ? Math.round(svcSum * best[1]) : 0;
  return { who, lvl, svcSum, mins, goods, goodsSum, disc, best, total: svcSum + goodsSum - disc, exact: !!who };
}

// ---------- отрисовка ----------
function renderFacts() {
  $('#facts').innerHTML = t('hero.f').map((x) => `<li>${x}</li>`).join('');
}
function renderDeals() {
  const d = t('dl');
  const card = (k, extra = '') => `<article class="deal d-${k}"><h3>${d[k][0]}</h3><p>${d[k][1]}</p>${extra}${d[k][2] ? `<button type="button" class="btn btn-line" data-deal="${k}">${d[k][2]}</button>` : ''}</article>`;
  const stamps = Array.from({ length: 6 }, (_, i) => `<button type="button" class="stamp${i < st.stamps ? ' on' : ''}${i === 5 ? ' free' : ''}" data-stamp="${i + 1}" aria-label="${i + 1}">${i === 5 ? '★' : '✂'}</button>`).join('');
  const left = 5 - st.stamps;
  $('#dealList').innerHTML = card('first') + card('morning') + card('son') +
    card('stamp', `<div class="stamps">${stamps}</div><p class="stamp-l">${left > 0 ? fill(t('stampLeft'), { n: left }) : t('stampFree')}</p>`) +
    `<p class="note">${t('deals.note')}</p>`;
}
function renderTabs() {
  $('#tabs').innerHTML = TABS.map((k) => `<button type="button" class="tab${k === st.tab ? ' on' : ''}" data-tab="${k}">${t('tab.' + k)}</button>`).join('');
  $('#lvlSeg').innerHTML = Object.keys(LVL).map((k) => `<button type="button" class="${k === st.lvl ? 'on' : ''}" data-lvl="${k}">${t('lvl.' + k)}</button>`).join('');
}
function renderPrice() {
  $('#plist').innerHTML = SVC.filter((s) => s[1] === st.tab).map(([id, , min]) => {
    const on = visit.has(id);
    return `<li><div><h3>${t('svc.' + id)}</h3><p>${t('svcD.' + id)} · ${min} ${t('price.min')}</p></div><b class="pv" data-p="${id}">${money(priceAt(id, st.lvl))}</b><button type="button" class="pbtn${on ? ' on' : ''}" data-add="${id}">${on ? '✓ ' + t('price.added') : '+ ' + t('price.add')}</button></li>`;
  }).join('');
}
function renderTeam() {
  $('#teamList').innerHTML = MASTERS.map(([id, lvl, a, b, img], i) => {
    const [name, spec] = t('m.' + id);
    return `<article class="mst" style="--i:${i}"><div class="ava"><img src="${IMG(img)}" alt="" loading="lazy" /><span>${name[0]}</span><em class="lv lv-${lvl}">${t('lvl.' + lvl)}</em></div><h3>${name}</h3><p>${spec}</p><p class="hrs">${fill(t('team.h'), { a, b })} · ${fill(t('team.x'), { k: LVL[lvl] })}</p><button type="button" class="btn btn-line" data-pick="${id}">${t('team.pick')}</button></article>`;
  }).join('');
}
function renderGal() {
  const pics = ['fade', 'beard', 'hall', 'clipper', 'tools', 'chair'];
  const row = pics.map((p) => `<figure><img src="${IMG(p)}" alt="" loading="lazy" /></figure>`).join('');
  $('#gal').innerHTML = row + row;
}
function renderShop() {
  const c = cart.get();
  $('#shopList').innerHTML = GOODS.map(([id, p]) => {
    const [n, d] = t('g.' + id);
    return `<article class="good g-${id}"><div class="jar" aria-hidden="true"><i></i></div><h3>${n}</h3><p>${d}</p><div class="grow"><b>${money(p)}</b>${c[id] ? `<div class="qty"><button type="button" data-q="${id}" data-d="-1">−</button><span>${c[id]}</span><button type="button" data-q="${id}" data-d="1">+</button></div>` : `<button type="button" class="pbtn" data-q="${id}" data-d="1">${t('shop.add')}</button>`}</div></article>`;
  }).join('');
  $('#giftChips').innerHTML = GIFTS.map((g) => `<a class="chip big" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, fill(t('gift.msg'), { s: money(g) }))}">${money(g)}</a>`).join('');
}
const chip = (v, label, on, a) => `<button type="button" class="chip${on ? ' on' : ''}" data-${a}="${v}">${label}</button>`;
function renderForm() {
  $('#fMaster').innerHTML = [chip('any', t('book.any'), st.master === 'any', 'm'), ...MASTERS.map(([id, lvl]) => chip(id, `${t('m.' + id)[0]} <small>${t('lvl.' + lvl)}</small>`, st.master === id, 'm'))].join('');
  $('#fDay').innerHTML = days().map((_, i) => chip(i, dayLabel(i), st.day === i, 'd')).join('');
  const sl = slots();
  if (st.h != null && !sl.find((s) => s.h === st.h && s.free)) st.h = null;
  const d = days()[st.day];
  const morning = d.getDay() >= 1 && d.getDay() <= 4;
  $('#fTime').innerHTML = sl.some((s) => s.free)
    ? sl.map((s) => `<button type="button" class="slot${s.free ? '' : ' off'}${st.h === s.h ? ' on' : ''}${morning && s.h < 12 && s.free ? ' sale' : ''}" data-h="${s.h}" ${s.free ? '' : 'disabled'}>${s.h}:00</button>`).join('')
    : `<p class="empty">${t(st.day === 0 ? 'book.late' : 'book.full')}</p>`;
  renderBasket();
}
function renderBasket() {
  const c = calc();
  const from = c.exact ? '' : t('book.from') + ' ';
  const svcRows = [...visit].map((id) => `<li><span>${t('svc.' + id)}</span><b>${from}${money(priceAt(id, c.lvl))}</b><button type="button" data-rm="${id}" aria-label="×">×</button></li>`).join('');
  const gRows = c.goods.map(([id, p, q]) => `<li><span>${t('g.' + id)[0]} ×${q}</span><b>${money(p * q)}</b><button type="button" data-q="${id}" data-d="-1" aria-label="−">−</button></li>`).join('');
  $('#basket').innerHTML = visit.size || c.goods.length
    ? `${visit.size ? `<p class="bh">${t('book.svcs')} · ${c.mins} ${t('book.min')}</p><ul>${svcRows}</ul>` : ''}${c.goods.length ? `<p class="bh">${t('book.goods')}</p><ul>${gRows}</ul>` : ''}`
    : `<p class="empty">${t('book.empty')}</p>`;
  $('#sum').innerHTML = `<span>${c.best ? `${t('book.disc')} (${t('book.' + c.best[0])}): −${money(c.disc)}` : t('book.total')}</span><b>${from}${money(c.total)}</b>`;
  const n = visit.size + cart.count();
  $('#barTxt').textContent = fill(t('bar.txt'), { n, sum: from + money(c.total) });
  $('#bar').classList.toggle('on', n > 0);
}

function renderAll() {
  renderFacts();
  renderDeals();
  renderTabs();
  renderPrice();
  renderTeam();
  renderShop();
  renderForm();
  $('#faqList').innerHTML = t('faq.q').map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}</summary><p>${a}</p></details>`).join('');
}

// ---------- события ----------
const goBook = () => $('#book').scrollIntoView({ behavior: 'smooth' });
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-tab],[data-lvl],[data-add],[data-rm],[data-q],[data-pick],[data-deal],[data-stamp],[data-m],[data-d]:not([data-q]),[data-h]');
  if (!el) return;
  const ds = el.dataset;
  if (ds.tab) { st.tab = ds.tab; renderTabs(); renderPrice(); gsap.from('#plist li', { y: 20, opacity: 0, stagger: 0.04, duration: 0.5, ease: 'expo.out' }); }
  else if (ds.lvl) {
    st.lvl = ds.lvl;
    renderTabs();
    $$('.pv').forEach((b) => {
      const to = priceAt(b.dataset.p, st.lvl);
      const o = { v: parseInt(b.textContent.replace(/\D/g, ''), 10) || to };
      gsap.to(o, { v: to, duration: 0.5, ease: 'power2.out', onUpdate: () => (b.textContent = money(round(o.v / 1) )) });
    });
  }
  else if (ds.add) {
    visit.has(ds.add) ? visit.delete(ds.add) : visit.add(ds.add);
    renderPrice();
    renderBasket();
    if (visit.has(ds.add)) toast('✓ ' + t('svc.' + ds.add));
  }
  else if (ds.rm) { visit.delete(ds.rm); renderPrice(); renderBasket(); }
  else if (ds.q) { cart.add(ds.q, +ds.d); renderShop(); renderBasket(); if (+ds.d > 0) toast('✓ ' + t('g.' + ds.q)[0]); }
  else if (ds.pick) { st.master = ds.pick; renderForm(); goBook(); }
  else if (ds.stamp) { st.stamps = +ds.stamp === st.stamps ? +ds.stamp - 1 : Math.min(5, +ds.stamp); renderDeals(); }
  else if (ds.deal) {
    if (ds.deal === 'first') { st.promo = 'KEZEK15'; $('#fPromo').value = 'KEZEK15'; navigator.clipboard?.writeText('KEZEK15').catch(() => {}); toast(t('book.ok')); renderBasket(); }
    if (ds.deal === 'morning') {
      const i = days().findIndex((d, k) => k > 0 && d.getDay() >= 1 && d.getDay() <= 4);
      st.day = i; st.h = null; renderForm(); goBook();
    }
    if (ds.deal === 'son') { visit.add('cut'); visit.add('kid'); renderPrice(); renderBasket(); goBook(); }
  }
  else if (el.closest('#form')) {
    if (ds.m) st.master = ds.m;
    if (ds.d != null) { st.day = +ds.d; }
    if (ds.h != null) st.h = +ds.h;
    renderForm();
  }
});
$('#fPromo').addEventListener('change', (e) => {
  const v = e.target.value.trim().toUpperCase();
  e.target.value = v;
  st.promo = v;
  if (v) toast(PROMO[v] ? t('book.ok') : t('book.bad'));
  renderBasket();
});

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!visit.size) return toast(t('book.needS'));
  if (st.h == null) return toast(t('book.needT'));
  const n = $('#fName').value.trim();
  if (!n) { $('#fName').focus(); return toast(t('book.needN')); }
  const c = calc();
  const g = c.goods.length ? `${t('book.goods')}: ${c.goods.map(([id, , q]) => `${t('g.' + id)[0]} ×${q}`).join(', ')}\n` : '';
  const msg = fill(t('book.msg'), {
    s: [...visit].map((id) => t('svc.' + id)).join(', '),
    m: `${t('m.' + c.who)[0]} (${t('lvl.' + c.lvl)})`,
    d: dayLabel(st.day).toLowerCase(), t: st.h + ':00', g,
    sum: money(c.total), disc: c.best ? ` (${t('book.disc')} ${t('book.' + c.best[0])} −${money(c.disc)})` : '', n,
  });
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});

i18n.on(renderAll);
renderGal();
i18n.apply();
setInterval(() => st.day === 0 && renderForm(), 60000);

// ---------- анимации ----------
gsap.from('.hero-in > *', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' });
gsap.fromTo('.hero-img', { scale: 1.15 }, { scale: 1, duration: 2.2, ease: 'expo.out' });
gsap.to('.hero-img', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
gsap.to('#gal', { xPercent: -25, ease: 'none', scrollTrigger: { trigger: '.gal', start: 'top bottom', end: 'bottom top', scrub: true } });
$$('.sec .over, .sec .hl, .deal, .mst, .good, .card, .info > div').forEach((el) => {
  gsap.from(el, { y: 36, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
});
