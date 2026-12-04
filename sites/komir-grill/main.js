// KÖMIR — концепт уровня «Бизнес»: шашлычная с доставкой (Костанай).
// Меню: шашлык по весу (выбор граммовки), сеты, гарниры, соусы, напитки.
// «Сколько мяса на компанию»: люди × аппетит → кг и готовый набор в корзину.
// Корзина в localStorage, зоны доставки с ценой и минималкой, заказ уходит в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, toast, store } from '../../shared/kit.js';

// [id, кат., RU, KZ, EN, цена, ед.: g — цена за 100 г, pc — за штуку, описание RU, KZ, EN]
const M = [
  ['lamb', 'meat', 'Баранина на рёбрышках', 'Қабырғадағы қой еті', 'Lamb ribs', 1150, 'g', 'Молодой барашек, лук, зира', 'Жас қозы, пияз, зире', 'Young lamb, onion, cumin'],
  ['beef', 'meat', 'Говядина вырезка', 'Сиыр жоны', 'Beef tenderloin', 1250, 'g', 'Маринад на гранатовом соке', 'Анар шырынындағы маринад', 'Pomegranate marinade'],
  ['chick', 'meat', 'Куриное бедро', 'Тауық сирағы', 'Chicken thigh', 690, 'g', 'Йогурт, паприка, чеснок', 'Йогурт, паприка, сарымсақ', 'Yogurt, paprika, garlic'],
  ['wings', 'meat', 'Крылышки на углях', 'Көмірдегі қанаттар', 'Charcoal wings', 590, 'g', 'Острый или медовый маринад', 'Ащы не балды маринад', 'Spicy or honey marinade'],
  ['lula', 'meat', 'Люля-кебаб', 'Люля-кебаб', 'Lula kebab', 1490, 'pc', 'Баранина с курдюком, 200 г', 'Құйрықты қой еті, 200 г', 'Lamb mince, 200 g'],
  ['liver', 'meat', 'Печень в курдюке', 'Құйрықтағы бауыр', 'Liver in lamb fat', 790, 'g', 'Классика казахского мангала', 'Қазақ мангалының классикасы', 'A classic of the grill'],
  ['salmon', 'meat', 'Сёмга на углях', 'Көмірдегі албырт', 'Grilled salmon', 1690, 'g', 'Лимон, розмарин', 'Лимон, розмарин', 'Lemon, rosemary'],
  ['veg', 'meat', 'Овощи на мангале', 'Мангалдағы көкөністер', 'Grilled vegetables', 1890, 'pc', 'Перец, баклажан, томаты, 350 г', 'Бұрыш, баялды, қызанақ, 350 г', 'Peppers, aubergine, tomatoes, 350 g'],
  ['set2', 'sets', 'Сет «На двоих»', '«Екеуге» сеті', 'Set for two', 9900, 'pc', '1 кг: баранина, курица, люля, лаваш, соусы', '1 кг: қой еті, тауық, люля, лаваш, соустар', '1 kg: lamb, chicken, lula, lavash, sauces'],
  ['set5', 'sets', 'Сет «Компания»', '«Компания» сеті', 'Party set', 23900, 'pc', '2,5 кг мяса, овощи, 3 лаваша, 4 соуса', '2,5 кг ет, көкөніс, 3 лаваш, 4 соус', '2.5 kg meat, veg, 3 lavash, 4 sauces'],
  ['set10', 'sets', 'Сет «Той»', '«Той» сеті', 'Feast set', 45900, 'pc', '5 кг мяса, овощи, салаты, лаваш, соусы', '5 кг ет, көкөніс, салат, лаваш, соустар', '5 kg meat, veg, salads, lavash, sauces'],
  ['lavash', 'side', 'Лаваш из тандыра', 'Тандыр лаваш', 'Tandoor lavash', 300, 'pc', 'Горячий', 'Ыстық', 'Hot'],
  ['onion', 'side', 'Маринованный лук', 'Маринадталған пияз', 'Pickled onion', 400, 'pc', 'С сумахом', 'Сумахпен', 'With sumac'],
  ['potato', 'side', 'Картофель по-деревенски', 'Ауылша картоп', 'Country potatoes', 1200, 'pc', '300 г', '300 г', '300 g'],
  ['salad', 'side', 'Салат «Ачичук»', '«Ачичук» салаты', 'Achichuk salad', 1400, 'pc', 'Томаты, лук, перец', 'Қызанақ, пияз, бұрыш', 'Tomato, onion, pepper'],
  ['s-tom', 'sauce', 'Томатный', 'Қызанақ', 'Tomato', 350, 'pc', '50 мл', '50 мл', '50 ml'],
  ['s-gar', 'sauce', 'Чесночный', 'Сарымсақ', 'Garlic', 350, 'pc', '50 мл', '50 мл', '50 ml'],
  ['s-hot', 'sauce', 'Аджика острая', 'Ащы аджика', 'Hot adjika', 350, 'pc', '50 мл', '50 мл', '50 ml'],
  ['ayran', 'drink', 'Айран домашний', 'Үй айраны', 'Homemade ayran', 700, 'pc', '0,5 л', '0,5 л', '0.5 l'],
  ['mors', 'drink', 'Морс облепиховый', 'Шырғанақ морсы', 'Sea buckthorn mors', 1200, 'pc', '1 л', '1 л', '1 l'],
  ['tea', 'drink', 'Чай с чабрецом', 'Жебіршөп шайы', 'Thyme tea', 900, 'pc', 'Чайник 0,8 л', 'Шәйнек 0,8 л', 'Pot 0.8 l'],
];
const W = [200, 300, 500, 1000]; // граммовки
// [id, RU, KZ, EN, доставка ₸, минималка ₸, минуты]
const Z = [
  ['c', 'Центр', 'Орталық', 'Centre', 0, 5000, '40–60'],
  ['n', 'Наурызбай, Кунай', 'Наурызбай, Құнай', 'Nauryzbay, Kunay', 800, 7000, '50–70'],
  ['k', 'КЖБИ, Аэропорт', 'КЖБИ, Әуежай', 'KZhBI, Airport', 1200, 9000, '60–80'],
  ['t', 'Тобыл, Заречный', 'Тобыл, Заречный', 'Tobyl, Zarechny', 2000, 12000, '70–90'],
];

const dict = {
  ru: {
    meta: { title: 'KÖMIR — шашлык на углях с доставкой' },
    nav: { sub: 'шашлык на углях', menu: 'Меню', calc: 'На компанию', delivery: 'Доставка' },
    hero: {
      over: 'Костанай · доставка с 11:00 до 23:00',
      t: 'Шашлык, который <em>пахнет дымом</em>',
      p: 'Жарим на берёзовом угле при заказе, не заранее. Привозим горячим в термосумке за 40–90 минут.',
      cta: 'Выбрать шашлык',
      cta2: 'Сколько брать на компанию?',
      facts: [['на углях', 'не на газу и не в духовке'], ['от 40 мин', 'по центру'], ['0 ₸', 'доставка по центру']],
    },
    menu: { k: 'Меню', t: 'Шашлык <em>по весу</em> — берите сколько нужно', add: 'В корзину', per: 'за 100 г', g: 'г', kg: 'кг' },
    cats: { meat: 'Шашлык', sets: 'Сеты', side: 'Гарниры', sauce: 'Соусы', drink: 'Напитки' },
    calc: {
      k: 'Калькулятор',
      t: 'Сколько мяса <em>на компанию</em>?',
      p: 'Укажите, сколько вас и как едите — посчитаем вес и соберём набор.',
      people: 'Человек:',
      app: [['light', 'Перекус'], ['norm', 'Обычно'], ['hungry', 'Голодные']],
      mixes: [['mix', 'Ассорти'], ['lamb', 'Баранина'], ['chick', 'Курица']],
      need: 'Нужно мяса',
      plus: 'К нему',
      sides: '{l} лаваша · {o} лука · {s} соусов',
      total: 'Примерно',
      add: 'Добавить набор в корзину',
      added: 'Набор в корзине',
    },
    del: {
      k: 'Доставка',
      t: 'Зоны и <em>время</em>',
      free: 'бесплатно',
      min: 'заказ от {m}',
      time: '{t} мин',
      steps: [['Заказ', 'В корзине или в WhatsApp'], ['Жарим', 'Ставим на угли сразу после звонка'], ['Везём', 'В термосумке, горячим'], ['Оплата', 'Kaspi, наличными или картой курьеру']],
    },
    cart: {
      btn: 'Корзина',
      title: 'Ваш заказ',
      empty: 'Пока пусто — выберите шашлык в меню.',
      addr: 'Улица, дом, квартира',
      phone: 'Телефон',
      asap: 'Как можно скорее',
      at: 'К {t}',
      food: 'Еда',
      del: 'Доставка',
      total: 'Итого',
      min: 'До минимального заказа в этой зоне не хватает {m}.',
      send: 'Отправить заказ в WhatsApp',
      added: 'Добавлено в корзину',
      wa: 'Здравствуйте! Заказ KÖMIR',
      waAddr: 'Адрес',
      waPhone: 'Телефон',
      waWhen: 'Время',
    },
    foot: { addr: 'Костанай · ежедневно 11:00–23:00 · самовывоз со скидкой 10%', note: 'Концепт сайта от Ануара. Бренд, цены и фото — для примера.' },
  },
  kz: {
    meta: { title: 'KÖMIR — көмірдегі кәуап, жеткізумен' },
    nav: { sub: 'көмірдегі кәуап', menu: 'Мәзір', calc: 'Компанияға', delivery: 'Жеткізу' },
    hero: {
      over: 'Қостанай · жеткізу 11:00-ден 23:00-ге дейін',
      t: 'Түтін <em>иісі аңқыған</em> кәуап',
      p: 'Қайың көмірінде тапсырыс түскенде пісіреміз, алдын ала емес. Термосөмкемен 40–90 минутта ыстықтай жеткіземіз.',
      cta: 'Кәуап таңдау',
      cta2: 'Компанияға қанша алу керек?',
      facts: [['көмірде', 'газда да, пеште де емес'], ['40 минуттан', 'орталық бойынша'], ['0 ₸', 'орталыққа жеткізу']],
    },
    menu: { k: 'Мәзір', t: 'Кәуап <em>салмақпен</em> — керегінше алыңыз', add: 'Себетке', per: '100 г үшін', g: 'г', kg: 'кг' },
    cats: { meat: 'Кәуап', sets: 'Сеттер', side: 'Гарнирлер', sauce: 'Соустар', drink: 'Сусындар' },
    calc: {
      k: 'Калькулятор',
      t: 'Компанияға <em>қанша ет</em>?',
      p: 'Қанша адамсыздар және қалай жейсіздер — салмағын есептеп, жиынтық жинаймыз.',
      people: 'Адам саны:',
      app: [['light', 'Жеңіл'], ['norm', 'Қалыпты'], ['hungry', 'Аш']],
      mixes: [['mix', 'Ассорти'], ['lamb', 'Қой еті'], ['chick', 'Тауық']],
      need: 'Ет керек',
      plus: 'Қосымша',
      sides: '{l} лаваш · {o} пияз · {s} соус',
      total: 'Шамамен',
      add: 'Жиынтықты себетке қосу',
      added: 'Жиынтық себетте',
    },
    del: {
      k: 'Жеткізу',
      t: 'Аймақтар және <em>уақыт</em>',
      free: 'тегін',
      min: '{m} бастап',
      time: '{t} мин',
      steps: [['Тапсырыс', 'Себетте не WhatsApp-та'], ['Пісіреміз', 'Қоңыраудан кейін бірден көмірге'], ['Жеткіземіз', 'Термосөмкемен, ыстықтай'], ['Төлем', 'Kaspi, қолма-қол не картамен']],
    },
    cart: {
      btn: 'Себет',
      title: 'Тапсырысыңыз',
      empty: 'Әзірге бос — мәзірден кәуап таңдаңыз.',
      addr: 'Көше, үй, пәтер',
      phone: 'Телефон',
      asap: 'Мүмкіндігінше тез',
      at: '{t}-ге',
      food: 'Тағам',
      del: 'Жеткізу',
      total: 'Барлығы',
      min: 'Бұл аймақтағы ең аз тапсырысқа {m} жетпейді.',
      send: 'Тапсырысты WhatsApp-қа жіберу',
      added: 'Себетке қосылды',
      wa: 'Сәлеметсіз бе! KÖMIR тапсырысы',
      waAddr: 'Мекенжай',
      waPhone: 'Телефон',
      waWhen: 'Уақыт',
    },
    foot: { addr: 'Қостанай · күн сайын 11:00–23:00 · өзі алып кетсе 10% жеңілдік', note: 'Ануардың сайт концепті. Бренд, баға және фото — мысал үшін.' },
  },
  en: {
    meta: { title: 'KÖMIR — charcoal shashlik delivered' },
    nav: { sub: 'charcoal shashlik', menu: 'Menu', calc: 'For a group', delivery: 'Delivery' },
    hero: {
      over: 'Kostanay · delivery 11:00–23:00',
      t: 'Shashlik that <em>smells of smoke</em>',
      p: 'Grilled over birch charcoal when you order, never in advance. Delivered hot in a thermal bag in 40–90 minutes.',
      cta: 'Pick your shashlik',
      cta2: 'How much for a group?',
      facts: [['charcoal', 'no gas, no oven'], ['from 40 min', 'in the centre'], ['0 ₸', 'delivery in the centre']],
    },
    menu: { k: 'Menu', t: 'Shashlik <em>by weight</em> — take as much as you need', add: 'Add', per: 'per 100 g', g: 'g', kg: 'kg' },
    cats: { meat: 'Shashlik', sets: 'Sets', side: 'Sides', sauce: 'Sauces', drink: 'Drinks' },
    calc: {
      k: 'Calculator',
      t: 'How much meat <em>for a group</em>?',
      p: 'Tell us how many and how hungry — we work out the weight and build a set.',
      people: 'People:',
      app: [['light', 'Snack'], ['norm', 'Normal'], ['hungry', 'Hungry']],
      mixes: [['mix', 'Mixed'], ['lamb', 'Lamb'], ['chick', 'Chicken']],
      need: 'Meat needed',
      plus: 'Plus',
      sides: '{l} lavash · {o} onion · {s} sauces',
      total: 'About',
      add: 'Add the set to cart',
      added: 'Set added',
    },
    del: {
      k: 'Delivery',
      t: 'Zones and <em>timing</em>',
      free: 'free',
      min: 'min. order {m}',
      time: '{t} min',
      steps: [['Order', 'In the cart or on WhatsApp'], ['We grill', 'On the coals right after your call'], ['We deliver', 'Hot, in a thermal bag'], ['Pay', 'Kaspi, cash or card to the courier']],
    },
    cart: {
      btn: 'Cart',
      title: 'Your order',
      empty: 'Empty for now — pick something from the menu.',
      addr: 'Street, building, flat',
      phone: 'Phone',
      asap: 'As soon as possible',
      at: 'By {t}',
      food: 'Food',
      del: 'Delivery',
      total: 'Total',
      min: 'You need {m} more for the minimum order in this zone.',
      send: 'Send order via WhatsApp',
      added: 'Added to cart',
      wa: 'Hello! KÖMIR order',
      waAddr: 'Address',
      waPhone: 'Phone',
      waWhen: 'Time',
    },
    foot: { addr: 'Kostanay · daily 11:00–23:00 · 10% off for pickup', note: 'A website concept by Anuar. Brand, prices and photos are examples.' },
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'KÖMIR');
const t = i18n.t;
const L = () => ({ ru: 2, kz: 3, en: 4 })[i18n.lang] || 2;
const byId = Object.fromEntries(M.map((m) => [m[0], m]));
const cart = store('komir-cart'); // ключ: id или id@граммы
let cat = 'meat';
let zone = 'c';
const wsel = {}; // выбранная граммовка по id
let ppl = 6, app = 'norm', mix = 'mix';

const wt = (g) => (g >= 1000 ? `${g / 1000} ${t('menu.kg')}` : `${g} ${t('menu.g')}`);
const linePrice = (key) => {
  const [id, g] = key.split('@');
  const m = byId[id];
  return m[6] === 'g' ? (m[5] * +g) / 100 : m[5];
};
const lineName = (key) => {
  const [id, g] = key.split('@');
  return byId[id][L()] + (g ? ` · ${wt(+g)}` : '');
};

function drawFacts() {
  $('#facts').innerHTML = t('hero.facts').map(([b, s]) => `<li><b>${b}</b><span>${s}</span></li>`).join('');
}
function drawTabs() {
  $('#tabs').innerHTML = Object.entries(t('cats')).map(([k, v]) => `<button type="button" data-c="${k}" class="${k === cat ? 'on' : ''}">${v}</button>`).join('');
}
function drawGrid() {
  const l = L();
  $('#grid').innerHTML = M.filter((m) => m[1] === cat).map((m) => {
    const byW = m[6] === 'g';
    const g = wsel[m[0]] || 300;
    return `<article class="item">
      <h3>${m[l]}</h3><p>${m[l + 5]}</p>
      ${byW ? `<div class="wts">${W.map((w) => `<button type="button" data-w="${w}" data-id="${m[0]}" class="${w === g ? 'on' : ''}">${wt(w)}</button>`).join('')}</div>` : ''}
      <div class="item-b">
        <span class="pr">${money(byW ? (m[5] * g) / 100 : m[5])}${byW ? `<small>${money(m[5])} ${t('menu.per')}</small>` : ''}</span>
        <button class="add" type="button" data-add="${m[0]}">+ ${t('menu.add')}</button>
      </div>
    </article>`;
  }).join('');
}

$('#tabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  cat = b.dataset.c;
  drawTabs();
  drawGrid();
});
$('#grid').addEventListener('click', (e) => {
  const w = e.target.closest('[data-w]');
  if (w) { wsel[w.dataset.id] = +w.dataset.w; drawGrid(); return; }
  const a = e.target.closest('[data-add]');
  if (!a) return;
  const m = byId[a.dataset.add];
  cart.add(m[6] === 'g' ? `${m[0]}@${wsel[m[0]] || 300}` : m[0]);
  bump();
  toast(t('cart.added'));
});

// ===== калькулятор на компанию =====
const PER = { light: 250, norm: 350, hungry: 450 }; // г сырого веса на человека
const MIXES = { mix: [['lamb', 0.4], ['chick', 0.35], ['beef', 0.25]], lamb: [['lamb', 0.7], ['liver', 0.3]], chick: [['chick', 0.65], ['wings', 0.35]] };
const round100 = (g) => Math.max(200, Math.round(g / 100) * 100);
function plan() {
  const total = ppl * PER[app];
  const meat = MIXES[mix].map(([id, k]) => [id, round100(total * k)]);
  const lav = Math.ceil(ppl / 2), on = Math.ceil(ppl / 3), sc = Math.ceil(ppl / 2);
  const sum = meat.reduce((a, [id, g]) => a + (byId[id][5] * g) / 100, 0) + lav * 300 + on * 400 + sc * 350;
  return { total, meat, lav, on, sc, sum };
}
const seg = (el, items, cur) => (el.innerHTML = items.map(([k, v]) => `<button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}">${v}</button>`).join(''));
function drawCalc() {
  $('#pplN').textContent = ppl;
  seg($('#appetite'), t('calc.app'), app);
  seg($('#mix'), t('calc.mixes'), mix);
  const p = plan();
  $('#calcOut').innerHTML = `<p class="k">${t('calc.need')}</p>
    <p class="big">${(p.meat.reduce((a, [, g]) => a + g, 0) / 1000).toFixed(1).replace('.', ',')} ${t('menu.kg')}</p>
    <ul>${p.meat.map(([id, g]) => `<li><span>${byId[id][L()]}</span><b>${wt(g)}</b></li>`).join('')}</ul>
    <p class="k">${t('calc.plus')}</p>
    <p>${fill(t('calc.sides'), { l: p.lav, o: p.on, s: p.sc })}</p>
    <p class="tot">${t('calc.total')} <b>${money(p.sum)}</b></p>
    <button class="btn btn-fire wide" type="button" id="calcAdd">${t('calc.add')}</button>`;
}
$('#ppl').addEventListener('input', (e) => { ppl = +e.target.value; drawCalc(); });
$('#appetite').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { app = b.dataset.k; drawCalc(); } });
$('#mix').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { mix = b.dataset.k; drawCalc(); } });
$('#calcOut').addEventListener('click', (e) => {
  if (!e.target.closest('#calcAdd')) return;
  const p = plan();
  p.meat.forEach(([id, g]) => cart.add(`${id}@${g}`));
  cart.add('lavash', p.lav);
  cart.add('onion', p.on);
  ['s-tom', 's-gar', 's-hot'].forEach((s, i) => cart.add(s, Math.floor(p.sc / 3) + (i < p.sc % 3 ? 1 : 0)));
  bump();
  toast(t('calc.added'));
  openCart();
});

// ===== доставка =====
function drawZones() {
  const l = L() - 1;
  $('#zones').innerHTML = Z.map((z) => `<div class="zone"><h3>${z[l]}</h3>
    <p class="zp">${z[4] ? money(z[4]) : t('del.free')}</p>
    <p>${fill(t('del.min'), { m: money(z[5]) })} · ${fill(t('del.time'), { t: z[6] })}</p></div>`).join('');
  $('#steps').innerHTML = t('del.steps').map(([h, p], i) => `<div class="step"><span>0${i + 1}</span><h4>${h}</h4><p>${p}</p></div>`).join('');
}

// ===== корзина =====
function bump() {
  $('#cartN').textContent = cart.count();
  $('#cartBtn').classList.toggle('has', cart.count() > 0);
  drawCart();
}
function slots() {
  const n = az();
  const out = [];
  let h = n.getHours() + 2, m = n.getMinutes() < 30 ? 0 : 30;
  for (let i = 0; i < 16 && h < 23; i++) {
    if (h >= 11) out.push(`${String(h).padStart(2, '0')}:${m ? '30' : '00'}`);
    m ? (h++, (m = 0)) : (m = 30);
  }
  return out;
}
function drawCart() {
  const s = cart.get();
  const keys = Object.keys(s);
  $('#lines').innerHTML = keys.length
    ? keys.map((k) => `<li><span>${lineName(k)}</span><div class="q"><button type="button" data-q="${k}" data-d="-1">−</button><b>${s[k]}</b><button type="button" data-q="${k}" data-d="1">+</button></div><b>${money(linePrice(k) * s[k])}</b></li>`).join('')
    : `<li class="empty">${t('cart.empty')}</li>`;
  const food = keys.reduce((a, k) => a + linePrice(k) * s[k], 0);
  const z = Z.find((x) => x[0] === zone);
  $('#sFood').textContent = money(food);
  $('#sDel').textContent = z[4] ? money(z[4]) : t('del.free');
  $('#sTot').textContent = money(food + z[4]);
  const lack = z[5] - food;
  $('#minNote').textContent = food && lack > 0 ? fill(t('cart.min'), { m: money(lack) }) : '';
  $('#order button[type=submit]').disabled = !food || lack > 0;
  seg($('#zoneSel'), Z.map((x) => [x[0], x[L() - 1]]), zone);
  const w = $('#when');
  const cur = w.value;
  w.innerHTML = `<option value="">${t('cart.asap')}</option>` + slots().map((x) => `<option value="${x}">${fill(t('cart.at'), { t: x })}</option>`).join('');
  w.value = cur;
}
$('#lines').addEventListener('click', (e) => {
  const b = e.target.closest('[data-q]');
  if (!b) return;
  cart.set(b.dataset.q, (cart.get()[b.dataset.q] || 0) + +b.dataset.d);
  bump();
});
$('#zoneSel').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { zone = b.dataset.k; drawCart(); } });
$('#order').addEventListener('submit', (e) => {
  e.preventDefault();
  const s = cart.get();
  const z = Z.find((x) => x[0] === zone);
  const food = Object.keys(s).reduce((a, k) => a + linePrice(k) * s[k], 0);
  const msg = [
    t('cart.wa') + ' (демо-сайт)',
    ...Object.keys(s).map((k) => `• ${lineName(k)} × ${s[k]} — ${money(linePrice(k) * s[k])}`),
    `${t('cart.del')}: ${z[L() - 1]} — ${z[4] ? money(z[4]) : t('del.free')}`,
    `${t('cart.total')}: ${money(food + z[4])}`,
    `${t('cart.waAddr')}: ${$('#addr').value}`,
    `${t('cart.waPhone')}: ${$('#phone').value}`,
    `${t('cart.waWhen')}: ${$('#when').value || t('cart.asap')}`,
  ].join('\n');
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});
const openCart = () => { document.body.classList.add('cart-open'); $('#drawer').setAttribute('aria-hidden', 'false'); };
const closeCart = () => { document.body.classList.remove('cart-open'); $('#drawer').setAttribute('aria-hidden', 'true'); };
$('#cartBtn').addEventListener('click', openCart);
$('#cartClose').addEventListener('click', closeCart);
$('#veil').addEventListener('click', closeCart);
addEventListener('keydown', (e) => e.key === 'Escape' && closeCart());

// искры над углями — несколько CSS-точек, без canvas
$('.embers').innerHTML = Array.from({ length: 18 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${4 + (i % 5)}s;--l:${(i * 0.7) % 5}s"></i>`).join('');

i18n.on(() => { drawFacts(); drawTabs(); drawGrid(); drawCalc(); drawZones(); bump(); });
i18n.apply();
reveal();
