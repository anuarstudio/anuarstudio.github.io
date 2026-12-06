// Sportmass — прототип уровня «Премиум» для магазина спортпита в Алматы
// (TikTok @sportmass.kz, Instagram @sportmass_kz, 2ГИС, Kaspi-магазин SPORTMASS).
// Товары, цены и фото — из их Kaspi-магазина на 06.12.2026. Отзывы — реальные, с 2ГИС и Kaspi (без правок текста).
// Цифры — только найденные: TikTok 54,5K, 2ГИС 5,0 (333 оценки), Kaspi 1 000+ заказов,
// «6 жылда 60 000+ тұтынушы» — из их же био в Instagram. Баннер героя — сгенерирован в Gemini.
// 3D-банка — tub.js (three.js). Казахский текст — проверить носителю.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { $, $$, money, fill, toast, store } from '../../shared/kit.js';
import { wa } from '../../shared/config.js';
import { createTub } from './tub.js';

gsap.registerPlugin(ScrollTrigger);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(pointer: fine)').matches;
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
const BRANDS = ['SPM Sportmass', 'Mutant', 'Prostrong', 'Maxler', 'Kevin Levrone', 'NOW', 'Universal Nutrition', 'GSS LAB'];

// Реальные отзывы: 2ГИС (страница Sportmass, первые 50) и Kaspi (продавец SPORTMASS, 29).
// Пустые/эмодзи-отзывы и жалобы (не тот вкус, нет шейкера) на витрину не берём — список в Анализ.md.
const R2 = [
  ['Рома Зульяров', 'Все четко работают'],
  ['Alihan Samat', 'Өте сапалы таза өнім'],
  ['Zhanybek Tursynbaev', 'Тегін консультация берді. Креатин оригинал пайдасын беріп жатыр'],
  ['Елдос Ілесқанұлы', 'Жақсы набор таңдап берді 👍🏻'],
  ['Асылбек', 'Все чётко, товары оригинальные, всем советую'],
  ['Nuril Nurik', 'Жаңа ғана барып алып кеті әдемі ✊✊'],
  ['Ramazan', 'Рахмет жігіттер'],
  ['Sayan Turganbek', 'Әдемі керемет'],
  ['Nurbol Talgat', 'Заттары адеми келди'],
  ['Ramazan Bekturgan', 'Все товары оригинальные и качественные'],
  ['Manarbek Zamanbek', 'Купил креатин все хорошо оригинал👍'],
  ['NUR QASYM', 'Осы жерден алуға кеңес беремін. Кассир пайдалыларын ұсынады'],
  ['sula', 'оте сапалы спортпиттар, жаксы результат береды'],
  ['Олег Шевченко', 'Все супер. Девушка консультант профессионал своего дела. Короче, закупился'],
  ['Bober 111', 'Пишу после месяца использования. После покупки все чётко обьяснили, составили план питания и тренировок в подарок… Результатом доволен +5кг на весах. Рахмет🤝'],
  ['Madina S', 'Отличный спортивный магазин, все оригинал'],
  ['I m', 'Постоянный клиентпін, сапасы өте жақсы, жақсы результат берді ✊'],
  ['Nurtass Serikbai', 'Осы гейнерден 4кг костым, сапасы айткандай өте кушти'],
  ['nurmurat', 'оте керемет дукен маган кушты унады 🫶🏻'],
  ['indira kadyr', 'Классный магазин, можно найти все в одном месте😍 отличного качества, оригинальная продукция, персонал очень отзывчивый!!!'],
  ['Nurik', 'Sport mass дүкеніне ризамын, сапалы спортивный өнімдерді сатады… жақсы жер'],
  ['Kairbolat Bapiyev', 'Рахмет за оригинальный товар. Купил креатин Creakong + протеин Whey. Понял одно, что я до этого пил подделки креатинов…'],
  ['Алибек Бекетов', 'Алматыдағы ең керемет спорт масса дүкені, жақсы сапалы заттар сатады'],
  ['Абок', 'Жақсы керемет сапада жасалған гейнерлер'],
  ['Elzhas Amanzhol', 'Сапасы оте жаксы, багасы колайлы'],
  ['Рахман Абдинаби', 'Тиімді баға әрі керемет комбо'],
  ['Нур Богатырь', 'Лучший магазин'],
  ['Alisher Асқарұлы', 'Керемет жер. Алуға тұрарлық, результаты жаксы береді. Алуға кеңес берем'],
  ['Ruslan 🪐', 'Отличный магазин спортивного питания, цены приемлемые'],
  ['Damir Askaruly', 'Таза арегенал, кол жетымды бага, кенес берем'],
  ['Rustam', 'взял гейнер 3 кг добавил 10 кг за месяц 👍🏻👍🏻👍🏻 просто супер'],
  ['Пердеалий Жумамуратов', 'Керемет'],
];
const RK = [
  ['Рустем', 'Сөз жоқ, просто бьютифул.'],
  ['Нұрдәулет', 'Әдемі Sportmass_Kz лучший.'],
  ['Динара', 'Ұлым алған еді. Мақтап жатыр.'],
  ['Ибраһим', 'Ұнады, сапалы әрі бағасына лайық, бәріңізге ұсынамын.'],
  ['Әсет', 'Құрамы өте керемет, ерекше.'],
  ['Сауле', 'Спасибо магазину, товар пришел вовремя.'],
  ['Гульмира', 'Заказываю креатин впервые. Вкус довольно приятный, мне уже нравится. Спасибо продавцу!'],
  ['Святослав', 'Топ 100, советую.'],
  ['Нұрбақ', 'Оригинал, рақмет.'],
  ['Лиза', 'Пришло вовремя, отличное качество.'],
  ['Джахангир', 'Хороший, вкусный, растворяется быстро.'],
  ['Азиз', 'Күшті, уақытында келді.'],
  ['Айбек', 'Супер качество.'],
  ['Аян', 'Классный креатин! Очень понравился!'],
  ['Максим', 'Купила сыну. Спасибо Каспи, курьер вовремя привёз.'],
  ['Жадыра', 'Алуға кеңес беремін.'],
  ['Сүндет', 'Өте жақсы.'],
  ['Мейрамбек', 'Өте жақсы.'],
];

const dict = {
  ru: {
    meta: { title: 'Sportmass — спортивное питание в Алматы' },
    nav: { sub: 'спортпит · Алматы', catalog: 'Каталог', spm: 'SPM', coach: 'Подбор', rev: 'Отзывы', where: 'Адрес' },
    hero: {
      over: 'Алматы · только оригинал',
      t: ['Набери', '<em>массу.</em>', 'Собери силу.'],
      p: 'Протеин, гейнер, креатин и витамины — оригинал с гарантией. Тренер бесплатно подберёт набор под твою цель, вес и бюджет.',
      cta: 'Смотреть каталог',
      cta2: 'Бесплатный подбор',
      badge: 'Kaspi Red · рассрочка · доставка по КЗ · ',
      scroll: 'Листай',
    },
    stats: [['54,5K', 'подписчиков в TikTok'], ['5,0 ★', '333 оценки в 2ГИС'], ['1 000+', 'заказов на Kaspi'], ['60 000+', 'покупателей за 6 лет*']],
    spm: {
      k: 'Свой бренд',
      t: 'SPM <em>Sportmass</em> Whey',
      callouts: [['25 г', 'белка в одной порции'], ['33', 'порции в банке 1 кг'], ['117', 'ккал в порции'], ['0', 'ГМО и глютена']],
      price: 'SPM Whey Protein, 1 кг',
      add: 'В корзину',
    },
    goals: {
      k: 'С чего начать',
      t: 'Выбери <em>цель</em>',
      list: [
        ['gainer', 'Набор массы', 'Гейнеры: калории и углеводы, когда не получается есть много', 'от 7 000 ₸'],
        ['whey', 'Чистые мышцы', 'Сывороточный протеин после тренировки или вместо перекуса', 'от 15 500 ₸'],
        ['creatine', 'Сила и объём', 'Креатин: 3–5 г в день, плюс в силовых и объёме', 'от 7 950 ₸'],
        ['cut', 'Сушка', 'L-карнитин и изотоники для кардио и рельефа', 'от 5 100 ₸'],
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
    coach: {
      k: 'Бесплатно',
      t: 'Подбор от <em>тренера</em>',
      p: 'Ответь на 4 вопроса — заявка уйдёт в WhatsApp, тренер ответит и соберёт набор под тебя.',
      ways: [
        ['WhatsApp', 'Собери корзину — заказ уйдёт одним сообщением'],
        ['Kaspi Red', 'Рассрочка 0·0·12 через Kaspi-магазин'],
        ['Доставка', 'По Алматы и всему Казахстану'],
        ['Магазин', 'ЖК Adele, ежедневно 10:00–22:00'],
      ],
    },
    quiz: {
      h: 'Анкета',
      step: '{n} из 4',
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
      t: 'Говорят <em>клиенты</em>',
      s2gis: '333 оценки в 2ГИС',
      skaspi: 'заказов на Kaspi',
      note: 'Отзывы — настоящие, с 2ГИС и Kaspi, без правок. Нажми на карточку с рейтингом, чтобы открыть все.',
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
    foot: '* цифра из профиля Sportmass в Instagram. Прототип: товары и цены — из Kaspi-магазина, баннер сгенерирован.',
  },
  kz: {
    meta: { title: 'Sportmass — Алматыдағы спорттық тағам' },
    nav: { sub: 'спорт тағамы · Алматы', catalog: 'Каталог', spm: 'SPM', coach: 'Таңдау', rev: 'Пікірлер', where: 'Мекенжай' },
    hero: {
      over: 'Алматы · тек оригинал',
      t: ['Салмақ', '<em>қос.</em>', 'Күш жина.'],
      p: 'Протеин, гейнер, креатин мен витаминдер — кепілдігі бар оригинал. Тренер мақсатыңа, салмағыңа және бюджетіңе қарай тегін таңдап береді.',
      cta: 'Каталогты көру',
      cta2: 'Тегін кеңес алу',
      badge: 'Kaspi Red · бөліп төлеу · ҚР бойынша жеткізу · ',
      scroll: 'Төмен',
    },
    stats: [['54,5K', 'TikTok жазылушы'], ['5,0 ★', '2ГИС-те 333 баға'], ['1 000+', 'Kaspi-дегі тапсырыс'], ['60 000+', '6 жылда тұтынушы*']],
    spm: {
      k: 'Өз брендіміз',
      t: 'SPM <em>Sportmass</em> Whey',
      callouts: [['25 г', 'бір порциядағы ақуыз'], ['33', '1 кг банкадағы порция'], ['117', 'порциядағы ккал'], ['0', 'ГМО мен глютен']],
      price: 'SPM Whey Protein, 1 кг',
      add: 'Себетке',
    },
    goals: {
      k: 'Неден бастау керек',
      t: '<em>Мақсатыңды</em> таңда',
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
    coach: {
      k: 'Тегін',
      t: '<em>Тренерден</em> таңдау',
      p: '4 сұраққа жауап бер — өтінім WhatsApp-қа кетеді, тренер саған арнап набор жинап береді.',
      ways: [
        ['WhatsApp', 'Себетті жина — тапсырыс бір хабармен кетеді'],
        ['Kaspi Red', 'Kaspi-дүкен арқылы 0·0·12 бөліп төлеу'],
        ['Жеткізу', 'Алматы мен бүкіл Қазақстан бойынша'],
        ['Дүкен', 'ЖК Adele, күн сайын 10:00–22:00'],
      ],
    },
    quiz: {
      h: 'Сауалнама',
      step: '{n} / 4',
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
      t: '<em>Клиенттер</em> айтады',
      s2gis: '2ГИС-те 333 баға',
      skaspi: 'Kaspi-дегі тапсырыс',
      note: 'Пікірлер нақты — 2ГИС пен Kaspi-ден, өзгертусіз. Барлығын көру үшін рейтинг карточкасын бас.',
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
    foot: '* сан Sportmass Instagram парақшасынан. Прототип: тауарлар мен бағалар Kaspi-дүкеннен, баннер генерацияланған.',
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
let booted = false;
const state = { goal: -1, exp: 0, budget: 1 };

// ---------- плавный скролл ----------
let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((tm) => lenis.raf(tm * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || a.getAttribute('href').length < 2) return;
  const el = document.querySelector(a.getAttribute('href'));
  if (!el) return;
  e.preventDefault();
  if (lenis) lenis.scrollTo(el, { offset: -10, duration: 1.4 });
  else el.scrollIntoView();
});

// ---------- бегущие строки ----------
const tk = (arr) => [...arr, ...arr, ...arr, ...arr].map((b) => `<span>${b}</span><i>✦</i>`).join('');
$('#tk1').innerHTML = tk(BRANDS);
$('#tk2').innerHTML = tk(['Протеин', 'Гейнер', 'Креатин', 'L-Carnitine', 'Изотоник', 'Витаминдер', 'Оригинал']);

// ---------- разбивка заголовков на строки ----------
function lines(el, html) {
  el.innerHTML = html.map((h) => `<span class="ln"><span>${h}</span></span>`).join('');
}
const splitH = (el) => lines(el, el.innerHTML.split(/<br\s*\/?>/));

function card(p) {
  const qn = cart.get()[p[0]] || 0;
  return `<article class="card" data-id="${p[0]}">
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

function drawGrid(animate) {
  let list = P.filter((p) => tab === 'all' || p[1] === tab);
  if (sort === 1) list = [...list].sort((a, b) => a[3] - b[3]);
  if (sort === 2) list = [...list].sort((a, b) => b[3] - a[3]);
  if (sort === 0) list = [...list].sort((a, b) => HIT.has(b[0]) - HIT.has(a[0]));
  $('#grid').innerHTML = list.map(card).join('');
  if (animate && !reduce) gsap.from('#grid .card', { y: 40, opacity: 0, duration: 0.7, stagger: 0.04, ease: 'expo.out', clearProps: 'all' });
}

function movePill() {
  const on = $('#tabs .tab.on');
  if (!on) return;
  $('#tabPill').style.width = on.offsetWidth + 'px';
  $('#tabPill').style.transform = `translateX(${on.offsetLeft}px)`;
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
function quizStep() {
  const n = (state.goal >= 0) + 1 + ($('#qW').value ? 1 : 0) + ($('#qName').value.trim() ? 1 : 0);
  $('#qStep').textContent = fill(t('quiz.step'), { n });
}

// ---------- отзывы: три плывущих ряда ----------
const AVA = ['#ff1e2d', '#ff6a1a', '#ffb300', '#7b2ff7', '#19aa1e', '#25a5f4'];
function rvCard([name, text], src, i) {
  const ini = name.replace(/[^\p{L}]/gu, '').charAt(0).toUpperCase() || '★';
  const s = src === '2gis' ? '2ГИС' : 'Kaspi.kz';
  return `<figure class="rv-card"><div class="rv-top"><span class="ava" style="background:${AVA[i % AVA.length]}">${ini}</span><span><b>${name}</b><small>★ 5</small></span><span class="src src-${src}">${s}</span></div><blockquote>${text}</blockquote></figure>`;
}
const ALL = [...R2.map((r, i) => rvCard(r, '2gis', i)), ...RK.map((r, i) => rvCard(r, 'kaspi', i + 3))];
const MIX = ALL.map((c, i) => [c, (i * 7919) % 97]).sort((a, b) => a[1] - b[1]).map((x) => x[0]);
const rows = [[], [], []];
MIX.forEach((c, i) => rows[i % 3].push(c));
$('#marquees').innerHTML = rows.map((r, i) => `<div class="mq" data-dir="${i % 2 ? 1 : -1}"><div class="mq-in">${r.join('')}${r.join('')}</div></div>`).join('');

function draw() {
  lines($('#h1'), t('hero.t'));
  $('#badgeTxt').textContent = t('hero.badge') + t('hero.badge');
  $('#stats').innerHTML = t('stats').map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  $('#callouts').innerHTML = t('spm.callouts').map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  $('#goalsGrid').innerHTML = t('goals.list').map(([id, h, p, from], i) => `<button type="button" class="goal" data-tab="${id}"><img src="${IMG(P.find((x) => x[1] === id)[0])}" alt="" loading="lazy" /><span class="g-n">0${i + 1}</span><span class="gi"><b>${h}</b><small>${p}</small><em>${from}</em></span></button>`).join('');
  $('#tabs').innerHTML = '<span class="tab-pill" id="tabPill"></span>' + Object.entries(t('cat.tabs')).map(([k, v]) => `<button type="button" role="tab" class="tab${tab === k ? ' on' : ''}" data-tab="${k}">${v}<small>${k === 'all' ? P.length : P.filter((p) => p[1] === k).length}</small></button>`).join('');
  $('#sort').innerHTML = t('cat.sorts').map((s, i) => `<option value="${i}"${i === sort ? ' selected' : ''}>${s}</option>`).join('');
  $('#ways').innerHTML = t('coach.ways').map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
  chips('#qGoal', t('quiz.goals'), 'goal');
  chips('#qExp', t('quiz.exps'), 'exp');
  $('#qBudget').innerHTML = t('quiz.budgets').map((s, i) => `<option value="${i}"${i === state.budget ? ' selected' : ''}>${s}</option>`).join('');
  $('#cHow').innerHTML = t('cart.hows').map((s) => `<option>${s}</option>`).join('');
  $('#waLink').href = wa(WA);
  $$('.split').forEach(splitH);
  quizStep();
  drawGrid(false);
  drawCart();
  requestAnimationFrame(movePill);
  if (booted) ScrollTrigger.refresh();
}
i18n.on(draw);
i18n.apply();

// ---------- корзина ----------
function flyToCart(img) {
  if (!img || reduce) return;
  const a = img.getBoundingClientRect();
  const b = $('#cartBtn').getBoundingClientRect();
  const f = img.cloneNode();
  f.className = 'fly';
  Object.assign(f.style, { left: a.left + 'px', top: a.top + 'px', width: a.width + 'px', height: a.height + 'px' });
  document.body.append(f);
  gsap.to(f, {
    x: b.left + b.width / 2 - a.left - a.width / 2,
    y: b.top + b.height / 2 - a.top - a.height / 2,
    scale: 0.12,
    rotation: -25,
    opacity: 0.6,
    duration: 0.8,
    ease: 'power3.in',
    onComplete: () => f.remove(),
  });
}
function bump(id, d, img) {
  const was = cart.get()[id] || 0;
  cart.add(id, d);
  if (d > 0 && !was) {
    flyToCart(img);
    setTimeout(() => {
      toast(t('cart.added'));
      $('#cartBtn').classList.remove('bump');
      void $('#cartBtn').offsetWidth;
      $('#cartBtn').classList.add('bump');
    }, img && !reduce ? 650 : 0);
  }
  drawGrid(false);
  drawCart();
}

$('#grid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-d]');
  if (!b) return;
  const c = b.closest('[data-id]');
  bump(c.dataset.id, +b.dataset.d, c.querySelector('.ph img'));
});
$('#spmAdd').addEventListener('click', (e) => {
  bump('spm-whey', 1, null);
  if (!reduce) gsap.fromTo(e.currentTarget, { scale: 0.94 }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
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
  movePill();
  drawGrid(true);
  ScrollTrigger.refresh();
});
$('#goalsGrid').addEventListener('click', (e) => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  tab = b.dataset.tab;
  $$('#tabs .tab').forEach((x) => x.classList.toggle('on', x.dataset.tab === tab));
  movePill();
  drawGrid(true);
  ScrollTrigger.refresh();
  if (lenis) lenis.scrollTo('#catalog', { offset: -10, duration: 1.4 });
  else $('#catalog').scrollIntoView();
});
$('#sort').addEventListener('change', (e) => { sort = +e.target.value; drawGrid(true); });

for (const [box, key] of [['#qGoal', 'goal'], ['#qExp', 'exp']]) {
  $(box).addEventListener('click', (e) => {
    const b = e.target.closest('[data-i]');
    if (!b) return;
    state[key] = +b.dataset.i;
    $$(box + ' .chip').forEach((x) => x.classList.toggle('on', x === b));
    quizStep();
  });
}
$('#qBudget').addEventListener('change', (e) => (state.budget = +e.target.value));
$('#qW').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, ''); quizStep(); });
$('#qName').addEventListener('input', quizStep);
$('#quiz').addEventListener('submit', (e) => {
  e.preventDefault();
  if (state.goal < 0) {
    toast(t('quiz.need'));
    if (!reduce) gsap.fromTo('#qGoal', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
    return;
  }
  openWA(fill(t('quiz.msg'), {
    g: t('quiz.goals')[state.goal],
    e: t('quiz.exps')[state.exp],
    w: $('#qW').value || '—',
    b: t('quiz.budgets')[state.budget],
    n: $('#qName').value.trim() || '—',
  }));
});

const sheet = $('#sheet');
const openSheet = () => { sheet.showModal(); lenis?.stop(); };
sheet.addEventListener('close', () => lenis?.start());
$('#cartBtn').addEventListener('click', openSheet);
$('#bOpen').addEventListener('click', openSheet);
$('#cClose').addEventListener('click', () => sheet.close());
sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
$('#cSend').addEventListener('click', () => {
  const items = Object.entries(cart.get()).map(([id, n]) => [byId(id), n]).filter(([p]) => p);
  if (!items.length) return toast(t('cart.empty'));
  const sum = items.reduce((a, [p, k]) => a + p[3] * k, 0);
  const l = items.map(([p, k]) => `• ${p[2]} ${p[L()]} × ${k} — ${money(p[3] * k)}`).join('\n');
  openWA(fill(t('cart.msg'), { l, t: money(sum), h: $('#cHow').value, n: $('#cName').value.trim() || '—', c: $('#cCity').value.trim() || '—' }));
});
addEventListener('resize', movePill);

// ---------- шапка ----------
let lastY = 0;
function onScroll(y) {
  $('#nav').classList.toggle('solid', y > 40);
  if (y > 500 && y > lastY + 2 && !sheet.open) $('#nav').classList.add('hide');
  else if (y < lastY - 2 || y < 500) $('#nav').classList.remove('hide');
  lastY = y;
}
if (lenis) lenis.on('scroll', (e) => onScroll(e.scroll));
else addEventListener('scroll', () => onScroll(scrollY), { passive: true });

// ---------- 3D-банка и сценарий скролла ----------
const tub = createTub($('#stage'));
const mob = () => innerWidth < 720;
const pose = {
  hero: () => (mob() ? { x: 0.15, y: 0.95, scale: 0.5 } : { x: 2.45, y: -0.42, scale: 0.6 }),
  formula: () => (mob() ? { x: 0, y: 0.15, scale: 0.42 } : { x: 1.55, y: -0.25, scale: 0.7 }),
};
if (tub) Object.assign(tub.S, pose.hero());

function intro() {
  booted = true;
  document.body.classList.remove('is-loading');
  lenis?.start();
  if (reduce) {
    $('#loader').remove();
    scenes();
    return;
  }
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('#loader', { yPercent: -100, duration: 1.1, ease: 'expo.inOut' })
    .from('.hero-bg img', { scale: 1.25, duration: 2.2 }, 0.3)
    .from('#h1 .ln > span', { yPercent: 110, duration: 1.3, stagger: 0.09 }, 0.55)
    .from('.hero .kicker, .hero .lead, .hero .ctas > *', { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.8)
    .from('.stats li', { y: 26, opacity: 0, duration: 0.9, stagger: 0.07 }, 1)
    .from('.nav', { y: -30, opacity: 0, duration: 0.9 }, 0.9)
    .from('.badge-r', { scale: 0, rotation: -90, duration: 1.2 }, 1.1)
    .add(() => $('#loader').remove());
  if (tub) {
    const h = pose.hero();
    Object.assign(tub.S, { ...h, y: h.y - 3, spin: -2 });
    tl.to(tub.S, { y: h.y, spin: 0, duration: 1.8, ease: 'expo.out' }, 0.6);
  }
  scenes();
}

function scenes() {
  if (reduce) {
    if (tub) tub.running = true;
    return;
  }
  gsap.to('.hero-bg img', { yPercent: 12, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-in', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // бегущие строки: постоянный ход + ускорение от скорости скролла
  const tkA = gsap.to('#tk1', { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
  const tkB = gsap.fromTo('#tk2', { xPercent: -50 }, { xPercent: 0, duration: 46, ease: 'none', repeat: -1 });
  let calm;
  ScrollTrigger.create({
    onUpdate: (s) => {
      const v = Math.min(4, 1 + Math.abs(s.getVelocity()) / 600);
      tkA.timeScale(v);
      tkB.timeScale(v);
      clearTimeout(calm);
      calm = setTimeout(() => gsap.to([tkA, tkB], { timeScale: 1, duration: 1.2 }), 120);
    },
  });

  if (tub) {
    // герой → формула: банка выезжает в центр
    gsap.timeline({ scrollTrigger: { trigger: '#formula', start: 'top bottom', end: 'top top', scrub: 1, invalidateOnRefresh: true } })
      .to(tub.S, { x: () => pose.formula().x, y: () => pose.formula().y, scale: () => pose.formula().scale, spin: Math.PI, tilt: 0.05, ease: 'none' });
  }

  // закреплённая сцена: банка открывается, порошок взлетает, по одной появляются цифры
  const ft = gsap.timeline({
    scrollTrigger: { trigger: '#formula', start: 'top top', end: () => '+=' + innerHeight * 2.2, pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true },
  });
  ft.from('.f-title .ln > span, .formula .kicker', { yPercent: 110, opacity: 0, stagger: 0.05, duration: 0.4 }, 0)
    .to('#fProg', { scaleX: 1, ease: 'none', duration: 3 }, 0);
  $$('#callouts li').forEach((li, i) => {
    ft.fromTo(li, { opacity: 0, y: 40, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, 0.5 + i * 0.5);
  });
  if (tub) {
    ft.to(tub.S, { spin: Math.PI * 3, ease: 'none', duration: 3 }, 0)
      .to(tub.S, { open: 1, burst: 1, duration: 0.8, ease: 'power2.out' }, 0.9)
      .to(tub.S, { open: 0, burst: 0, duration: 0.6, ease: 'power2.in' }, 2.3);
    gsap.to('#stage', {
      opacity: 0,
      ease: 'none',
      scrollTrigger: {
        trigger: '#goals', start: 'top bottom', end: 'top 45%', scrub: true,
        onUpdate: (s) => (tub.running = s.progress < 1),
        onLeaveBack: () => (tub.running = true),
      },
    });
  }
  ft.fromTo('.f-cta', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 }, 2.4);

  // заголовки секций: строки выезжают снизу
  $$('.sec .split').forEach((h) => {
    gsap.from(h.querySelectorAll('.ln > span'), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  $$('.sec .kicker, .sec .lead').forEach((el) => {
    gsap.from(el, { y: 24, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } });
  });
  ScrollTrigger.batch('.goal, .ways li, .lk, .addr li, .score', {
    start: 'top 92%',
    onEnter: (els) => gsap.from(els, { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity' }),
    once: true,
  });
  gsap.from('#grid .card', { y: 60, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.05, clearProps: 'all', scrollTrigger: { trigger: '#grid', start: 'top 85%' } });
  gsap.from('.quiz', { y: 80, opacity: 0, rotate: 2, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.quiz', start: 'top 85%' } });
  gsap.from('.foot-word', { yPercent: 60, opacity: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 95%' } });

  // счётчики
  $$('.cnt').forEach((el) => {
    const o = { v: 0 };
    const to = +el.dataset.to;
    const dec = +(el.dataset.dec || 0);
    gsap.to(o, {
      v: to, duration: 2, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 92%' },
      onUpdate: () => (el.textContent = o.v.toFixed(dec).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (el.dataset.plus && o.v >= to ? '+' : '')),
    });
  });

  // отзывы: каждый ряд плывёт в свою сторону, при наведении — замедляется
  $$('.mq').forEach((row, i) => {
    const dir = +row.dataset.dir;
    const inner = row.firstElementChild;
    const tw = gsap.fromTo(inner, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 80 + i * 14, ease: 'none', repeat: -1 });
    row.addEventListener('mouseenter', () => gsap.to(tw, { timeScale: 0.12, duration: 0.6 }));
    row.addEventListener('mouseleave', () => gsap.to(tw, { timeScale: 1, duration: 0.6 }));
  });
  gsap.from('.mq', { x: (i) => (i % 2 ? -200 : 200), opacity: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '#marquees', start: 'top 88%' } });

  ScrollTrigger.refresh();
}

// магнитные кнопки и наклон карточек целей
if (fine && !reduce) {
  document.addEventListener('pointermove', (e) => {
    const m = e.target.closest('.mag');
    if (m) {
      const r = m.getBoundingClientRect();
      gsap.to(m, { x: (e.clientX - r.left - r.width / 2) * 0.25, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: 'power3.out' });
    }
    const g = e.target.closest('.goal');
    if (g) {
      const r = g.getBoundingClientRect();
      gsap.to(g, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 10, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 10, transformPerspective: 900, duration: 0.6, ease: 'power3.out' });
    }
  });
  document.addEventListener('pointerout', (e) => {
    const m = e.target.closest('.mag');
    if (m && !m.contains(e.relatedTarget)) gsap.to(m, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,0.4)' });
    const g = e.target.closest('.goal');
    if (g && !g.contains(e.relatedTarget)) gsap.to(g, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'power3.out' });
  });
}

// ---------- загрузка: шрифты + баннер ----------
const heroImg = $('.hero-bg img');
const ready = Promise.all([
  document.fonts.ready,
  heroImg.complete ? 1 : new Promise((r) => { heroImg.onload = heroImg.onerror = r; }),
]);
const ld = { v: 0 };
const paintLd = () => { $('#ldN').textContent = Math.round(ld.v); $('#ldBar').style.transform = `scaleX(${ld.v / 100})`; };
const ldTw = gsap.to(ld, { v: 90, duration: 1.6, ease: 'power2.out', onUpdate: paintLd });
Promise.race([ready, new Promise((r) => setTimeout(r, 4000))]).then(() => {
  ldTw.kill();
  gsap.to(ld, { v: 100, duration: 0.4, ease: 'power2.out', onUpdate: paintLd, onComplete: intro });
});
