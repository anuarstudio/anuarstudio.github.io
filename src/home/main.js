// Главная портфолио: первый экран, работы, уровни сайтов, монтаж, как работаю, контакт.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { wa, CONTACT, PRICES, SERVICE_PRICES } from '../../shared/config.js';
import { PROJECTS } from '../../shared/projects.js';
import { guard } from '../../shared/guard.js';
guard();
import { FAMILIES, BRANDS } from '../../shared/levels.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const showAll = new URLSearchParams(location.search).has('all');

const T = {
  ru: {
    meta: { title: 'Ануар — сайты, которые продают' },
    nav: { works: 'Работы', tiers: 'Уровни', edit: 'Монтаж', how: 'Как работаю', city: '3D-город' },
    hero: {
      k: 'Ануар · сайты по всему Казахстану',
      h: 'Сайты, которые <em>продают</em>',
      sub: 'Для бизнеса Казахстана: меню, каталог, запись и заказ прямо в WhatsApp. Ещё видео, бренд и боты.',
      cta1: 'Смотреть работы',
      cta2: 'Написать в WhatsApp',
      free: 'Прототип<br><b>бесплатно</b>',
      ring: 'БЕСПЛАТНЫЙ ПРОТОТИП · САЙТЫ · ВИДЕО · БОТЫ · ',
    },
    pick: {
      k: '17 готовых решений для ниш',
      h: 'Сайт <em>под ваш бизнес</em> — за 10 секунд',
      sub: 'Выберите нишу и впишите название: откроется готовый концепт уже с вашим именем. Прототип с вашими ценами и фото соберу бесплатно.',
      step1: '1 · Ваша ниша', step2: '2 · Название бизнеса', ph: 'Например, Aru Beauty',
      go: 'Открыть мой сайт', choose: 'Сначала выберите нишу', you: 'Ваш бизнес',
      none: 'Нет вашей ниши? <a class="js-wa" target="_blank" rel="noopener" href="#">Напишите</a> — соберу прототип под вас.',
    },
    works: { h: 'Работы', sub: 'Концепты открыты всем. Прототипы для реальных бизнесов — без названий, пока владелец не разрешил.', all: 'Все', open: 'Открыть сайт', case: 'Кейс', hidden: 'Название скрыто', ask: 'Покажу в WhatsApp', concept: 'Концепт', city: 'Все работы — в 3D-городе', cityT: 'Кварталы сайтов, видео, бренда и ботов. Можно погулять.', cityGo: 'Открыть город' },
    tier: { start: 'Старт', business: 'Бизнес', premium: 'Премиум' },
    tiers: {
      h: 'Три уровня',
      sub: 'Выбираете по задаче. Уровень можно поднять потом — сайт не переделывается с нуля.',
      price: 'Цена — после прототипа',
      termsH: 'Как платите',
      terms: [['Прототип — 0 ₸', 'Собираю главную под вас. Не понравилось — ничего не должны.'], ['50% — после «да»', 'Одобрили прототип — начинаю полный сайт.'], ['50% — после запуска', 'Сайт на вашем домене, заявки идут в WhatsApp. Срок называю до старта, обычно около недели.'], ['Месяц правок — бесплатно', 'Дальше по желанию поддержка от 5 000 ₸/мес: хостинг, домен, цены, мелкие правки.']],
      ex: 'Один бизнес — три уровня, сравните',
      cta: 'Хочу такой',
      more: 'Не знаете, какой нужен? <a class="js-wa" target="_blank" rel="noopener" href="#">Напишите</a> — подскажу за пару минут.',
      list: {
        start: ['Быстро и понятно', ['Одна страница: услуги, цены, фото', 'Удобно открывается с телефона', 'Кнопка WhatsApp и карта 2ГИС', 'Плавные анимации при скролле']],
        business: ['Свой дизайн и вау-эффект', ['Дизайн с нуля под ваш бренд', '3D-сцена или интерактив под нишу', 'Запись или заказ в WhatsApp', 'Три языка: RU · KZ · EN']],
        premium: ['Сайт, который продаёт сам', ['Меню или каталог с корзиной', 'Допы, размеры, акции, расчёт цены', 'Заказ приходит готовым списком', 'Фото-продукт, фирменный стиль, бот']],
      },
    },
    edit: {
      h: 'Монтаж <em>рилсов</em>',
      sub: 'Один и тот же материал в трёх уровнях монтажа, 10–15 секунд. Выберите нишу и сравните.',
      niche: { coffee: 'Кофейня', fitness: 'Фитнес', clinic: 'Стоматология', auto: 'Детейлинг', barber: 'Барбершоп', beauty: 'Салон красоты', flowers: 'Цветы', renovation: 'Ремонт', courses: 'Курсы' },
      list: {
        start: ['Склейка и музыка', ['Хук-плашка в первую секунду', 'Спокойные склейки под музыку', 'Подписи и призыв в конце', 'Своя музыка, без проблем с правами']],
        business: ['Ролик в цветах бренда', ['Хук сразу, без заставок', 'Смена ритма, переходы в движении', 'Шторка «до/после», живые субтитры', 'Плашка цены и кнопка-призыв']],
        premium: ['Моушн и звук', ['Всё из «Бизнеса»', 'Сплит-экран или «до/после» на старте', 'Склейки в бит, слова по одному', 'Наклейка цены, свет, зерно, частицы', 'Звук на каждой склейке']],
      },
      base: 'за ролик, цена по длине',
      extra: '+200–500 ₸ за моушн-графику',
      note: 'Бренды в роликах вымышленные — это образцы на стоковых кадрах Pexels. Ваш ролик соберу из ваших съёмок.',
      own: 'Мои ролики · NoCapTeam',
      cta: 'Хочу такой ролик',
      sound: 'Звук',
    },
    how: {
      h: 'Как работаю',
      s1: 'Пишете в WhatsApp', s1t: 'Ниша и пара слов о бизнесе — этого хватит.',
      s2: 'Бесплатный прототип', s2t: 'Собираю главную под вас. Смотрите и решаете.',
      s3: 'Правки и запуск', s3t: 'Домен, хостинг, заявки в WhatsApp. Помогаю после запуска.',
      also: 'Ещё делаю',
      srv: { reel: ['Рилс', 'за ролик, цена зависит от длины'], video: ['Видео и реклама', 'ролик до 3 минут'], anim: ['2D-анимация', 'анимированный логотип или короткий ролик'], brand: ['Логотип и бренд', 'логотип, цвета, аватарка'], bot: ['Бот для заявок', 'Telegram или WhatsApp'] },
    },
    contact: { h: 'Давайте<br>сделаем', sub: 'Расскажите о бизнесе — соберу прототип бесплатно и без обязательств.', cta: 'Написать в WhatsApp' },
    wa: { hi: 'Здравствуйте, Ануар! Хочу сайт.', tier: 'Здравствуйте, Ануар! Интересует сайт уровня ', niche: 'Здравствуйте, Ануар! Покажите прототип для ниши: ', reel: 'Здравствуйте, Ануар! Хочу рилс уровня ' },
  },
  kz: {
    meta: { title: 'Ануар — сататын сайттар' },
    nav: { works: 'Жұмыстар', tiers: 'Деңгейлер', edit: 'Монтаж', how: 'Қалай жұмыс істеймін', city: '3D-қала' },
    hero: {
      k: 'Ануар · бүкіл Қазақстан бойынша сайттар',
      h: '<em>Сататын</em> сайттар',
      sub: 'Қазақстан бизнесіне: мәзір, каталог, жазылу және WhatsApp арқылы тапсырыс. Сондай-ақ видео, бренд және боттар.',
      cta1: 'Жұмыстарды көру',
      cta2: 'WhatsApp-қа жазу',
      free: 'Прототип<br><b>тегін</b>',
      ring: 'ТЕГІН ПРОТОТИП · САЙТТАР · ВИДЕО · БОТТАР · ',
    },
    pick: {
      k: 'Салаларға арналған 17 дайын шешім',
      h: 'Сайт <em>сіздің бизнесіңізге</em> — 10 секундта',
      sub: 'Салаңызды таңдап, атауын жазыңыз: дайын концепт бірден сіздің атыңызбен ашылады. Бағаларыңыз бен фотоларыңызбен прототипті тегін жинаймын.',
      step1: '1 · Салаңыз', step2: '2 · Бизнес атауы', ph: 'Мысалы, Aru Beauty',
      go: 'Менің сайтымды ашу', choose: 'Алдымен саланы таңдаңыз', you: 'Сіздің бизнесіңіз',
      none: 'Салаңыз жоқ па? <a class="js-wa" target="_blank" rel="noopener" href="#">Жазыңыз</a> — сізге арнап прототип жинаймын.',
    },
    works: { h: 'Жұмыстар', sub: 'Концепттер бәріне ашық. Нақты бизнеске арналған прототиптер — иесі рұқсат бергенше атаусыз.', all: 'Барлығы', open: 'Сайтты ашу', case: 'Кейс', hidden: 'Атауы жасырын', ask: 'WhatsApp-та көрсетемін', concept: 'Концепт', city: 'Барлық жұмыс — 3D-қалада', cityT: 'Сайт, видео, бренд және бот орамдары. Серуендеуге болады.', cityGo: 'Қаланы ашу' },
    tier: { start: 'Старт', business: 'Бизнес', premium: 'Премиум' },
    tiers: {
      h: 'Үш деңгей',
      sub: 'Міндетке қарай таңдайсыз. Деңгейді кейін көтеруге болады — сайт нөлден қайта жасалмайды.',
      price: 'Бағасы — прототиптен кейін',
      termsH: 'Қалай төлейсіз',
      terms: [['Прототип — 0 ₸', 'Басты бетті сізге арнап жинаймын. Ұнамаса — ештеңе төлемейсіз.'], ['50% — «иә» деген соң', 'Прототипті мақұлдасаңыз — толық сайтты бастаймын.'], ['50% — іске қосқан соң', 'Сайт өз доменіңізде, өтінімдер WhatsApp-қа келеді. Мерзімін бастамас бұрын айтамын, әдетте бір аптадай.'], ['Бір ай түзету — тегін', 'Кейін қаласаңыз, қолдау айына 5 000 ₸-ден: хостинг, домен, бағалар, ұсақ түзетулер.']],
      ex: 'Бір бизнес — үш деңгей, салыстырыңыз',
      cta: 'Маған да осындай',
      more: 'Қайсысы керек екенін білмейсіз бе? <a class="js-wa" target="_blank" rel="noopener" href="#">Жазыңыз</a> — бірнеше минутта айтамын.',
      list: {
        start: ['Жылдам әрі түсінікті', ['Бір бет: қызметтер, бағалар, фото', 'Телефоннан ыңғайлы ашылады', 'WhatsApp батырмасы және 2ГИС картасы', 'Скроллдағы жайлы анимациялар']],
        business: ['Өз дизайныңыз және вау-эффект', ['Брендіңізге нөлден дизайн', 'Салаға арналған 3D-сахна не интерактив', 'WhatsApp арқылы жазылу не тапсырыс', 'Үш тіл: RU · KZ · EN']],
        premium: ['Өзі сататын сайт', ['Себеті бар мәзір не каталог', 'Қосымшалар, өлшемдер, акциялар, баға есебі', 'Тапсырыс дайын тізіммен келеді', 'Фото-өнім, фирмалық стиль, бот']],
      },
    },
    edit: {
      h: 'Рилс <em>монтажы</em>',
      sub: 'Бір материал — монтаждың үш деңгейінде, 10–15 секунд. Саланы таңдап, салыстырыңыз.',
      niche: { coffee: 'Кофехана', fitness: 'Фитнес', clinic: 'Стоматология', auto: 'Детейлинг', barber: 'Барбершоп', beauty: 'Сұлулық салоны', flowers: 'Гүлдер', renovation: 'Жөндеу', courses: 'Курстар' },
      list: {
        start: ['Желімдеу және музыка', ['Бірінші секундта хук-плашка', 'Музыкамен сабырлы желімдеу', 'Жазулар және соңында шақыру', 'Өз музыкам, авторлық құқық мәселесі жоқ']],
        business: ['Бренд түстеріндегі ролик', ['Хук бірден, заставкасыз', 'Ырғақ ауысуы, қозғалыстағы ауысулар', '«Дейін/кейін» шторкасы, жанды субтитрлер', 'Баға плашкасы және шақыру батырмасы']],
        premium: ['Моушн және дыбыс', ['«Бизнестегі» бәрі', 'Басында сплит-экран не «дейін/кейін»', 'Бит бойынша желімдеу, сөздер бір-бірлеп', 'Баға жапсырмасы, жарық, түйір, бөлшектер', 'Әр желімдеуде дыбыс']],
      },
      base: 'бір ролик, бағасы ұзақтығына қарай',
      extra: 'моушн-графика үшін +200–500 ₸',
      note: 'Роликтердегі брендтер ойдан шығарылған — бұл Pexels стоктық кадрларындағы үлгілер. Сіздің роликті өз түсірілімдеріңізден жинаймын.',
      own: 'Менің роликтерім · NoCapTeam',
      cta: 'Маған осындай ролик',
      sound: 'Дыбыс',
    },
    how: {
      h: 'Қалай жұмыс істеймін',
      s1: 'WhatsApp-қа жазасыз', s1t: 'Салаңыз бен бизнес туралы бірер сөз жеткілікті.',
      s2: 'Тегін прототип', s2t: 'Сізге басты бетті жинаймын. Көріп, шешесіз.',
      s3: 'Түзетулер және іске қосу', s3t: 'Домен, хостинг, WhatsApp-қа өтінімдер. Іске қосқаннан кейін де көмектесемін.',
      also: 'Тағы жасаймын',
      srv: { reel: ['Рилс', 'бір ролик, бағасы ұзақтығына байланысты'], video: ['Видео және жарнама', '3 минутқа дейінгі ролик'], anim: ['2D-анимация', 'анимациялық логотип не қысқа ролик'], brand: ['Логотип және бренд', 'логотип, түстер, аватарка'], bot: ['Өтінім боты', 'Telegram не WhatsApp'] },
    },
    contact: { h: 'Бірге<br>жасайық', sub: 'Бизнесіңіз туралы айтыңыз — прототипті тегін әрі міндетсіз жинаймын.', cta: 'WhatsApp-қа жазу' },
    wa: { hi: 'Сәлеметсіз бе, Ануар! Сайт керек.', tier: 'Сәлеметсіз бе, Ануар! Мына деңгейдегі сайт қызықтырады: ', niche: 'Сәлеметсіз бе, Ануар! Мына салаға прототипті көрсетіңізші: ', reel: 'Сәлеметсіз бе, Ануар! Мына деңгейдегі рилс керек: ' },
  },
  en: {
    meta: { title: 'Anuar — websites that sell' },
    nav: { works: 'Work', tiers: 'Levels', edit: 'Editing', how: 'How I work', city: '3D city' },
    hero: {
      k: 'Anuar · websites across Kazakhstan',
      h: 'Websites that <em>sell</em>',
      sub: 'For businesses in Kazakhstan: menus, catalogues, booking and orders straight to WhatsApp. Also video, branding and bots.',
      cta1: 'See the work',
      cta2: 'Message on WhatsApp',
      free: 'Prototype<br><b>for free</b>',
      ring: 'FREE PROTOTYPE · WEBSITES · VIDEO · BOTS · ',
    },
    pick: {
      k: '17 ready-made solutions by niche',
      h: 'A site <em>for your business</em> in 10 seconds',
      sub: 'Pick your niche and type your business name: a ready concept opens with your name already in it. I’ll build a prototype with your prices and photos for free.',
      step1: '1 · Your niche', step2: '2 · Business name', ph: 'e.g. Aru Beauty',
      go: 'Open my site', choose: 'Pick a niche first', you: 'Your business',
      none: 'Don’t see your niche? <a class="js-wa" target="_blank" rel="noopener" href="#">Message me</a> — I’ll build a prototype for you.',
    },
    works: { h: 'Work', sub: 'Concepts are open to everyone. Prototypes for real businesses stay unnamed until the owner agrees.', all: 'All', open: 'Open site', case: 'Case study', hidden: 'Name hidden', ask: 'I’ll show it on WhatsApp', concept: 'Concept', city: 'All the work — in the 3D city', cityT: 'Districts for sites, video, branding and bots. Take a walk.', cityGo: 'Open the city' },
    tier: { start: 'Start', business: 'Business', premium: 'Premium' },
    tiers: {
      h: 'Three levels',
      sub: 'Pick by the job. You can level up later — the site isn’t rebuilt from scratch.',
      price: 'Price after the prototype',
      termsH: 'How you pay',
      terms: [['Prototype — 0 ₸', 'I build your home page first. Don’t like it — you owe nothing.'], ['50% after your “yes”', 'Approve the prototype and I start the full site.'], ['50% after launch', 'Your own domain, requests go to WhatsApp. I name the timeline before we start, usually about a week.'], ['First month of edits — free', 'Then optional support from 5,000 ₸/month: hosting, domain, prices, small edits.']],
      ex: 'One business, three levels — compare',
      cta: 'I want this',
      more: 'Not sure which one? <a class="js-wa" target="_blank" rel="noopener" href="#">Message me</a> — I’ll tell you in a couple of minutes.',
      list: {
        start: ['Quick and clear', ['One page: services, prices, photos', 'Opens nicely on phones', 'WhatsApp button and 2GIS map', 'Smooth scroll animations']],
        business: ['Your own design and a wow moment', ['Design from scratch for your brand', 'A 3D scene or interactive for your niche', 'Booking or orders via WhatsApp', 'Three languages: RU · KZ · EN']],
        premium: ['A site that sells by itself', ['Menu or catalogue with a cart', 'Add-ons, sizes, deals, live price', 'Orders arrive as a ready list', 'Product photos, brand identity, bot']],
      },
    },
    edit: {
      h: 'Reel <em>editing</em>',
      sub: 'The same footage at three levels of editing, 10–15 seconds. Pick a niche and compare.',
      niche: { coffee: 'Coffee shop', fitness: 'Gym', clinic: 'Dental clinic', auto: 'Car detailing', barber: 'Barbershop', beauty: 'Beauty salon', flowers: 'Flowers', renovation: 'Renovation', courses: 'Courses' },
      list: {
        start: ['Cuts and music', ['A hook label in the first second', 'Calm cuts to the music', 'Captions and a call to action', 'Own music, no copyright issues']],
        business: ['A reel in your brand colours', ['Hook first, no intro screen', 'Rhythm changes, in-motion transitions', 'Before/after wipe, live captions', 'Price label and a call-to-action button']],
        premium: ['Motion and sound', ['Everything in Business', 'Split screen or before/after opening', 'Cuts on the beat, one word at a time', 'Price sticker, light leaks, grain, particles', 'Sound on every cut']],
      },
      base: 'per reel, price depends on length',
      extra: '+200–500 ₸ for motion graphics',
      note: 'The brands in these reels are fictional — samples made from Pexels stock footage. Yours will be cut from your own shots.',
      own: 'My own reels · NoCapTeam',
      cta: 'I want a reel like this',
      sound: 'Sound',
    },
    how: {
      h: 'How I work',
      s1: 'You message me', s1t: 'Your niche and a few words about the business — that’s enough.',
      s2: 'Free prototype', s2t: 'I build a home page for you. You look and decide.',
      s3: 'Edits and launch', s3t: 'Domain, hosting, leads to WhatsApp. I help after launch too.',
      also: 'I also do',
      srv: { reel: ['Reel', 'per video, price depends on length'], video: ['Video & ads', 'a video up to 3 minutes'], anim: ['2D animation', 'animated logo or a short clip'], brand: ['Logo & branding', 'logo, colours, avatar'], bot: ['Lead bot', 'Telegram or WhatsApp'] },
    },
    contact: { h: 'Let’s<br>build it', sub: 'Tell me about your business — I’ll build a prototype for free, no strings attached.', cta: 'Message on WhatsApp' },
    wa: { hi: 'Hi Anuar! I need a website.', tier: 'Hi Anuar! I’m interested in a website, level: ', niche: 'Hi Anuar! Could you show the prototype for: ', reel: 'Hi Anuar! I want a reel, level: ' },
  },
};
const i18n = createI18n(T);
const tt = () => T[i18n.lang];
const L = () => i18n.lang;

const REAL = PROJECTS.filter((p) => !p.soon && p.path);
const BY = Object.fromEntries(REAL.map((p) => [p.id, p]));
const open = (p) => p.public || showAll;
const TIERS = ['start', 'business', 'premium'];
// примеры уровней: один и тот же концепт-бизнес на трёх уровнях (переключатель уровней есть на самих сайтах)
const EX = Object.fromEntries(TIERS.map((k) => [k, Object.keys(FAMILIES).map((f) => [BRANDS[f], `sites/${FAMILIES[f][k]}/`, FAMILIES[f][k]])]));
let tierFilter = 'all';

function card(p, big = false) {
  const t = tt();
  const o = open(p);
  const name = o ? p.brand : p.niche[L()];
  const tag = `<span class="tier-tag t-${p.tier}">${t.tier[p.tier]}</span>${p.concept ? `<span class="tier-tag ghost">${t.works.concept}</span>` : ''}`;
  const href = o ? p.path : wa(CONTACT.whatsapp, t.wa.niche + p.niche[L()]);
  const ext = o ? '' : 'target="_blank" rel="noopener"';
  const caseBtn = p.case ? `<a class="mini" href="${p.case}">${t.works.case} →</a>` : '';
  return `<article class="card ${big ? 'big' : ''} ${o ? '' : 'locked'}" style="--c:${p.color}">
    <a class="shot" href="${href}" ${ext} aria-label="${name}"><img src="${p.shot}" alt="" loading="lazy" />${o ? '' : `<span class="lock"><b>🔒 ${t.works.hidden}</b><small>${t.works.ask}</small></span>`}</a>
    <div class="meta"><div class="tags">${tag}</div>
      <h3>${name}</h3>
      ${o ? `<p>${p.desc[L()]}</p>` : `<p class="niche">${p.niche[L()]}</p>`}
      <div class="row">${o ? `<a class="mini on" href="${p.path}">${t.works.open} →</a>` : ''}${caseBtn}</div>
    </div>
  </article>`;
}
function renderWorks() {
  const t = tt();
  $('#feat').innerHTML = ['tobe', 'jel'].map((id) => card(BY[id], true)).join('');
  $('#tierChips').innerHTML = ['all', ...TIERS].map((k) => `<button type="button" data-t="${k}" class="${k === tierFilter ? 'on' : ''}">${k === 'all' ? t.works.all : t.tier[k]}</button>`).join('');
  const rest = REAL.filter((p) => !['tobe', 'jel'].includes(p.id) && (tierFilter === 'all' || p.tier === tierFilter));
  $('#grid').innerHTML = rest.map((p) => card(p)).join('') +
    `<a class="card city" href="./city.html"><div class="city-art" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div class="meta"><h3>${t.works.city}</h3><p>${t.works.cityT}</p><span class="mini on">${t.works.cityGo} →</span></div></a>`;
  tilt();
}
$('#tierChips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b || b.dataset.t === tierFilter) return;
  tierFilter = b.dataset.t;
  gsap.to('#grid .card', {
    y: 30, opacity: 0, duration: 0.2, stagger: 0.02,
    onComplete: () => {
      renderWorks();
      gsap.from('#grid .card', { y: 40, opacity: 0, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
      ScrollTrigger.refresh();
      measure();
    },
  });
});

const priceTxt = (n) => { const v = n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸'; return { ru: 'от ' + v, kz: v + '-ден бастап', en: 'from ' + v }[L()]; };
function renderTiers() {
  const t = tt();
  $('#tierGrid').innerHTML = TIERS.map((k, i) => {
    const [lead, items] = t.tiers.list[k];
    const exHtml = EX[k].map(([n, href, shot]) => `<a class="ex" href="./${href}"><img src="./media/works/${shot}.webp" alt="" loading="lazy" /><span>${n} →</span></a>`).join('');
    return `<article class="tier tier-${k}">
      <div class="tier-top"><span class="num">0${i + 1}</span><h3>${t.tier[k]}</h3><p class="lead">${lead}</p></div>
      <ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>
      <p class="price">${PRICES[k] ? priceTxt(PRICES[k]) : t.tiers.price}</p>
      <p class="lbl">${t.tiers.ex}</p><div class="exs">${exHtml}</div>
      <a class="btn mag" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t.wa.tier + t.tier[k])}">${t.tiers.cta}</a>
    </article>`;
  }).join('');
  $('#terms').innerHTML = `<p class="lbl">${t.tiers.termsH}</p><ol>${t.tiers.terms.map(([h, x]) => `<li><b>${h}</b><span>${x}</span></li>`).join('')}</ol>`;
}

// ===== монтаж: рилсы по уровням (видео — public/media/video, см. manifest.json) =====
const money = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const REEL_NICHES = ['coffee', 'fitness', 'clinic', 'auto', 'barber', 'beauty', 'flowers', 'renovation', 'courses'];
const OWN = [
  ['nocap-r26', { ru: 'Ролик r26', kz: 'r26 ролигі', en: 'Reel r26' }],
  ['nocap-r25', { ru: 'Разбор Shorts', kz: 'Shorts талдауы', en: 'Shorts breakdown' }],
  ['nocap-promo', { ru: 'Промо канала', kz: 'Арна промосы', en: 'Channel promo' }],
];
const VDIR = './media/video/';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let reelNiche = 'coffee';
const SND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path class="x" d="M16 9l6 6M22 9l-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const vid = (id, label) => `<figure class="vid" data-id="${id}"><video src="${VDIR}${id}.mp4" poster="${VDIR}${id}.jpg" muted loop playsinline preload="none"></video><button class="snd" type="button" aria-label="${label}" aria-pressed="false">${SND}</button></figure>`;
const reelPrice = (k) => {
  const [a, b] = SERVICE_PRICES.reel;
  return k === 'premium' ? `${money(a + 200)}–${money(b + 500)} ₸` : `${money(a)}–${money(b)} ₸`;
};
const vio = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting && !reduced) v.play().catch(() => {});
  else if (!e.isIntersecting) v.pause();
}), { threshold: 0.6 });
function watch(root) { root.querySelectorAll('video').forEach((v) => vio.observe(v)); }
function renderEdit() {
  const t = tt();
  const e = t.edit;
  $('#nicheChips').innerHTML = REEL_NICHES.map((k) => `<button type="button" data-n="${k}" class="${k === reelNiche ? 'on' : ''}">${e.niche[k]}</button>`).join('');
  $('#reelGrid').innerHTML = TIERS.map((k, i) => {
    const [lead, items] = e.list[k];
    return `<article class="reel reel-${k}">
      ${vid(`reel-${reelNiche}-${k}`, e.sound)}
      <div class="reel-meta">
        <span class="num">0${i + 1}</span><h3>${t.tier[k]}</h3><p class="lead">${lead}</p>
        <ul>${items.map((x) => `<li>${x}</li>`).join('')}</ul>
        <p class="price">${reelPrice(k)}</p>
        <p class="price-note">${e.base}${k === 'premium' ? ` · ${e.extra}` : ''}</p>
        <a class="btn mag" target="_blank" rel="noopener" href="${wa(CONTACT.whatsapp, t.wa.reel + t.tier[k])}">${e.cta}</a>
      </div>
    </article>`;
  }).join('');
  $('#ownRow').innerHTML = OWN.map(([id, n]) => `<div class="own-item">${vid(id, e.sound)}<span>${n[L()]}</span></div>`).join('');
  watch($('#edit'));
}
$('#nicheChips').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b || b.dataset.n === reelNiche) return;
  reelNiche = b.dataset.n;
  $$('#nicheChips button').forEach((x) => x.classList.toggle('on', x === b));
  $$('#reelGrid .vid').forEach((f, i) => {
    const id = `reel-${reelNiche}-${TIERS[i]}`;
    const v = f.querySelector('video');
    const live = !v.paused;
    f.dataset.id = id;
    v.poster = VDIR + id + '.jpg';
    v.src = VDIR + id + '.mp4';
    if (live) v.play().catch(() => {});
  });
});
// тап по ролику — звук только у него (с reduced-motion — ещё и запуск)
$('#edit').addEventListener('click', (ev) => {
  const f = ev.target.closest('.vid');
  if (!f) return;
  const v = f.querySelector('video');
  const on = v.muted || v.paused;
  $$('#edit .vid').forEach((x) => {
    const xv = x.querySelector('video');
    xv.muted = true;
    x.classList.remove('loud');
    x.querySelector('.snd').setAttribute('aria-pressed', 'false');
    if (reduced && x !== f) xv.pause();
  });
  if (on) {
    v.muted = false;
    f.classList.add('loud');
    f.querySelector('.snd').setAttribute('aria-pressed', 'true');
    v.play().catch(() => {});
  } else if (reduced) v.pause();
});

function renderMisc() {
  const t = tt();
  const niches = [...new Set(REAL.map((p) => p.niche[L()]))];
  const line = niches.map((n) => `<span>${n}</span><i>✦</i>`).join('');
  $('#niches').innerHTML = line + line;
  $('#ringTxt').textContent = t.hero.ring.repeat(2);
  const sp = (p) => (Array.isArray(p) ? `${money(p[0])}–${money(p[1])} ₸` : priceTxt(p));
  $('#also').innerHTML = Object.entries(t.how.srv).map(([k, [n, note]], i) => `<a href="./city.html" style="--i:${i}"><span>${n} →</span><b>${sp(SERVICE_PRICES[k])}</b><small>${note}</small></a>`).join('');
  $$('.js-wa').forEach((a) => (a.href = wa(CONTACT.whatsapp, t.wa.hi)));
}

// наклон карточек за курсором
function tilt() {
  if (mobile) return;
  $$('.card .shot, .ex').forEach((el) => {
    if (el.dataset.tl) return;
    el.dataset.tl = 1;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      gsap.to(el, { rotateY: x * 8, rotateX: -y * 8, duration: 0.4, ease: 'power2.out', transformPerspective: 900 });
    });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateY: 0, rotateX: 0, duration: 0.6, ease: 'elastic.out(1, 0.5)' }));
  });
}
// магнитные кнопки
function magnet() {
  if (mobile) return;
  document.addEventListener('pointermove', (e) => {
    const b = e.target.closest?.('.mag');
    $$('.mag.pull').forEach((x) => x !== b && (x.classList.remove('pull'), gsap.to(x, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.4)' })));
    if (!b) return;
    const r = b.getBoundingClientRect();
    b.classList.add('pull');
    gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.3, duration: 0.3 });
  });
}

// ===== фон по секциям (как в ТӨБЕ) =====
let zones = [];
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function measure() {
  zones = $$('[data-bg]').map((s) => {
    const r = s.getBoundingClientRect();
    return { a: r.top + scrollY, b: r.bottom + scrollY, c: hex(s.dataset.bg) };
  });
}
const smooth = (x) => x * x * (3 - 2 * x);
function bgAt(y) {
  const band = innerHeight * 0.5;
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i];
    const n = zones[i + 1];
    if (y < z.b || !n) {
      if (n && y > z.b - band / 2) {
        const k = smooth(Math.min(1, (y - (z.b - band / 2)) / band));
        return z.c.map((v, j) => v + (n.c[j] - v) * k);
      }
      return z.c;
    }
  }
  return zones[0]?.c || [7, 11, 29];
}

const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 0.9 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((x) => lenis.raf(x * 1000));
gsap.ticker.lagSmoothing(0);
$$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
  const id = a.getAttribute('href');
  if (!id || id.length < 2 || id[0] !== '#') return;
  e.preventDefault();
  lenis.scrollTo(id === '#top' ? 0 : id, { offset: -60, duration: 1.3 });
}));

const nav = $('.nav');
let mx = 0, my = 0, tmx = 0, tmy = 0;
addEventListener('pointermove', (e) => {
  tmx = e.clientX / innerWidth - 0.5;
  tmy = e.clientY / innerHeight - 0.5;
}, { passive: true });
const art = { me: $('.me'), f: $$('.float'), ring: $('.ring') };
function loop(now) {
  requestAnimationFrame(loop);
  if (document.hidden) return;
  // фон и --fg пишем только при смене: переменная в body каждый кадр пересчитывает стили всей страницы
  const y = scrollY;
  if (y !== loop.y) {
    loop.y = y;
    const c = bgAt(y + innerHeight * 0.5).map(Math.round);
    const bg = `rgb(${c})`;
    if (bg !== loop.bg) {
      loop.bg = bg;
      document.body.style.backgroundColor = bg;
      document.body.style.setProperty('--bgc', bg);
      const fg = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 > 0.6 ? '#141414' : '#fffaf0';
      if (fg !== loop.fg) { loop.fg = fg; document.body.style.setProperty('--fg', fg); }
    }
    const solid = y > 40;
    if (solid !== loop.solid) { loop.solid = solid; nav.classList.toggle('solid', solid); }
  }
  if (scrollY < innerHeight * 1.2) {
    const t = now / 1000;
    if (mobile) { tmx = Math.sin(t * 0.5) * 0.25; tmy = Math.cos(t * 0.4) * 0.15; }
    mx += (tmx - mx) * 0.06;
    my += (tmy - my) * 0.06;
    art.me.style.transform = `translate3d(${mx * 18}px, ${my * 10}px, 0)`;
    art.f.forEach((f, i) => {
      const d = [40, -55, 30][i];
      f.style.transform = `translate3d(${mx * d}px, ${my * d + Math.sin(t * 1.1 + i * 2) * 8}px, 0) rotate(${[-8, 7, -4][i] + mx * 6}deg)`;
    });
    art.ring.style.transform = `rotate(${t * 12}deg)`;
  }
}
loop(performance.now());

function reveal() {
  $$('.sec-head > *, .pick-form, .pick-prev, .card, .tier, .terms, .reel, .own, .steps li, .also, .contact > *').forEach((el) => {
    gsap.from(el, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
  });
  gsap.from('.h1', { yPercent: 40, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.1 });
  gsap.from('.hero-txt > :not(.h1)', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.3 });
  gsap.from('.me', { y: 120, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.2 });
  gsap.from('.float', { scale: 0.4, opacity: 0, duration: 1, ease: 'back.out(1.6)', stagger: 0.12, delay: 0.6 });
  gsap.to('.marquee div', { xPercent: -50, ease: 'none', repeat: -1, duration: 30 });
}
function refresh() {
  ScrollTrigger.refresh();
  measure();
  loop.y = -1;
}

// ===== подбор сайта под нишу: ниша + название → концепт с ?for= =====
const PICK = [
  ['arai-business', 'Салон красоты', 'Сұлулық салоны', 'Beauty salon'],
  ['kezek-business', 'Барбершоп', 'Барбершоп', 'Barbershop'],
  ['ulybka-business', 'Стоматология', 'Стоматология', 'Dental clinic'],
  ['gul-business', 'Цветы', 'Гүлдер', 'Flowers'],
  ['utro-business', 'Кофейня, пекарня', 'Кофехана, наубайхана', 'Coffee & bakery'],
  ['sila-business', 'Фитнес', 'Фитнес', 'Fitness'],
  ['blesk-business', 'Детейлинг, автосервис', 'Детейлинг, автосервис', 'Detailing & car service'],
  ['bilim-business', 'Курсы, детский центр', 'Курстар, балалар орталығы', 'Courses & kids centre'],
  ['komir-grill', 'Шашлык, доставка', 'Шашлық, жеткізу', 'Grill & delivery'],
  ['tobe-business', 'Бургерная, фастфуд', 'Бургерхана, фастфуд', 'Burgers & fast food'],
  ['sheber-business', 'Ремонт квартир', 'Пәтер жөндеу', 'Renovation'],
  ['jel-business', 'Одежда', 'Киім', 'Clothing'],
  ['dos-vet', 'Ветклиника', 'Ветклиника', 'Vet clinic'],
  ['rul-auto', 'Автошкола', 'Автомектеп', 'Driving school'],
  ['kilt-realty', 'Недвижимость', 'Жылжымайтын мүлік', 'Real estate'],
  ['aru-skin', 'Магазин косметики', 'Косметика дүкені', 'Cosmetics shop'],
  ['fix-point', 'Ремонт телефонов', 'Телефон жөндеу', 'Phone repair'],
];
let pickSlug = '';
const pickClean = () => $('#pickName').value.replace(/[<>"'`\\]/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
function pickUpdate() {
  const t = tt();
  const name = pickClean();
  const go = $('#pickGo');
  const prev = $('#pickPrev');
  if (!pickSlug) {
    go.textContent = t.pick.choose;
    go.classList.add('off');
    go.removeAttribute('href');
    prev.classList.add('empty');
    prev.removeAttribute('href');
    $('#pickUrl').textContent = 'anuarstudio.vercel.app';
    $('#pickTag').textContent = name || t.pick.you;
    return;
  }
  const q = new URLSearchParams();
  if (name) q.set('for', name);
  if (L() !== 'ru') q.set('lang', L());
  const href = `./sites/${pickSlug}/${q.toString() ? '?' + q.toString().replace(/\+/g, '%20') : ''}`;
  go.textContent = t.pick.go + ' →';
  go.classList.remove('off');
  go.href = href;
  prev.href = href;
  prev.classList.remove('empty');
  const img = $('#pickImg');
  const src = `./media/works/${pickSlug}.webp`;
  if (!img.src.endsWith(src.slice(1))) img.src = src;
  $('#pickUrl').textContent = `anuarstudio.vercel.app/sites/${pickSlug}/`;
  $('#pickTag').textContent = name || t.pick.you;
}
function renderPick() {
  const li = { ru: 1, kz: 2, en: 3 }[L()];
  $('#pickNiches').innerHTML = PICK.map(([s, ...n]) => `<button type="button" role="radio" aria-checked="${s === pickSlug}" class="${s === pickSlug ? 'on' : ''}" data-s="${s}">${n[li - 1]}</button>`).join('');
  pickUpdate();
}
$('#pickNiches').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  pickSlug = b.dataset.s;
  $$('#pickNiches button').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  pickUpdate();
});
$('#pickName').addEventListener('input', pickUpdate);
$('#pickName').addEventListener('keydown', (e) => { if (e.key === 'Enter' && pickSlug) location.href = $('#pickGo').href; });

i18n.on(() => {
  renderPick();
  renderWorks();
  renderTiers();
  renderEdit();
  renderMisc();
  requestAnimationFrame(refresh);
});
i18n.apply();
reveal();
magnet();
addEventListener('load', refresh);
addEventListener('resize', () => { clearTimeout(refresh.t); refresh.t = setTimeout(refresh, 200); });
document.fonts?.ready.then(refresh);
setTimeout(refresh, 400);
