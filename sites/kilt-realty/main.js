// KILT — концепт уровня «Бизнес»: агентство недвижимости (Астана).
// Каталог с фильтрами (комнаты, район, тип, цена, сортировка) и избранным,
// ипотечный калькулятор по программам, оценка квартиры для продажи. Заявки — в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, toast, store } from '../../shared/kit.js';

const IMG = (f) => `../../media/kilt/${f}.webp`;
const DIST = ['esil', 'alm', 'sary', 'nura', 'bay'];
// [id, ЖК, район, комнат, м², этаж/этажей, цена млн ₸, тип: new/sec, фото, метки]
const A = [
  [1, 'Highvill', 'esil', 2, 68, '9/21', 52, 'sec', 'living', ['reno', 'park']],
  [2, 'Nura Park', 'nura', 1, 41, '5/12', 24.5, 'new', 'kitchen', ['instal']],
  [3, 'Green Quarter', 'esil', 3, 96, '14/22', 78, 'sec', 'bedroom', ['reno', 'view']],
  [4, 'Arnau', 'alm', 2, 58, '3/9', 29.9, 'sec', 'living', ['school']],
  [5, 'Sezim Qala', 'nura', 2, 63, '7/16', 33, 'new', 'kitchen', ['instal', 'otbasy']],
  [6, 'Expo Boulevard', 'esil', 1, 39, '11/20', 31, 'sec', 'bedroom', ['reno', 'view']],
  [7, 'Saryarka Plaza', 'sary', 3, 84, '6/12', 41, 'sec', 'living', ['school', 'park']],
  [8, 'Tumar', 'bay', 2, 55, '2/9', 23.8, 'new', 'kitchen', ['otbasy']],
  [9, 'Riviera', 'esil', 4, 142, '16/18', 118, 'sec', 'living', ['reno', 'view', 'park']],
  [10, 'Keremet', 'alm', 1, 36, '8/10', 19.5, 'new', 'bedroom', ['instal', 'otbasy']],
  [11, 'Baiterek Residence', 'esil', 2, 74, '12/24', 61, 'new', 'kitchen', ['view']],
  [12, 'Ak Bulak', 'sary', 2, 52, '4/9', 25.5, 'sec', 'bedroom', ['school']],
];
// программы: [id, ставка %, мин. взнос %, макс. срок]
const P = [['otb', 7, 20, 25], ['dep', 5, 50, 25], ['mkt', 17.5, 20, 25]];
const PPM = { esil: 720, alm: 470, sary: 430, nura: 560, bay: 400 }; // тыс ₸ за м², пример

const dict = {
  ru: {
    meta: { title: 'KILT — квартиры в Астане' },
    nav: { catalog: 'Квартиры', mortgage: 'Ипотека', sell: 'Продать' },
    hero: { over: 'Агентство недвижимости · Астана', t: 'Ключи от квартиры, <em>где вам будет хорошо</em>', find: 'Показать квартиры' },
    dist: { esil: 'Есиль', alm: 'Алматы', sary: 'Сарыарка', nura: 'Нура', bay: 'Байконур', any: 'Все районы' },
    types: { any: 'Новостройки и вторичка', new: 'Новостройки', sec: 'Вторичка' },
    tags: { reno: 'с ремонтом', park: 'паркинг', view: 'вид на город', instal: 'рассрочка', otbasy: 'под 7-20-25', school: 'школа рядом' },
    sort: { cheap: 'Сначала дешевле', exp: 'Сначала дороже', area: 'По площади', ppm: 'Цена за м²' },
    cat: {
      k: 'Каталог',
      t: 'Квартиры, которые <em>мы проверили</em>',
      max: 'До',
      mln: 'млн ₸',
      rooms: { 1: '1-комн.', 2: '2-комн.', 3: '3-комн.', 4: '4+', any: 'Все' },
      n: 'Найдено: {n}',
      floor: 'этаж',
      m2: 'м²',
      per: '{p} тыс ₸/м²',
      show: 'Записаться на просмотр',
      calc: 'Ипотека',
      empty: 'Ничего не нашли — ослабьте фильтры.',
      favOnly: 'Показаны избранные · показать все',
    },
    mort: {
      k: 'Ипотека',
      t: 'Сколько платить <em>в месяц</em>',
      progs: { otb: 'Отбасы 7-20-25', dep: 'Депозит Отбасы', mkt: 'Рыночная' },
      price: 'Цена квартиры:',
      down: 'Первый взнос:',
      term: 'Срок:',
      years: 'лет',
      monthly: 'Платёж в месяц',
      loan: 'Сумма займа',
      over: 'Переплата',
      rate: 'Ставка',
      need: 'Нужен доход от',
      note: 'Расчёт примерный. Условия программ меняются — актуальные проверим за вас бесплатно.',
      go: 'Подобрать квартиру под этот бюджет',
      minDown: 'по программе взнос от {m}%',
    },
    sell: {
      k: 'Продать',
      t: 'Сколько стоит <em>ваша квартира</em>?',
      area: 'Площадь, м²',
      states: { reno: 'Свежий ремонт', ok: 'Жилое состояние', bad: 'Нужен ремонт' },
      est: 'Ориентировочно',
      tel: 'Телефон для точной оценки',
      go: 'Получить точную оценку',
    },
    wa: { view: 'Здравствуйте! Хочу посмотреть квартиру', mort: 'Здравствуйте! Подберите квартиру по ипотеке', sell: 'Здравствуйте! Хочу продать квартиру' },
    faved: 'Добавлено в избранное',
    foot: { addr: 'Астана · пн–сб 9:00–20:00 · сопровождение сделки под ключ', note: 'Концепт сайта от Ануара. Объекты, цены и фото — для примера.' },
  },
  kz: {
    meta: { title: 'KILT — Астанадағы пәтерлер' },
    nav: { catalog: 'Пәтерлер', mortgage: 'Ипотека', sell: 'Сату' },
    hero: { over: 'Жылжымайтын мүлік агенттігі · Астана', t: '<em>Өзіңізге жайлы</em> пәтердің кілті', find: 'Пәтерлерді көрсету' },
    dist: { esil: 'Есіл', alm: 'Алматы', sary: 'Сарыарқа', nura: 'Нұра', bay: 'Байқоңыр', any: 'Барлық аудан' },
    types: { any: 'Жаңа және қайталама', new: 'Жаңа үйлер', sec: 'Қайталама' },
    tags: { reno: 'жөндеуімен', park: 'паркинг', view: 'қалаға көрініс', instal: 'бөліп төлеу', otbasy: '7-20-25 бойынша', school: 'мектеп жақын' },
    sort: { cheap: 'Алдымен арзаны', exp: 'Алдымен қымбаты', area: 'Ауданы бойынша', ppm: 'м² бағасы' },
    cat: {
      k: 'Каталог',
      t: '<em>Біз тексерген</em> пәтерлер',
      max: 'Дейін',
      mln: 'млн ₸',
      rooms: { 1: '1 бөлмелі', 2: '2 бөлмелі', 3: '3 бөлмелі', 4: '4+', any: 'Барлығы' },
      n: 'Табылды: {n}',
      floor: 'қабат',
      m2: 'м²',
      per: '{p} мың ₸/м²',
      show: 'Көруге жазылу',
      calc: 'Ипотека',
      empty: 'Ештеңе табылмады — сүзгілерді жеңілдетіңіз.',
      favOnly: 'Таңдаулылар көрсетілген · барлығын көрсету',
    },
    mort: {
      k: 'Ипотека',
      t: '<em>Айына</em> қанша төлеу керек',
      progs: { otb: 'Отбасы 7-20-25', dep: 'Отбасы депозиті', mkt: 'Нарықтық' },
      price: 'Пәтер бағасы:',
      down: 'Алғашқы жарна:',
      term: 'Мерзімі:',
      years: 'жыл',
      monthly: 'Айлық төлем',
      loan: 'Қарыз сомасы',
      over: 'Артық төлем',
      rate: 'Мөлшерлеме',
      need: 'Табыс кемінде',
      note: 'Есеп шамамен. Бағдарлама шарттары өзгереді — өзектісін тегін тексереміз.',
      go: 'Осы бюджетке пәтер іріктеу',
      minDown: 'бағдарлама бойынша жарна {m}%-дан',
    },
    sell: {
      k: 'Сату',
      t: '<em>Пәтеріңіз</em> қанша тұрады?',
      area: 'Ауданы, м²',
      states: { reno: 'Жаңа жөндеу', ok: 'Тұруға жарамды', bad: 'Жөндеу керек' },
      est: 'Шамамен',
      tel: 'Нақты бағалау үшін телефон',
      go: 'Нақты бағалау алу',
    },
    wa: { view: 'Сәлеметсіз бе! Пәтерді көргім келеді', mort: 'Сәлеметсіз бе! Ипотекамен пәтер іріктеп беріңіз', sell: 'Сәлеметсіз бе! Пәтерімді сатқым келеді' },
    faved: 'Таңдаулыларға қосылды',
    foot: { addr: 'Астана · дс–сб 9:00–20:00 · мәмілені толық сүйемелдеу', note: 'Ануардың сайт концепті. Нысандар, баға және фото — мысал үшін.' },
  },
  en: {
    meta: { title: 'KILT — apartments in Astana' },
    nav: { catalog: 'Apartments', mortgage: 'Mortgage', sell: 'Sell' },
    hero: { over: 'Real estate agency · Astana', t: 'Keys to a home <em>you’ll love</em>', find: 'Show apartments' },
    dist: { esil: 'Esil', alm: 'Almaty', sary: 'Saryarka', nura: 'Nura', bay: 'Baikonur', any: 'All districts' },
    types: { any: 'New builds & resale', new: 'New builds', sec: 'Resale' },
    tags: { reno: 'renovated', park: 'parking', view: 'city view', instal: 'instalments', otbasy: '7-20-25 eligible', school: 'school nearby' },
    sort: { cheap: 'Cheapest first', exp: 'Most expensive', area: 'By area', ppm: 'Price per m²' },
    cat: {
      k: 'Catalogue',
      t: 'Apartments <em>we have checked</em>',
      max: 'Up to',
      mln: 'mln ₸',
      rooms: { 1: '1-bed', 2: '2-bed', 3: '3-bed', 4: '4+', any: 'All' },
      n: 'Found: {n}',
      floor: 'floor',
      m2: 'm²',
      per: '{p}k ₸/m²',
      show: 'Book a viewing',
      calc: 'Mortgage',
      empty: 'Nothing found — loosen the filters.',
      favOnly: 'Showing favourites · show all',
    },
    mort: {
      k: 'Mortgage',
      t: 'Your <em>monthly</em> payment',
      progs: { otb: 'Otbasy 7-20-25', dep: 'Otbasy deposit', mkt: 'Market rate' },
      price: 'Apartment price:',
      down: 'Down payment:',
      term: 'Term:',
      years: 'years',
      monthly: 'Monthly payment',
      loan: 'Loan amount',
      over: 'Total interest',
      rate: 'Rate',
      need: 'Income needed from',
      note: 'An estimate. Programme terms change — we check the current ones for free.',
      go: 'Find an apartment for this budget',
      minDown: 'programme requires {m}% down',
    },
    sell: {
      k: 'Sell',
      t: 'What is <em>your apartment</em> worth?',
      area: 'Area, m²',
      states: { reno: 'Freshly renovated', ok: 'Liveable', bad: 'Needs renovation' },
      est: 'Approximately',
      tel: 'Phone for an exact valuation',
      go: 'Get an exact valuation',
    },
    wa: { view: 'Hello! I’d like to view an apartment', mort: 'Hello! Please find me an apartment with a mortgage', sell: 'Hello! I’d like to sell my apartment' },
    faved: 'Added to favourites',
    foot: { addr: 'Astana · Mon–Sat 9:00–20:00 · full deal support', note: 'A website concept by Anuar. Listings, prices and photos are examples.' },
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'KILT');
const t = i18n.t;
const fav = store('kilt-fav');
const F = { rooms: 'any', dist: 'any', type: 'any', max: 120, sort: 'cheap', fav: false };
let prog = 'otb';
const mln = (x) => `${String(+x.toFixed(1)).replace('.', ',')} ${t('cat.mln')}`;
const opts = (el, pairs, cur) => { el.innerHTML = pairs.map(([k, v]) => `<option value="${k}">${v}</option>`).join(''); el.value = cur; };
const seg = (el, pairs, cur) => (el.innerHTML = pairs.map(([k, v]) => `<button type="button" data-k="${k}" class="${String(k) === String(cur) ? 'on' : ''}">${v}</button>`).join(''));

function drawFilters() {
  const rooms = ['any', 1, 2, 3, 4].map((k) => [k, t('cat.rooms')[k]]);
  seg($('#fRooms'), rooms, F.rooms);
  seg($('#qsRooms'), rooms.slice(1), F.rooms);
  const d = [['any', t('dist.any')], ...DIST.map((k) => [k, t('dist')[k]])];
  opts($('#fDist'), d, F.dist);
  opts($('#qsDist'), d, F.dist);
  opts($('#fType'), Object.entries(t('types')), F.type);
  opts($('#fSort'), Object.entries(t('sort')), F.sort);
  $('#fMaxV').textContent = mln(F.max);
}
function drawList() {
  const l = A.filter((a) => (F.rooms === 'any' || (F.rooms == 4 ? a[3] >= 4 : a[3] == F.rooms))
    && (F.dist === 'any' || a[2] === F.dist) && (F.type === 'any' || a[7] === F.type) && a[6] <= F.max && (!F.fav || fav.get()[a[0]]));
  const key = { cheap: (a) => a[6], exp: (a) => -a[6], area: (a) => -a[4], ppm: (a) => a[6] / a[4] }[F.sort];
  l.sort((x, y) => key(x) - key(y));
  $('#count').innerHTML = F.fav ? `<button type="button" id="favAll">${t('cat.favOnly')}</button>` : fill(t('cat.n'), { n: l.length });
  $('#list').innerHTML = l.length ? l.map((a) => {
    const on = fav.get()[a[0]];
    return `<article class="flat">
      <figure><img src="${IMG(a[8])}" alt="" loading="lazy" /><span class="type">${t('types')[a[7]]}</span>
        <button class="heart ${on ? 'on' : ''}" type="button" data-f="${a[0]}" aria-label="favorite">♥</button></figure>
      <div class="flat-b">
        <p class="price">${mln(a[6])}</p>
        <p class="per">${fill(t('cat.per'), { p: Math.round((a[6] * 1000) / a[4]) })}</p>
        <h3>${t('cat.rooms')[Math.min(a[3], 4)]} · ${a[4]} ${t('cat.m2')} · ${a[5]} ${t('cat.floor')}</h3>
        <p class="where">${a[1]} · ${t('dist')[a[2]]}</p>
        <ul class="tags">${a[9].map((g) => `<li>${t('tags')[g]}</li>`).join('')}</ul>
        <div class="flat-a"><button class="btn btn-dark" type="button" data-v="${a[0]}">${t('cat.show')}</button><button class="btn btn-line" type="button" data-m="${a[0]}">${t('cat.calc')}</button></div>
      </div></article>`;
  }).join('') : `<p class="empty">${t('cat.empty')}</p>`;
  $('#favN').textContent = Object.keys(fav.get()).length;
}
const findA = (id) => A.find((a) => a[0] == id);
$('#fRooms').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { F.rooms = b.dataset.k; drawFilters(); drawList(); } });
$('#qsRooms').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { F.rooms = b.dataset.k; drawFilters(); } });
$('#fDist').addEventListener('change', (e) => { F.dist = e.target.value; drawList(); });
$('#qsDist').addEventListener('change', (e) => { F.dist = e.target.value; });
$('#fType').addEventListener('change', (e) => { F.type = e.target.value; drawList(); });
$('#fSort').addEventListener('change', (e) => { F.sort = e.target.value; drawList(); });
$('#fMax').addEventListener('input', (e) => { F.max = +e.target.value; $('#fMaxV').textContent = mln(F.max); drawList(); });
$('#qs').addEventListener('submit', (e) => { e.preventDefault(); F.fav = false; drawFilters(); drawList(); $('#catalog').scrollIntoView({ behavior: 'smooth' }); });
$('#favBtn').addEventListener('click', () => { F.fav = true; drawList(); $('#catalog').scrollIntoView({ behavior: 'smooth' }); });
$('#catalog').addEventListener('click', (e) => {
  if (e.target.closest('#favAll')) { F.fav = false; drawList(); return; }
  const f = e.target.closest('[data-f]');
  if (f) { const id = f.dataset.f; const was = fav.get()[id]; fav.set(id, was ? 0 : 1); if (!was) toast(t('faved')); drawList(); return; }
  const v = e.target.closest('[data-v]');
  if (v) { const a = findA(v.dataset.v); send(`${t('wa.view')} (демо-сайт)\n${a[1]}, ${t('dist')[a[2]]} · ${t('cat.rooms')[Math.min(a[3], 4)]}, ${a[4]} ${t('cat.m2')} · ${mln(a[6])}`); return; }
  const m = e.target.closest('[data-m]');
  if (m) { $('#mPrice').value = Math.round(findA(m.dataset.m)[6]); drawMort(); $('#mortgage').scrollIntoView({ behavior: 'smooth' }); }
});
const send = (msg) => window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');

// ===== ипотека (аннуитет) =====
function drawMort() {
  const p = P.find((x) => x[0] === prog);
  seg($('#prog'), P.map((x) => [x[0], `${t('mort.progs')[x[0]]} · ${String(x[1]).replace('.', ',')}%`]), prog);
  if (+$('#mDown').value < p[2]) $('#mDown').value = p[2];
  const price = +$('#mPrice').value * 1e6;
  const dp = +$('#mDown').value;
  const yrs = +$('#mTerm').value;
  $('#mPriceV').textContent = mln(+$('#mPrice').value);
  $('#mDownV').textContent = `${dp}% · ${money(price * dp / 100)}`;
  $('#mTermV').textContent = `${yrs} ${t('mort.years')}`;
  const loan = price * (1 - dp / 100);
  const r = p[1] / 100 / 12, n = yrs * 12;
  const pay = loan * (r / (1 - (1 + r) ** -n));
  $('#mOut').innerHTML = `<p class="k">${t('mort.monthly')}</p><p class="big">${money(pay)}</p>
    <ul><li><span>${t('mort.loan')}</span><b>${money(loan)}</b></li>
    <li><span>${t('mort.over')}</span><b>${money(pay * n - loan)}</b></li>
    <li><span>${t('mort.rate')}</span><b>${String(p[1]).replace('.', ',')}% · ${fill(t('mort.minDown'), { m: p[2] })}</b></li>
    <li><span>${t('mort.need')}</span><b>${money(pay / 0.5)}</b></li></ul>
    <p class="muted">${t('mort.note')}</p>
    <button class="btn btn-gold wide" type="button" id="mGo">${t('mort.go')}</button>`;
}
$('#prog').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { prog = b.dataset.k; drawMort(); } });
['#mPrice', '#mDown', '#mTerm'].forEach((s) => $(s).addEventListener('input', drawMort));
$('#mOut').addEventListener('click', (e) => {
  if (e.target.closest('#mGo')) send(`${t('wa.mort')} (демо-сайт)\n${t('mort.progs')[prog]} · ${$('#mPriceV').textContent} · ${$('#mDownV').textContent} · ${$('#mTermV').textContent}`);
});

// ===== оценка =====
const K = { reno: 1.1, ok: 1, bad: 0.86 };
function drawSell() {
  const d = $('#sDist').value || 'esil';
  opts($('#sDist'), DIST.map((k) => [k, t('dist')[k]]), d);
  opts($('#sState'), Object.entries(t('sell.states')), $('#sState').value || 'ok');
  const v = (+$('#sArea').value || 0) * PPM[d] * 1000 * K[$('#sState').value];
  $('#est').innerHTML = `<span>${t('sell.est')}</span><b>${mln((v * 0.94) / 1e6)} — ${mln((v * 1.06) / 1e6)}</b>`;
}
['#sDist', '#sState', '#sArea'].forEach((s) => $(s).addEventListener('input', drawSell));
$('#sellF').addEventListener('submit', (e) => {
  e.preventDefault();
  send(`${t('wa.sell')} (демо-сайт)\n${t('dist')[$('#sDist').value]} · ${$('#sArea').value} ${t('cat.m2')} · ${t('sell.states')[$('#sState').value]}\n${$('#est b').textContent}\n${$('#sTel').value}`);
});

i18n.on(() => { drawFilters(); drawList(); drawMort(); drawSell(); });
i18n.apply();
reveal();
