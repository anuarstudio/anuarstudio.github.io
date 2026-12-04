// ARU skin — концепт уровня «Бизнес»: интернет-магазин уходовой косметики (Алматы, доставка по РК).
// Подбор ухода из 3 вопросов → готовая схема утро/вечер одной кнопкой в корзину;
// каталог с фильтрами по шагу ухода и типу кожи, флаконы нарисованы CSS;
// корзина: шкала до бесплатной доставки, подарочная упаковка, города → WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, toast, store } from '../../shared/kit.js';

// [id, шаг, типы кожи (d сухая, o жирная, c комби, s чувств.), цена, мл, цвет, форма, RU, KZ, EN, актив]
const P = [
  ['foam', 'clean', 'oc', 5900, 150, '#cfe8d8', 'tube', 'Пенка с центеллой', 'Центелла көбігі', 'Centella cleansing foam', 'центелла'],
  ['gel', 'clean', 'dcs', 6400, 200, '#f4dccf', 'pump', 'Мягкий гель с овсом', 'Сұлы қосылған жұмсақ гель', 'Gentle oat gel cleanser', 'овёс'],
  ['oil', 'clean', 'dc', 8900, 200, '#f7e7b4', 'pump', 'Гидрофильное масло', 'Гидрофильді май', 'Cleansing oil', 'масло жожоба'],
  ['tonA', 'tone', 'oc', 7200, 150, '#d7ecf2', 'bottle', 'Тонер с BHA 0,5%', 'BHA 0,5% тонері', 'BHA 0.5% toner', 'салициловая к-та'],
  ['tonH', 'tone', 'dcs', 6800, 200, '#e8e1f7', 'bottle', 'Увлажняющий тонер', 'Ылғалдандыратын тонер', 'Hydrating toner', 'гиалуроновая к-та'],
  ['nia', 'serum', 'oc', 9900, 30, '#f2f2f2', 'drop', 'Сыворотка ниацинамид 10%', 'Ниацинамид 10% сарысуы', 'Niacinamide 10% serum', 'ниацинамид'],
  ['vitc', 'serum', 'dcoc', 12900, 30, '#ffd59a', 'drop', 'Сыворотка с витамином C', 'С дәрумені сарысуы', 'Vitamin C serum', 'витамин C'],
  ['cica', 'serum', 'sdc', 10900, 30, '#cfe8d8', 'drop', 'Успокаивающая сыворотка', 'Тыныштандыратын сарысу', 'Soothing serum', 'центелла, пантенол'],
  ['ret', 'serum', 'doc', 13900, 30, '#f6c6b8', 'drop', 'Ретинол 0,2% на ночь', 'Түнгі ретинол 0,2%', 'Retinol 0.2% night serum', 'ретинол'],
  ['gelC', 'cream', 'oc', 8900, 50, '#d7ecf2', 'jar', 'Лёгкий гель-крем', 'Жеңіл гель-крем', 'Light gel cream', 'сквалан'],
  ['rich', 'cream', 'ds', 10900, 50, '#f4dccf', 'jar', 'Питательный крем с керамидами', 'Керамидті қоректендіргіш крем', 'Ceramide rich cream', 'керамиды'],
  ['spf', 'spf', 'docs', 9500, 50, '#fff3c4', 'tube', 'Солнцезащитный флюид SPF 50', 'SPF 50 күннен қорғайтын флюид', 'SPF 50 sun fluid', 'фильтры нового поколения'],
  ['mask', 'mask', 'docs', 4900, 100, '#e8e1f7', 'jar', 'Ночная маска-сон', 'Түнгі ұйқы маскасы', 'Overnight sleeping mask', 'пептиды'],
];
const STEPS = ['clean', 'tone', 'serum', 'cream', 'spf', 'mask'];
const FREE = 20000;
// города: [id, RU, KZ, EN, доставка ₸, дни]
const CITY = [['ala', 'Алматы', 'Алматы', 'Almaty', 1000, '1'], ['ast', 'Астана', 'Астана', 'Astana', 1500, '1–2'], ['shy', 'Шымкент', 'Шымкент', 'Shymkent', 1800, '2–3'], ['oth', 'Другой город (Казпочта)', 'Басқа қала (Қазпошта)', 'Other city (Kazpost)', 2200, '3–7']];

const dict = {
  ru: {
    meta: { title: 'ARU skin — уход за кожей с доставкой по Казахстану' },
    ship: 'Бесплатная доставка от {m} · Kaspi рассрочка',
    nav: { quiz: 'Подбор ухода', shop: 'Каталог', info: 'Доставка' },
    hero: {
      over: 'Алматы · доставка по всему Казахстану',
      t: 'Уход, который <em>подходит именно вам</em>',
      p: 'Ответьте на 3 вопроса — соберём схему на утро и вечер. Без лишних баночек и маркетинга.',
      cta: 'Подобрать уход за 30 секунд',
      cta2: 'Смотреть каталог',
      badge: 'Только оригинал',
    },
    skin: { d: 'Сухая', o: 'Жирная', c: 'Комбинированная', s: 'Чувствительная', any: 'Любая кожа' },
    steps: { clean: 'Очищение', tone: 'Тонер', serum: 'Сыворотки', cream: 'Крем', spf: 'SPF', mask: 'Маски', all: 'Всё' },
    quiz: {
      k: 'Подбор ухода',
      t: 'Три вопроса — <em>и схема готова</em>',
      q: ['Какая у вас кожа?', 'Что беспокоит больше всего?', 'Какой уход хотите?'],
      care: { pores: 'Поры и высыпания', dull: 'Тусклый тон, пятна', dry: 'Сухость и стянутость', red: 'Покраснения', age: 'Первые морщины' },
      mode: { min: 'Минимум: 3 шага', full: 'Полный: 5 шагов' },
      back: '← Назад',
      res: 'Ваша схема',
      am: 'Утро',
      pm: 'Вечер',
      addAll: 'Добавить всю схему · {m}',
      again: 'Пройти заново',
      added: 'Схема в корзине',
    },
    shop: { k: 'Каталог', t: 'Всё <em>для ухода</em>', add: 'В корзину', ml: 'мл', act: 'Актив' },
    perks: [['1 день', 'доставка по Алматы и Астане'], ['Kaspi', 'рассрочка 0-0-3 и Kaspi QR'], ['14 дней', 'обмен, если не подошло (невскрытое)'], ['Пробники', 'в подарок к каждому заказу']],
    bag: {
      btn: 'Корзина',
      title: 'Корзина',
      empty: 'Пока пусто. Подберите уход или выберите в каталоге.',
      free: 'До бесплатной доставки: {m}',
      freeOk: 'Доставка бесплатная!',
      gift: 'Подарочная упаковка (+1 500 ₸)',
      name: 'Имя',
      tel: 'Телефон',
      goods: 'Товары',
      ship: 'Доставка',
      total: 'Итого',
      send: 'Оформить в WhatsApp',
      added: 'Добавлено в корзину',
      wa: 'Здравствуйте! Заказ ARU skin',
      days: '{d} дн.',
    },
    foot: { addr: 'Алматы · онлайн-магазин · ежедневно 10:00–21:00', note: 'Концепт сайта от Ануара. Магазин, товары и цены — для примера. Не является медицинской рекомендацией.' },
  },
  kz: {
    meta: { title: 'ARU skin — Қазақстан бойынша жеткізумен тері күтімі' },
    ship: '{m} бастап тегін жеткізу · Kaspi бөліп төлеу',
    nav: { quiz: 'Күтім таңдау', shop: 'Каталог', info: 'Жеткізу' },
    hero: {
      over: 'Алматы · бүкіл Қазақстанға жеткізу',
      t: '<em>Дәл сізге</em> лайық күтім',
      p: '3 сұраққа жауап беріңіз — таң мен кешке арналған кесте жинаймыз. Артық банкасыз, маркетингсіз.',
      cta: '30 секундта күтім таңдау',
      cta2: 'Каталогты көру',
      badge: 'Тек түпнұсқа',
    },
    skin: { d: 'Құрғақ', o: 'Майлы', c: 'Аралас', s: 'Сезімтал', any: 'Кез келген тері' },
    steps: { clean: 'Тазалау', tone: 'Тонер', serum: 'Сарысулар', cream: 'Крем', spf: 'SPF', mask: 'Маскалар', all: 'Барлығы' },
    quiz: {
      k: 'Күтім таңдау',
      t: 'Үш сұрақ — <em>кесте дайын</em>',
      q: ['Теріңіз қандай?', 'Ең көп не мазалайды?', 'Қандай күтім керек?'],
      care: { pores: 'Кеуектер мен бөртпе', dull: 'Күңгірт реңк, дақтар', dry: 'Құрғақтық', red: 'Қызару', age: 'Алғашқы әжімдер' },
      mode: { min: 'Минимум: 3 қадам', full: 'Толық: 5 қадам' },
      back: '← Артқа',
      res: 'Сіздің кестеңіз',
      am: 'Таңертең',
      pm: 'Кешке',
      addAll: 'Бүкіл кестені қосу · {m}',
      again: 'Қайта өту',
      added: 'Кесте себетте',
    },
    shop: { k: 'Каталог', t: '<em>Күтімге</em> керектің бәрі', add: 'Себетке', ml: 'мл', act: 'Белсенді зат' },
    perks: [['1 күн', 'Алматы мен Астанаға жеткізу'], ['Kaspi', '0-0-3 бөліп төлеу және Kaspi QR'], ['14 күн', 'жарамаса айырбастау (ашылмаған)'], ['Сынамалар', 'әр тапсырысқа сыйлық']],
    bag: {
      btn: 'Себет',
      title: 'Себет',
      empty: 'Әзірге бос. Күтім таңдаңыз не каталогтан алыңыз.',
      free: 'Тегін жеткізуге дейін: {m}',
      freeOk: 'Жеткізу тегін!',
      gift: 'Сыйлық орамасы (+1 500 ₸)',
      name: 'Аты',
      tel: 'Телефон',
      goods: 'Тауарлар',
      ship: 'Жеткізу',
      total: 'Барлығы',
      send: 'WhatsApp арқылы рәсімдеу',
      added: 'Себетке қосылды',
      wa: 'Сәлеметсіз бе! ARU skin тапсырысы',
      days: '{d} күн',
    },
    foot: { addr: 'Алматы · онлайн-дүкен · күн сайын 10:00–21:00', note: 'Ануардың сайт концепті. Дүкен, тауарлар мен баға — мысал үшін. Медициналық кеңес емес.' },
  },
  en: {
    meta: { title: 'ARU skin — skincare delivered across Kazakhstan' },
    ship: 'Free delivery from {m} · Kaspi instalments',
    nav: { quiz: 'Find my routine', shop: 'Shop', info: 'Delivery' },
    hero: {
      over: 'Almaty · delivery across Kazakhstan',
      t: 'Skincare that <em>fits your skin</em>',
      p: 'Answer 3 questions and get a morning and evening routine. No extra jars, no hype.',
      cta: 'Find my routine in 30 sec',
      cta2: 'Browse the shop',
      badge: 'Authentic only',
    },
    skin: { d: 'Dry', o: 'Oily', c: 'Combination', s: 'Sensitive', any: 'Any skin' },
    steps: { clean: 'Cleanse', tone: 'Toner', serum: 'Serums', cream: 'Moisturiser', spf: 'SPF', mask: 'Masks', all: 'All' },
    quiz: {
      k: 'Routine finder',
      t: 'Three questions — <em>your routine is ready</em>',
      q: ['What is your skin type?', 'What bothers you most?', 'What routine do you want?'],
      care: { pores: 'Pores & breakouts', dull: 'Dull tone, spots', dry: 'Dryness & tightness', red: 'Redness', age: 'First wrinkles' },
      mode: { min: 'Minimal: 3 steps', full: 'Full: 5 steps' },
      back: '← Back',
      res: 'Your routine',
      am: 'Morning',
      pm: 'Evening',
      addAll: 'Add the whole routine · {m}',
      again: 'Start over',
      added: 'Routine added',
    },
    shop: { k: 'Shop', t: 'Everything <em>for your routine</em>', add: 'Add', ml: 'ml', act: 'Key active' },
    perks: [['1 day', 'delivery in Almaty and Astana'], ['Kaspi', '0-0-3 instalments and Kaspi QR'], ['14 days', 'exchange if it doesn’t suit (unopened)'], ['Samples', 'free with every order']],
    bag: {
      btn: 'Bag',
      title: 'Your bag',
      empty: 'Empty for now. Find your routine or pick from the shop.',
      free: 'Until free delivery: {m}',
      freeOk: 'Delivery is free!',
      gift: 'Gift wrapping (+1 500 ₸)',
      name: 'Name',
      tel: 'Phone',
      goods: 'Items',
      ship: 'Delivery',
      total: 'Total',
      send: 'Check out via WhatsApp',
      added: 'Added to bag',
      wa: 'Hello! ARU skin order',
      days: '{d} days',
    },
    foot: { addr: 'Almaty · online store · daily 10:00–21:00', note: 'A website concept by Anuar. The store, products and prices are examples. Not medical advice.' },
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'ARU skin');
const t = i18n.t;
const L = () => ({ ru: 7, kz: 8, en: 9 })[i18n.lang] || 7;
const byId = Object.fromEntries(P.map((p) => [p[0], p]));
const bag = store('aru-bag');
const F = { step: 'all', skin: 'any' };
const Q = { i: 0, skin: '', care: '', mode: '' };
let city = 'ala';

const bottle = (p) => `<div class="btl btl-${p[6]}" style="--c:${p[5]}"><i></i><span>aru</span></div>`;

// ===== подбор =====
function routine() {
  const pick = (step, pref) => {
    const fit = P.filter((p) => p[1] === step && p[2].includes(Q.skin));
    return fit.find((p) => pref.includes(p[0])) || fit[0] || P.find((p) => p[1] === step);
  };
  const serum = { pores: ['nia'], dull: ['vitc'], dry: ['cica'], red: ['cica'], age: ['ret'] }[Q.care];
  const clean = pick('clean', Q.skin === 'o' || Q.skin === 'c' ? ['foam'] : ['gel']);
  const cream = pick('cream', Q.skin === 'o' ? ['gelC'] : ['rich']);
  const spf = byId.spf;
  const ser = pick('serum', serum);
  const ton = pick('tone', Q.care === 'pores' ? ['tonA'] : ['tonH']);
  // ретинол и кислоты — только вечером; витамин C — утром
  const amSer = ser[0] === 'ret' ? (Q.skin === 'o' ? byId.nia : byId.cica) : ser;
  const pmSer = ser[0] === 'vitc' ? (Q.skin === 's' ? byId.cica : byId.nia) : ser;
  const am = Q.mode === 'min' ? [clean, cream, spf] : [clean, ton, amSer, cream, spf];
  const pm = Q.mode === 'min' ? [clean, pmSer, cream] : [...('dc'.includes(Q.skin) ? [byId.oil] : []), clean, pmSer, cream, byId.mask];
  return { am: uniq(am), pm: uniq(pm) };
}
const uniq = (a) => a.filter((x, i) => a.indexOf(x) === i);
function drawQuiz() {
  const steps = [['skin', Object.entries(t('skin')).filter(([k]) => k !== 'any')], ['care', Object.entries(t('quiz.care'))], ['mode', Object.entries(t('quiz.mode'))]];
  if (Q.i < 3) {
    const [key, opts] = steps[Q.i];
    $('#qwrap').innerHTML = `<div class="qcard">
      <div class="dots">${[0, 1, 2].map((i) => `<i class="${i <= Q.i ? 'on' : ''}"></i>`).join('')}</div>
      <h3>${t('quiz.q')[Q.i]}</h3>
      <div class="qopts">${opts.map(([k, v]) => `<button type="button" data-q="${key}" data-v="${k}">${v}</button>`).join('')}</div>
      ${Q.i ? `<button class="back" type="button" id="qBack">${t('quiz.back')}</button>` : ''}</div>`;
    return;
  }
  const r = routine();
  const all = uniq([...r.am, ...r.pm]);
  const sum = all.reduce((a, p) => a + p[3], 0);
  const col = (h, list) => `<div class="rcol"><h4>${h}</h4><ol>${list.map((p) => `<li>${bottle(p)}<div><small>${t('steps')[p[1]]}</small><b>${p[L()]}</b></div></li>`).join('')}</ol></div>`;
  $('#qwrap').innerHTML = `<div class="qres"><h3>${t('quiz.res')} · ${t('skin')[Q.skin]}, ${t('quiz.care')[Q.care].toLowerCase()}</h3>
    <div class="rcols">${col('☀ ' + t('quiz.am'), r.am)}${col('☾ ' + t('quiz.pm'), r.pm)}</div>
    <div class="ctas"><button class="btn btn-ink" type="button" id="qAdd">${fill(t('quiz.addAll'), { m: money(sum) })}</button><button class="btn btn-line" type="button" id="qAgain">${t('quiz.again')}</button></div></div>`;
}
$('#qwrap').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (b) { Q[b.dataset.q] = b.dataset.v; Q.i++; drawQuiz(); return; }
  if (e.target.closest('#qBack')) { Q.i--; drawQuiz(); return; }
  if (e.target.closest('#qAgain')) { Q.i = 0; drawQuiz(); return; }
  if (e.target.closest('#qAdd')) {
    const r = routine();
    uniq([...r.am, ...r.pm]).forEach((p) => { if (!bag.get()[p[0]]) bag.add(p[0]); });
    bump();
    toast(t('quiz.added'));
    openBag();
  }
});

// ===== каталог =====
const chips = (el, pairs, cur) => (el.innerHTML = pairs.map(([k, v]) => `<button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}">${v}</button>`).join(''));
function drawShop() {
  chips($('#fCat'), [['all', t('steps.all')], ...STEPS.map((s) => [s, t('steps')[s]])], F.step);
  chips($('#fSkin'), [['any', t('skin.any')], ...'docs'.split('').map((s) => [s, t('skin')[s]])], F.skin);
  const l = L();
  $('#prods').innerHTML = P.filter((p) => (F.step === 'all' || p[1] === F.step) && (F.skin === 'any' || p[2].includes(F.skin))).map((p) => `<article class="prod">
    <div class="pv" style="--c:${p[5]}">${bottle(p)}</div>
    <p class="st">${t('steps')[p[1]]} · ${p[4]} ${t('shop.ml')}</p>
    <h3>${p[l]}</h3>
    <p class="act">${t('shop.act')}: ${p[10]}</p>
    <p class="sk">${p[2].split('').map((s) => `<span>${t('skin')[s]}</span>`).join('')}</p>
    <div class="pb"><b>${money(p[3])}</b><button type="button" data-add="${p[0]}">${t('shop.add')}</button></div></article>`).join('');
}
$('#fCat').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { F.step = b.dataset.k; drawShop(); } });
$('#fSkin').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { F.skin = b.dataset.k; drawShop(); } });
$('#prods').addEventListener('click', (e) => { const b = e.target.closest('[data-add]'); if (b) { bag.add(b.dataset.add); bump(); toast(t('bag.added')); } });

// ===== корзина =====
const goods = () => Object.entries(bag.get()).reduce((a, [id, q]) => a + byId[id][3] * q, 0) + ($('#gift').checked ? 1500 : 0);
function bump() {
  $('#bagN').textContent = bag.count();
  $('#bagBtn').classList.toggle('has', bag.count() > 0);
  const s = bag.get();
  const l = L();
  $('#lines').innerHTML = Object.keys(s).length
    ? Object.entries(s).map(([id, q]) => `<li>${bottle(byId[id])}<span>${byId[id][l]}</span><div class="q"><button type="button" data-q="${id}" data-d="-1">−</button><b>${q}</b><button type="button" data-q="${id}" data-d="1">+</button></div><b>${money(byId[id][3] * q)}</b></li>`).join('')
    : `<li class="empty">${t('bag.empty')}</li>`;
  const g = goods();
  const c = CITY.find((x) => x[0] === city);
  const ship = g >= FREE || !g ? 0 : c[4];
  $('#free').innerHTML = `<p>${g >= FREE ? t('bag.freeOk') : fill(t('bag.free'), { m: money(FREE - g) })}</p><div class="bar"><i style="width:${Math.min(100, (g / FREE) * 100)}%"></i></div>`;
  $('#sG').textContent = money(g);
  $('#sS').textContent = ship ? `${money(ship)} · ${fill(t('bag.days'), { d: c[5] })}` : '0 ₸';
  $('#sT').textContent = money(g + ship);
  const cs = $('#city');
  cs.innerHTML = CITY.map((x) => `<option value="${x[0]}">${x[l - 6]}</option>`).join('');
  cs.value = city;
  $('#order button[type=submit]').disabled = !bag.count();
}
$('#lines').addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { bag.set(b.dataset.q, (bag.get()[b.dataset.q] || 0) + +b.dataset.d); bump(); } });
$('#gift').addEventListener('change', bump);
$('#city').addEventListener('change', (e) => { city = e.target.value; bump(); });
$('#order').addEventListener('submit', (e) => {
  e.preventDefault();
  const l = L();
  const c = CITY.find((x) => x[0] === city);
  const msg = [
    t('bag.wa') + ' (демо-сайт)',
    ...Object.entries(bag.get()).map(([id, q]) => `• ${byId[id][l]} × ${q} — ${money(byId[id][3] * q)}`),
    $('#gift').checked ? `• ${t('bag.gift')}` : '',
    `${t('bag.ship')}: ${c[l - 6]} — ${$('#sS').textContent}`,
    `${t('bag.total')}: ${$('#sT').textContent}`,
    `${$('#oName').value}, ${$('#oTel').value}`,
  ].filter(Boolean).join('\n');
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});
const openBag = () => { document.body.classList.add('bag-open'); $('#drawer').setAttribute('aria-hidden', 'false'); };
const closeBag = () => { document.body.classList.remove('bag-open'); $('#drawer').setAttribute('aria-hidden', 'true'); };
$('#bagBtn').addEventListener('click', openBag);
$('#bagClose').addEventListener('click', closeBag);
$('#veil').addEventListener('click', closeBag);
addEventListener('keydown', (e) => e.key === 'Escape' && closeBag());

i18n.on(() => {
  $('#ship').textContent = fill(t('ship'), { m: money(FREE) });
  $('#perks').innerHTML = t('perks').map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join('');
  drawQuiz();
  drawShop();
  bump();
});
i18n.apply();
reveal();
