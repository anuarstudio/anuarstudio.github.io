// Главная Anuar Studio: первый экран, услуги, лучшие проекты, монтаж, цены, доверие, обо мне, этапы, вопросы, статьи.
// Лёгкая: без 3D и библиотек — только CSS-анимации и IntersectionObserver.
import './style.css';
import { createI18n } from '../../shared/i18n.js';
import { wa, CONTACT, HOME_PRICES as P } from '../../shared/config.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ===== ЛУЧШИЕ ПРОЕКТЫ: папка в sites/ и скрин в public/media/works/<папка>.webp =====
// first — какие показывать сразу (остальные по кнопке «Показать все»).
// logo — public/media/logos/<папка>.webp (вырезан из шапки сайта). proto: прототип для реального бизнеса (не клиент).
const WORKS = [
  { id: 'sportmass', name: 'Sportmass', n: 'sport', proto: true, screens: 2 },
  { id: 'kilt-realty', name: 'KILT', n: 'realty' },
  { id: 'tobe-burger', name: 'ТӨБЕ', n: 'burger', screens: 2 },
  { id: 'taraz-sdoba', name: 'Тараз Сдоба', n: 'bakery', proto: true },
  { id: 'rul-auto', name: 'RUL', n: 'auto' },
  { id: 'komir-grill', name: 'KÖMIR', n: 'grill' },
  { id: 'sila-pro', name: 'Сила', n: 'fit', screens: 2 },
  { id: 'coco-nails', name: 'COCO nails', n: 'nails', proto: true },
  { id: 'insmile', name: 'In Smile', n: 'dent', proto: true, live: true },
  { id: 'maraffet', name: 'Maraffet', n: 'beauty', proto: true },
];

// ===== ОБРАЗЦЫ МОНТАЖА: public/media/video/<id>.prev.mp4 (превью), .mp4 (полный), .jpg (обложка) =====
const REELS = ['coffee', 'barber', 'fitness', 'beauty', 'auto', 'clinic', 'flowers', 'renovation'].map((n) => `reel-${n}-premium`);

// ===== ОТЗЫВЫ: только настоящие. Пока массив пуст — секция не показывается.
// Пример: { name: 'Имя, бизнес', text: 'Текст отзыва', src: 'WhatsApp' }
const REVIEWS = [];

// ===== СТАТЬИ: файлы blog/<slug>.html =====
const BLOG = ['sayt-ili-instagram', 'skolko-stoit-sayt', 'kak-popast-v-2gis-i-google', 'zayavki-v-whatsapp'];

const money = (v, l) => {
  const f = (n) => n.toLocaleString('ru-RU').replace(/ /g, ' ');
  const from = { ru: 'от', kz: '', en: 'from' }[l];
  const tail = { ru: '', kz: ' бастап', en: '' }[l];
  if (Array.isArray(v)) return `${f(v[0])}–${f(v[1])} ₸`;
  return l === 'kz' ? `${f(v)} ₸${tail}` : `${from} ${f(v)} ₸`;
};

const T = {
  ru: {
    meta: { title: 'Anuar Studio — сайты под ключ в Караганде и по Казахстану' },
    nav: { wa: 'WhatsApp', menu: 'Меню', services: 'Услуги', works: 'Портфолио', prices: 'Цены', trust: 'Гарантии', how: 'Как я работаю', faq: 'Вопросы', blog: 'Полезное', call: 'Позвонить', discuss: 'Обсудить проект' },
    hero: {
      k: 'Anuar Studio · Караганда и весь Казахстан',
      h: 'Создаю сайты <em>под ключ</em>',
      t1: 'Сайты и магазины', t2: 'Монтаж рилс', t3: 'Домен и хостинг', t4: 'SEO',
      cta1: 'Написать в WhatsApp', cta2: 'Смотреть портфолио',
    },
    stats: { since: 'год старта', projects: 'сайтов и прототипов', geo: 'работаю онлайн' },
    ticker: ['Лендинги', 'Интернет-магазины', 'Чат-боты с ИИ', 'Монтаж рилс', 'Домен и хостинг', 'SEO', 'Заявки в WhatsApp'],
    services: {
      k: 'Услуги', h: 'Всё, чтобы бизнес <em>появился в сети</em>',
      list: [
        ['Сайты и лендинги', 'Одностраничник или большой сайт: дизайн, тексты, адаптация под телефон.'],
        ['Интернет-магазины', 'Каталог, корзина и заказ сразу в WhatsApp или Telegram.'],
        ['Онлайн-сервисы', 'Запись, бронь, личный кабинет, своя мини-CRM.'],
        ['Чат-боты с ИИ', 'Отвечает клиентам 24/7, собирает заявки, знает ваши цены.'],
        ['Монтаж рилс', 'Динамичные ролики для Instagram и TikTok с субтитрами.'],
        ['Домен, хостинг, SEO', 'Подключу домен .kz, настрою SSL, выведу в Google и 2ГИС.'],
      ],
    },
    works: {
      k: 'Портфолио', h: 'Лучшие <em>проекты</em>',
      sub: 'Концепты сайтов для разных ниш — с анимацией, корзиной и записью. Нажмите — откроется кейс: что сделано и ссылка на живой сайт.',
      tag: 'Концепт', open: 'Открыть сайт', more: 'Показать все проекты', less: 'Свернуть',
      n: { realty: 'Недвижимость', wear: 'Магазин одежды', burger: 'Бургерная с корзиной', barber: 'Барбершоп, онлайн-запись', auto: 'Автошкола', fit: 'Фитнес-клуб', grill: 'Доставка шашлыка', coffee: 'Кофейня, предзаказ', detail: 'Детейлинг', vet: 'Ветклиника 24/7', fix: 'Ремонт телефонов', skin: 'Косметика с доставкой', dent: 'Стоматология', flowers: 'Цветы и подарки', repair: 'Ремонт квартир', courses: 'Курсы и обучение', beauty: 'Салон красоты' },
    },
    edit: {
      k: 'Монтаж', h: 'Рилсы, которые <em>смотрят до конца</em>',
      sub: 'Образцы монтажа: ритм, субтитры, графика. Нажмите, чтобы посмотреть со звуком.',
      note: 'Образцы собраны на стоковых кадрах, бренды в роликах вымышленные.',
      n: { 'reel-coffee-premium': 'Кофейня', 'reel-barber-premium': 'Барбершоп', 'reel-fitness-premium': 'Фитнес', 'reel-beauty-premium': 'Салон красоты', 'reel-auto-premium': 'Автосервис', 'reel-clinic-premium': 'Клиника', 'motion-brand': 'Моушн-дизайн', '2d-explainer': '2D-анимация' },
    },
    prices: {
      k: 'Цены', h: 'Прозрачные <em>цены</em>', sub: 'Точная сумма — после короткого разговора о задаче. Цены в тенге.',
      per: { support: '/ мес', reel: 'за ролик' },
      list: {
        landing: ['Лендинг / визитка', 'Одностраничный сайт: услуги, цены, фото, кнопка заявки.'],
        multi: ['Многостраничный сайт', 'Несколько страниц: услуги, о компании, портфолио, контакты.'],
        shop: ['Интернет-магазин', 'Каталог, фильтры, корзина, заказы в WhatsApp/Telegram.'],
        service: ['Онлайн-сервис', 'Запись, бронирование, личный кабинет, админка.'],
        aibot: ['Чат-бот с ИИ', 'Бот в Telegram или WhatsApp, отвечает по вашим данным.'],
        support: ['Поддержка и доработки', 'Правки, новые блоки, обновление цен и фото.'],
        reel: ['Монтаж рилс', 'Ролик до 60 секунд с субтитрами и музыкой.'],
      },
      inclH: 'Что входит в каждый сайт',
      incl: ['Адаптация под все устройства', 'Базовое SEO', 'SSL и быстрая загрузка', 'Заявки в WhatsApp и Telegram', 'Домен и хостинг на год', 'Наполнение текстами и фото', 'Месяц поддержки бесплатно'],
      cta: 'Обсудить',
    },
    trust: {
      k: 'Гарантии', h: 'Почему со мной <em>спокойно</em>',
      list: [
        ['Оплата по этапам', 'Предоплата 50%, остальное — после запуска сайта.'],
        ['Правки включены', 'Два круга правок по дизайну и текстам уже в цене.'],
        ['Всё оформлено на вас', 'Домен и доступы — ваши, сайт не «заложник» разработчика.'],
        ['Встреча вживую', 'В Караганде можно встретиться лично, по стране — созвон.'],
      ],
    },
    reviews: { k: 'Отзывы', h: 'Что говорят <em>клиенты</em>' },
    about: {
      k: 'Обо мне', h: 'Привет, я <em>Ануар Ахметов</em>',
      p1: 'Делаю сайты, ботов и монтаж с 2025 года — за это время больше 30 сайтов и прототипов. Сам веду каждый проект: от идеи и текстов до запуска и поддержки.',
      p2: 'Живу в Караганде — здесь можно встретиться лично. По всему Казахстану и СНГ работаю онлайн.',
      cta: 'Написать мне',
    },
    how: {
      k: 'Этапы', h: 'Как я <em>работаю</em>',
      list: [
        ['Заявка', 'Пишете в WhatsApp или Telegram — коротко о бизнесе.'],
        ['Обсуждение', 'Созвон 15 минут: задача, сроки, точная цена.'],
        ['Дизайн и разработка', 'Показываю результат по ходу, вносим правки.'],
        ['Запуск', 'Домен, хостинг, SEO, заявки — всё подключаю сам.'],
        ['Поддержка', 'Месяц бесплатно, дальше — по желанию.'],
      ],
    },
    faq: {
      k: 'Вопросы', h: 'Частые <em>вопросы</em>',
      list: [
        ['Сколько делается сайт?', 'Лендинг — обычно 5–7 дней. Магазин или сервис — от 2 до 4 недель, зависит от объёма.'],
        ['Что нужно от меня?', 'Название, услуги, цены, контакты и фото, если есть. Тексты могу написать сам, недостающие фото — подобрать.'],
        ['Домен и хостинг входят в цену?', 'Да, на первый год. Потом продление — по цене регистратора, без моей наценки.'],
        ['Смогу ли я сам менять цены и фото?', 'Да, если нужна админка — сделаю. Или просто напишите мне, поправлю.'],
        ['Работаете с другими городами?', 'Да, по всему Казахстану и СНГ — онлайн. В Караганде можно встретиться.'],
        ['Как оплачивать?', 'Kaspi или перевод: 50% перед стартом, 50% после запуска.'],
      ],
    },
    blog: {
      k: 'Полезно для бизнеса', h: 'Короткие <em>советы</em>', read: 'Читать',
      list: {
        'sayt-ili-instagram': ['Сайт или Instagram: что нужно бизнесу', 'Почему одной страницы в соцсетях мало и когда сайт окупается.'],
        'skolko-stoit-sayt': ['Сколько стоит сайт в Казахстане', 'Из чего складывается цена и за что не стоит переплачивать.'],
        'kak-popast-v-2gis-i-google': ['Как попасть в 2ГИС и Google Карты', 'Пошагово: карточка компании, фото, отзывы и ссылка на сайт.'],
        'zayavki-v-whatsapp': ['Заявки с сайта прямо в WhatsApp', 'Как сделать, чтобы клиент оставлял заказ в пару касаний.'],
      },
    },
    cta: { h: 'Обсудим <em>ваш проект?</em>', sub: 'Напишите пару слов о бизнесе — отвечу в течение дня и назову цену.', wa: 'Написать в WhatsApp' },
    foot: {
      about: 'Сайты, боты и монтаж под ключ в Караганде, по Казахстану и СНГ.',
      contacts: 'Контакты', services: 'Услуги', sections: 'Разделы', cities: 'Города',
      s1: 'Лендинги', s2: 'Интернет-магазины', s3: 'Чат-боты с ИИ', s4: 'Домен, хостинг, SEO', s5: 'Монтаж рилс',
      citiesTxt: 'Караганда — лично. Астана, Алматы, Шымкент и весь Казахстан, СНГ — онлайн.',
      copy: '© 2025–2026 Ахметов Ануар · Anuar Studio', privacy: 'Политика конфиденциальности',
    },
    waText: 'Здравствуйте! Хочу обсудить сайт.',
  },

  kz: {
    meta: { title: 'Anuar Studio — Қарағанды мен бүкіл Қазақстанда сайттар' },
    nav: { wa: 'WhatsApp', menu: 'Мәзір', services: 'Қызметтер', works: 'Портфолио', prices: 'Бағалар', trust: 'Кепілдіктер', how: 'Қалай жұмыс істеймін', faq: 'Сұрақтар', blog: 'Пайдалы', call: 'Қоңырау шалу', discuss: 'Жобаны талқылау' },
    hero: {
      k: 'Anuar Studio · Қарағанды және бүкіл Қазақстан',
      h: 'Сайттарды <em>толық дайын</em> етіп жасаймын',
      t1: 'Сайттар мен дүкендер', t2: 'Рилс монтажы', t3: 'Домен және хостинг', t4: 'SEO',
      cta1: 'WhatsApp-қа жазу', cta2: 'Портфолионы көру',
    },
    stats: { since: 'бастаған жыл', projects: 'сайт пен прототип', geo: 'онлайн жұмыс' },
    ticker: ['Лендингтер', 'Интернет-дүкендер', 'ЖИ чат-боттары', 'Рилс монтажы', 'Домен және хостинг', 'SEO', 'WhatsApp-қа өтінімдер'],
    services: {
      k: 'Қызметтер', h: 'Бизнесіңіз <em>интернетте</em> болуы үшін',
      list: [
        ['Сайттар мен лендингтер', 'Бір беттік немесе үлкен сайт: дизайн, мәтін, телефонға бейімдеу.'],
        ['Интернет-дүкендер', 'Каталог, себет және тапсырыс бірден WhatsApp не Telegram-ға.'],
        ['Онлайн-сервистер', 'Жазылу, брондау, жеке кабинет, шағын CRM.'],
        ['ЖИ чат-боттары', 'Клиенттерге 24/7 жауап береді, өтінім жинайды.'],
        ['Рилс монтажы', 'Instagram мен TikTok үшін субтитрі бар серпінді роликтер.'],
        ['Домен, хостинг, SEO', '.kz домен, SSL, Google мен 2ГИС-ке шығару.'],
      ],
    },
    works: {
      k: 'Портфолио', h: 'Үздік <em>жобалар</em>',
      sub: 'Әр салаға арналған сайт концептері — анимация, себет, жазылу. Кейсті ашу үшін басыңыз.',
      tag: 'Концепт', open: 'Сайтты ашу', more: 'Барлық жобалар', less: 'Жасыру',
      n: { realty: 'Жылжымайтын мүлік', wear: 'Киім дүкені', burger: 'Себеті бар бургерхана', barber: 'Барбершоп, онлайн жазылу', auto: 'Автомектеп', fit: 'Фитнес-клуб', grill: 'Шашлық жеткізу', coffee: 'Кофехана, алдын ала тапсырыс', detail: 'Детейлинг', vet: 'Ветклиника 24/7', fix: 'Телефон жөндеу', skin: 'Косметика жеткізу', dent: 'Стоматология', flowers: 'Гүлдер мен сыйлықтар', repair: 'Пәтер жөндеу', courses: 'Курстар', beauty: 'Сұлулық салоны' },
    },
    edit: {
      k: 'Монтаж', h: 'Соңына дейін <em>көретін</em> рилстер',
      sub: 'Монтаж үлгілері: ырғақ, субтитр, графика. Дыбыспен көру үшін басыңыз.',
      note: 'Үлгілер стоктық кадрлардан жиналған, брендтер ойдан алынған.',
      n: { 'reel-coffee-premium': 'Кофехана', 'reel-barber-premium': 'Барбершоп', 'reel-fitness-premium': 'Фитнес', 'reel-beauty-premium': 'Сұлулық салоны', 'reel-auto-premium': 'Автосервис', 'reel-clinic-premium': 'Клиника', 'motion-brand': 'Моушн-дизайн', '2d-explainer': '2D анимация' },
    },
    prices: {
      k: 'Бағалар', h: 'Ашық <em>бағалар</em>', sub: 'Нақты баға — тапсырманы қысқа талқылағаннан кейін. Бағалар теңгемен.',
      per: { support: '/ ай', reel: 'бір ролик' },
      list: {
        landing: ['Лендинг / визитка', 'Бір беттік сайт: қызметтер, бағалар, фото, өтінім батырмасы.'],
        multi: ['Көп беттік сайт', 'Бірнеше бет: қызметтер, компания туралы, портфолио, байланыс.'],
        shop: ['Интернет-дүкен', 'Каталог, сүзгі, себет, тапсырыстар WhatsApp/Telegram-ға.'],
        service: ['Онлайн-сервис', 'Жазылу, брондау, жеке кабинет, админка.'],
        aibot: ['ЖИ чат-боты', 'Telegram не WhatsApp боты, сіздің деректеріңіз бойынша жауап береді.'],
        support: ['Қолдау және жетілдіру', 'Түзетулер, жаңа блоктар, бағалар мен фотоны жаңарту.'],
        reel: ['Рилс монтажы', '60 секундқа дейінгі ролик, субтитр мен музыка.'],
      },
      inclH: 'Әр сайтқа не кіреді',
      incl: ['Барлық құрылғыларға бейімдеу', 'Базалық SEO', 'SSL және жылдам жүктелу', 'WhatsApp пен Telegram-ға өтінімдер', 'Бір жылға домен мен хостинг', 'Мәтін мен фотомен толтыру', 'Бір ай тегін қолдау'],
      cta: 'Талқылау',
    },
    trust: {
      k: 'Кепілдіктер', h: 'Менімен <em>тыныш</em>',
      list: [
        ['Кезеңмен төлеу', '50% алдын ала, қалғаны — сайт іске қосылғаннан кейін.'],
        ['Түзетулер кіреді', 'Дизайн мен мәтінге екі рет түзету бағаға кіреді.'],
        ['Бәрі сіздің атыңызда', 'Домен мен қолжетімділік — сіздікі.'],
        ['Жүзбе-жүз кездесу', 'Қарағандыда кездесуге болады, басқа қалалармен — қоңырау.'],
      ],
    },
    reviews: { k: 'Пікірлер', h: 'Клиенттер <em>не дейді</em>' },
    about: {
      k: 'Мен туралы', h: 'Сәлем, мен <em>Ануар Ахметов</em>',
      p1: '2025 жылдан бері сайт, бот және монтаж жасаймын — осы уақытта 30-дан астам сайт пен прототип. Әр жобаны өзім жүргіземін: идеядан бастап іске қосу мен қолдауға дейін.',
      p2: 'Қарағандыда тұрамын — мұнда жүзбе-жүз кездесуге болады. Бүкіл Қазақстан мен ТМД бойынша онлайн жұмыс істеймін.',
      cta: 'Маған жазу',
    },
    how: {
      k: 'Кезеңдер', h: 'Қалай <em>жұмыс істеймін</em>',
      list: [
        ['Өтінім', 'WhatsApp не Telegram-ға бизнес туралы қысқаша жазасыз.'],
        ['Талқылау', '15 минуттық қоңырау: міндет, мерзім, нақты баға.'],
        ['Дизайн және әзірлеу', 'Нәтижені барысында көрсетемін, түзетулер енгіземіз.'],
        ['Іске қосу', 'Домен, хостинг, SEO, өтінімдер — бәрін өзім қосамын.'],
        ['Қолдау', 'Бір ай тегін, кейін — қалауыңызша.'],
      ],
    },
    faq: {
      k: 'Сұрақтар', h: 'Жиі қойылатын <em>сұрақтар</em>',
      list: [
        ['Сайт қанша уақытта жасалады?', 'Лендинг — әдетте 5–7 күн. Дүкен не сервис — 2–4 апта, көлеміне байланысты.'],
        ['Менен не керек?', 'Атауы, қызметтер, бағалар, байланыс және бар болса фото. Мәтінді өзім жаза аламын.'],
        ['Домен мен хостинг бағаға кіре ме?', 'Иә, бірінші жылға. Кейін ұзарту — тіркеушінің бағасымен, үстемесіз.'],
        ['Бағалар мен фотоны өзім өзгерте аламын ба?', 'Иә, админка керек болса — жасаймын. Немесе маған жазыңыз, түзетемін.'],
        ['Басқа қалалармен жұмыс істейсіз бе?', 'Иә, бүкіл Қазақстан мен ТМД — онлайн. Қарағандыда кездесуге болады.'],
        ['Қалай төлеймін?', 'Kaspi не аударым: 50% бастар алдында, 50% іске қосқаннан кейін.'],
      ],
    },
    blog: {
      k: 'Бизнеске пайдалы', h: 'Қысқа <em>кеңестер</em>', read: 'Оқу',
      list: {
        'sayt-ili-instagram': ['Сайт па, Instagram ба?', 'Неге әлеуметтік желідегі парақша жеткіліксіз.'],
        'skolko-stoit-sayt': ['Қазақстанда сайт қанша тұрады', 'Баға неден құралады және неге артық төлемеу керек.'],
        'kak-popast-v-2gis-i-google': ['2ГИС пен Google Картаға қалай шығу', 'Қадамдап: компания картасы, фото, пікірлер.'],
        'zayavki-v-whatsapp': ['Сайттан өтінім тікелей WhatsApp-қа', 'Клиент тапсырысты екі рет басып қалдыратындай.'],
      },
    },
    cta: { h: 'Жобаңызды <em>талқылайық па?</em>', sub: 'Бизнесіңіз туралы бірер сөз жазыңыз — бір күн ішінде жауап беріп, бағасын айтамын.', wa: 'WhatsApp-қа жазу' },
    foot: {
      about: 'Қарағанды, бүкіл Қазақстан және ТМД бойынша сайт, бот және монтаж.',
      contacts: 'Байланыс', services: 'Қызметтер', sections: 'Бөлімдер', cities: 'Қалалар',
      s1: 'Лендингтер', s2: 'Интернет-дүкендер', s3: 'ЖИ чат-боттары', s4: 'Домен, хостинг, SEO', s5: 'Рилс монтажы',
      citiesTxt: 'Қарағанды — жүзбе-жүз. Астана, Алматы, Шымкент, бүкіл Қазақстан мен ТМД — онлайн.',
      copy: '© 2025–2026 Ахметов Ануар · Anuar Studio', privacy: 'Құпиялылық саясаты',
    },
    waText: 'Сәлеметсіз бе! Сайт туралы сөйлескім келеді.',
  },

  en: {
    meta: { title: 'Anuar Studio — turnkey websites in Kazakhstan' },
    nav: { wa: 'WhatsApp', menu: 'Menu', services: 'Services', works: 'Portfolio', prices: 'Prices', trust: 'Guarantees', how: 'How I work', faq: 'FAQ', blog: 'Insights', call: 'Call', discuss: 'Discuss a project' },
    hero: {
      k: 'Anuar Studio · Karaganda and all of Kazakhstan',
      h: 'I build <em>turnkey</em> websites',
      t1: 'Websites & stores', t2: 'Reels editing', t3: 'Domain & hosting', t4: 'SEO',
      cta1: 'Message on WhatsApp', cta2: 'See portfolio',
    },
    stats: { since: 'started in', projects: 'sites and prototypes', geo: 'working online' },
    ticker: ['Landing pages', 'Online stores', 'AI chatbots', 'Reels editing', 'Domain & hosting', 'SEO', 'Leads to WhatsApp'],
    services: {
      k: 'Services', h: 'Everything to get your business <em>online</em>',
      list: [
        ['Websites & landings', 'One page or a full site: design, copy, mobile-first.'],
        ['Online stores', 'Catalog, cart and orders straight to WhatsApp or Telegram.'],
        ['Online services', 'Booking, reservations, client accounts, a mini CRM.'],
        ['AI chatbots', 'Answers clients 24/7, collects leads, knows your prices.'],
        ['Reels editing', 'Punchy videos for Instagram and TikTok with captions.'],
        ['Domain, hosting, SEO', '.kz domain, SSL, Google and 2GIS listing.'],
      ],
    },
    works: {
      k: 'Portfolio', h: 'Best <em>projects</em>',
      sub: 'Website concepts for different niches — with animation, carts and booking. Tap to open the case and the live site.',
      tag: 'Concept', open: 'Open site', more: 'Show all projects', less: 'Show less',
      n: { realty: 'Real estate', wear: 'Clothing store', burger: 'Burger place with cart', barber: 'Barbershop, booking', auto: 'Driving school', fit: 'Fitness club', grill: 'BBQ delivery', coffee: 'Coffee shop, pre-order', detail: 'Car detailing', vet: 'Vet clinic 24/7', fix: 'Phone repair', skin: 'Skincare delivery', dent: 'Dental clinic', flowers: 'Flowers & gifts', repair: 'Renovation', courses: 'Courses', beauty: 'Beauty salon' },
    },
    edit: {
      k: 'Editing', h: 'Reels people <em>watch to the end</em>',
      sub: 'Editing samples: rhythm, captions, graphics. Tap to watch with sound.',
      note: 'Samples are made from stock footage; brands in the videos are fictional.',
      n: { 'reel-coffee-premium': 'Coffee shop', 'reel-barber-premium': 'Barbershop', 'reel-fitness-premium': 'Fitness', 'reel-beauty-premium': 'Beauty salon', 'reel-auto-premium': 'Car service', 'reel-clinic-premium': 'Clinic', 'motion-brand': 'Motion design', '2d-explainer': '2D animation' },
    },
    prices: {
      k: 'Prices', h: 'Clear <em>prices</em>', sub: 'The exact quote comes after a short chat about your task. Prices in tenge.',
      per: { support: '/ mo', reel: 'per video' },
      list: {
        landing: ['Landing / business card', 'One-page site: services, prices, photos, lead button.'],
        multi: ['Multi-page website', 'Several pages: services, about, portfolio, contacts.'],
        shop: ['Online store', 'Catalog, filters, cart, orders to WhatsApp/Telegram.'],
        service: ['Online service', 'Booking, reservations, client accounts, admin panel.'],
        aibot: ['AI chatbot', 'Telegram or WhatsApp bot that answers from your data.'],
        support: ['Support & updates', 'Edits, new sections, price and photo updates.'],
        reel: ['Reels editing', 'Up to 60 seconds with captions and music.'],
      },
      inclH: 'Included in every website',
      incl: ['Works on every device', 'Basic SEO', 'SSL and fast loading', 'Leads to WhatsApp and Telegram', 'Domain and hosting for a year', 'Copy and photos filled in', 'One month of free support'],
      cta: 'Discuss',
    },
    trust: {
      k: 'Guarantees', h: 'Why it’s <em>safe</em> to work with me',
      list: [
        ['Pay in stages', '50% upfront, the rest after launch.'],
        ['Edits included', 'Two rounds of design and copy edits are in the price.'],
        ['Everything is yours', 'Domain and access are in your name.'],
        ['Meet in person', 'In Karaganda we can meet; elsewhere — a call.'],
      ],
    },
    reviews: { k: 'Reviews', h: 'What <em>clients say</em>' },
    about: {
      k: 'About', h: 'Hi, I’m <em>Anuar Akhmetov</em>',
      p1: 'I’ve been building websites, bots and editing videos since 2025 — 30+ sites and prototypes so far. I run every project myself, from idea and copy to launch and support.',
      p2: 'I live in Karaganda — we can meet in person. Across Kazakhstan and the CIS I work online.',
      cta: 'Message me',
    },
    how: {
      k: 'Process', h: 'How I <em>work</em>',
      list: [
        ['Request', 'Message me on WhatsApp or Telegram about your business.'],
        ['Discussion', 'A 15-minute call: task, timing, exact price.'],
        ['Design & build', 'I show progress as I go, we make edits.'],
        ['Launch', 'Domain, hosting, SEO, lead forms — all set up by me.'],
        ['Support', 'One month free, then as you wish.'],
      ],
    },
    faq: {
      k: 'FAQ', h: 'Frequent <em>questions</em>',
      list: [
        ['How long does a website take?', 'A landing page usually takes 5–7 days. A store or service — 2 to 4 weeks.'],
        ['What do you need from me?', 'Name, services, prices, contacts and photos if you have them. I can write the copy.'],
        ['Are domain and hosting included?', 'Yes, for the first year. Renewal is at the registrar’s price, no markup.'],
        ['Can I edit prices and photos myself?', 'Yes, I can add an admin panel. Or just message me and I’ll update it.'],
        ['Do you work with other cities?', 'Yes, all of Kazakhstan and the CIS online. In Karaganda we can meet.'],
        ['How do I pay?', 'Kaspi or bank transfer: 50% before start, 50% after launch.'],
      ],
    },
    blog: {
      k: 'Useful for business', h: 'Short <em>tips</em>', read: 'Read',
      list: {
        'sayt-ili-instagram': ['Website or Instagram?', 'Why a social page is not enough (in Russian).'],
        'skolko-stoit-sayt': ['How much a website costs in Kazakhstan', 'What the price is made of (in Russian).'],
        'kak-popast-v-2gis-i-google': ['Getting listed on 2GIS and Google Maps', 'Step by step (in Russian).'],
        'zayavki-v-whatsapp': ['Website leads straight to WhatsApp', 'Orders in a couple of taps (in Russian).'],
      },
    },
    cta: { h: 'Let’s discuss <em>your project?</em>', sub: 'Write a few words about your business — I’ll reply within a day with a price.', wa: 'Message on WhatsApp' },
    foot: {
      about: 'Turnkey websites, bots and video editing in Karaganda, across Kazakhstan and the CIS.',
      contacts: 'Contacts', services: 'Services', sections: 'Sections', cities: 'Cities',
      s1: 'Landing pages', s2: 'Online stores', s3: 'AI chatbots', s4: 'Domain, hosting, SEO', s5: 'Reels editing',
      citiesTxt: 'Karaganda — in person. Astana, Almaty, Shymkent, all of Kazakhstan and the CIS — online.',
      copy: '© 2025–2026 Anuar Akhmetov · Anuar Studio', privacy: 'Privacy policy',
    },
    waText: 'Hello! I’d like to discuss a website.',
  },
};

// ===== дополнения к словарю (кейсы, ролики, манифест, плашки на первом экране) =====
const EXTRA = {
  ru: {
    works: { proto: 'Прототип', n: { sport: 'Магазин спортпитания', bakery: 'Пекарня, заказ онлайн', nails: 'Маникюр, онлайн-запись', dent: 'Цифровая стоматология', beauty: 'Салон красоты' } },
    edit: { n: { 'reel-flowers-premium': 'Цветы', 'reel-renovation-premium': 'Ремонт' } },
    manifesto: 'Сайт — это продавец, который работает 24/7. Я делаю так, чтобы он выглядел дорого, открывался за секунду и приводил заявки прямо в WhatsApp.',
    chips: ['Заявка в WhatsApp', 'SEO ✓', '30+ сайтов'],
    badge: 'ANUAR STUDIO • САЙТЫ ПОД КЛЮЧ • ',
    big: ['САЙТЫ', 'МАГАЗИНЫ', 'ЧАТ-БОТЫ', 'РИЛСЫ', 'SEO'],
  },
  kz: {
    works: { proto: 'Прототип', n: { sport: 'Спорттық тағам дүкені', bakery: 'Наубайхана, онлайн тапсырыс', nails: 'Маникюр, онлайн жазылу', dent: 'Цифрлық стоматология', beauty: 'Сұлулық салоны' } },
    edit: { n: { 'reel-flowers-premium': 'Гүлдер', 'reel-renovation-premium': 'Жөндеу' } },
    manifesto: 'Сайт — 24/7 жұмыс істейтін сатушы. Мен оны қымбат көрінетін, бір секундта ашылатын және өтінімдерді тікелей WhatsApp-қа әкелетін етіп жасаймын.',
    chips: ['WhatsApp-қа өтінім', 'SEO ✓', '30+ сайт'],
    badge: 'ANUAR STUDIO • ДАЙЫН САЙТТАР • ',
    big: ['САЙТТАР', 'ДҮКЕНДЕР', 'ЧАТ-БОТТАР', 'РИЛСТЕР', 'SEO'],
  },
  en: {
    works: { proto: 'Prototype', n: { sport: 'Sports nutrition store', bakery: 'Bakery, online orders', nails: 'Nails, online booking', dent: 'Digital dentistry', beauty: 'Beauty salon' } },
    edit: { n: { 'reel-flowers-premium': 'Flowers', 'reel-renovation-premium': 'Renovation' } },
    manifesto: 'A website is a salesperson that works 24/7. I make it look premium, load in a second and bring leads straight to WhatsApp.',
    chips: ['Lead to WhatsApp', 'SEO ✓', '30+ sites'],
    badge: 'ANUAR STUDIO • TURNKEY WEBSITES • ',
    big: ['WEBSITES', 'STORES', 'CHATBOTS', 'REELS', 'SEO'],
  },
};
// ===== редизайн: калькулятор, до/после, липкая кнопка =====
const EXTRA2 = {
  ru: {
    nav: { calc: 'Калькулятор' },
    hero: { k: 'Караганда · Казахстан · СНГ', h: 'Сайт для бизнеса<br><em>от 5 дней</em>', sub: 'Делаю сайты, магазины и чат-боты под ключ — от дизайна до заявок в WhatsApp. Лендинг за 5–7 дней.' },
    works: { h: 'Сайты <em>в деле</em>', sub: 'Так они выглядят на телефоне — там, где их смотрят клиенты. Нажмите — откроется кейс: что сделано и ссылка на живой сайт.' },
    fab: 'Написать',
    ba: {
      k: 'До и после', h: 'Из Instagram — <em>в сайт</em>',
      sub: 'Потяните ползунок: слева бизнес, который живёт только в директе, справа — тот же бизнес с сайтом.',
      list: ['Цены и меню видны сразу — без «сколько стоит?» в директ', 'Заказ в пару касаний прямо в WhatsApp', 'Находят в Google и 2ГИС, а не только подписчики'],
      before: 'До', after: 'После', range: 'Сравнить до и после',
      igBio: 'Шашлык · доставка', posts: 'публикаций', fol: 'подписчиков',
      dm1: 'Здравствуйте, сколько стоит сет?', dm2: 'А доставка есть? Ответьте пж', dm3: 'Ответ через 3 часа…',
    },
    calc: {
      k: 'Калькулятор', h: 'Посчитайте <em>свой сайт</em>',
      type: 'Что нужно', add: 'Дополнительно', total: 'Примерная стоимость', from: 'от',
      go: 'Отправить расчёт в WhatsApp',
      note: 'Это ориентир. Точную цену назову после короткого разговора о задаче.',
      types: { landing: 'Лендинг', multi: 'Многостраничный', shop: 'Магазин', service: 'Онлайн-сервис' },
      adds: { aibot: 'Чат-бот с ИИ', reels: '5 рилс для соцсетей', support: 'Поддержка 3 месяца' },
      msg: 'Здравствуйте! Посчитал на сайте:',
    },
  },
  kz: {
    nav: { calc: 'Калькулятор' },
    hero: { k: 'Қарағанды · Қазақстан · ТМД', h: 'Бизнеске сайт<br><em>5 күннен бастап</em>', sub: 'Сайт, дүкен және чат-боттарды толық дайын етіп жасаймын — дизайннан WhatsApp-қа өтінімге дейін. Лендинг 5–7 күнде.' },
    works: { h: 'Сайттар <em>іс жүзінде</em>', sub: 'Клиенттер көретін жерде — телефонда осылай көрінеді. Кейсті ашу үшін басыңыз.' },
    fab: 'Жазу',
    ba: {
      k: 'Дейін және кейін', h: 'Instagram-нан — <em>сайтқа</em>',
      sub: 'Жүгірткіні тартыңыз: сол жақта тек директте тұратын бизнес, оң жақта — сол бизнес сайтымен.',
      list: ['Бағалар мен мәзір бірден көрінеді', 'Тапсырыс екі рет басумен WhatsApp-қа', 'Google мен 2ГИС-тен табады'],
      before: 'Дейін', after: 'Кейін', range: 'Салыстыру',
      igBio: 'Шашлық · жеткізу', posts: 'жазба', fol: 'жазылушы',
      dm1: 'Сәлеметсіз бе, сет қанша тұрады?', dm2: 'Жеткізу бар ма? Жауап беріңізші', dm3: '3 сағаттан кейін жауап…',
    },
    calc: {
      k: 'Калькулятор', h: 'Сайтыңызды <em>есептеңіз</em>',
      type: 'Не керек', add: 'Қосымша', total: 'Шамамен құны', from: '',
      go: 'Есепті WhatsApp-қа жіберу',
      note: 'Бұл бағдар. Нақты бағаны қысқа әңгімеден кейін айтамын.',
      types: { landing: 'Лендинг', multi: 'Көп беттік', shop: 'Дүкен', service: 'Онлайн-сервис' },
      adds: { aibot: 'ЖИ чат-боты', reels: 'Әлеуметтік желіге 5 рилс', support: '3 ай қолдау' },
      msg: 'Сәлеметсіз бе! Сайтта есептедім:',
    },
  },
  en: {
    nav: { calc: 'Calculator' },
    hero: { k: 'Karaganda · Kazakhstan · CIS', h: 'A business website<br><em>from 5 days</em>', sub: 'Turnkey websites, stores and chatbots — from design to leads in WhatsApp. A landing page in 5–7 days.' },
    works: { h: 'Sites <em>in action</em>', sub: 'This is how they look on a phone — where clients actually see them. Tap to open the case and the live site.' },
    fab: 'Message',
    ba: {
      k: 'Before & after', h: 'From Instagram — <em>to a website</em>',
      sub: 'Drag the slider: on the left a business that lives only in DMs, on the right the same business with a website.',
      list: ['Prices and menu visible at once', 'Orders in a couple of taps to WhatsApp', 'Found on Google and 2GIS, not just by followers'],
      before: 'Before', after: 'After', range: 'Compare before and after',
      igBio: 'BBQ · delivery', posts: 'posts', fol: 'followers',
      dm1: 'Hi, how much is the set?', dm2: 'Do you deliver? Please reply', dm3: 'Reply in 3 hours…',
    },
    calc: {
      k: 'Calculator', h: 'Estimate <em>your website</em>',
      type: 'What you need', add: 'Extras', total: 'Estimated price', from: 'from',
      go: 'Send estimate to WhatsApp',
      note: 'This is a guide. I’ll give the exact price after a short chat.',
      types: { landing: 'Landing', multi: 'Multi-page', shop: 'Store', service: 'Online service' },
      adds: { aibot: 'AI chatbot', reels: '5 reels for social', support: '3 months support' },
      msg: 'Hello! I estimated on your site:',
    },
  },
};
const merge = (a, b) => { for (const k in b) (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])) ? merge(a[k] ??= {}, b[k]) : (a[k] = b[k]); return a; };
for (const l in EXTRA) merge(T[l], EXTRA[l]);
for (const l in EXTRA2) merge(T[l], EXTRA2[l]);

const i18n = createI18n(T);
const t = i18n.t;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const phoneTxt = CONTACT.phone.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 $1 $2 $3 $4');

// ===== контакты =====
function links() {
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t('waText'))));
  $$('.js-tg').forEach((a) => (a.href = `https://t.me/${CONTACT.telegram}`));
  $$('.js-tel').forEach((a) => (a.href = `tel:${CONTACT.phone}`));
  $$('.js-mail').forEach((a) => (a.href = `mailto:${CONTACT.email}`));
  $$('.js-tel-txt').forEach((s) => (s.textContent = phoneTxt));
  $$('.js-tg-txt').forEach((s) => (s.textContent = `@${CONTACT.telegram}`));
  $$('.js-mail-txt').forEach((s) => (s.textContent = CONTACT.email));
  $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
}

// ===== заголовок первого экрана: слова выезжают по очереди =====
function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.nodeValue.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) return frag.append(' ');
          const o = document.createElement('span');
          o.className = 'w';
          const s = document.createElement('span');
          s.textContent = w;
          s.style.setProperty('--i', i++);
          o.append(s);
          frag.append(o);
        });
        n.replaceWith(frag);
      } else walk(n);
    });
  };
  walk(el);
}

// ===== блоки =====
function render(l) {
  $('#ticker').innerHTML = [0, 1].map(() => t('ticker').map((x) => `<span>${esc(x)}</span><i>✦</i>`).join('')).join('');

  const ico = ['◧', '⌂', '◷', '✦', '▶', '◎'];
  $('#svcGrid').innerHTML = t('services.list').map(([h, p], i) => `<article class="svc rv" style="--d:${i * 0.06}s"><span class="svc-i">${ico[i]}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('');

  // портфолио: сайты в рамке телефона, экран сам прокручивается
  $('#phones').innerHTML = WORKS.map((w, i) => `
    <a class="ph rv" href="./cases/${w.id}.html" style="--d:${(i % 4) * 0.07}s;--n:${w.screens || 4}">
      <span class="ph-dev"><span class="ph-scr"><img src="./media/phone/${w.id}.webp" alt="${esc(w.name)} — ${esc(t(`works.n.${w.n}`))}" loading="lazy" width="546" /></span><i class="ph-isl"></i></span>
      <span class="ph-meta">
        <span class="ph-logo"><img src="./media/logos/${w.id}.webp" alt="" loading="lazy" /></span>
        <span class="ph-txt"><b>${esc(w.name)}</b><span>${esc(t(`works.n.${w.n}`))}</span></span>
        <em aria-hidden="true">↗</em>
      </span>
      <span class="ph-tag">${esc(w.live ? (document.documentElement.lang === 'en' ? 'Website' : 'Сайт') : t(w.proto ? 'works.proto' : 'works.tag'))}</span>
    </a>`).join('');
  phonesNav();

  $('#baList').innerHTML = t('ba.list').map((x) => `<li>${esc(x)}</li>`).join('');
  renderCalc(l);

  // манифест: каждое слово «загорается» по мере прокрутки
  $('#mf').innerHTML = t('manifesto').split(' ').map((w) => `<span>${esc(w)}</span>`).join(' ');
  // большая строка, которая едет от скорости прокрутки
  const big = t('big').map((x) => `<span>${esc(x)}</span><i>✦</i>`).join('');
  $('#bigline').innerHTML = big + big + big;

  $('#reels').innerHTML = REELS.map((id) => `
    <button class="reel" type="button" data-id="${id}">
      <video muted loop playsinline preload="none" poster="./media/video/${id}.jpg" data-src="./media/video/${id}.prev.mp4"></video>
      <span class="reel-play" aria-hidden="true">▶</span>
      <span class="reel-name">${esc(t(`edit.n.${id}`))}</span>
    </button>`).join('');

  const order = ['landing', 'multi', 'shop', 'service', 'aibot', 'support', 'reel'];
  $('#priceGrid').innerHTML = order.map((k, i) => {
    const [h, p] = t(`prices.list.${k}`);
    const per = t('prices.per')[k] || '';
    return `<article class="price rv${k === 'landing' ? ' hot' : ''}" style="--d:${(i % 4) * 0.06}s">
      <h3>${esc(h)}</h3><p>${esc(p)}</p>
      <div class="price-sum"><b>${money(P[k], l)}</b>${per ? `<span>${esc(per)}</span>` : ''}</div>
      <a class="price-go js-wa" target="_blank" rel="noopener" href="#">${esc(t('prices.cta'))} →</a>
    </article>`;
  }).join('');
  $('#incl').innerHTML = t('prices.incl').map((x) => `<li>${esc(x)}</li>`).join('');

  $('#trustGrid').innerHTML = t('trust.list').map(([h, p], i) => `<article class="tr rv" style="--d:${i * 0.06}s"><b>0${i + 1}</b><h3>${esc(h)}</h3><p>${esc(p)}</p></article>`).join('')
    + (REVIEWS.length ? `<div class="reviews">${REVIEWS.map((r) => `<blockquote class="rev rv"><p>${esc(r.text)}</p><cite>${esc(r.name)}${r.src ? ` · ${esc(r.src)}` : ''}</cite></blockquote>`).join('')}</div>` : '');

  $('#steps').innerHTML = t('how.list').map(([h, p], i) => `<li class="rv" style="--d:${i * 0.06}s"><b>${i + 1}</b><div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('');

  $('#faqList').innerHTML = t('faq.list').map(([q, a]) => `<details class="rv"><summary>${esc(q)}<i></i></summary><p>${esc(a)}</p></details>`).join('');

  $('#blogGrid').innerHTML = BLOG.map((s, i) => {
    const [h, p] = t(`blog.list.${s}`);
    return `<a class="post rv" href="./blog/${s}.html" style="--d:${i * 0.06}s"><span class="post-n">0${i + 1}</span><h3>${esc(h)}</h3><p>${esc(p)}</p><em>${esc(t('blog.read'))} →</em></a>`;
  }).join('');

  links();
  splitWords($('.split'));
  $$('.h2, .giant').forEach(splitWords);
  reveal();
  watchReels();
  spotlight();
  measure();
}

// ===== подсветка карточек за пальцем / курсором =====
function spotlight() {
  $$('.svc, .price, .tr, .post').forEach((c) => {
    if (c.dataset.sp) return;
    c.dataset.sp = 1;
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', `${e.clientX - r.left}px`);
      c.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

// ===== всё, что зависит от прокрутки: одна петля requestAnimationFrame =====
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let words = [], bigX = 0, bigW = 0, lastY = scrollY, vel = 0;
function measure() {
  words = $$('#mf span');
  bigW = $('#bigline').scrollWidth / 3;
}
addEventListener('resize', measure);
document.fonts?.ready.then(measure);
function frame() {
  const y = scrollY, H = innerHeight;
  // полоса прогресса
  const max = document.documentElement.scrollHeight - H;
  $('#progress').style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (!reduce) {
    // манифест
    const mf = $('#mf');
    if (mf) {
      const r = mf.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, (H * 0.85 - r.top) / (r.height + H * 0.35)));
      const n = Math.round(k * words.length);
      words.forEach((w, i) => w.classList.toggle('on', i < n));
    }
    // большая строка: базовая скорость + скорость прокрутки
    vel += (y - lastY - vel) * 0.15;
    bigX -= 0.6 + Math.abs(vel) * 0.35;
    const bl = $('#bigline');
    if (bigW && -bigX > bigW) bigX += bigW;
    bl.style.transform = `translate3d(${bigX}px,0,0) skewX(${Math.max(-12, Math.min(12, -vel * 0.4)).toFixed(2)}deg)`;
  }
  lastY = y;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// ===== кнопки слегка тянутся к курсору (только мышь) =====
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest('.btn');
    $$('.btn.mag').forEach((x) => { if (x !== b) { x.style.transform = ''; x.classList.remove('mag'); } });
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.classList.add('mag');
    b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.18}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
  });
}

// ===== появление при скролле =====
let io;
function reveal() {
  if (!io) {
    io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  $$('.rv:not(.in)').forEach((el) => io.observe(el));
}

// ===== превью роликов играют только на экране =====
let vio;
function watchReels() {
  vio?.disconnect();
  vio = new IntersectionObserver((es) => es.forEach((e) => {
    const v = e.target;
    if (e.isIntersecting) {
      if (!v.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else v.pause();
  }), { threshold: 0.4 });
  $$('#reels video').forEach((v) => vio.observe(v));
}

// ===== плеер =====
const player = $('#player');
const pv = $('#playerVid');
$('#reels').addEventListener('click', (e) => {
  const b = e.target.closest('.reel');
  if (!b) return;
  pv.poster = `./media/video/${b.dataset.id}.jpg`;
  pv.src = `./media/video/${b.dataset.id}.mp4`;
  player.hidden = false;
  document.body.classList.add('lock');
  pv.play().catch(() => {});
});
const closePlayer = () => { pv.pause(); pv.removeAttribute('src'); pv.load(); player.hidden = true; document.body.classList.remove('lock'); };
$('#playerX').addEventListener('click', closePlayer);
player.addEventListener('click', (e) => { if (e.target === player) closePlayer(); });

// ===== меню =====
const menu = $('#menu');
const burger = $('#burger');
const setMenu = (on) => {
  burger.setAttribute('aria-expanded', on);
  document.body.classList.toggle('menu-on', on);
  document.body.classList.toggle('lock', on); fabUpd?.();
  if (on) { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('open')); }
  else { menu.classList.remove('open'); setTimeout(() => { if (!menu.classList.contains('open')) menu.hidden = true; }, 350); }
};
burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); if (!player.hidden) closePlayer(); } });

// ===== шапка плотнее после первого экрана =====
const nav = $('#nav');
const onScroll = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ===== счётчик 30+ =====
const cnt = $('[data-count="30"]');
if (cnt && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const start = performance.now() + 400;
  const tick = (now) => {
    const k = Math.min(1, Math.max(0, (now - start) / 1200));
    cnt.textContent = Math.round(30 * (1 - (1 - k) ** 3));
    if (k < 1) requestAnimationFrame(tick);
  };
  cnt.textContent = '0';
  requestAnimationFrame(tick);
}

// ===== портфолио: счётчик и полоса для карусели на телефоне =====
function phonesNav() {
  const box = $('#phones');
  const upd = () => {
    const cards = $$('.ph', box);
    if (!cards.length) return;
    const max = box.scrollWidth - box.clientWidth;
    const k = max > 0 ? box.scrollLeft / max : 0;
    const i = Math.round(k * (cards.length - 1));
    $('#phonesCount').textContent = `${String(i + 1).padStart(2, '0')} / ${String(cards.length).padStart(2, '0')}`;
    $('#phonesBar').style.transform = `scaleX(${(i + 1) / cards.length})`;
  };
  if (!box.dataset.nav) { box.dataset.nav = 1; box.addEventListener('scroll', upd, { passive: true }); }
  upd();
}

// ===== калькулятор =====
const CALC_TYPES = ['landing', 'multi', 'shop', 'service'];
const CALC_ADDS = { aibot: P.aibot, reels: P.reel[1] * 5, support: P.support * 3 };
const calc = { type: 'landing', adds: new Set() };
const fmt = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ');
let shown = P.landing;
function renderCalc() {
  $('#calcTypes').innerHTML = CALC_TYPES.map((k) => `<button type="button" role="radio" aria-checked="${calc.type === k}" data-t="${k}"><b>${esc(t(`calc.types.${k}`))}</b><span>${fmt(P[k])} ₸</span></button>`).join('');
  $('#calcAdds').innerHTML = Object.keys(CALC_ADDS).map((k) => `<button type="button" aria-pressed="${calc.adds.has(k)}" data-a="${k}"><i></i><b>${esc(t(`calc.adds.${k}`))}</b><span>+${fmt(CALC_ADDS[k])} ₸</span></button>`).join('');
  updCalc(true);
}
function updCalc(now) {
  const sum = P[calc.type] + [...calc.adds].reduce((a, k) => a + CALC_ADDS[k], 0);
  const items = [t(`calc.types.${calc.type}`), ...[...calc.adds].map((k) => t(`calc.adds.${k}`))];
  $('#calcSel').innerHTML = items.map((x) => `<li>${esc(x)}</li>`).join('');
  $('#calcGo').href = wa(CONTACT.whatsapp, `${t('calc.msg')} ${items.join(' + ')} — ${t('calc.from')} ${fmt(sum)} ₸`.replace('  ', ' '));
  const el = $('#calcSum'), from = shown, t0 = performance.now();
  shown = sum;
  if (now || reduce) { el.textContent = fmt(sum); return; }
  const step = (n) => {
    const k = Math.min(1, (n - t0) / 450);
    el.textContent = fmt(Math.round((from + (sum - from) * (1 - (1 - k) ** 3)) / 500) * 500);
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  el.parentElement.classList.toggle('bump', false); void el.offsetWidth; el.parentElement.classList.add('bump');
}
$('#calc').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.t) { calc.type = b.dataset.t; $$('#calcTypes button').forEach((x) => x.setAttribute('aria-checked', x === b)); }
  if (b.dataset.a) { const k = b.dataset.a; calc.adds.has(k) ? calc.adds.delete(k) : calc.adds.add(k); b.setAttribute('aria-pressed', calc.adds.has(k)); }
  updCalc();
});

// ===== до / после =====
const baBox = $('#baBox'), baRange = $('#baRange');
const setBa = (v) => { baBox.style.setProperty('--p', `${v}%`); baBox.style.setProperty('--pv', v / 100); };
// тянуть пальцем или мышью по всему телефону; вертикальная прокрутка страницы не мешает
let baDrag = false;
const baAt = (e) => { const r = baBox.getBoundingClientRect(); const v = Math.min(97, Math.max(3, ((e.clientX - r.left) / r.width) * 100)); baRange.value = v; setBa(v); };
baBox.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') e.preventDefault(); baDrag = true; baBox.classList.add('touched'); baAt(e); });
baBox.addEventListener('dragstart', (e) => e.preventDefault());
addEventListener('pointermove', (e) => { if (baDrag) baAt(e); });
['pointerup', 'pointercancel'].forEach((ev) => addEventListener(ev, () => (baDrag = false)));
baRange.addEventListener('input', () => { baBox.classList.add('touched'); setBa(baRange.value); });
setBa(50);
// подсказка: ползунок сам качнётся, когда блок появится
new IntersectionObserver((es, o) => es.forEach((e) => {
  if (!e.isIntersecting || reduce) return;
  o.disconnect();
  const t0 = performance.now();
  const go = (n) => {
    if (baBox.classList.contains('touched')) return;
    const k = Math.min(1, (n - t0) / 1800);
    const v = 50 + Math.sin(k * Math.PI * 2) * 22 * (1 - k);
    setBa(v); baRange.value = v;
    if (k < 1) requestAnimationFrame(go);
  };
  requestAnimationFrame(go);
}), { threshold: 0.5 }).observe(baBox);

// ===== липкая кнопка WhatsApp: после первого экрана, прячется у финального призыва =====
const fab = $('#fab');
let heroOut = false, endIn = false;
const fabUpd = () => fab.classList.toggle('on', heroOut && !endIn && !document.body.classList.contains('menu-on'));
new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; fabUpd(); }, { threshold: 0.15 }).observe($('.hero'));
new IntersectionObserver(([e]) => { endIn = e.isIntersecting; fabUpd(); }).observe($('#contact'));

// ===== заставка: один раз за визит =====
const intro = $('#intro');
if (sessionStorage.getItem('intro') || reduce) intro.hidden = true;
else {
  sessionStorage.setItem('intro', 1);
  document.body.classList.add('intro-on');
  let gone = false;
  const done = () => {
    if (gone) return;
    gone = true;
    intro.classList.add('out');
    document.body.classList.toggle('intro-on', false);
    setTimeout(() => (intro.hidden = true), 700);
  };
  addEventListener('load', () => setTimeout(done, 0));
  setTimeout(done, 500);
}

// ===== демо чат-бота, квиз-бриф, курсор и лёгкие эффекты =====
const EXTRA3 = {
  ru: {
    nav: { bot: 'Чат-бот' },
    bot: {
      k: 'Чат-бот с ИИ', h: 'Бот, который отвечает <em>за вас</em>',
      sub: 'Спросите что-нибудь у бота шашлычной KÖMIR — так он работает в Instagram, WhatsApp или на сайте.',
      list: ['Отвечает клиентам 24/7, даже ночью', 'Знает ваши цены, меню и доставку', 'Собирает заявку и передаёт вам в WhatsApp'],
      cta: 'Хочу такого бота — от 60 000 ₸', name: 'KÖMIR · ассистент', online: 'онлайн', ph: 'Напишите вопрос…',
      note: 'Демо: ответы заготовлены. Настоящий бот отвечает с помощью ИИ по данным вашего бизнеса.',
      hi: 'Салем! Я бот KÖMIR 🔥 Подскажу цены, доставку и помогу оформить заказ.',
      chips: ['Сколько стоит сет?', 'Есть доставка?', 'До скольки работаете?', 'Сколько брать на 6 человек?', 'Хочу заказать'],
      a: {
        price: 'Сеты: «На двоих» — 9 900 ₸ (1 кг мяса), «Компания» — 23 900 ₸ (2,5 кг), «Той» — 45 900 ₸ (5 кг). Какой собрать?',
        deliv: 'По центру доставка бесплатная, 40–60 минут, минимальный заказ 5 000 ₸. В другие районы — от 800 ₸, до 90 минут.',
        hours: 'Работаем каждый день с 11:00 до 23:00. Можно заказать заранее к нужному времени.',
        many: 'Обычно берут 300–400 г мяса на человека. На 6 человек отлично подойдёт сет «Компания» — 2,5 кг за 23 900 ₸.',
        order: 'Отлично! Напишите, что берёте, адрес и время — менеджер подтвердит заказ в WhatsApp.',
        menu: 'На углях: баранина на рёбрышках, говядина, курица, крылышки, люля-кебаб, сёмга и овощи. Плюс лаваш из тандыра и соусы.',
        thx: 'Рады помочь! Приятного аппетита 🔥',
        else: 'Уточню у менеджера и вернусь с ответом. А пока могу подсказать цены, меню, доставку или время работы.',
      },
      waBtn: 'Оформить в WhatsApp →',
    },
    quiz: {
      q: ['Какой у вас бизнес?', 'Что нужно?', 'Когда нужен результат?'],
      o: [['Еда и доставка', 'Красота и здоровье', 'Услуги', 'Магазин', 'Другое'], ['Лендинг', 'Многостраничный сайт', 'Интернет-магазин', 'Онлайн-запись / сервис', 'Чат-бот с ИИ', 'Монтаж рилс'], ['Как можно скорее', 'В течение месяца', 'Пока присматриваюсь']],
      done: 'Готово! Отправьте — отвечу в течение дня и назову цену.', send: 'Отправить в WhatsApp', again: 'Заново', back: '← Назад',
      msg: 'Здравствуйте! Бизнес: {0}. Нужно: {1}. Срок: {2}.',
    },
    cur: { case: 'Кейс', drag: 'Тяни' },
  },
  kz: {
    nav: { bot: 'Чат-бот' },
    bot: {
      k: 'ЖИ чат-боты', h: 'Сіздің орныңызға <em>жауап беретін</em> бот',
      sub: 'KÖMIR шашлықханасының ботынан бірдеңе сұраңыз — ол Instagram, WhatsApp немесе сайтта осылай жұмыс істейді.',
      list: ['Клиенттерге 24/7 жауап береді', 'Бағаңызды, мәзір мен жеткізуді біледі', 'Өтінімді жинап, WhatsApp-қа жібереді'],
      cta: 'Осындай бот керек — 60 000 ₸ бастап', name: 'KÖMIR · көмекші', online: 'онлайн', ph: 'Сұрағыңызды жазыңыз…',
      note: 'Демо: жауаптар дайындалған. Нағыз бот ЖИ арқылы бизнесіңіздің деректері бойынша жауап береді.',
      hi: 'Сәлем! Мен KÖMIR ботымын 🔥 Бағаны, жеткізуді айтып, тапсырыс беруге көмектесемін.',
      chips: ['Сет қанша тұрады?', 'Жеткізу бар ма?', 'Нешеге дейін жұмыс істейсіз?', '6 адамға қанша алу керек?', 'Тапсырыс бергім келеді'],
      a: {
        price: 'Сеттер: «Екеуге» — 9 900 ₸ (1 кг ет), «Компания» — 23 900 ₸ (2,5 кг), «Той» — 45 900 ₸ (5 кг). Қайсысын жинайын?',
        deliv: 'Орталыққа жеткізу тегін, 40–60 минут, ең аз тапсырыс 5 000 ₸. Басқа аудандарға — 800 ₸-ден, 90 минутқа дейін.',
        hours: 'Күн сайын 11:00-ден 23:00-ге дейін жұмыс істейміз. Алдын ала тапсырыс беруге болады.',
        many: 'Әдетте бір адамға 300–400 г ет алады. 6 адамға «Компания» сеті — 2,5 кг, 23 900 ₸.',
        order: 'Керемет! Не алатыныңызды, мекенжай мен уақытты жазыңыз — менеджер WhatsApp-та растайды.',
        menu: 'Көмірде: қабырғадағы қой еті, сиыр еті, тауық, қанаттар, люля-кебаб, албырт және көкөністер. Тандыр лаваш пен соустар.',
        thx: 'Көмектескенімізге қуаныштымыз! Ас болсын 🔥',
        else: 'Менеджерден нақтылап, жауап беремін. Әзірге баға, мәзір, жеткізу не жұмыс уақытын айта аламын.',
      },
      waBtn: 'WhatsApp-та рәсімдеу →',
    },
    quiz: {
      q: ['Бизнесіңіз қандай?', 'Не керек?', 'Нәтиже қашан керек?'],
      o: [['Тамақ және жеткізу', 'Сұлулық және денсаулық', 'Қызметтер', 'Дүкен', 'Басқа'], ['Лендинг', 'Көп беттік сайт', 'Интернет-дүкен', 'Онлайн жазылу / сервис', 'ЖИ чат-боты', 'Рилс монтажы'], ['Мүмкіндігінше тез', 'Бір ай ішінде', 'Әзірге қарап жүрмін']],
      done: 'Дайын! Жіберіңіз — бір күн ішінде жауап беріп, бағасын айтамын.', send: 'WhatsApp-қа жіберу', again: 'Қайтадан', back: '← Артқа',
      msg: 'Сәлеметсіз бе! Бизнес: {0}. Керегі: {1}. Мерзімі: {2}.',
    },
    cur: { case: 'Кейс', drag: 'Тарт' },
  },
  en: {
    nav: { bot: 'Chatbot' },
    bot: {
      k: 'AI chatbot', h: 'A bot that answers <em>for you</em>',
      sub: 'Ask the KÖMIR grill bot anything — this is how it works on Instagram, WhatsApp or a website.',
      list: ['Answers clients 24/7, even at night', 'Knows your prices, menu and delivery', 'Collects the order and sends it to your WhatsApp'],
      cta: 'I want this bot — from 60 000 ₸', name: 'KÖMIR · assistant', online: 'online', ph: 'Type a question…',
      note: 'Demo: answers are pre-written. A real bot answers with AI using your business data.',
      hi: 'Hi! I’m the KÖMIR bot 🔥 I can tell you prices, delivery and help you order.',
      chips: ['How much is a set?', 'Do you deliver?', 'What are your hours?', 'How much for 6 people?', 'I want to order'],
      a: {
        price: 'Sets: “For two” — 9 900 ₸ (1 kg of meat), “Party” — 23 900 ₸ (2.5 kg), “Feast” — 45 900 ₸ (5 kg). Which one?',
        deliv: 'Delivery in the centre is free, 40–60 minutes, minimum order 5 000 ₸. Other districts — from 800 ₸, up to 90 minutes.',
        hours: 'We’re open daily from 11:00 to 23:00. You can pre-order for a specific time.',
        many: 'People usually take 300–400 g of meat each. For 6 people the “Party” set fits — 2.5 kg for 23 900 ₸.',
        order: 'Great! Write what you’d like, your address and time — a manager will confirm in WhatsApp.',
        menu: 'On charcoal: lamb ribs, beef, chicken, wings, lula kebab, salmon and vegetables. Plus tandoor lavash and sauces.',
        thx: 'Happy to help! Enjoy your meal 🔥',
        else: 'I’ll check with a manager and get back to you. Meanwhile I can tell you prices, menu, delivery or hours.',
      },
      waBtn: 'Order in WhatsApp →',
    },
    quiz: {
      q: ['What’s your business?', 'What do you need?', 'When do you need it?'],
      o: [['Food & delivery', 'Beauty & health', 'Services', 'Store', 'Other'], ['Landing page', 'Multi-page site', 'Online store', 'Booking / service', 'AI chatbot', 'Reels editing'], ['As soon as possible', 'Within a month', 'Just looking']],
      done: 'Done! Send it — I’ll reply within a day with a price.', send: 'Send to WhatsApp', again: 'Start over', back: '← Back',
      msg: 'Hello! Business: {0}. Need: {1}. Timing: {2}.',
    },
    cur: { case: 'Case', drag: 'Drag' },
  },
};
for (const l in EXTRA3) merge(T[l], EXTRA3[l]);

// --- бот ---
const BOT_RULES = [
  ['many', /челов|компан|адам|people|party|сколько брать|қанша алу/i],
  ['price', /сто|цен|сет|прайс|баға|қанша тұр|price|cost|set|much/i],
  ['deliv', /достав|везе|жеткіз|deliver|район|адрес/i],
  ['hours', /работ|час|откры|до скольки|жұмыс|уақыт|hour|open|time/i],
  ['order', /заказ|оформ|хочу|тапсырыс|order|want|buy/i],
  ['menu', /меню|шашлык|мяс|баран|кур|люля|мәзір|ет|menu|meat|lamb|chicken/i],
  ['thx', /спасиб|рахмет|thank|thx/i],
];
const chatLog = $('#chatLog');
let botBusy = false;
function chatAdd(who, html) {
  const m = document.createElement('div');
  m.className = `msg ${who}`;
  m.innerHTML = html;
  chatLog.append(m);
  chatLog.scrollTo({ top: chatLog.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
  return m;
}
function botSay(key) {
  botBusy = true;
  const typing = chatAdd('bot typing', '<i></i><i></i><i></i>');
  const txt = t(`bot.a.${key}`);
  setTimeout(() => {
    typing.remove();
    const extra = key === 'order' || key === 'price' ? `<a class="msg-wa" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t('bot.chips')[4])}">${esc(t('bot.waBtn'))}</a>` : '';
    chatAdd('bot', esc(txt) + extra);
    botBusy = false;
  }, reduce ? 50 : 650 + Math.min(900, txt.length * 8));
}
function botAsk(q) {
  q = q.trim();
  if (!q || botBusy) return;
  chatAdd('me', esc(q));
  const hit = BOT_RULES.find(([, re]) => re.test(q));
  botSay(hit ? hit[0] : 'else');
}
function renderBot() {
  $('#botList').innerHTML = t('bot.list').map((x) => `<li>${esc(x)}</li>`).join('');
  $('#chatChips').innerHTML = t('bot.chips').map((c) => `<button type="button">${esc(c)}</button>`).join('');
  $('#chatInput').placeholder = t('bot.ph');
  $$('.js-bot-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, `${t('bot.cta')}`)));
  chatLog.innerHTML = '';
  botBusy = false;
  chatAdd('bot', esc(t('bot.hi')));
}
$('#chatChips').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) botAsk(b.textContent); });
$('#chatForm').addEventListener('submit', (e) => { e.preventDefault(); const i = $('#chatInput'); botAsk(i.value); i.value = ''; });
$('#chatRe').addEventListener('click', renderBot);

// --- квиз-бриф ---
const quiz = { step: 0, a: [] };
function renderQuiz() {
  const q = t('quiz.q'), o = t('quiz.o');
  const s = quiz.step;
  $('#quizStep').textContent = s < 3 ? `${s + 1} / 3` : '✓';
  $('#quizBar').style.transform = `scaleX(${Math.min(3, s + 1) / 3})`;
  if (s < 3) {
    $('#quizBody').innerHTML = `<h3>${esc(q[s])}</h3><div class="quiz-opts">${o[s].map((x, i) => `<button type="button" data-i="${i}"${quiz.a[s] === x ? ' class="on"' : ''}>${esc(x)}</button>`).join('')}</div>${s ? `<button class="quiz-back" type="button" data-back>${esc(t('quiz.back'))}</button>` : ''}`;
  } else {
    const msg = t('quiz.msg').replace(/\{(\d)\}/g, (_, i) => quiz.a[i]);
    $('#quizBody').innerHTML = `<h3>${esc(t('quiz.done'))}</h3><p class="quiz-sum">${quiz.a.map((x) => `<span>${esc(x)}</span>`).join('')}</p><div class="cta-row center"><a class="btn btn-big" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, msg)}">${esc(t('quiz.send'))}</a><button class="quiz-back" type="button" data-again>${esc(t('quiz.again'))}</button></div>`;
  }
  $('#quizBody').classList.remove('swap'); void $('#quizBody').offsetWidth; $('#quizBody').classList.add('swap');
}
$('#quiz').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.i != null) { quiz.a[quiz.step] = t('quiz.o')[quiz.step][b.dataset.i]; quiz.step++; }
  else if (b.dataset.back != null) quiz.step--;
  else if (b.dataset.again != null) { quiz.step = 0; quiz.a = []; }
  renderQuiz();
});
i18n.on(() => { renderBot(); renderQuiz(); });

// --- свой курсор и наклон телефонов (только мышь) ---
if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduce) {
  const cur = $('#cur'), ct = $('#curTxt');
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  document.body.classList.add('has-cur');
  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    const ph = e.target.closest('.ph'), ba = e.target.closest('.ba');
    const link = e.target.closest('a, button, summary, input, .reel');
    cur.classList.toggle('big', !!(ph || ba));
    cur.classList.toggle('link', !!link && !ph);
    ct.textContent = ph ? t('cur.case') : ba ? t('cur.drag') : '';
    // наклон телефона за курсором
    $$('.ph-dev.tilt').forEach((d) => { if (!ph || d.parentElement !== ph) { d.classList.remove('tilt'); d.style.transform = ''; } });
    if (ph) {
      const d = $('.ph-dev', ph), r = d.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -10, ry = ((e.clientX - r.left) / r.width - 0.5) * 12;
      d.classList.add('tilt');
      d.style.transform = `perspective(900px) translateY(-8px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
    }
  });
  document.addEventListener('pointerleave', () => cur.classList.add('off'));
  addEventListener('scroll', () => { cur.classList.remove('big', 'link'); ct.textContent = ''; }, { passive: true });
  document.addEventListener('pointerenter', () => cur.classList.remove('off'));
  const loop = () => {
    cx += (x - cx) * 0.2; cy += (y - cy) * 0.2;
    cur.style.transform = `translate3d(${cx}px,${cy}px,0)`;
    requestAnimationFrame(loop);
  };
  loop();
}

// --- лёгкие эффекты для всех: фото первого экрана уезжает медленнее, активный телефон в карусели крупнее ---
const heroImg = $('.hero-photo img'), heroWord = $('.hero-word span');
if (!reduce) {
  addEventListener('scroll', () => {
    const y = scrollY;
    if (y < innerHeight * 1.2) { heroImg.style.translate = `0 ${(y * 0.28).toFixed(1)}px`; heroWord.style.translate = `0 ${(y * 0.5).toFixed(1)}px`; }
  }, { passive: true });
}
const phonesBox = $('#phones');
const phActive = () => {
  if (getComputedStyle(phonesBox).display !== 'flex') return;
  const mid = phonesBox.getBoundingClientRect().left + phonesBox.clientWidth / 2;
  $$('.ph', phonesBox).forEach((p) => {
    const r = p.getBoundingClientRect();
    const k = Math.min(1, Math.abs(r.left + r.width / 2 - mid) / r.width);
    p.style.setProperty('--k', k.toFixed(3));
  });
};
phonesBox.addEventListener('scroll', () => requestAnimationFrame(phActive), { passive: true });
addEventListener('resize', phActive);
i18n.on(() => requestAnimationFrame(phActive));

i18n.on(render);
i18n.apply();
requestAnimationFrame(() => document.body.classList.add('ready'));
