// FIX point — концепт уровня «Бизнес»: сервис ремонта телефонов (Астана).
// Калькулятор: бренд → модель → поломка → качество запчасти → цена, время, гарантия (чек справа);
// курьер и защитное стекло опциями; статус ремонта по номеру квитанции (демо). Заявка — в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, money, fill, busy } from '../../shared/kit.js';

// модели: [название, коэффициент цены]
const B = {
  apple: [['iPhone 11', 0.7], ['iPhone 12', 0.8], ['iPhone 13', 0.9], ['iPhone 14', 1], ['iPhone 15', 1.15], ['iPhone 15 Pro', 1.4], ['iPhone 16 Pro', 1.6]],
  samsung: [['Galaxy A34', 0.55], ['Galaxy A54', 0.62], ['Galaxy S22', 0.9], ['Galaxy S23', 1], ['Galaxy S24 Ultra', 1.45]],
  xiaomi: [['Redmi Note 12', 0.4], ['Redmi Note 13', 0.45], ['Xiaomi 13T', 0.7], ['Poco X6', 0.48]],
  other: [['Honor / Huawei', 0.5], ['Realme / Oppo', 0.45], ['Tecno / Infinix', 0.35]],
};
// поломки: [id, базовая цена ₸, минуты, гарантия мес, есть выбор качества]
const I = [['screen', 60000, 30, 6, 1], ['battery', 22000, 25, 6, 1], ['port', 14000, 40, 3, 0], ['back', 26000, 60, 3, 1], ['camera', 30000, 40, 3, 0], ['water', 15000, 1440, 1, 0], ['diag', 0, 15, 0, 0]];
const Q = { orig: 1, copy: 0.62 };
const STAGES = ['got', 'diag', 'parts', 'fix', 'qa', 'ready'];

const dict = {
  ru: {
    meta: { title: 'FIX point — ремонт телефонов в Астане за 30 минут' },
    nav: { calc: 'Цена ремонта', status: 'Статус', why: 'Почему мы', cta: 'Рассчитать' },
    hero: {
      over: '// Астана · ТРЦ и сервисный центр',
      t: 'Замена экрана <em>за 30 минут</em> — при вас',
      p: 'Ремонтируем iPhone, Samsung, Xiaomi и другие. Цену называем до ремонта, гарантия до 6 месяцев.',
      cta: 'Узнать цену ремонта',
      cta2: 'Где мой телефон?',
    },
    brands: { apple: 'Apple', samsung: 'Samsung', xiaomi: 'Xiaomi', other: 'Другие' },
    issues: { screen: 'Разбит экран', battery: 'Быстро садится', port: 'Не заряжается', back: 'Разбита задняя крышка', camera: 'Не работает камера', water: 'Попала вода', diag: 'Не знаю, что сломалось' },
    quals: { orig: 'Оригинал', copy: 'Качественная копия' },
    calc: {
      k: '// калькулятор',
      t: 'Цена ремонта <em>за 3 клика</em>',
      brand: 'Бренд',
      model: 'Модель',
      issue: 'Что случилось?',
      qual: 'Запчасть',
      glass: 'Защитное стекло с поклейкой (+3 000 ₸)',
      courier: 'Курьер заберёт и привезёт (+2 000 ₸)',
      rc: 'КВИТАНЦИЯ',
      work: 'Ремонт',
      glassL: 'Стекло',
      courierL: 'Курьер',
      total: 'ИТОГО',
      time: 'Время',
      warr: 'Гарантия',
      mo: 'мес',
      min: 'мин',
      day: 'до 24 ч (сушка)',
      free: 'бесплатно',
      diagN: 'Диагностика бесплатно, цену скажем после',
      go: 'Записаться на ремонт',
      wa: 'Здравствуйте! Хочу отремонтировать телефон в FIX point',
    },
    st: {
      k: '// статус ремонта',
      t: 'Где мой <em>телефон</em>?',
      ph: 'Номер квитанции, например FX-2048',
      go: 'Проверить',
      hint: 'Демо: введите любой номер — покажем, как выглядит отслеживание.',
      L: { got: 'Принят в сервис', diag: 'Диагностика', parts: 'Запчасть на месте', fix: 'Ремонт', qa: 'Проверка качества', ready: 'Готов — можно забирать' },
      now: 'сейчас',
    },
    why: {
      k: '// почему мы',
      t: 'Чиним <em>честно</em>',
      list: [['30 мин', 'замена экрана и батареи при вас'], ['6 мес', 'гарантия на экраны и батареи'], ['0 ₸', 'диагностика, даже если не будете чинить'], ['Kaspi', 'оплата после ремонта, рассрочка 0-0-3']],
    },
    foot: { addr: 'Астана · ежедневно 10:00–22:00', note: 'Концепт сайта от Ануара. Сервис и цены — для примера, фото — иллюстрации. Названия брендов принадлежат их владельцам.' },
  },
  kz: {
    meta: { title: 'FIX point — Астанада телефонды 30 минутта жөндеу' },
    nav: { calc: 'Жөндеу бағасы', status: 'Мәртебе', why: 'Неге біз', cta: 'Есептеу' },
    hero: {
      over: '// Астана · СОО және сервис орталығы',
      t: 'Экранды <em>30 минутта</em> ауыстыру — көз алдыңызда',
      p: 'iPhone, Samsung, Xiaomi және басқаларын жөндейміз. Бағасын жөндеуге дейін айтамыз, кепілдік 6 айға дейін.',
      cta: 'Жөндеу бағасын білу',
      cta2: 'Телефоным қайда?',
    },
    brands: { apple: 'Apple', samsung: 'Samsung', xiaomi: 'Xiaomi', other: 'Басқалар' },
    issues: { screen: 'Экран сынған', battery: 'Тез отырып қалады', port: 'Зарядталмайды', back: 'Артқы қақпағы сынған', camera: 'Камера істемейді', water: 'Су кірді', diag: 'Не бұзылғанын білмеймін' },
    quals: { orig: 'Түпнұсқа', copy: 'Сапалы көшірме' },
    calc: {
      k: '// калькулятор',
      t: 'Жөндеу бағасы <em>3 баспен</em>',
      brand: 'Бренд',
      model: 'Модель',
      issue: 'Не болды?',
      qual: 'Бөлшек',
      glass: 'Қорғаныш әйнегі жапсырумен (+3 000 ₸)',
      courier: 'Курьер алып кетеді және әкеледі (+2 000 ₸)',
      rc: 'ТҮБІРТЕК',
      work: 'Жөндеу',
      glassL: 'Әйнек',
      courierL: 'Курьер',
      total: 'БАРЛЫҒЫ',
      time: 'Уақыты',
      warr: 'Кепілдік',
      mo: 'ай',
      min: 'мин',
      day: '24 сағатқа дейін (кептіру)',
      free: 'тегін',
      diagN: 'Диагностика тегін, бағасын кейін айтамыз',
      go: 'Жөндеуге жазылу',
      wa: 'Сәлеметсіз бе! FIX point-та телефон жөндегім келеді',
    },
    st: {
      k: '// жөндеу мәртебесі',
      t: '<em>Телефоным</em> қайда?',
      ph: 'Түбіртек нөмірі, мысалы FX-2048',
      go: 'Тексеру',
      hint: 'Демо: кез келген нөмір енгізіңіз — бақылау қалай көрінетінін көрсетеміз.',
      L: { got: 'Сервиске қабылданды', diag: 'Диагностика', parts: 'Бөлшек дайын', fix: 'Жөндеу', qa: 'Сапаны тексеру', ready: 'Дайын — алып кетуге болады' },
      now: 'қазір',
    },
    why: {
      k: '// неге біз',
      t: '<em>Адал</em> жөндейміз',
      list: [['30 мин', 'экран мен батареяны көз алдыңызда ауыстыру'], ['6 ай', 'экран мен батареяға кепілдік'], ['0 ₸', 'жөндетпесеңіз де диагностика тегін'], ['Kaspi', 'жөндеуден кейін төлем, 0-0-3 бөліп төлеу']],
    },
    foot: { addr: 'Астана · күн сайын 10:00–22:00', note: 'Ануардың сайт концепті. Сервис пен баға — мысал үшін, фото — иллюстрация. Бренд атаулары иелеріне тиесілі.' },
  },
  en: {
    meta: { title: 'FIX point — phone repair in Astana in 30 minutes' },
    nav: { calc: 'Repair price', status: 'Status', why: 'Why us', cta: 'Get a price' },
    hero: {
      over: '// Astana · mall kiosk & service centre',
      t: 'Screen replacement <em>in 30 minutes</em> — while you wait',
      p: 'We fix iPhone, Samsung, Xiaomi and more. You get the price before the repair and up to 6 months warranty.',
      cta: 'Get a repair price',
      cta2: 'Where is my phone?',
    },
    brands: { apple: 'Apple', samsung: 'Samsung', xiaomi: 'Xiaomi', other: 'Others' },
    issues: { screen: 'Cracked screen', battery: 'Battery drains fast', port: 'Won’t charge', back: 'Cracked back glass', camera: 'Camera not working', water: 'Water damage', diag: 'Not sure what’s wrong' },
    quals: { orig: 'Original', copy: 'High-quality copy' },
    calc: {
      k: '// calculator',
      t: 'Repair price <em>in 3 clicks</em>',
      brand: 'Brand',
      model: 'Model',
      issue: 'What happened?',
      qual: 'Part',
      glass: 'Screen protector, fitted (+3 000 ₸)',
      courier: 'Courier pickup & return (+2 000 ₸)',
      rc: 'RECEIPT',
      work: 'Repair',
      glassL: 'Protector',
      courierL: 'Courier',
      total: 'TOTAL',
      time: 'Time',
      warr: 'Warranty',
      mo: 'mo',
      min: 'min',
      day: 'up to 24 h (drying)',
      free: 'free',
      diagN: 'Free diagnostics, price after',
      go: 'Book the repair',
      wa: 'Hello! I’d like to repair my phone at FIX point',
    },
    st: {
      k: '// repair status',
      t: 'Where is my <em>phone</em>?',
      ph: 'Receipt number, e.g. FX-2048',
      go: 'Check',
      hint: 'Demo: enter any number to see what tracking looks like.',
      L: { got: 'Received', diag: 'Diagnostics', parts: 'Part in stock', fix: 'Repairing', qa: 'Quality check', ready: 'Ready for pickup' },
      now: 'now',
    },
    why: {
      k: '// why us',
      t: 'Honest <em>repairs</em>',
      list: [['30 min', 'screen and battery swaps while you wait'], ['6 mo', 'warranty on screens and batteries'], ['0 ₸', 'diagnostics, even if you don’t repair'], ['Kaspi', 'pay after the repair, 0-0-3 instalments']],
    },
    foot: { addr: 'Astana · daily 10:00–22:00', note: 'A website concept by Anuar. The service and prices are examples, photos are illustrations. Brand names belong to their owners.' },
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'FIX point');
const t = i18n.t;
const S = { brand: 'apple', model: 3, issue: 'screen', qual: 'orig' };
const seg = (el, pairs, cur) => (el.innerHTML = pairs.map(([k, v]) => `<button type="button" data-k="${k}" class="${String(k) === String(cur) ? 'on' : ''}">${v}</button>`).join(''));
const round500 = (x) => Math.round(x / 500) * 500;

function calc() {
  const [, k] = B[S.brand][S.model];
  const [id, base, mins, warr, hasQ] = I.find((x) => x[0] === S.issue);
  const work = round500(base * k * (hasQ ? Q[S.qual] : 1));
  const glass = $('#glass').checked ? 3000 : 0;
  const cour = $('#courier').checked ? 2000 : 0;
  return { id, work, glass, cour, mins, warr: hasQ && S.qual === 'copy' ? Math.min(warr, 3) : warr, hasQ, sum: work + glass + cour };
}
function draw() {
  seg($('#brand'), Object.entries(t('brands')), S.brand);
  seg($('#model'), B[S.brand].map(([n], i) => [i, n]), S.model);
  $('#issue').innerHTML = I.map(([id]) => `<button type="button" data-k="${id}" class="${id === S.issue ? 'on' : ''}"><i class="ico ico-${id}"></i>${t('issues')[id]}</button>`).join('');
  const r = calc();
  $('#qualBox').hidden = !r.hasQ;
  seg($('#qual'), Object.entries(t('quals')), S.qual);
  const model = B[S.brand][S.model][0];
  const time = r.mins >= 1440 ? t('calc.day') : `~${r.mins} ${t('calc.min')}`;
  const row = (a, b) => `<li><span>${a}</span><i></i><b>${b}</b></li>`;
  $('#receipt').innerHTML = `<p class="rc-h">${t('calc.rc')} · FIX point</p>
    <p class="rc-m">${model}</p><p class="rc-i">${t('issues')[r.id]}${r.hasQ ? ` · ${t('quals')[S.qual]}` : ''}</p>
    <ul>${row(t('calc.work'), r.id === 'diag' ? t('calc.free') : money(r.work))}${r.glass ? row(t('calc.glassL'), money(r.glass)) : ''}${r.cour ? row(t('calc.courierL'), money(r.cour)) : ''}
    ${row(t('calc.time'), time)}${r.warr ? row(t('calc.warr'), `${r.warr} ${t('calc.mo')}`) : ''}</ul>
    <p class="rc-t"><span>${t('calc.total')}</span><b>${r.id === 'diag' && !r.sum ? '0 ₸' : money(r.sum)}</b></p>
    ${r.id === 'diag' ? `<p class="rc-n">${t('calc.diagN')}</p>` : ''}
    <button class="btn btn-lime wide" type="button" id="go">${t('calc.go')}</button>
    <div class="zig"></div>`;
}
const pick = (key, num) => (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  S[key] = num ? +b.dataset.k : b.dataset.k;
  if (key === 'brand') S.model = Math.min(2, B[S.brand].length - 1);
  draw();
};
$('#brand').addEventListener('click', pick('brand'));
$('#model').addEventListener('click', pick('model', true));
$('#issue').addEventListener('click', pick('issue'));
$('#qual').addEventListener('click', pick('qual'));
['#glass', '#courier'].forEach((s) => $(s).addEventListener('change', draw));
$('#receipt').addEventListener('click', (e) => {
  if (!e.target.closest('#go')) return;
  const r = calc();
  const msg = [t('calc.wa') + ' (демо-сайт)', `${B[S.brand][S.model][0]} — ${t('issues')[r.id]}${r.hasQ ? ` (${t('quals')[S.qual]})` : ''}`, r.cour ? t('calc.courierL') : '', `${t('calc.total')}: ${money(r.sum)}`].filter(Boolean).join('\n');
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});

// ===== статус (демо): этап зависит от номера =====
function track(num) {
  let at = 0;
  for (let i = 1; i < STAGES.length; i++) if (!busy(num.toUpperCase() + i, 30)) at = i; else break;
  const now = new Date();
  $('#track').innerHTML = STAGES.map((s, i) => {
    const tm = new Date(now.getTime() - (at - i) * 17 * 60000);
    return `<li class="${i < at ? 'done' : i === at ? 'cur' : ''}"><b>${t('st.L')[s]}</b>${i <= at ? `<span class="mono">${tm.toTimeString().slice(0, 5)}${i === at ? ` · ${t('st.now')}` : ''}</span>` : ''}</li>`;
  }).join('');
}
$('#look').addEventListener('submit', (e) => { e.preventDefault(); track($('#num').value.trim()); });

// таймер в первом экране: 30 минут ремонта «тикают»
let left = 30 * 60;
setInterval(() => {
  left = left > 0 ? left - 1 : 30 * 60;
  $('#timer').textContent = `00:${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
}, 1000);

i18n.on(() => {
  draw();
  $('#whyList').innerHTML = t('why.list').map(([b, s]) => `<div><b class="mono">${b}</b><span>${s}</span></div>`).join('');
  track($('#num').value.trim() || 'FX-2048');
});
i18n.apply();
reveal();
