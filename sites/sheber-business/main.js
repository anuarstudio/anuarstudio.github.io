// ШЕБЕР — уровень «Бизнес»: было/стало, калькулятор (вид ремонта, площадь, комнаты, санузлы, доп. работы)
// со сроком и графиком оплаты по этапам, этапы работ, вопросы, запись на бесплатный замер с расчётом в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, nextDays, toast } from '../../shared/kit.js';
import { TYPES, LI } from '../sheber-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const BATH = 350000; // санузел под ключ (работы)
const EXTRA = [['elec', 6000, 'm2'], ['floor', 15000, 'bath'], ['ceil', 4500, 'm2'], ['walls', 120000, 'fix'], ['trash', 0, 'fix']];
const DISTS = ['esil', 'almaty', 'saryarka', 'baikonur', 'nura'];

const T = {
  ru: {
    meta: { title: 'ШЕБЕР — ремонт квартир в Астане' },
    nav: { calc: 'Калькулятор', steps: 'Этапы', zamer: 'Замер', cta: 'Бесплатный замер' },
    hero: { k: 'Ремонт квартир · Астана', h: 'Посчитайте<br/><em>ремонт</em> за минуту', t: 'Стоимость, срок и график оплаты — сразу. Смету фиксируем в договоре после бесплатного замера.', cta: 'Посчитать', cta2: 'Записаться на замер', nums: [['2 года', 'гарантия'], ['5 этапов', 'с фотоотчётом'], ['0 ₸', 'замер']] },
    tape: ['Смета в договоре', 'Оплата по этапам', 'Фото каждый день', 'Вывоз мусора бесплатно'],
    ba: { b: 'Было', a: 'Стало' },
    calc: { h: 'Калькулятор<br/><em>ремонта</em>', type: 'Вид ремонта', area: 'Площадь', rooms: 'Комнат', baths: 'Санузлов', extra: 'Дополнительно', m2: 'м²', works: 'Работы', mat: 'Материалы, примерно', time: 'Срок', weeks: '{n} нед.', pay: 'Оплата по этапам', st: ['Старт и черновые', 'Чистовые', 'Приёмка'], note: 'Расчёт примерный, цены — пример. Материалы покупаем по чекам или вы сами.', go: 'Записаться на замер с этим расчётом', total: 'Итого работы', free: 'бесплатно' },
    ex: { elec: 'Новая электрика', floor: 'Тёплый пол в санузлах', ceil: 'Натяжные потолки', walls: 'Перепланировка', trash: 'Вывоз мусора' },
    steps: { h: 'Как идёт<br/><em>ремонт</em>', s: [['Замер', 'Бесплатно, 30–60 минут, обсуждаем пожелания'], ['Смета и договор', 'Фиксируем цену и сроки — смета не растёт'], ['Черновые работы', 'Демонтаж, электрика, сантехника, стяжка, штукатурка'], ['Чистовые работы', 'Плитка, полы, покраска, двери, потолки'], ['Приёмка', 'Проверяем вместе по чек-листу, убираем за собой']] },
    zamer: { h: 'Бесплатный<br/><em>замер</em>', t: 'Приедем, измерим, обсудим пожелания и через день пришлём смету.', day: 'День', win: 'Время', dist: 'Район', name: 'Имя', namePh: 'Как к вам обращаться', attach: 'Приложить расчёт из калькулятора', send: 'Записаться на замер в WhatsApp', wins: { am: '9–12', md: '12–15', pm: '15–19' }, today: 'Сегодня', tmr: 'Завтра', needW: 'Выберите время', needN: 'Напишите имя', msg: 'Здравствуйте! Хочу бесплатный замер ШЕБЕР.\nКогда: {d}, {w}\nРайон: {r}\n{c}Имя: {n}', calcM: 'Расчёт с сайта: {t} ремонт, {a} м², {rm} комн., {b} санузл.{x} — работы ~{s}, срок ~{w}\n' },
    dist: { esil: 'Есильский', almaty: 'Алматинский', saryarka: 'Сарыаркинский', baikonur: 'Байконурский', nura: 'Нура' },
    faq: [['Смета может вырасти?', 'Нет, если не меняется объём работ. Всё дополнительное — только с вашего согласия.'], ['Как платить?', 'По этапам после приёмки каждого. Предоплата — только на старт.'], ['Можно жить в квартире?', 'На косметическом — да, по комнатам. На капитальном лучше съехать.']],
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    foot: 'ШЕБЕР · концепт сайта ремонта квартир (уровень «Бизнес») · бренд выдуман, фото — Pexels, расчёт и цены — пример',
  },
  kz: {
    meta: { title: 'ШЕБЕР — Астанадағы пәтер жөндеу' },
    nav: { calc: 'Калькулятор', steps: 'Кезеңдер', zamer: 'Өлшеу', cta: 'Тегін өлшеу' },
    hero: { k: 'Пәтер жөндеу · Астана', h: 'Жөндеуді<br/><em>бір минутта</em> есептеңіз', t: 'Құны, мерзімі және төлем кестесі — бірден. Сметаны тегін өлшеуден кейін шартта бекітеміз.', cta: 'Есептеу', cta2: 'Өлшеуге жазылу', nums: [['2 жыл', 'кепілдік'], ['5 кезең', 'фотоесеппен'], ['0 ₸', 'өлшеу']] },
    tape: ['Смета шартта', 'Кезеңмен төлем', 'Күн сайын фото', 'Қоқысты тегін шығару'],
    ba: { b: 'Болды', a: 'Болды!' },
    calc: { h: 'Жөндеу<br/><em>калькуляторы</em>', type: 'Жөндеу түрі', area: 'Аумағы', rooms: 'Бөлме', baths: 'Санторап', extra: 'Қосымша', m2: 'м²', works: 'Жұмыс', mat: 'Материалдар, шамамен', time: 'Мерзім', weeks: '{n} апта', pay: 'Кезеңмен төлем', st: ['Бастау және қара жұмыс', 'Әрлеу', 'Қабылдау'], note: 'Есеп шамамен, бағалар — мысал. Материалды чекпен аламыз не өзіңіз.', go: 'Осы есеппен өлшеуге жазылу', total: 'Жұмыс барлығы', free: 'тегін' },
    ex: { elec: 'Жаңа электр', floor: 'Санторапта жылы еден', ceil: 'Керме төбе', walls: 'Қайта жоспарлау', trash: 'Қоқыс шығару' },
    steps: { h: 'Жөндеу<br/><em>қалай жүреді</em>', s: [['Өлшеу', 'Тегін, 30–60 минут, тілектерді талқылаймыз'], ['Смета және шарт', 'Баға мен мерзімді бекітеміз — смета өспейді'], ['Қара жұмыс', 'Бөлшектеу, электр, сантехника, стяжка, сылақ'], ['Әрлеу жұмысы', 'Плитка, еден, бояу, есік, төбе'], ['Қабылдау', 'Чек-парақ бойынша бірге тексеріп, тазалаймыз']] },
    zamer: { h: 'Тегін<br/><em>өлшеу</em>', t: 'Келіп, өлшеп, тілектерді талқылап, келесі күні смета жібереміз.', day: 'Күн', win: 'Уақыт', dist: 'Аудан', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', attach: 'Калькулятор есебін қосу', send: 'WhatsApp арқылы өлшеуге жазылу', wins: { am: '9–12', md: '12–15', pm: '15–19' }, today: 'Бүгін', tmr: 'Ертең', needW: 'Уақытты таңдаңыз', needN: 'Атыңызды жазыңыз', msg: 'Сәлеметсіз бе! ШЕБЕР тегін өлшеуі керек.\nҚашан: {d}, {w}\nАудан: {r}\n{c}Атым: {n}', calcM: 'Сайттағы есеп: {t} жөндеу, {a} м², {rm} бөлме, {b} санторап{x} — жұмыс ~{s}, мерзім ~{w}\n' },
    dist: { esil: 'Есіл', almaty: 'Алматы', saryarka: 'Сарыарқа', baikonur: 'Байқоңыр', nura: 'Нұра' },
    faq: [['Смета өсуі мүмкін бе?', 'Жоқ, жұмыс көлемі өзгермесе. Қосымшаның бәрі — тек сіздің келісіміңізбен.'], ['Қалай төлеймін?', 'Әр кезеңді қабылдағаннан кейін. Алдын ала төлем — тек бастауға.'], ['Пәтерде тұруға бола ма?', 'Косметикалықта — иә, бөлмелеп. Күрделіде көшкен дұрыс.']],
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'],
    foot: 'ШЕБЕР · пәтер жөндеу сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото — Pexels, есеп пен бағалар — мысал',
  },
  en: {
    meta: { title: 'SHEBER — apartment renovation in Astana' },
    nav: { calc: 'Calculator', steps: 'Stages', zamer: 'Survey', cta: 'Free survey' },
    hero: { k: 'Apartment renovation · Astana', h: 'Price your<br/><em>renovation</em> in a minute', t: 'Cost, timeline and payment schedule — instantly. We fix the estimate in the contract after a free survey.', cta: 'Calculate', cta2: 'Book a survey', nums: [['2 years', 'warranty'], ['5 stages', 'with photo reports'], ['0 ₸', 'survey']] },
    tape: ['Estimate in the contract', 'Pay by stage', 'Daily photos', 'Free debris removal'],
    ba: { b: 'Before', a: 'After' },
    calc: { h: 'Renovation<br/><em>calculator</em>', type: 'Type', area: 'Area', rooms: 'Rooms', baths: 'Bathrooms', extra: 'Extras', m2: 'm²', works: 'Labour', mat: 'Materials, approx.', time: 'Timeline', weeks: '{n} wks', pay: 'Pay by stage', st: ['Start and rough work', 'Finishing', 'Sign-off'], note: 'Rough estimate, sample prices. Materials bought by receipts, or by you.', go: 'Book a survey with this estimate', total: 'Labour total', free: 'free' },
    ex: { elec: 'New wiring', floor: 'Underfloor heating in bathrooms', ceil: 'Stretch ceilings', walls: 'Re-planning', trash: 'Debris removal' },
    steps: { h: 'How the<br/><em>renovation goes</em>', s: [['Survey', 'Free, 30–60 minutes, we discuss your wishes'], ['Estimate & contract', 'Price and dates fixed — the estimate won’t grow'], ['Rough work', 'Strip-out, wiring, plumbing, screed, plaster'], ['Finishing', 'Tiles, floors, paint, doors, ceilings'], ['Sign-off', 'We check it together by checklist and clean up']] },
    zamer: { h: 'Free<br/><em>survey</em>', t: 'We come, measure, talk through your wishes and send an estimate the next day.', day: 'Day', win: 'Time', dist: 'District', name: 'Name', namePh: 'How should we address you', attach: 'Attach my calculator estimate', send: 'Book the survey on WhatsApp', wins: { am: '9–12', md: '12–15', pm: '15–19' }, today: 'Today', tmr: 'Tomorrow', needW: 'Pick a time', needN: 'Enter your name', msg: 'Hello! I’d like a free SHEBER survey.\nWhen: {d}, {w}\nDistrict: {r}\n{c}Name: {n}', calcM: 'Site estimate: {t} renovation, {a} m², {rm} rooms, {b} bathrooms{x} — labour ~{s}, timeline ~{w}\n' },
    dist: { esil: 'Yesil', almaty: 'Almaty', saryarka: 'Saryarka', baikonur: 'Baikonur', nura: 'Nura' },
    faq: [['Can the estimate grow?', 'No, unless the scope changes. Anything extra only with your OK.'], ['How do I pay?', 'By stage, after each sign-off. Prepayment only for the start.'], ['Can I live there meanwhile?', 'On a cosmetic job — yes, room by room. On a full one, better to move out.']],
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    foot: 'SHEBER · apartment renovation website concept (Business level) · fictional brand, photos — Pexels, sample estimate and prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'ШЕБЕР');
levelBar(i18n, 'sheber', 'business');
const L = () => LI[i18n.lang];

const st = { type: 'cap', area: 60, rooms: 2, baths: 1, ex: new Set(['trash']) };
function calc() {
  const ty = TYPES.find((x) => x.id === st.type);
  let works = ty.p * st.area + (st.type !== 'cosm' ? BATH * st.baths : 0);
  st.ex.forEach((id) => { const [, p, u] = EXTRA.find((x) => x[0] === id); works += u === 'm2' ? p * st.area : u === 'bath' ? p * 5 * st.baths : p; });
  works = Math.round(works / 10000) * 10000;
  const mat = Math.round((works * (st.type === 'design' ? 0.9 : 0.6)) / 10000) * 10000;
  const weeks = Math.max(2, Math.ceil(st.area / ty.pace + (st.type !== 'cosm' ? st.baths : 0) + (st.ex.has('walls') ? 2 : 0)));
  return { ty, works, mat, weeks };
}
function renderCalc() {
  $('#cType').innerHTML = TYPES.map((x) => `<button type="button" class="${st.type === x.id ? 'on' : ''}" data-type="${x.id}">${x.n[L()]}</button>`).join('');
  $('#cRooms').innerHTML = [1, 2, 3, 4].map((n) => `<button type="button" class="${st.rooms === n ? 'on' : ''}" data-rooms="${n}">${n}${n === 4 ? '+' : ''}</button>`).join('');
  $('#cBaths').innerHTML = [1, 2].map((n) => `<button type="button" class="${st.baths === n ? 'on' : ''}" data-baths="${n}">${n}</button>`).join('');
  $('#cEx').innerHTML = EXTRA.map(([id, p]) => `<button type="button" class="chip${st.ex.has(id) ? ' on' : ''}" data-ex="${id}">${t('ex.' + id)}${p ? '' : ` <small>${t('calc.free')}</small>`}</button>`).join('');
  $('#areaV').textContent = `${st.area} ${t('calc.m2')}`;
  const c = calc();
  const pays = [0.3, 0.4, 0.3];
  $('#cRes').innerHTML = `<p class="lbl">${t('calc.total')}</p><b class="big" id="bigV">${money(c.works)}</b>
    <div class="kv"><span>${t('calc.mat')}</span><b>~${money(c.mat)}</b></div>
    <div class="kv"><span>${t('calc.time')}</span><b>${fill(t('calc.weeks'), { n: c.weeks })}</b></div>
    <div class="bar">${Array.from({ length: c.weeks }, (_, i) => `<i class="${i < Math.ceil(c.weeks * 0.55) ? 'r' : i < c.weeks - 1 ? 'f' : 'a'}"></i>`).join('')}</div>
    <p class="lbl">${t('calc.pay')}</p><ul class="pay">${t('calc.st').map((s, i) => `<li><span>${s} · ${pays[i] * 100}%</span><b>${money(Math.round((c.works * pays[i]) / 1000) * 1000)}</b></li>`).join('')}</ul>
    <p class="note">${t('calc.note')}</p><a class="btn full" href="#zamer">${t('calc.go')}</a>`;
}
const zd = { day: 1, win: null };
const days = () => nextDays(7).filter((d) => d.getDay() !== 0);
const dayLabel = (i) => { const d = days()[i]; const n = nextDays(2); return d.toDateString() === n[0].toDateString() ? t('zamer.today') : d.toDateString() === n[1].toDateString() ? t('zamer.tmr') : `${t('days')[d.getDay()]} ${d.getDate()}`; };
function renderZamer() {
  $('#zDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${zd.day === i ? ' on' : ''}" data-zd="${i}">${dayLabel(i)}</button>`).join('');
  $('#zWin').innerHTML = Object.entries(t('zamer.wins')).map(([k, v]) => `<button type="button" class="${zd.win === k ? 'on' : ''}" data-zw="${k}">${v}</button>`).join('');
  const cur = $('#zDist').value;
  $('#zDist').innerHTML = DISTS.map((d) => `<option value="${d}"${cur === d ? ' selected' : ''}>${t('dist.' + d)}</option>`).join('');
}
function renderStatic() {
  $('#nums').innerHTML = t('hero.nums').map(([a, b]) => `<div><b>${a}</b><span>${b}</span></div>`).join('');
  const row = t('tape').map((x) => `<span>${x}</span><i>■</i>`).join('');
  $('#tape').innerHTML = row + row + row;
  $('#stepList').innerHTML = t('steps.s').map(([a, b], i) => `<li><span>0${i + 1}</span><b>${a}</b><p>${b}</p></li>`).join('');
  $('#faq').innerHTML = t('faq').map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-type],[data-rooms],[data-baths],[data-ex],[data-zd],[data-zw],#zSend');
  if (!b) return;
  const d = b.dataset;
  if (d.type) st.type = d.type;
  if (d.rooms) st.rooms = +d.rooms;
  if (d.baths) st.baths = +d.baths;
  if (d.ex) st.ex.has(d.ex) ? st.ex.delete(d.ex) : st.ex.add(d.ex);
  if (d.type || d.rooms || d.baths || d.ex) { renderCalc(); gsap.fromTo('#bigV', { scale: 1.1 }, { scale: 1, duration: 0.4 }); return; }
  if (d.zd != null) zd.day = +d.zd;
  if (d.zw) zd.win = d.zw;
  if (b.id === 'zSend') {
    if (!zd.win) return toast(t('zamer.needW'));
    const n = $('#zName').value.trim();
    if (!n) { $('#zName').focus(); return toast(t('zamer.needN')); }
    const c = calc();
    const x = st.ex.size ? ', ' + [...st.ex].map((id) => t('ex.' + id).toLowerCase()).join(', ') : '';
    const cm = $('#zCalc').checked ? fill(t('zamer.calcM'), { t: c.ty.n[L()].toLowerCase(), a: st.area, rm: st.rooms, b: st.baths, x, s: money(c.works), w: fill(t('calc.weeks'), { n: c.weeks }) }) : '';
    window.open(wa(CONTACT.whatsapp, fill(t('zamer.msg'), { d: dayLabel(zd.day).toLowerCase(), w: t('zamer.wins')[zd.win], r: t('dist.' + $('#zDist').value), c: cm, n })), '_blank', 'noopener');
    return;
  }
  renderZamer();
});
$('#cArea').addEventListener('input', (e) => { st.area = +e.target.value; renderCalc(); });
const baR = $('#baR');
const setBA = () => { $('#before').style.clipPath = `inset(0 ${100 - baR.value}% 0 0)`; $('#handle').style.left = baR.value + '%'; };
baR.addEventListener('input', setBA);
setBA();

function renderAll() { renderStatic(); renderCalc(); renderZamer(); }
i18n.on(renderAll);
i18n.apply();

gsap.from('.hero-txt > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
gsap.from('.cmp', { x: 60, rotate: 3, opacity: 0, duration: 1.2, ease: 'expo.out' });
$$('.sec h2, .calc, .steps li, .zf').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
