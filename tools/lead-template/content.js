// Все тексты сайта лида: RU / KZ / EN. Команда new-lead заполнила заготовку — допиши факты из их Instagram, 2ГИС и Taplink.
// Правило: ничего не выдумывать (цены, отзывы, цифры) — только то, что бизнес сам пишет о себе.
export const BRAND = '__BRAND__';
export const PHONE = '__WA__'; // WhatsApp без +, например 77011234567
export const IG = '__IG__';
export const COLOR = '__COLOR__';

const ru = {
  meta: { title: '__BRAND__ — __NICHE_RU__, __CITY__' },
  nav: { srv: 'Услуги', why: 'Почему мы', book: 'Запись', cta: 'Написать' },
  hero: {
    eyebrow: '__NICHE_RU__ · __CITY__',
    title: '__BRAND__',
    sub: 'Короткое обещание бизнеса из шапки Instagram.',
    cta1: 'Записаться в WhatsApp',
    cta2: 'Наши услуги',
  },
  srv: {
    title: 'Услуги',
    items: [
      ['✦', 'Услуга 1', 'Описание из их постов или 2ГИС.'],
      ['✦', 'Услуга 2', 'Описание из их постов или 2ГИС.'],
      ['✦', 'Услуга 3', 'Описание из их постов или 2ГИС.'],
    ],
  },
  why: { title: 'Почему выбирают нас', pills: ['Факт 1 из шапки', 'Факт 2', 'Факт 3'] },
  book: {
    title: 'Запись за минуту',
    p: 'Заполните пару полей — заявка уйдёт в WhatsApp.',
    name: 'Как вас зовут',
    what: 'Что нужно',
    whats: ['Услуга 1', 'Услуга 2', 'Услуга 3', 'Нужна консультация'],
    send: 'Отправить в WhatsApp',
    msg: 'Здравствуйте! Меня зовут {name}. Интересует: {what}.',
  },
  visit: { title: 'Где мы', addr: '__CITY__, адрес из 2ГИС', note: 'Часы работы из 2ГИС', gis: 'Открыть в 2ГИС' },
  foot: '__BRAND__ · __CITY__',
};

const kz = {
  meta: { title: '__BRAND__ — __NICHE_KZ__, __CITY__' },
  nav: { srv: 'Қызметтер', why: 'Неге біз', book: 'Жазылу', cta: 'Жазу' },
  hero: {
    eyebrow: '__NICHE_KZ__ · __CITY__',
    title: '__BRAND__',
    sub: 'Бизнестің Instagram шапкасындағы қысқа уәдесі.',
    cta1: 'WhatsApp арқылы жазылу',
    cta2: 'Қызметтеріміз',
  },
  srv: {
    title: 'Қызметтер',
    items: [
      ['✦', 'Қызмет 1', 'Посттарынан немесе 2ГИС-тен сипаттама.'],
      ['✦', 'Қызмет 2', 'Посттарынан немесе 2ГИС-тен сипаттама.'],
      ['✦', 'Қызмет 3', 'Посттарынан немесе 2ГИС-тен сипаттама.'],
    ],
  },
  why: { title: 'Бізді неге таңдайды', pills: ['1-факт', '2-факт', '3-факт'] },
  book: {
    title: 'Бір минутта жазылу',
    p: 'Бірнеше өрісті толтырыңыз — өтінім WhatsApp-қа кетеді.',
    name: 'Атыңыз',
    what: 'Не керек',
    whats: ['Қызмет 1', 'Қызмет 2', 'Қызмет 3', 'Кеңес керек'],
    send: 'WhatsApp-қа жіберу',
    msg: 'Сәлеметсіз бе! Менің атым {name}. Қызықтырады: {what}.',
  },
  visit: { title: 'Біз қайдамыз', addr: '__CITY__, 2ГИС-тегі мекенжай', note: '2ГИС-тегі жұмыс уақыты', gis: '2ГИС-те ашу' },
  foot: '__BRAND__ · __CITY__',
};

const en = {
  meta: { title: '__BRAND__ — __NICHE_EN__, __CITY__' },
  nav: { srv: 'Services', why: 'Why us', book: 'Booking', cta: 'Message' },
  hero: {
    eyebrow: '__NICHE_EN__ · __CITY__',
    title: '__BRAND__',
    sub: 'The short promise from their Instagram bio.',
    cta1: 'Book on WhatsApp',
    cta2: 'Our services',
  },
  srv: {
    title: 'Services',
    items: [
      ['✦', 'Service 1', 'Description from their posts or 2GIS.'],
      ['✦', 'Service 2', 'Description from their posts or 2GIS.'],
      ['✦', 'Service 3', 'Description from their posts or 2GIS.'],
    ],
  },
  why: { title: 'Why people choose us', pills: ['Fact 1 from the bio', 'Fact 2', 'Fact 3'] },
  book: {
    title: 'Book in a minute',
    p: 'Fill in a couple of fields and the request goes to WhatsApp.',
    name: 'Your name',
    what: 'What you need',
    whats: ['Service 1', 'Service 2', 'Service 3', 'I need advice'],
    send: 'Send to WhatsApp',
    msg: 'Hello! My name is {name}. I am interested in: {what}.',
  },
  visit: { title: 'Find us', addr: '__CITY__, address from 2GIS', note: 'Opening hours from 2GIS', gis: 'Open in 2GIS' },
  foot: '__BRAND__ · __CITY__',
};

export const T = { ru, kz, en };
