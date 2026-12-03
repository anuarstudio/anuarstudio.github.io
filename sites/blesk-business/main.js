// «Блеск» — уровень «Бизнес»: калькулятор по классу машины (услуги и пакеты со скидкой), запись на бокс
// с расчётом времени готовности, акции, до/после полировки, этапы работы, вопросы.
import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { levelBar } from '../../shared/levels.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast } from '../../shared/kit.js';
import { SVC, CLS, LI, IMG } from '../blesk-start/data.js';

gsap.registerPlugin(ScrollTrigger);
const PACKS = { fresh: ['dwash', 'lamp'], new: ['dwash', 'dry', 'polish'], shield: ['dwash', 'polish', 'cer'] };
const PACK_OFF = 0.1;
const OPEN = [9, 21];

const T = {
  ru: {
    meta: { title: 'Блеск — детейлинг в Астане' },
    nav: { calc: 'Расчёт', ba: 'До / после', how: 'Как работаем', book: 'Записаться' },
    hero: { k: 'Детейлинг · Астана', h: 'Посчитай —<br/><em>и записывайся</em>', t: 'Выберите класс машины и услуги: цена и время готовности считаются сразу. Запись на свободный бокс — в WhatsApp.', cta: 'Посчитать стоимость', bays: 'Сейчас свободно боксов: {n} из 2' },
    deals: [['−15% на мойку', 'В будни до 12:00'], ['Мойка в подарок', 'К химчистке салона'], ['Пакет — выгоднее', '−10% при заказе пакета']],
    calc: { h: 'Калькулятор<br/><em>детейлинга</em>', cls: 'Класс машины', pack: 'Пакеты −10%', svc: 'Или отдельные услуги', day: 'День', drop: 'Во сколько пригоните', car: 'Машина', carPh: 'Марка и модель', name: 'Имя', namePh: 'Как к вам обращаться', send: 'Отправить запись в WhatsApp', sum: 'Итого', disc: 'Скидка пакета', time: 'Работы: ~{h} ч', ready: 'Машина будет готова примерно {d} к {t}', readyNext: 'Работа длинная — заберёте на следующий день после {t}', needS: 'Выберите хотя бы одну услугу', needT: 'Выберите время', needN: 'Напишите имя', none: 'Свободных боксов нет — выберите другой день', h: 'ч', msg: 'Здравствуйте! Запись в «Блеск»:\nМашина: {car} ({cls})\nУслуги: {s}\nКогда пригоню: {w}\nИтого: {sum}{disc}\nИмя: {n}' },
    pack: { fresh: ['Освежить', 'Детейлинг-мойка + фары'], new: ['Как новая', 'Мойка + химчистка + полировка'], shield: ['Под защитой', 'Мойка + полировка + керамика'] },
    days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'], today: 'сегодня', tmr: 'завтра',
    ba: { h: 'До и после<br/><em>полировки</em>', t: 'Потяните ползунок: полировка убирает паутинку, а глянец снова отражает свет.', note: 'Иллюстрация, а не фото конкретной машины.', b: 'До', a: 'После' },
    how: { h: 'Как мы<br/><em>работаем</em>', s: [['Приёмка с фото', 'Фиксируем состояние кузова и салона при вас'], ['Мойка', 'Двухфазная, без щёток по кузову'], ['Работы', 'По согласованной смете — без сюрпризов'], ['Фотоотчёт', 'Присылаем фото «после» в WhatsApp'], ['Выдача', 'Показываем результат при дневном свете']] },
    faq: { h: 'Частые<br/><em>вопросы</em>', q: [['Сколько держится керамика?', 'До 2 лет при правильной мойке. Расскажем, как ухаживать.'], ['Можно подождать на месте?', 'Да, есть лаунж с кофе и Wi-Fi. Долгие работы — оставляете машину.'], ['Цена может измениться?', 'Только если при приёмке найдём то, что не видно на фото — согласуем заранее.'], ['Как оплатить?', 'Kaspi QR, карта, наличные. Для юрлиц — по счёту.']] },
    foot: '«Блеск» · концепт сайта детейлинга (уровень «Бизнес») · бренд выдуман, фото и видео — Pexels, цены — пример',
  },
  kz: {
    meta: { title: 'Блеск — Астанадағы детейлинг' },
    nav: { calc: 'Есептеу', ba: 'Дейін / кейін', how: 'Қалай жұмыс істейміз', book: 'Жазылу' },
    hero: { k: 'Детейлинг · Астана', h: 'Есепте —<br/><em>және жазыл</em>', t: 'Көлік класы мен қызметтерді таңдаңыз: баға мен дайын болу уақыты бірден есептеледі. Бос бокске жазылу — WhatsApp-та.', cta: 'Құнын есептеу', bays: 'Қазір бос бокс: 2-ден {n}' },
    deals: [['Жууға −15%', 'Жұмыс күндері 12:00-ге дейін'], ['Жуу сыйлыққа', 'Салонды химтазалауға'], ['Пакет — тиімдірек', 'Пакетке −10%']],
    calc: { h: 'Детейлинг<br/><em>калькуляторы</em>', cls: 'Көлік класы', pack: 'Пакеттер −10%', svc: 'Немесе жеке қызметтер', day: 'Күн', drop: 'Қашан әкелесіз', car: 'Көлік', carPh: 'Маркасы мен моделі', name: 'Атыңыз', namePh: 'Сізге қалай жүгінейік', send: 'Жазылуды WhatsApp-қа жіберу', sum: 'Барлығы', disc: 'Пакет жеңілдігі', time: 'Жұмыс: ~{h} сағ', ready: 'Көлік шамамен {d} {t}-ге дайын болады', readyNext: 'Ұзақ жұмыс — келесі күні {t}-ден кейін аласыз', needS: 'Кемінде бір қызмет таңдаңыз', needT: 'Уақытты таңдаңыз', needN: 'Атыңызды жазыңыз', none: 'Бос бокс жоқ — басқа күнді таңдаңыз', h: 'сағ', msg: 'Сәлеметсіз бе! «Блеск»-ке жазылу:\nКөлік: {car} ({cls})\nҚызметтер: {s}\nҚашан әкелемін: {w}\nБарлығы: {sum}{disc}\nАтым: {n}' },
    pack: { fresh: ['Жаңарту', 'Детейлинг-жуу + фаралар'], new: ['Жаңадай', 'Жуу + химтазалау + жылтырату'], shield: ['Қорғауда', 'Жуу + жылтырату + керамика'] },
    days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сн'], today: 'бүгін', tmr: 'ертең',
    ba: { h: 'Жылтыратуға<br/><em>дейін және кейін</em>', t: 'Жүгірткіні тартыңыз: жылтырату өрмекті кетіреді, жылтыр қайта жарық шағылыстырады.', note: 'Бұл иллюстрация, нақты көліктің суреті емес.', b: 'Дейін', a: 'Кейін' },
    how: { h: 'Қалай<br/><em>жұмыс істейміз</em>', s: [['Фотомен қабылдау', 'Кузов пен салон күйін сіздің көзіңізше тіркейміз'], ['Жуу', 'Екі фазалы, кузовқа щеткасыз'], ['Жұмыстар', 'Келісілген смета бойынша — тосынсыз'], ['Фотоесеп', '«Кейінгі» суретті WhatsApp-қа жібереміз'], ['Беру', 'Нәтижені күндізгі жарықта көрсетеміз']] },
    faq: { h: 'Жиі<br/><em>сұрақтар</em>', q: [['Керамика қанша тұрады?', 'Дұрыс жуғанда 2 жылға дейін. Күтімін айтамыз.'], ['Осында күтуге бола ма?', 'Иә, кофе мен Wi-Fi бар лаунж бар. Ұзақ жұмыста — көлікті қалдырасыз.'], ['Баға өзгеруі мүмкін бе?', 'Тек қабылдауда суретте көрінбеген нәрсе табылса — алдын ала келісеміз.'], ['Қалай төлеймін?', 'Kaspi QR, карта, қолма-қол. Заңды тұлғаларға — шотпен.']] },
    foot: '«Блеск» · детейлинг сайтының концепті («Бизнес» деңгейі) · бренд ойдан шығарылған, фото мен видео — Pexels, бағалар — мысал',
  },
  en: {
    meta: { title: 'Blesk — car detailing in Astana' },
    nav: { calc: 'Calculator', ba: 'Before / after', how: 'How we work', book: 'Book' },
    hero: { k: 'Car detailing · Astana', h: 'Price it —<br/><em>then book it</em>', t: 'Pick your car class and services: price and ready time update instantly. Book a free bay on WhatsApp.', cta: 'Get a price', bays: 'Free bays right now: {n} of 2' },
    deals: [['−15% on washes', 'Weekdays before 12:00'], ['Free wash', 'With an interior deep clean'], ['Packages save more', '−10% on any package']],
    calc: { h: 'Detailing<br/><em>calculator</em>', cls: 'Car class', pack: 'Packages −10%', svc: 'Or single services', day: 'Day', drop: 'Drop-off time', car: 'Car', carPh: 'Make and model', name: 'Name', namePh: 'How should we address you', send: 'Send booking to WhatsApp', sum: 'Total', disc: 'Package discount', time: 'Work: ~{h} h', ready: 'Your car will be ready around {t} {d}', readyNext: 'Long job — pick it up the next day after {t}', needS: 'Pick at least one service', needT: 'Pick a time', needN: 'Enter your name', none: 'No free bays — pick another day', h: 'h', msg: 'Hello! Booking at Blesk:\nCar: {car} ({cls})\nServices: {s}\nDrop-off: {w}\nTotal: {sum}{disc}\nName: {n}' },
    pack: { fresh: ['Refresh', 'Detail wash + headlights'], new: ['Like new', 'Wash + interior + polish'], shield: ['Protected', 'Wash + polish + ceramic'] },
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], today: 'today', tmr: 'tomorrow',
    ba: { h: 'Before & after<br/><em>polishing</em>', t: 'Drag the slider: polishing removes swirl marks and the gloss reflects light again.', note: 'An illustration, not a photo of a specific car.', b: 'Before', a: 'After' },
    how: { h: 'How<br/><em>we work</em>', s: [['Check-in with photos', 'We record the body and interior condition with you'], ['Wash', 'Two-phase, no brushes on paint'], ['The work', 'To the agreed estimate — no surprises'], ['Photo report', 'We send “after” photos on WhatsApp'], ['Hand-over', 'We show the result in daylight']] },
    faq: { h: 'Common<br/><em>questions</em>', q: [['How long does ceramic last?', 'Up to 2 years with proper washing. We’ll explain the care.'], ['Can I wait on site?', 'Yes, there’s a lounge with coffee and Wi-Fi. Long jobs — leave the car.'], ['Can the price change?', 'Only if check-in reveals something not visible in photos — agreed beforehand.'], ['How do I pay?', 'Kaspi QR, card, cash. Companies — by invoice.']] },
    foot: 'Blesk · car detailing website concept (Business level) · fictional brand, photos and video — Pexels, sample prices',
  },
};

const i18n = createI18n(T);
const t = i18n.t;
protoBanner(i18n, 'Блеск');
levelBar(i18n, 'blesk', 'business');
const L = () => LI[i18n.lang];
const S = (id) => SVC.find((s) => s.id === id);
const r500 = (n) => Math.round(n / 500) * 500;

const st = { cls: 'sedan', pack: 'new', svc: new Set(PACKS.new), day: 0, h: null };
const k = () => CLS.find((c) => c.id === st.cls).k;
function calc() {
  const sum = [...st.svc].reduce((a, id) => a + r500(S(id).p * k()), 0);
  const hours = [...st.svc].reduce((a, id) => a + S(id).h, 0);
  const packOn = st.pack && PACKS[st.pack].every((id) => st.svc.has(id)) && PACKS[st.pack].length === st.svc.size;
  const disc = packOn ? r500(sum * PACK_OFF) : 0;
  return { sum, hours, disc, total: sum - disc };
}
const days = () => nextDays(7);
const dayLabel = (i) => (i === 0 ? t('today') : i === 1 ? t('tmr') : `${t('days')[days()[i].getDay()]} ${days()[i].getDate()}`);
// 2 бокса: свободен ли хоть один на час приезда
function slots() {
  const d = days()[st.day];
  const now = az();
  const out = [];
  for (let h = OPEN[0]; h <= 18; h++) {
    const past = st.day === 0 && h <= now.getHours();
    const free = !past && [0, 1].some((b) => !busy(`bay${b}|${dayKey(d)}|${h}`, 55));
    out.push({ h, free });
  }
  return out;
}
function renderCalc() {
  $('#cCls').innerHTML = CLS.map((c) => `<button type="button" class="${st.cls === c.id ? 'on' : ''}" data-cls="${c.id}">${c.n[L()]}</button>`).join('');
  $('#cPack').innerHTML = Object.keys(PACKS).map((p) => { const [n, d] = t('pack.' + p); return `<button type="button" class="pack${st.pack === p ? ' on' : ''}" data-pack="${p}"><b>${n}</b><small>${d}</small><span>${money(r500(PACKS[p].reduce((a, id) => a + r500(S(id).p * k()), 0) * (1 - PACK_OFF)))}</span></button>`; }).join('');
  $('#cSvc').innerHTML = SVC.map((s) => `<button type="button" class="sv${st.svc.has(s.id) ? ' on' : ''}" data-svc="${s.id}"><img src="${IMG(s.img)}" alt="" loading="lazy" /><span><b>${s.n[L()]}</b><small>${money(r500(s.p * k()))} · ${s.h} ${t('calc.h')}</small></span><i></i></button>`).join('');
  const c = calc();
  $('#cSum').innerHTML = `<p class="lbl">${t('calc.sum')}</p><b class="tot" id="tot">${money(c.total)}</b>${c.disc ? `<p class="disc">${t('calc.disc')}: −${money(c.disc)}</p>` : ''}<p class="time">${fill(t('calc.time'), { h: c.hours })}</p>`;
  $('#cDay').innerHTML = days().map((_, i) => `<button type="button" class="chip${st.day === i ? ' on' : ''}" data-day="${i}">${dayLabel(i)}</button>`).join('');
  const sl = slots();
  if (st.h != null && !sl.find((x) => x.h === st.h && x.free)) st.h = null;
  $('#cTime').innerHTML = sl.some((x) => x.free) ? sl.map((x) => `<button type="button" class="slot${x.free ? '' : ' off'}${st.h === x.h ? ' on' : ''}" data-h="${x.h}" ${x.free ? '' : 'disabled'}>${x.h}:00</button>`).join('') : `<p class="empty">${t('calc.none')}</p>`;
  if (st.h != null && c.hours) {
    const end = st.h + c.hours;
    $('#ready').textContent = end <= OPEN[1] ? fill(t('calc.ready'), { d: dayLabel(st.day), t: `${end}:00` }) : fill(t('calc.readyNext'), { t: `${OPEN[0] + (end - OPEN[1])}:00` });
  } else $('#ready').textContent = '';
}
function renderStatic() {
  $('#deals').innerHTML = t('deals').map(([a, b], i) => `<div class="deal d${i}"><b>${a}</b><span>${b}</span></div>`).join('');
  $('#howList').innerHTML = t('how.s').map(([a, b], i) => `<li><span>0${i + 1}</span><b>${a}</b><p>${b}</p></li>`).join('');
  $('#faq').innerHTML = t('faq.q').map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><p>${a}</p></details>`).join('');
  const h = az().getHours();
  const n = [0, 1].filter((b) => !busy(`bay${b}|${dayKey(days()[0])}|${h}`, 55)).length;
  $('#bays').textContent = fill(t('hero.bays'), { n });
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-cls],[data-pack],[data-svc],[data-day],[data-h],#send');
  if (!b) return;
  const d = b.dataset;
  if (d.cls) st.cls = d.cls;
  else if (d.pack) { st.pack = d.pack; st.svc = new Set(PACKS[d.pack]); }
  else if (d.svc) { st.svc.has(d.svc) ? st.svc.delete(d.svc) : st.svc.add(d.svc); st.pack = Object.keys(PACKS).find((p) => PACKS[p].length === st.svc.size && PACKS[p].every((x) => st.svc.has(x))) || null; }
  else if (d.day != null) st.day = +d.day;
  else if (d.h != null) st.h = +d.h;
  else if (b.id === 'send') {
    if (!st.svc.size) return toast(t('calc.needS'));
    if (st.h == null) return toast(t('calc.needT'));
    const n = $('#cName').value.trim();
    if (!n) { $('#cName').focus(); return toast(t('calc.needN')); }
    const c = calc();
    window.open(wa(CONTACT.whatsapp, fill(t('calc.msg'), { car: $('#cCar').value.trim() || '—', cls: CLS.find((x) => x.id === st.cls).n[L()], s: [...st.svc].map((id) => S(id).n[L()]).join(', '), w: `${dayLabel(st.day)}, ${st.h}:00`, sum: money(c.total), disc: c.disc ? ` (${t('calc.disc')} −${money(c.disc)})` : '', n })), '_blank', 'noopener');
    return;
  }
  renderCalc();
  if (d.cls || d.pack || d.svc) gsap.fromTo('#tot', { scale: 1.12, color: '#20e3ff' }, { scale: 1, color: '#f3f5f2', duration: 0.5 });
});

const baR = $('#baR');
const setBA = () => { $('#before').style.clipPath = `inset(0 ${100 - baR.value}% 0 0)`; $('#handle').style.left = baR.value + '%'; };
baR.addEventListener('input', setBA);
setBA();

function renderAll() { renderStatic(); renderCalc(); }
i18n.on(renderAll);
i18n.apply();

gsap.from('.hero-in > *', { y: 40, opacity: 0, stagger: 0.08, duration: 1, ease: 'expo.out' });
$$('.sec h2, .calc, .cmp, .how li, .deal').forEach((el) => gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } }));
