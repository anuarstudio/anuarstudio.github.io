// Maraffet — прототип уровня «Бизнес» для салона в Караганде и Темиртау.
// Прайс из их Dikidi по категориям + поиск, «соберите визит» (сумма и время), акции декабря с отсчётом,
// SPA-ритуалы, мастера с рейтингом из Dikidi, два филиала. Запись ведёт в их Dikidi.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { $, $$, money, fill, az, toast } from '../../shared/kit.js';

const IMG = (f) => `../../media/maraffet/${f}.webp`;
const DIKIDI = 'https://dikidi.net/g435392';
const DIKIDI_KRG = 'https://dikidi.net/g435392?p=1.sp-pi&c=2106132';

// [категория, RU, KZ, EN, цена, «от», минуты]
const S = [
  ['hair', 'Air Touch', 'Air Touch', 'Air Touch', 70000, 1, 240],
  ['hair', 'Бразильский блонд', 'Бразилиялық блонд', 'Brazilian blonde', 60000, 1, 240],
  ['hair', 'Шатуш', 'Шатуш', 'Shatush', 60000, 1, 240],
  ['hair', 'Тотал блонд', 'Тотал блонд', 'Total blonde', 50000, 0, 240],
  ['hair', 'Мелирование', 'Мелирлеу', 'Highlights', 48000, 1, 240],
  ['hair', 'Контуринг', 'Контуринг', 'Contouring', 27000, 1, 180],
  ['hair', 'Окрашивание тон в тон', 'Бір реңкпен бояу', 'Tone-on-tone colour', 25000, 1, 120],
  ['hair', 'Окрашивание корней (3 см)', 'Түбін бояу (3 см)', 'Root colour (3 cm)', 18000, 1, 120],
  ['hair', 'Мужское окрашивание', 'Ерлер бояуы', "Men's colour", 10000, 0, 60],
  ['hair', 'Смывка', 'Бояуды кетіру', 'Colour removal', 60000, 0, 360],
  ['hair', 'Био выпрямление', 'Био түзету', 'Bio straightening', 40000, 1, 240],
  ['hair', 'Био завивка', 'Био бұйралау', 'Bio perm', 26000, 1, 180],
  ['hair', 'Стрижка женская', 'Әйелдер шаш қиюы', "Women's haircut", 8000, 1, 60],
  ['hair', 'Стрижка мужская', 'Ерлер шаш қиюы', "Men's haircut", 5000, 0, 60],
  ['hair', 'Детская стрижка до 10 лет', '10 жасқа дейінгі балалар', 'Kids haircut under 10', 4000, 0, 60],
  ['hair', 'Чёлка', 'Кекіл', 'Fringe trim', 3000, 0, 20],
  ['hair', 'Укладка объём', 'Көлемді сәндеу', 'Volume styling', 8000, 1, 60],
  ['hair', 'Мытьё головы с укладкой', 'Жуу және сәндеу', 'Wash & style', 8000, 0, 60],
  ['hair', 'Причёска любой сложности', 'Кез келген шаш үлгісі', 'Any updo', 10000, 1, 60],
  ['hair', 'Свадебная причёска', 'Үйлену шаш үлгісі', 'Bridal hairstyle', 14000, 0, 90],
  ['hair', 'Консультация', 'Кеңес', 'Consultation', 2000, 0, 30],
  ['spa', 'Relax spa', 'Relax spa', 'Relax spa', 17900, 0, 90],
  ['spa', 'Peeling spa', 'Peeling spa', 'Peeling spa', 24900, 0, 120],
  ['spa', 'Tokio spa', 'Tokio spa', 'Tokio spa', 40000, 0, 120],
  ['spa', 'Tokio inkarami', 'Tokio inkarami', 'Tokio inkarami', 50000, 1, 120],
  ['spa', 'SPA мужское', 'Ерлер SPA', "Men's spa", 18900, 0, 120],
  ['spa', 'SPA детское', 'Балалар SPA', 'Kids spa', 14900, 0, 90],
  ['spa', 'Silk touch', 'Silk touch', 'Silk touch', 50000, 0, 240],
  ['spa', 'Липидное восстановление', 'Липидті қалпына келтіру', 'Lipid repair', 20000, 1, 120],
  ['spa', 'Ритуал абсолютной красоты волос', 'Шаш сұлулығы рәсімі', 'Absolute beauty ritual', 20000, 0, 120],
  ['spa', 'Ритуал от выпадения, для роста', 'Шаш түсуіне қарсы рәсім', 'Anti hair-loss ritual', 20000, 0, 120],
  ['spa', 'Ритуал уплотнение', 'Тығыздау рәсімі', 'Thickening ritual', 18000, 1, 120],
  ['spa', 'Аппаратное лечение для роста', 'Өсуге аппараттық ем', 'Hair growth device therapy', 35000, 1, 150],
  ['spa', 'Полировка', 'Шаш ұштарын тегістеу', 'Hair polishing', 10000, 1, 60],
  ['nails', 'Маникюр + гель-покрытие', 'Маникюр + гель жабын', 'Manicure + gel polish', 9500, 0, 90],
  ['nails', 'Маникюр без покрытия', 'Жабынсыз маникюр', 'Manicure, no polish', 5500, 0, 60],
  ['nails', 'Японский маникюр', 'Жапон маникюры', 'Japanese manicure', 8000, 0, 60],
  ['nails', 'Маникюр + бондирование', 'Маникюр + бондинг', 'Manicure + bonding', 7000, 0, 60],
  ['nails', 'Наращивание ногтей гелем', 'Гельмен ұзарту', 'Gel nail extensions', 10000, 1, 120],
  ['nails', 'Педикюр: полная обработка + покрытие', 'Педикюр: толық + жабын', 'Full pedicure + polish', 12000, 0, 90],
  ['nails', 'Педикюр: пальчики + покрытие', 'Педикюр: саусақ + жабын', 'Toe pedicure + polish', 9500, 0, 90],
  ['nails', 'Педикюр: пальчики и стопа', 'Педикюр: саусақ және таба', 'Toes & feet pedicure', 9000, 0, 60],
  ['nails', 'Френч', 'Френч', 'French', 1500, 0, 20],
  ['nails', 'Дизайн', 'Дизайн', 'Nail art', 1500, 1, 20],
  ['nails', 'Снятие', 'Алып тастау', 'Removal', 1500, 0, 20],
  ['brows', 'Ламинирование + коррекция + окрашивание бровей', 'Қас ламинациясы + түзету + бояу', 'Brow lamination + shaping + tint', 11000, 0, 60],
  ['brows', 'Ламинирование бровей', 'Қас ламинациясы', 'Brow lamination', 7500, 0, 60],
  ['brows', 'Коррекция + окрашивание бровей', 'Қас түзету + бояу', 'Brow shaping + tint', 6500, 0, 60],
  ['brows', 'Коррекция бровей', 'Қас түзету', 'Brow shaping', 4000, 0, 30],
  ['brows', 'Мусульманская коррекция бровей', 'Мұсылманша қас түзету', 'Halal brow shaping', 5500, 0, 40],
  ['brows', 'Ламинирование ресниц (с окрашиванием)', 'Кірпік ламинациясы (бояумен)', 'Lash lift with tint', 10500, 0, 90],
  ['brows', 'Наращивание ресниц, классика', 'Кірпік ұзарту, классика', 'Classic lash extensions', 7000, 0, 120],
  ['brows', 'Наращивание ресниц 2–3D', 'Кірпік ұзарту 2–3D', 'Lash extensions 2–3D', 8000, 0, 120],
  ['brows', 'LED-ресницы 2–5D', 'LED кірпік 2–5D', 'LED lashes 2–5D', 12500, 0, 120],
  ['sugar', 'Глубокое бикини', 'Терең бикини', 'Deep bikini', 7000, 0, 60],
  ['sugar', 'Бикини классика', 'Классикалық бикини', 'Classic bikini', 4000, 0, 40],
  ['sugar', 'Ноги полностью', 'Аяқ толық', 'Full legs', 7000, 0, 60],
  ['sugar', 'Ноги до колен', 'Аяқ тізеге дейін', 'Lower legs', 5500, 0, 60],
  ['sugar', 'Руки полностью', 'Қол толық', 'Full arms', 4500, 0, 60],
  ['sugar', 'Подмышки', 'Қолтық', 'Underarms', 2500, 0, 20],
  ['sugar', 'Лицо полностью', 'Бет толық', 'Full face', 4000, 0, 60],
  ['makeup', 'Свадебный макияж / узату', 'Үйлену / ұзату макияжы', 'Bridal / uzatu makeup', 16000, 0, 90],
  ['makeup', 'Макияж любой сложности', 'Кез келген макияж', 'Any makeup', 12000, 0, 60],
  ['makeup', 'Перманентный макияж бровей или губ', 'Қас не ерін перманенті', 'Permanent brows or lips', 30000, 0, 120],
  ['makeup', 'Peeling с уходом Viart', 'Viart күтімімен пилинг', 'Viart peeling with care', 25000, 0, 120],
  ['makeup', 'Карбоновый пилинг', 'Көміртекті пилинг', 'Carbon peel', 25000, 0, 60],
  ['makeup', 'Удаление татуажа бровей', 'Қас татуажын кетіру', 'Brow tattoo removal', 10000, 0, 60],
  ['makeup', 'Удаление татуажа век', 'Қабақ татуажын кетіру', 'Eyeliner tattoo removal', 20000, 0, 40],
  ['makeup', 'Удаление татуировок', 'Татуировка кетіру', 'Tattoo removal', 5000, 0, 60],
];
const CATS = { hair: 'blonde', spa: 'care', nails: 'nails', brows: 'brows', sugar: 'pedi', makeup: 'bride' };
// [имя, уровень, оценка, отзывов] — из Dikidi, филиал Караганда
const TEAM = [
  ['Дамира', 'top', '5.0', 22], ['Роза', 'top', '5.0', 27], ['Людмила', 'top', '4.7', 31], ['Малика', 'top', '5.0', 10],
  ['Акбота', 'top', '4.9', 11], ['Салиман', 'top', '5.0', 6], ['Каракат', 'top', '5.0', 3], ['Милана', 'master', '4.5', 8],
];
const NAME_EN = { Дамира: 'Damira', Роза: 'Roza', Людмила: 'Lyudmila', Малика: 'Malika', Акбота: 'Akbota', Салиман: 'Saliman', Каракат: 'Karakat', Милана: 'Milana' };
const GAL = ['styling', 'nails', 'bride', 'headspa', 'blonde', 'care', 'brows', 'pedi'];

const dict = {
  ru: {
    meta: { title: 'Maraffet — салон красоты в Караганде и Темиртау' },
    nav: { spa: 'SPA головы', price: 'Цены', team: 'Мастера', where: 'Адреса', book: 'Записаться' },
    hero: {
      over: 'Салон красоты · Караганда · Темиртау',
      t: 'Красота, к&nbsp;которой <em>возвращаются</em>',
      p: 'Первое SPA головы в городе, восстановление волос, окрашивание, ногти, брови и ресницы — больше 100 услуг в двух филиалах.',
      cta: 'Записаться онлайн',
      cta2: 'Смотреть цены',
    },
    stats: [['4.8 ★', '126 оценок в Dikidi'], ['100+', 'услуг'], ['90 000+', 'довольных клиентов'], ['2', 'филиала']],
    promo: {
      k: 'Декабрь — месяц красоты и подарков',
      t: 'Акции <em>месяца</em>',
      left: 'До конца акций:',
      days: '{n} дн.',
      book: 'Забронировать',
    },
    deals: [
      ['Маникюр + педикюр', '14 500 ₸', '16 500 ₸', 'В Караганде и Темиртау. Окошек по акции немного — лучше не тянуть.'],
      ['Сложное окрашивание', '60 000 ₸', '', 'Акция недели: Air Touch, шатуш, бразильский блонд.'],
      ['Подарки каждую неделю', '−%', '', 'Каждую неделю декабря — новые скидки и предложения. Следите в Instagram.'],
    ],
    spa: {
      k: 'SPA головы',
      t: 'Час, после которого <em>не&nbsp;хочется вставать</em>',
      p: 'Массаж кожи головы, пилинг и уход под тёплой водой. Волосы становятся мягкими и блестящими, а вы — спокойной.',
      add: 'В визит',
    },
    price: {
      k: 'Цены',
      t: 'Прайс <em>без звонков</em>',
      p: 'Цены из нашей онлайн-записи. Добавляйте услуги в визит — сумма и время посчитаются сами.',
      ph: 'Найти услугу: «ламинирование», «бикини»…',
      none: 'Ничего не нашли. Напишите нам в Direct — подскажем.',
      cats: { hair: 'Волосы', spa: 'SPA и уход', nails: 'Ногти', brows: 'Брови и ресницы', sugar: 'Шугаринг', makeup: 'Макияж и кожа' },
      caps: { hair: 'Окрашивание и стрижки', spa: 'Восстановление волос', nails: 'Маникюр и педикюр', brows: 'Брови и ресницы', sugar: 'Шугаринг', makeup: 'Макияж и чистка кожи' },
      from: 'от',
      add: 'В визит',
      added: 'В визите',
      min: 'мин',
      h: 'ч',
    },
    team: {
      k: 'Мастера',
      t: 'Команда с <em>рейтингом 4.8</em>',
      top: 'Топ-мастер',
      master: 'Мастер',
      rev: '{n} отзывов',
      book: 'Записаться',
      note: 'Рейтинг и отзывы — из онлайн-записи Dikidi, филиал в Караганде.',
    },
    where: {
      k: 'Адреса',
      t: 'Два салона — <em>выберите ближе</em>',
      book: 'Записаться сюда',
      map: 'Маршрут в 2ГИС',
    },
    branches: [['Караганда', 'ул. Ашимова, 15', 'krg'], ['Темиртау', 'ул. Сейфулина, 28', 'tmr']],
    visit: {
      open: 'Список',
      book: 'Записаться',
      title: 'Ваш визит',
      total: 'Итого',
      hint: 'Скопируйте список и вставьте в комментарий к записи или отправьте нам в Direct.',
      copy: 'Скопировать список',
      copied: 'Список скопирован',
      n: '{n} усл.',
      added: 'Добавлено в визит',
    },
    foot: 'Прототип сайта. Цены и мастера взяты из открытой онлайн-записи; фото — иллюстрации.',
  },
  kz: {
    meta: { title: 'Maraffet — Қарағанды мен Теміртаудағы сұлулық салоны' },
    nav: { spa: 'Бас SPA', price: 'Бағалар', team: 'Шеберлер', where: 'Мекенжай', book: 'Жазылу' },
    hero: {
      over: 'Сұлулық салоны · Қарағанды · Теміртау',
      t: 'Қайта-қайта <em>оралатын</em> сұлулық',
      p: 'Қаладағы алғашқы бас SPA, шашты қалпына келтіру, бояу, тырнақ, қас пен кірпік — екі филиалда 100-ден астам қызмет.',
      cta: 'Онлайн жазылу',
      cta2: 'Бағаларды көру',
    },
    stats: [['4.8 ★', 'Dikidi-де 126 баға'], ['100+', 'қызмет'], ['90 000+', 'риза клиент'], ['2', 'филиал']],
    promo: {
      k: 'Желтоқсан — сұлулық пен сыйлықтар айы',
      t: 'Айдың <em>акциялары</em>',
      left: 'Акция аяқталуына:',
      days: '{n} күн',
      book: 'Брондау',
    },
    deals: [
      ['Маникюр + педикюр', '14 500 ₸', '16 500 ₸', 'Қарағанды мен Теміртауда. Акциямен орын аз — кешіктірмеңіз.'],
      ['Күрделі бояу', '60 000 ₸', '', 'Апта акциясы: Air Touch, шатуш, бразилиялық блонд.'],
      ['Әр апта — сыйлық', '−%', '', 'Желтоқсанның әр аптасында жаңа жеңілдіктер. Instagram-да қадағалаңыз.'],
    ],
    spa: {
      k: 'Бас SPA',
      t: 'Тұрғың <em>келмейтін</em> бір сағат',
      p: 'Бас терісінің массажы, пилинг және жылы сумен күтім. Шаш жұмсақ әрі жылтыр, ал сіз — тыныш.',
      add: 'Сапарға',
    },
    price: {
      k: 'Бағалар',
      t: 'Қоңыраусыз <em>прайс</em>',
      p: 'Бағалар онлайн жазылудан алынған. Қызметтерді сапарға қосыңыз — сомасы мен уақыты өзі есептеледі.',
      ph: 'Қызметті іздеу: «ламинация», «бикини»…',
      none: 'Ештеңе табылмады. Direct-ке жазыңыз — көмектесеміз.',
      cats: { hair: 'Шаш', spa: 'SPA және күтім', nails: 'Тырнақ', brows: 'Қас пен кірпік', sugar: 'Шугаринг', makeup: 'Макияж және тері' },
      caps: { hair: 'Бояу және шаш қию', spa: 'Шашты қалпына келтіру', nails: 'Маникюр мен педикюр', brows: 'Қас пен кірпік', sugar: 'Шугаринг', makeup: 'Макияж және тері тазалау' },
      from: 'бастап',
      add: 'Сапарға',
      added: 'Сапарда',
      min: 'мин',
      h: 'сағ',
    },
    team: {
      k: 'Шеберлер',
      t: 'Рейтингі <em>4.8</em> команда',
      top: 'Топ-шебер',
      master: 'Шебер',
      rev: '{n} пікір',
      book: 'Жазылу',
      note: 'Рейтинг пен пікірлер Dikidi онлайн жазылуынан алынды, Қарағанды филиалы.',
    },
    where: {
      k: 'Мекенжай',
      t: 'Екі салон — <em>жақынын таңдаңыз</em>',
      book: 'Осында жазылу',
      map: '2ГИС-те бағыт',
    },
    branches: [['Қарағанды', 'Әшімов к-сі, 15', 'krg'], ['Теміртау', 'Сейфуллин к-сі, 28', 'tmr']],
    visit: {
      open: 'Тізім',
      book: 'Жазылу',
      title: 'Сіздің сапарыңыз',
      total: 'Барлығы',
      hint: 'Тізімді көшіріп, жазылу пікіріне қойыңыз немесе Direct-ке жіберіңіз.',
      copy: 'Тізімді көшіру',
      copied: 'Тізім көшірілді',
      n: '{n} қызмет',
      added: 'Сапарға қосылды',
    },
    foot: 'Сайт прототипі. Бағалар мен шеберлер ашық онлайн жазылудан алынды; фотосуреттер — иллюстрация.',
  },
  en: {
    meta: { title: 'Maraffet — beauty salon in Karaganda and Temirtau' },
    nav: { spa: 'Head spa', price: 'Prices', team: 'Team', where: 'Locations', book: 'Book' },
    hero: {
      over: 'Beauty salon · Karaganda · Temirtau',
      t: 'Beauty you <em>come back</em> for',
      p: 'The first head spa in the city, hair repair, colour, nails, brows and lashes — over 100 services in two salons.',
      cta: 'Book online',
      cta2: 'See prices',
    },
    stats: [['4.8 ★', '126 ratings on Dikidi'], ['100+', 'services'], ['90,000+', 'happy clients'], ['2', 'salons']],
    promo: {
      k: 'December — a month of beauty and gifts',
      t: 'This month’s <em>offers</em>',
      left: 'Offers end in:',
      days: '{n} days',
      book: 'Book it',
    },
    deals: [
      ['Manicure + pedicure', '14,500 ₸', '16,500 ₸', 'In Karaganda and Temirtau. Limited slots — book early.'],
      ['Complex colouring', '60,000 ₸', '', 'Offer of the week: Air Touch, shatush, Brazilian blonde.'],
      ['Gifts every week', '−%', '', 'New discounts every week of December. Follow us on Instagram.'],
    ],
    spa: {
      k: 'Head spa',
      t: 'An hour you <em>won’t want to end</em>',
      p: 'Scalp massage, peeling and care under warm water. Soft, shiny hair — and a calm you.',
      add: 'Add',
    },
    price: {
      k: 'Prices',
      t: 'Prices <em>without calls</em>',
      p: 'Prices from our online booking. Add services to your visit — the total and time add up automatically.',
      ph: 'Find a service: “lamination”, “bikini”…',
      none: 'Nothing found. Message us on Instagram — we’ll help.',
      cats: { hair: 'Hair', spa: 'Spa & care', nails: 'Nails', brows: 'Brows & lashes', sugar: 'Sugaring', makeup: 'Makeup & skin' },
      caps: { hair: 'Colour and cuts', spa: 'Hair repair', nails: 'Manicure and pedicure', brows: 'Brows and lashes', sugar: 'Sugaring', makeup: 'Makeup and skin care' },
      from: 'from',
      add: 'Add',
      added: 'Added',
      min: 'min',
      h: 'h',
    },
    team: {
      k: 'Team',
      t: 'A team rated <em>4.8</em>',
      top: 'Top stylist',
      master: 'Stylist',
      rev: '{n} reviews',
      book: 'Book',
      note: 'Ratings and reviews are from Dikidi online booking, Karaganda salon.',
    },
    where: {
      k: 'Locations',
      t: 'Two salons — <em>pick the closest</em>',
      book: 'Book here',
      map: 'Route in 2GIS',
    },
    branches: [['Karaganda', '15 Ashimov St', 'krg'], ['Temirtau', '28 Seifullin St', 'tmr']],
    visit: {
      open: 'List',
      book: 'Book',
      title: 'Your visit',
      total: 'Total',
      hint: 'Copy the list and paste it into the booking comment or send it to us on Instagram.',
      copy: 'Copy list',
      copied: 'List copied',
      n: '{n} services',
      added: 'Added to your visit',
    },
    foot: 'Website prototype. Prices and team are from the public online booking; photos are illustrations.',
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'Maraffet');
const t = i18n.t;
const L = () => ({ ru: 1, kz: 2, en: 3 })[i18n.lang] || 1;
const nm = (s) => s[L()];
const dur = (m) => (m >= 60 ? `${Math.floor(m / 60)} ${t('price.h')}${m % 60 ? ` ${m % 60} ${t('price.min')}` : ''}` : `${m} ${t('price.min')}`);
const cost = (s) => `${s[5] ? t('price.from') + ' ' : ''}${money(s[4])}`;

$$('.book-link').forEach((a) => (a.href = DIKIDI));

// визит: индексы услуг из S (живёт до перезагрузки)
const visit = new Set();
let cat = 'hair';

function drawStats() {
  $('#stats').innerHTML = t('stats').map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
}

function drawDeals() {
  const end = new Date(2026, 11, 31, 23, 59);
  const n = Math.max(0, Math.ceil((end - az()) / 864e5));
  $('#daysLeft').textContent = fill(t('promo.days'), { n });
  const img = ['nails', 'blonde', 'care'];
  $('#deals').innerHTML = t('deals')
    .map(
      ([h, p, old, d], i) => `<article class="deal rv">
        <img src="${IMG(img[i])}" alt="" loading="lazy" />
        <div class="deal-in"><h3>${h}</h3>
        <p class="deal-p"><b>${p}</b>${old ? `<s>${old}</s>` : ''}</p>
        <p class="muted">${d}</p>
        <a class="btn btn-dark" href="${DIKIDI}" target="_blank" rel="noopener">${t('promo.book')}</a></div>
      </article>`,
    )
    .join('');
}

function addBtn(i) {
  const on = visit.has(i);
  return `<button type="button" class="add${on ? ' on' : ''}" data-add="${i}" aria-pressed="${on}">${on ? '✓ ' + t('price.added') : '+ ' + t('price.add')}</button>`;
}

function drawRituals() {
  $('#rituals').innerHTML = S.map((s, i) => [s, i])
    .filter(([s]) => s[0] === 'spa')
    .slice(0, 6)
    .map(([s, i]) => `<li><div><b>${nm(s)}</b><span>${dur(s[6])}</span></div><em>${cost(s)}</em>${addBtn(i)}</li>`)
    .join('');
}

function drawTabs() {
  $('#tabs').innerHTML = Object.keys(CATS)
    .map((c) => `<button type="button" role="tab" data-cat="${c}" aria-selected="${c === cat}" class="${c === cat ? 'on' : ''}">${t('price.cats.' + c)}</button>`)
    .join('');
}

function drawList() {
  const q = $('#q').value.trim().toLowerCase();
  const rows = S.map((s, i) => [s, i]).filter(([s]) => (q ? [s[1], s[2], s[3]].some((x) => x.toLowerCase().includes(q)) : s[0] === cat));
  $('#plist').innerHTML = rows.length
    ? rows
        .map(([s, i]) => `<li><div class="pn"><b>${nm(s)}</b><span>${q ? t('price.cats.' + s[0]) + ' · ' : ''}${dur(s[6])}</span></div><em>${cost(s)}</em>${addBtn(i)}</li>`)
        .join('')
    : `<li class="none">${t('price.none')}</li>`;
  const c = q && rows.length ? rows[0][0][0] : cat;
  const img = $('#catImg');
  const src = IMG(CATS[c]);
  if (!img.src.endsWith(src.slice(5))) {
    img.classList.add('swap');
    setTimeout(() => {
      img.src = src;
      img.classList.remove('swap');
    }, 180);
  }
  $('#catCap').textContent = t('price.caps.' + c);
}

function drawTeam() {
  $('#teamList').innerHTML = TEAM.map(
    ([n, lvl, r, c], i) => `<article class="mst rv" style="--i:${i % 4}">
      <div class="mono">${(i18n.lang === 'ru' || i18n.lang === 'kz' ? n : NAME_EN[n])[0]}</div>
      <h3>${i18n.lang === 'en' ? NAME_EN[n] : n}</h3>
      <p class="lvl">${t('team.' + lvl)}</p>
      <p class="rate"><b>★ ${r}</b> · ${fill(t('team.rev'), { n: c })}</p>
      <a class="btn btn-line-l" href="${DIKIDI_KRG}" target="_blank" rel="noopener">${t('team.book')}</a>
    </article>`,
  ).join('');
}

function drawGal() {
  const one = GAL.map((g) => `<img src="${IMG(g)}" alt="" loading="lazy" />`).join('');
  $('#gal').innerHTML = one + one;
}

function drawBranches() {
  $('#branches').innerHTML = t('branches')
    .map(
      ([city, addr, id], i) => `<article class="br rv">
        <img src="${IMG(i ? 'styling' : 'interior-sm')}" alt="" loading="lazy" />
        <div><h3>${city}</h3><p>${addr}</p>
        <div class="br-btns">
          <a class="btn btn-dark" href="${id === 'krg' ? DIKIDI_KRG : DIKIDI}" target="_blank" rel="noopener">${t('where.book')}</a>
          <a class="btn btn-line" href="https://2gis.kz/search/${encodeURIComponent((id === 'krg' ? 'Караганда ' : 'Темиртау ') + 'Maraffet')}" target="_blank" rel="noopener">${t('where.map')}</a>
        </div></div>
      </article>`,
    )
    .join('');
}

function drawVisit() {
  const list = [...visit].map((i) => S[i]);
  const sum = list.reduce((a, s) => a + s[4], 0);
  const mins = list.reduce((a, s) => a + s[6], 0);
  const anyFrom = list.some((s) => s[5]);
  const total = `${anyFrom ? t('price.from') + ' ' : ''}${money(sum)} · ${dur(mins)}`;
  $('#visit').hidden = !list.length;
  document.body.classList.toggle('has-visit', list.length > 0);
  $('#vCount').textContent = fill(t('visit.n'), { n: list.length });
  $('#vSum').textContent = total;
  $('#vTotal').textContent = total;
  $('#vList').innerHTML = [...visit]
    .map((i) => `<li><span>${nm(S[i])}</span><em>${cost(S[i])}</em><button type="button" data-del="${i}" aria-label="remove">×</button></li>`)
    .join('');
  if (!list.length && $('#sheet').open) $('#sheet').close();
}

function drawAll() {
  drawStats();
  drawDeals();
  drawRituals();
  drawTabs();
  drawList();
  drawTeam();
  drawBranches();
  drawVisit();
  reveal();
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-add]');
  if (a) {
    const i = +a.dataset.add;
    if (visit.has(i)) visit.delete(i);
    else {
      visit.add(i);
      toast(t('visit.added'));
    }
    drawRituals();
    drawList();
    drawVisit();
    return;
  }
  const d = e.target.closest('[data-del]');
  if (d) {
    visit.delete(+d.dataset.del);
    drawRituals();
    drawList();
    drawVisit();
    return;
  }
  const tab = e.target.closest('[data-cat]');
  if (tab) {
    cat = tab.dataset.cat;
    $('#q').value = '';
    drawTabs();
    drawList();
  }
});
$('#q').addEventListener('input', drawList);
$('#vOpen').addEventListener('click', () => $('#sheet').showModal());
$('#vClose').addEventListener('click', () => $('#sheet').close());
$('#sheet').addEventListener('click', (e) => e.target === $('#sheet') && $('#sheet').close());
$('#vCopy').addEventListener('click', async () => {
  const txt = [...visit].map((i) => `• ${nm(S[i])} — ${cost(S[i])}`).join('\n') + `\n${t('visit.total')}: ${$('#vTotal').textContent}`;
  try {
    await navigator.clipboard.writeText(txt);
  } catch {
    /* нет доступа к буферу */
  }
  toast(t('visit.copied'));
});

drawGal();
i18n.on(drawAll);
i18n.apply();
