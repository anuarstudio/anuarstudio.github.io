// In Smile — прототип уровня «Бизнес» для цифровой стоматологии в Уральске.
// Все цены — из их хайлайта «Прайс» в Instagram (5 декабря 2026). Врачи и фото — из их постов.
// Фишки: калькулятор рассрочки Kaspi 0-0-12 / 0-0-24, прайс с поиском и «планом лечения»,
// запись на консультацию по слотам → их WhatsApp. Названия услуг в прайсе — на русском во всех языках,
// как в их собственном прайсе. Казахский интерфейс — проверить носителю.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa } from '../../shared/config.js';
import { $, money, fill, nextDays, dayKey, busy, toast } from '../../shared/kit.js';

const IMG = (f) => `../../media/insmile/${f}.webp`;
const WA = '77479399571'; // wa.me из шапки их Instagram

// [категория, услуга, цена, до (если диапазон)]
const P = [
  ['ther', 'Кариес поверхностный', 17000], ['ther', 'Кариес средний', 22000], ['ther', 'Кариес глубокий', 27000], ['ther', 'Клиновидный дефект', 25000],
  ['ther', 'Пульпит, 1 канал', 35000], ['ther', 'Пульпит, 2 канала', 40000], ['ther', 'Пульпит, 3 канала', 45000], ['ther', 'Пульпит, 4 канала и более', 50000],
  ['ther', 'Периодонтит, 1 канал', 40000], ['ther', 'Периодонтит, 2 канала', 45000], ['ther', 'Периодонтит, 3 канала', 50000], ['ther', 'Периодонтит, 4 канала и более', 60000],
  ['ther', 'Перелечивание, 1 канал', 50000], ['ther', 'Перелечивание, 2 канала', 55000], ['ther', 'Перелечивание, 3 канала', 60000], ['ther', 'Перелечивание, 4 канала и более', 70000],
  ['ther', 'Профессиональная трёхэтапная чистка', 17000], ['ther', 'Художественная реставрация', 35000, 45000],
  ['surg', 'Удаление зуба', 4000, 14000], ['surg', 'Удаление зуба мудрости', 18000, 40000], ['surg', 'Наложение швов', 3000], ['surg', 'Периостотомия', 15000], ['surg', 'Перевязка раны (3 дня)', 15000],
  ['surg', 'Френулопластика губы', 25000], ['surg', 'Френулопластика языка', 40000], ['surg', 'Пластика десны', 20000], ['surg', 'Пластика перфорации пазухи', 35000],
  ['surg', 'Лечение одонтогенного гайморита', 50000], ['surg', 'Удаление инородных тел пазухи', 80000],
  ['surg', 'Радикулярная киста', 20000], ['surg', 'Резекция корней', 25000, 35000], ['surg', 'Экзостоз (1 челюсть)', 10000],
  ['impl', 'Имплант Izen (Южная Корея)', 85000], ['impl', 'Формирователь десны', 15000], ['impl', 'Прямой мультиюнит', 40000], ['impl', 'Угловой мультиюнит', 60000],
  ['impl', 'Колпачок мультиюнита', 25000], ['impl', 'Интраоральный сканер', 10000], ['impl', 'Хирургический шаблон', 15000],
  ['impl', 'All-on-4 Izen', 750000], ['impl', 'All-on-5 Izen', 900000], ['impl', 'All-on-6 Izen', 1050000],
  ['impl', 'Редукция костной ткани', 50000], ['impl', 'Закрытый синус-лифт', 75000], ['impl', 'Открытый синус-лифт', 150000], ['impl', 'Костная ткань (1 г)', 100000],
  ['impl', 'Мембрана (1 ед.)', 100000], ['impl', 'Костный скребок', 50000], ['impl', 'Костная пластика, метод Кюри', 350000], ['impl', 'Костная пластика, метод Урбана', 450000],
  ['orto', 'Коронка диоксид циркония', 65000], ['orto', 'Коронка металлокерамика ЛСП', 25000], ['orto', 'Коронка на импланте МК Izen', 85000], ['orto', 'Коронка на импланте ДЦ Izen', 120000],
  ['orto', 'Временная коронка', 18000], ['orto', 'Микропротез', 25000], ['orto', 'Wax-up', 75000], ['orto', 'Протез акрил', 45000], ['orto', 'Протез акрил вакуум', 100000],
  ['orto', 'Протез Evoden (Бразилия)', 220000], ['orto', 'Биодентапласт', 85000], ['orto', 'Индивидуальная ложка', 15000], ['orto', 'Титановая балка на зубах', 18000],
  ['orto', 'Фиксация старой коронки', 5000], ['orto', 'Снятие старой коронки', 3500], ['orto', 'Перебазировка протеза', 15000],
  ['orto', 'All-on-4, временный протез', 320000], ['orto', 'All-on-4, постоянный протез', 600000, 800000], ['orto', 'All-on-5, временный протез', 400000],
  ['orto', 'All-on-5, постоянный протез', 750000, 1000000], ['orto', 'All-on-6, временный протез', 480000], ['orto', 'All-on-6, постоянный протез', 900000, 1200000],
  ['brk', 'Брекеты Biomim (США), лигатурные', 130000], ['brk', 'Брекеты H4 (США), самолигирующие', 360000], ['brk', 'Коррекция (замена эластика)', 7000],
  ['brk', 'Коррекция (замена дуги)', 12000], ['brk', 'Установка пружины', 5000], ['brk', 'Повторная фиксация брекета', 5000], ['brk', 'Переклейка утерянного брекета', 15000],
  ['brk', 'Торковая дуга', 10000], ['brk', 'Снятие брекетов и каппа', 35000], ['brk', 'Микровинт IZC', 125000], ['brk', 'Микровинт Buccal Shelf', 100000],
  ['brk', 'Микровинт межкорневой', 70000], ['brk', 'МПД техника', 100000], ['brk', 'Аппарат MSE', 500000], ['brk', 'Лицевая маска', 250000], ['brk', 'Аппарат Марко Россо', 200000],
  ['brk', 'Аппарат Дистослайдер', 900000, 1100000], ['brk', 'Аппарат Tiger', 1000000, 1200000], ['brk', 'Аппарат Hyrex', 150000], ['brk', 'Диагностика Gamma', 70000],
  ['brk', 'Миошина', 150000], ['brk', 'Губной бампер', 180000], ['brk', 'Кольцо с распоркой', 60000], ['brk', 'Лингвальная дуга', 120000], ['brk', 'Интрузионная дуга', 450000], ['brk', 'Нёбный бюгель', 125000],
];
const CATS = ['ther', 'surg', 'impl', 'orto', 'brk'];

// калькулятор: [ключ, цена за единицу, можно ли выбрать количество]
const CALC = [['impl', 85000, 1], ['crown', 65000, 1], ['ao4', 750000, 0], ['ao6', 1050000, 0], ['br1', 130000, 0], ['br2', 360000, 0]];
const DOCS = [
  ['doskhan', 'Досхан Маратович', 'Doskhan Maratovich', 'd1', 5],
  ['aslanbek', 'Асланбек', 'Aslanbek', 'd2', 5],
  ['ernazar', 'Ерназар', 'Yernazar', 'd3', 4],
];
const DIRS = ['ther', 'impl', 'orto', 'brk', 'surg', 'clean'];
const TIMES = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

const dict = {
  ru: {
    meta: { title: 'In Smile — цифровая стоматология в Уральске' },
    logo: 'цифровая стоматология',
    nav: { calc: 'Рассрочка', price: 'Цены', team: 'Врачи', where: 'Адрес', book: 'Записаться' },
    hero: {
      over: 'Цифровая стоматология · Уральск',
      t: 'Новые зубы <em>без переплат</em>',
      p: 'Имплант Izen — <b>85 000 ₸</b>, в рассрочку Kaspi 0-0-24 это <b>от 3 542 ₸ в месяц</b>. Рентген, анестезия и диагностика — бесплатно.',
      cta: 'Записаться на консультацию',
      cta2: 'Посчитать платёж',
      kaspi: 'рассрочка Kaspi без % и переплат',
    },
    tags: ['Имплант — 85 000 ₸', 'Циркониевая коронка — 65 000 ₸', 'Лечение — от 17 000 ₸'],
    free: [['Рентген', 'бесплатно'], ['Анестезия', 'бесплатно'], ['Диагностика', 'бесплатно'], ['+1 год', 'гарантийное обслуживание'], ['Под увеличением', 'все работы в терапии']],
    calc: {
      k: 'Рассрочка Kaspi',
      t: 'Сколько это <em>в месяц?</em>',
      p: 'Выберите лечение и срок — платёж посчитается сразу. Без процентов и переплат.',
      w: { impl: 'Имплант Izen', crown: 'Коронка цирконий', ao4: 'All-on-4 Izen', ao6: 'All-on-6 Izen', br1: 'Брекеты Biomim', br2: 'Брекеты H4' },
      qty: 'Количество:',
      m: '{n} мес.',
      month: 'Платёж в месяц',
      total: 'Итого {s} · {n} мес.',
      chk: ['Рентген и диагностика — бесплатно', 'Анестезия — бесплатно', '+1 год гарантийного обслуживания'],
      book: 'Записаться на консультацию',
      note: 'Расчёт примерный: точный план и цену врач скажет после диагностики.',
      msg: 'Здравствуйте! Хочу на консультацию: {w}{q}. Посчитал рассрочку на {n} мес. — {p} в месяц. (с сайта)',
    },
    price: {
      k: 'Цены',
      t: 'Весь прайс — <em>на одной странице</em>',
      ph: 'Найти: «канал», «имплант», «брекеты»…',
      cats: { ther: 'Терапия', surg: 'Хирургия', impl: 'Имплантация', orto: 'Ортопедия', brk: 'Ортодонтия' },
      none: 'Не нашли? Напишите в WhatsApp — подскажем.',
      add: '+ В план',
      added: '✓ В плане',
    },
    plan: { n: 'План: {n} усл.', book: 'Обсудить с врачом', msg: 'Здравствуйте! Хочу обсудить план лечения:\n{l}\nИтого: {s}\n(с сайта)' },
    team: {
      k: 'Врачи',
      t: 'Кто будет <em>вас лечить</em>',
      d1: 'Хирург-имплантолог, ортопед',
      d2: 'Терапевт-реставратор, микроскопист',
      d3: 'Терапевт-реставратор, хирург-ортопед',
      exp: 'Стаж {n} лет',
      edu: 'ЗКМУ им. Марата Оспанова',
      book: 'Записаться',
    },
    cases: {
      k: 'Работы',
      t: 'До и <em>после</em>',
      c: [['case-restore', 'Художественная реставрация'], ['case-denture', 'Полный съёмный протез верхней и нижней челюсти']],
    },
    book: {
      k: 'Запись',
      t: 'Консультация — <em>в&nbsp;удобное время</em>',
      p: 'Выберите направление, врача и время. Заявка придёт администратору в WhatsApp.',
      s1: 'Что беспокоит',
      s2: 'Врач',
      s3: 'День и время',
      s4: 'Как к вам обращаться',
      dirs: { ther: 'Лечение зубов', impl: 'Имплантация', orto: 'Коронки и протезы', brk: 'Брекеты', surg: 'Удаление', clean: 'Чистка' },
      any: 'Любой врач',
      name: 'Ваше имя',
      send: 'Отправить в WhatsApp',
      pick: 'Выберите время',
      note: 'В прототипе занятое время — пример. В рабочей версии подключим реальный график врачей.',
      today: 'Сегодня',
      tomorrow: 'Завтра',
      need: 'Выберите направление и время',
      msg: 'Здравствуйте! Хочу записаться на консультацию.\nНаправление: {d}\nВрач: {v}\nКогда: {w}, {t}\nИмя: {n}\n(с сайта)',
    },
    review: { q: '«Записалась касательно удаления зубов мудрости — всё чётко объяснил, рассеял страхи. Специалист своего дела!»', a: 'Zhanel G. · ★★★★★ · отзыв из Instagram клиники' },
    cmp: {
      k: 'Коронки',
      t: 'Металлокерамика или <em>цирконий?</em>',
      a: ['Металлокерамика', 'от 25 000 ₸', ['Каркас из металла, покрытый керамикой', 'Возможен сероватый край у десны', 'Служит в среднем 8–12 лет', 'Возможна аллергия на металл', 'Доступнее по цене']],
      b: ['Диоксид циркония', 'от 65 000 ₸', ['Цельная конструкция, без металла', 'Естественный вид, без тёмной каймы', 'Служит 15–20 лет и более', 'Гипоаллергенный материал', 'Выше по цене, но долговечнее']],
      note: 'Оптимальный вариант зависит от ваших зубов и прикуса — подскажем на бесплатной консультации.',
      book: 'Записаться на консультацию',
    },
    faq: {
      k: 'Советы врача',
      t: 'Частые <em>вопросы</em>',
      list: [
        ['Зуб ноет после пломбы — это норма?', 'Лёгкая чувствительность на холодное или сладкое после глубокого кариеса и небольшой дискомфорт в десне — норма, проходит за 2–5 дней.'],
        ['Когда после пломбы нужно прийти к врачу?', 'Если пломба «мешает» при смыкании зубов — подшлифуем за пару минут. Если острая пульсирующая боль, особенно ночью, — приходите сразу. Мы остаёмся на связи после приёма.'],
        ['Сколько стоит лечение и что входит бесплатно?', 'Лечение кариеса — от 17 000 ₸. Рентген, анестезия и диагностика — бесплатно, на работы +1 год гарантийного обслуживания.'],
        ['Можно ли в рассрочку?', 'Да, через Kaspi: 0-0-12 или 0-0-24 — без процентов и переплат. Платёж можно посчитать выше.'],
        ['Какие импланты вы ставите?', 'Izen (Южная Корея) — 85 000 ₸ за имплант. Есть премиальные импланты NucleOSS (Германия — Турция): цену уточните у администратора.'],
      ],
    },
    where: {
      k: 'Адрес',
      t: 'Ждём вас <em>в Уральске</em>',
      p: 'Вопросы и запись — в WhatsApp. Ответим и подберём удобное время.',
      addr: 'Уральск, 4 микрорайон, 10А',
      wa: 'Написать в WhatsApp',
      map: 'Маршрут в 2ГИС',
    },
    foot: 'Прототип сайта. Цены — из хайлайта «Прайс» в Instagram, врачи и фото — из постов клиники.',
  },
  kz: {
    meta: { title: 'In Smile — Оралдағы цифрлық стоматология' },
    logo: 'цифрлық стоматология',
    nav: { calc: 'Бөліп төлеу', price: 'Бағалар', team: 'Дәрігерлер', where: 'Мекенжай', book: 'Жазылу' },
    hero: {
      over: 'Цифрлық стоматология · Орал',
      t: 'Жаңа тістер <em>артық төлемсіз</em>',
      p: 'Izen импланты — <b>85 000 ₸</b>, Kaspi 0-0-24 бөліп төлеумен <b>айына 3 542 ₸-ден</b>. Рентген, анестезия және диагностика — тегін.',
      cta: 'Кеңеске жазылу',
      cta2: 'Төлемді есептеу',
      kaspi: 'Kaspi бөліп төлеу, пайызсыз',
    },
    tags: ['Имплант — 85 000 ₸', 'Цирконий коронка — 65 000 ₸', 'Емдеу — 17 000 ₸-ден'],
    free: [['Рентген', 'тегін'], ['Анестезия', 'тегін'], ['Диагностика', 'тегін'], ['+1 жыл', 'кепілдік қызмет'], ['Үлкейтумен', 'терапиядағы барлық жұмыс']],
    calc: {
      k: 'Kaspi бөліп төлеу',
      t: 'Айына <em>қанша?</em>',
      p: 'Емдеу мен мерзімді таңдаңыз — төлем бірден есептеледі. Пайызсыз, артық төлемсіз.',
      w: { impl: 'Izen импланты', crown: 'Цирконий коронка', ao4: 'All-on-4 Izen', ao6: 'All-on-6 Izen', br1: 'Biomim брекеттері', br2: 'H4 брекеттері' },
      qty: 'Саны:',
      m: '{n} ай',
      month: 'Айлық төлем',
      total: 'Барлығы {s} · {n} ай',
      chk: ['Рентген мен диагностика — тегін', 'Анестезия — тегін', '+1 жыл кепілдік қызмет'],
      book: 'Кеңеске жазылу',
      note: 'Есеп шамамен: нақты жоспар мен бағаны дәрігер диагностикадан кейін айтады.',
      msg: 'Сәлеметсіз бе! Кеңеске жазылғым келеді: {w}{q}. {n} айға бөліп төлеу — айына {p}. (сайттан)',
    },
    price: {
      k: 'Бағалар',
      t: 'Бүкіл прайс — <em>бір бетте</em>',
      ph: 'Іздеу: «канал», «имплант», «брекет»…',
      cats: { ther: 'Терапия', surg: 'Хирургия', impl: 'Имплантация', orto: 'Ортопедия', brk: 'Ортодонтия' },
      none: 'Таппадыңыз ба? WhatsApp-қа жазыңыз — көмектесеміз.',
      add: '+ Жоспарға',
      added: '✓ Жоспарда',
    },
    plan: { n: 'Жоспар: {n} қызмет', book: 'Дәрігермен талқылау', msg: 'Сәлеметсіз бе! Емдеу жоспарын талқылағым келеді:\n{l}\nБарлығы: {s}\n(сайттан)' },
    team: {
      k: 'Дәрігерлер',
      t: 'Сізді <em>кім емдейді</em>',
      d1: 'Хирург-имплантолог, ортопед',
      d2: 'Терапевт-реставратор, микроскопист',
      d3: 'Терапевт-реставратор, хирург-ортопед',
      exp: 'Тәжірибесі {n} жыл',
      edu: 'Марат Оспанов атындағы БҚМУ',
      book: 'Жазылу',
    },
    cases: {
      k: 'Жұмыстар',
      t: 'Дейін және <em>кейін</em>',
      c: [['case-restore', 'Көркем реставрация'], ['case-denture', 'Жоғарғы және төменгі жақтың толық алмалы протезі']],
    },
    book: {
      k: 'Жазылу',
      t: 'Кеңес — <em>ыңғайлы уақытта</em>',
      p: 'Бағытты, дәрігерді және уақытты таңдаңыз. Өтінім әкімшіге WhatsApp-қа келеді.',
      s1: 'Не мазалайды',
      s2: 'Дәрігер',
      s3: 'Күн мен уақыт',
      s4: 'Сізге қалай жүгінейік',
      dirs: { ther: 'Тіс емдеу', impl: 'Имплантация', orto: 'Коронка мен протез', brk: 'Брекеттер', surg: 'Тіс жұлу', clean: 'Тазалау' },
      any: 'Кез келген дәрігер',
      name: 'Атыңыз',
      send: 'WhatsApp-қа жіберу',
      pick: 'Уақытты таңдаңыз',
      note: 'Прототипте бос емес уақыт — мысал. Жұмыс нұсқасында дәрігерлердің нақты кестесін қосамыз.',
      today: 'Бүгін',
      tomorrow: 'Ертең',
      need: 'Бағыт пен уақытты таңдаңыз',
      msg: 'Сәлеметсіз бе! Кеңеске жазылғым келеді.\nБағыт: {d}\nДәрігер: {v}\nҚашан: {w}, {t}\nАты: {n}\n(сайттан)',
    },
    review: { q: '«Записалась касательно удаления зубов мудрости — всё чётко объяснил, рассеял страхи. Специалист своего дела!»', a: 'Zhanel G. · ★★★★★ · клиника Instagram-ындағы пікір' },
    cmp: {
      k: 'Коронкалар',
      t: 'Металлокерамика ма, <em>цирконий ме?</em>',
      a: ['Металлокерамика', '25 000 ₸-ден', ['Керамикамен жабылған металл қаңқа', 'Қызыл иек жанында сұрғылт жиек болуы мүмкін', 'Орташа 8–12 жыл қызмет етеді', 'Металға аллергия болуы мүмкін', 'Бағасы қолжетімді']],
      b: ['Цирконий диоксиді', '65 000 ₸-ден', ['Металсыз тұтас конструкция', 'Табиғи көрініс, қара жиексіз', '15–20 жыл және одан көп', 'Гипоаллергенді материал', 'Қымбатырақ, бірақ ұзақ']],
      note: 'Қай нұсқа тиімді екені тістеріңізге байланысты — тегін кеңесте айтамыз.',
      book: 'Кеңеске жазылу',
    },
    faq: {
      k: 'Дәрігер кеңесі',
      t: 'Жиі қойылатын <em>сұрақтар</em>',
      list: [
        ['Пломбадан кейін тіс сыздайды — бұл қалыпты ма?', 'Терең кариестен кейін суыққа не тәттіге сезімталдық және қызыл иектегі шамалы ыңғайсыздық — қалыпты, 2–5 күнде өтеді.'],
        ['Пломбадан кейін қашан дәрігерге келу керек?', 'Пломба тістерді жапқанда «кедергі» болса — бірнеше минутта тегістейміз. Әсіресе түнде өткір, лүпілдеген ауырсыну болса — бірден келіңіз.'],
        ['Емдеу қанша тұрады және не тегін?', 'Кариес емі — 17 000 ₸-ден. Рентген, анестезия және диагностика — тегін, жұмысқа +1 жыл кепілдік қызмет.'],
        ['Бөліп төлеуге бола ма?', 'Иә, Kaspi арқылы: 0-0-12 немесе 0-0-24 — пайызсыз, артық төлемсіз.'],
        ['Қандай имплант қоясыздар?', 'Izen (Оңтүстік Корея) — бір имплант 85 000 ₸. Премиум NucleOSS (Германия — Түркия) импланттары да бар: бағасын әкімшіден біліңіз.'],
      ],
    },
    where: {
      k: 'Мекенжай',
      t: 'Оралда <em>күтеміз</em>',
      p: 'Сұрақтар мен жазылу — WhatsApp-та. Жауап беріп, ыңғайлы уақыт табамыз.',
      addr: 'Орал, 4 шағын аудан, 10А',
      wa: 'WhatsApp-қа жазу',
      map: '2ГИС-те бағыт',
    },
    foot: 'Сайт прототипі. Бағалар Instagram-дағы «Прайс» бөлімінен, дәрігерлер мен фотолар — клиника жазбаларынан.',
  },
  en: {
    meta: { title: 'In Smile — digital dentistry in Uralsk' },
    logo: 'digital dentistry',
    nav: { calc: 'Instalments', price: 'Prices', team: 'Doctors', where: 'Address', book: 'Book' },
    hero: {
      over: 'Digital dentistry · Uralsk',
      t: 'New teeth, <em>no overpaying</em>',
      p: 'An Izen implant is <b>85,000 ₸</b> — with Kaspi 0-0-24 instalments that’s <b>from 3,542 ₸ a month</b>. X-ray, anaesthesia and diagnostics are free.',
      cta: 'Book a consultation',
      cta2: 'Calculate payment',
      kaspi: 'Kaspi instalments, 0% interest',
    },
    tags: ['Implant — 85,000 ₸', 'Zirconia crown — 65,000 ₸', 'Treatment — from 17,000 ₸'],
    free: [['X-ray', 'free'], ['Anaesthesia', 'free'], ['Diagnostics', 'free'], ['+1 year', 'warranty service'], ['Magnified', 'all therapy work']],
    calc: {
      k: 'Kaspi instalments',
      t: 'How much <em>a month?</em>',
      p: 'Pick a treatment and term — the payment updates instantly. No interest, no overpaying.',
      w: { impl: 'Izen implant', crown: 'Zirconia crown', ao4: 'All-on-4 Izen', ao6: 'All-on-6 Izen', br1: 'Biomim braces', br2: 'H4 braces' },
      qty: 'Quantity:',
      m: '{n} mo',
      month: 'Monthly payment',
      total: 'Total {s} · {n} mo',
      chk: ['X-ray and diagnostics — free', 'Anaesthesia — free', '+1 year warranty service'],
      book: 'Book a consultation',
      note: 'Estimate only: the doctor confirms the plan and price after diagnostics.',
      msg: 'Hello! I’d like a consultation: {w}{q}. Instalments over {n} months — {p} a month. (from the website)',
    },
    price: {
      k: 'Prices',
      t: 'The full price list — <em>on one page</em>',
      ph: 'Search: “canal”, “имплант”, “брекеты”…',
      cats: { ther: 'Therapy', surg: 'Surgery', impl: 'Implants', orto: 'Prosthetics', brk: 'Orthodontics' },
      none: 'Can’t find it? Message us on WhatsApp.',
      add: '+ To plan',
      added: '✓ In plan',
    },
    plan: { n: 'Plan: {n} items', book: 'Discuss with a doctor', msg: 'Hello! I’d like to discuss a treatment plan:\n{l}\nTotal: {s}\n(from the website)' },
    team: {
      k: 'Doctors',
      t: 'Who will <em>treat you</em>',
      d1: 'Implant surgeon, prosthodontist',
      d2: 'Restorative dentist, microscope endodontics',
      d3: 'Restorative dentist, prosthodontic surgeon',
      exp: '{n} years of practice',
      edu: 'West Kazakhstan Medical University',
      book: 'Book',
    },
    cases: {
      k: 'Works',
      t: 'Before and <em>after</em>',
      c: [['case-restore', 'Aesthetic restoration'], ['case-denture', 'Full upper and lower dentures']],
    },
    book: {
      k: 'Booking',
      t: 'A consultation <em>when it suits you</em>',
      p: 'Pick a direction, a doctor and a time. The request goes to the administrator on WhatsApp.',
      s1: 'What’s the issue',
      s2: 'Doctor',
      s3: 'Day and time',
      s4: 'Your name',
      dirs: { ther: 'Treatment', impl: 'Implants', orto: 'Crowns & dentures', brk: 'Braces', surg: 'Extraction', clean: 'Cleaning' },
      any: 'Any doctor',
      name: 'Your name',
      send: 'Send to WhatsApp',
      pick: 'Pick a time',
      note: 'Busy times in this prototype are an example. The live version will use the doctors’ real schedule.',
      today: 'Today',
      tomorrow: 'Tomorrow',
      need: 'Pick a direction and a time',
      msg: 'Hello! I’d like to book a consultation.\nDirection: {d}\nDoctor: {v}\nWhen: {w}, {t}\nName: {n}\n(from the website)',
    },
    review: { q: '“I came in about removing wisdom teeth — everything was explained clearly and my fears were gone. A true professional!”', a: 'Zhanel G. · ★★★★★ · review from the clinic’s Instagram' },
    cmp: {
      k: 'Crowns',
      t: 'Metal-ceramic or <em>zirconia?</em>',
      a: ['Metal-ceramic', 'from 25,000 ₸', ['Metal frame covered with ceramic', 'A greyish edge near the gum is possible', 'Lasts 8–12 years on average', 'Metal allergy is possible', 'More affordable']],
      b: ['Zirconia', 'from 65,000 ₸', ['Solid ceramic, no metal', 'Natural look, no dark edge', 'Lasts 15–20 years or more', 'Hypoallergenic', 'Pricier, but lasts longer']],
      note: 'The best option depends on your teeth and bite — we’ll advise at a free consultation.',
      book: 'Book a consultation',
    },
    faq: {
      k: 'Doctor’s tips',
      t: 'Common <em>questions</em>',
      list: [
        ['My tooth aches after a filling — is that normal?', 'Mild sensitivity to cold or sweet after deep decay and slight gum discomfort are normal and pass in 2–5 days.'],
        ['When should I come back after a filling?', 'If the filling gets in the way when you bite — we’ll adjust it in a couple of minutes. Sharp throbbing pain, especially at night — come in right away.'],
        ['How much is treatment and what’s free?', 'Cavity treatment from 17,000 ₸. X-ray, anaesthesia and diagnostics are free, plus +1 year warranty service.'],
        ['Can I pay in instalments?', 'Yes, via Kaspi: 0-0-12 or 0-0-24 — no interest, no overpaying.'],
        ['Which implants do you use?', 'Izen (South Korea) — 85,000 ₸ per implant. Premium NucleOSS implants (Germany — Turkey) are also available: ask for the price.'],
      ],
    },
    where: {
      k: 'Address',
      t: 'See you <em>in Uralsk</em>',
      p: 'Questions and booking — on WhatsApp. We’ll reply and find a good time.',
      addr: 'Uralsk, 4th microdistrict, 10A',
      wa: 'Message on WhatsApp',
      map: 'Route in 2GIS',
    },
    foot: 'Website prototype. Prices are from the “Price” highlight on Instagram; doctors and photos are from the clinic’s posts.',
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'In Smile');
const t = i18n.t;
const cost = (p) => (p[3] ? `${money(p[2]).replace(' ₸', '')} – ${money(p[3])}` : money(p[2]));

const st = { cat: 'ther', plan: new Set(), cw: 'impl', q: 1, term: 24, dir: 'ther', doc: '', day: 0, time: '' };
{
  const n = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
  if (n.getHours() >= 17) st.day = 1;
}
const days = nextDays(7);
const loc = () => ({ ru: 'ru-RU', kz: 'kk-KZ', en: 'en-GB' })[i18n.lang] || 'ru-RU';
const dayLabel = (i) => (i === 0 ? t('book.today') : i === 1 ? t('book.tomorrow') : days[i].toLocaleDateString(loc(), { weekday: 'short' }));
const dayFull = (i) => `${dayLabel(i)}, ${days[i].toLocaleDateString(loc(), { day: 'numeric', month: 'long' })}`;
const docName = (d) => (i18n.lang === 'en' ? d[2] : d[1]);

function drawHero() {
  $('#tags').innerHTML = t('tags').map((s) => `<li>${s}</li>`).join('');
  $('#free').innerHTML = t('free').map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
}

function calcVals() {
  const c = CALC.find((x) => x[0] === st.cw);
  const total = c[1] * (c[2] ? st.q : 1);
  return { c, total, per: Math.ceil(total / st.term) };
}
function drawCalc() {
  $('#cWhat').innerHTML = CALC.map(([k]) => `<button type="button" class="opt${k === st.cw ? ' on' : ''}" data-cw="${k}">${t('calc.w.' + k)}</button>`).join('');
  $('#cTerm').innerHTML = [12, 24].map((n) => `<button type="button" class="term${n === st.term ? ' on' : ''}" data-term="${n}">${fill(t('calc.m'), { n })}</button>`).join('');
  const { c, total, per } = calcVals();
  $('#cQtyBox').hidden = !c[2];
  $('#cQty').textContent = st.q;
  $('#cPer').textContent = money(per);
  $('#cTot').textContent = fill(t('calc.total'), { s: money(total), n: st.term });
  $('#cChk').innerHTML = t('calc.chk').map((s) => `<li>${s}</li>`).join('');
}

function drawPrice() {
  $('#tabs').innerHTML = CATS.map((c) => `<button type="button" role="tab" data-cat="${c}" class="${c === st.cat ? 'on' : ''}" aria-selected="${c === st.cat}">${t('price.cats.' + c)}</button>`).join('');
  const q = $('#q').value.trim().toLowerCase();
  const rows = P.map((p, i) => [p, i]).filter(([p]) => (q ? p[1].toLowerCase().includes(q) : p[0] === st.cat));
  $('#plist').innerHTML = rows.length
    ? rows
        .map(([p, i]) => {
          const on = st.plan.has(i);
          return `<li><span>${p[1]}${q ? `<small>${t('price.cats.' + p[0])}</small>` : ''}</span><em>${cost(p)}</em><button type="button" class="add${on ? ' on' : ''}" data-plan="${i}">${on ? t('price.added') : t('price.add')}</button></li>`;
        })
        .join('')
    : `<li class="none">${t('price.none')}</li>`;
}

function planSum() {
  const l = [...st.plan].map((i) => P[i]);
  const lo = l.reduce((a, p) => a + p[2], 0);
  const hi = l.reduce((a, p) => a + (p[3] || p[2]), 0);
  return hi > lo ? `${money(lo).replace(' ₸', '')} – ${money(hi)}` : money(lo);
}
function drawPlan() {
  $('#plan').hidden = !st.plan.size;
  document.body.classList.toggle('has-plan', st.plan.size > 0);
  $('#pCount').textContent = fill(t('plan.n'), { n: st.plan.size });
  $('#pSum').textContent = planSum();
}

function drawTeam() {
  $('#teamList').innerHTML = DOCS.map(
    (d, i) => `<article class="doc rv" style="--i:${i}">
      <div class="doc-ph"><img src="${IMG('doc-' + d[0])}" alt="" loading="lazy" /></div>
      <div class="doc-in">
        <h3>${docName(d)}</h3>
        <p class="role">${t('team.' + d[3])}</p>
        <p class="meta">${fill(t('team.exp'), { n: d[4] })} · ${t('team.edu')}</p>
        <a class="btn btn-lime" href="#book" data-doc="${d[0]}">${t('team.book')}</a>
      </div>
    </article>`,
  ).join('');
  $('#caseList').innerHTML = t('cases.c').map(([f, c]) => `<figure class="case rv"><img src="${IMG(f)}" alt="" loading="lazy" /><figcaption>${c}</figcaption></figure>`).join('');
}

function drawExtra() {
  $('#review').innerHTML = `<p>${t('review.q')}</p><cite>${t('review.a')}</cite>`;
  $('#cmp').innerHTML = ['a', 'b'].map((k) => { const [h, p, l] = t('cmp.' + k); return `<article class="cc ${k} rv"><h3>${h}</h3><p class="cp">${p}</p><ul>${l.map((x) => `<li>${x}</li>`).join('')}</ul></article>`; }).join('') + `<p class="cnote">${t('cmp.note')} <a class="btn btn-blue" href="#book">${t('cmp.book')}</a></p>`;
  $('#faqList').innerHTML = t('faq.list').map(([q, a], i) => `<details class="qa"${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
}

function drawBook() {
  $('#bDir').innerHTML = DIRS.map((d) => `<button type="button" class="chip${d === st.dir ? ' on' : ''}" data-dir="${d}">${t('book.dirs.' + d)}</button>`).join('');
  $('#bDoc').innerHTML = [['', t('book.any')], ...DOCS.map((d) => [d[0], docName(d)])]
    .map(([k, n]) => `<button type="button" class="chip${k === st.doc ? ' on' : ''}" data-bdoc="${k}">${n}</button>`)
    .join('');
  $('#bDays').innerHTML = days.map((d, i) => `<button type="button" class="day${i === st.day ? ' on' : ''}" data-day="${i}"${d.getDay() === 0 || (i === 0 && new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000).getHours() >= 17) ? ' disabled' : ''}><small>${dayLabel(i)}</small><b>${d.getDate()}</b></button>`).join('');
  const now = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000);
  const key = dayKey(days[st.day]) + st.doc;
  $('#bSlots').innerHTML = TIMES.map((tm) => {
    const h = +tm.slice(0, 2);
    const off = (st.day === 0 && h <= now.getHours()) || days[st.day].getDay() === 0 || busy(key + tm, 38);
    if (off && st.time === tm) st.time = '';
    return `<button type="button" class="slot${off ? ' off' : ''}${st.time === tm ? ' on' : ''}" data-time="${tm}" ${off ? 'disabled' : ''}>${tm}</button>`;
  }).join('');
  const doc = DOCS.find((d) => d[0] === st.doc);
  $('#bSum').innerHTML = `<b>${t('book.dirs.' + st.dir)}</b><span>${doc ? docName(doc) : t('book.any')}</span><span class="muted">${st.time ? dayFull(st.day) + ', ' + st.time : t('book.pick')}</span>`;
  $('#bSend').classList.toggle('dim', !st.time);
}

function drawAll() {
  drawHero();
  drawCalc();
  drawPrice();
  drawPlan();
  drawTeam();
  drawExtra();
  drawBook();
  $('#waLink').href = wa(WA);
  reveal();
}

const open = (msg) => window.open(wa(WA, msg), '_blank', 'noopener');

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-cw],[data-term],[data-cat],[data-plan],[data-dir],[data-bdoc],[data-day],[data-time],[data-doc]');
  if (!el) return;
  const d = el.dataset;
  if (d.cw) { st.cw = d.cw; st.q = 1; drawCalc(); }
  else if (d.term) { st.term = +d.term; drawCalc(); }
  else if (d.cat) { st.cat = d.cat; $('#q').value = ''; drawPrice(); }
  else if (d.plan) {
    const i = +d.plan;
    if (st.plan.has(i)) st.plan.delete(i);
    else { st.plan.add(i); toast(t('price.added')); }
    drawPrice();
    drawPlan();
  } else if (d.dir) { st.dir = d.dir; drawBook(); }
  else if (d.bdoc !== undefined) { st.doc = d.bdoc; drawBook(); }
  else if (d.day) { st.day = +d.day; drawBook(); }
  else if (d.time && !el.disabled) { st.time = d.time; drawBook(); }
  else if (d.doc) {
    st.doc = d.doc;
    st.dir = d.doc === 'doskhan' ? 'impl' : 'ther';
    drawBook();
  }
});
$('#q').addEventListener('input', drawPrice);
$('#cMinus').addEventListener('click', () => { st.q = Math.max(1, st.q - 1); drawCalc(); });
$('#cPlus').addEventListener('click', () => { st.q = Math.min(8, st.q + 1); drawCalc(); });
$('#cBook').addEventListener('click', () => {
  const { c, per } = calcVals();
  open(fill(t('calc.msg'), { w: t('calc.w.' + st.cw), q: c[2] && st.q > 1 ? ` × ${st.q}` : '', n: st.term, p: money(per) }));
});
$('#pBook').addEventListener('click', () => {
  const l = [...st.plan].map((i) => `• ${P[i][1]} — ${cost(P[i])}`).join('\n');
  open(fill(t('plan.msg'), { l, s: planSum() }));
});
$('#bSend').addEventListener('click', () => {
  if (!st.time) { toast(t('book.need')); return; }
  const doc = DOCS.find((x) => x[0] === st.doc);
  open(fill(t('book.msg'), { d: t('book.dirs.' + st.dir), v: doc ? docName(doc) : t('book.any'), w: dayFull(st.day), t: st.time, n: $('#bName').value.trim() || '—' }));
});

i18n.on(drawAll);
i18n.apply();
