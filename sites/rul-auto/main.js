// RUL — концепт уровня «Бизнес»: автошкола (Караганда).
// Категории с ценой и сроками; калькулятор (доп. часы, авто на экзамен, медсправка, рассрочка);
// мини-тест ПДД из 5 вопросов; ближайшие группы со свободными местами → запись в WhatsApp.
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, busy } from '../../shared/kit.js';

// [id, буква, цена, теория ч, практика ч, месяцев]
const C = [
  ['bm', 'B', 140000, 104, 56, 2.5],
  ['ba', 'B', 160000, 104, 50, 2.5],
  ['a', 'A', 70000, 60, 18, 1.5],
  ['c', 'C', 190000, 134, 72, 3],
  ['be', 'BE', 90000, 20, 16, 1],
];
const EXTRA = 6000, CAR = 8000, MED = 9000;

const dict = {
  ru: {
    meta: { title: 'RUL — автошкола в Караганде' },
    nav: { sub: 'автошкола', cats: 'Категории', calc: 'Цена', quiz: 'Тест ПДД', groups: 'Группы', join: 'Записаться' },
    hero: {
      over: 'Караганда · Юго-Восток и Центр',
      t: 'Права <em>с первого раза</em> — и без страха за рулём',
      p: 'Учим не «сдать», а ездить. Свой автодром, инструктор на весь курс, вождение по экзаменационным маршрутам города.',
      cta: 'Рассчитать стоимость',
      cta2: 'Пройти мини-тест',
    },
    nums: [['B, A, C, BE', 'категории'], ['2,5 мес', 'на категорию B'], ['0-0-12', 'рассрочка Kaspi'], ['2', 'автодрома в городе']],
    cats: {
      k: 'Категории',
      t: 'Что будем <em>учить</em>',
      names: { bm: 'Легковой, механика', ba: 'Легковой, автомат', a: 'Мотоцикл', c: 'Грузовой', be: 'Легковой с прицепом' },
      th: 'ч теории', pr: 'ч вождения', mo: 'мес',
      pick: 'Выбрать',
      needB: 'нужна категория B',
    },
    calc: {
      k: 'Стоимость',
      t: 'Посчитайте <em>свою цену</em>',
      extra: 'Доп. часы вождения:',
      car: 'Авто школы на экзамен в спецЦОН',
      med: 'Медсправка через нас (без очередей)',
      pays: [['full', 'Сразу'], ['k3', 'Kaspi 0-0-3'], ['k12', 'Kaspi 0-0-12']],
      course: 'Курс',
      ex: 'Доп. вождение',
      carL: 'Авто на экзамен',
      medL: 'Медсправка',
      total: 'Итого',
      month: 'в месяц',
      go: 'Записаться на эту категорию',
      h: 'ч',
      wa: 'Здравствуйте! Хочу в автошколу RUL',
    },
    quiz: {
      k: 'Мини-тест',
      t: 'Сдали бы <em>теорию</em> сегодня?',
      of: 'Вопрос {i} из {n}',
      right: 'Верно!',
      wrong: 'Неверно.',
      next: 'Дальше →',
      res: 'Ваш результат: {s} из {n}',
      r: ['Пора за парту — на теории разберём всё с нуля.', 'Неплохо! С нашими билетами сдадите уверенно.', 'Отлично! Осталось научиться так же уверенно ездить.'],
      again: 'Пройти ещё раз',
      Q: [
        ['Что означает мигающий жёлтый сигнал светофора?', ['Движение запрещено', 'Светофор не регулирует, проезжайте по знакам и правилам', 'Скоро включится зелёный'], 1],
        ['На перекрёстке равнозначных дорог без знаков кто проезжает первым?', ['Тот, кто едет быстрее', 'Тот, кто приближается справа', 'Тот, кто поворачивает налево'], 1],
        ['Максимальная скорость легкового авто в населённом пункте?', ['60 км/ч', '70 км/ч', '80 км/ч'], 0],
        ['Можно ли обгонять на нерегулируемом пешеходном переходе?', ['Можно, если нет пешеходов', 'Нельзя', 'Можно днём'], 1],
        ['Кто должен быть пристёгнут ремнём безопасности?', ['Только водитель', 'Водитель и пассажир спереди', 'Водитель и все пассажиры'], 2],
      ],
    },
    grp: {
      k: 'Ближайшие группы',
      t: 'Выберите <em>группу</em>',
      modes: { m: 'Утро, 9:00–11:00', e: 'Вечер, 19:00–21:00', w: 'Выходные, сб и вс' },
      left: 'осталось мест: {n}',
      full: 'мест нет',
      start: 'старт',
      join: 'Записаться',
    },
    fleet: { a: 'Автопарк — машины 2022–2024 годов', b: 'Теория в классе или онлайн', c: 'Свой автодром с экзаменационными фигурами' },
    foot: { addr: 'Караганда · ежедневно 9:00–21:00', note: 'Концепт сайта от Ануара. Автошкола, цены и фото — для примера. Сверяйте ПДД с официальным текстом.' },
  },
  kz: {
    meta: { title: 'RUL — Қарағандыдағы автомектеп' },
    nav: { sub: 'автомектеп', cats: 'Санаттар', calc: 'Баға', quiz: 'ЖҚЕ тесті', groups: 'Топтар', join: 'Жазылу' },
    hero: {
      over: 'Қарағанды · Оңтүстік-Шығыс және Орталық',
      t: '<em>Бірінші реттен</em> куәлік — рульде қорқынышсыз',
      p: '«Тапсыруға» емес, жүргізуге үйретеміз. Өз автодромымыз, бүкіл курсқа бір нұсқаушы, қаланың емтихан бағыттарымен жүргізу.',
      cta: 'Бағасын есептеу',
      cta2: 'Шағын тест',
    },
    nums: [['B, A, C, BE', 'санаттар'], ['2,5 ай', 'B санатына'], ['0-0-12', 'Kaspi бөліп төлеу'], ['2', 'қаладағы автодром']],
    cats: {
      k: 'Санаттар',
      t: 'Нені <em>үйретеміз</em>',
      names: { bm: 'Жеңіл, механика', ba: 'Жеңіл, автомат', a: 'Мотоцикл', c: 'Жүк көлігі', be: 'Тіркемелі жеңіл көлік' },
      th: 'сағ теория', pr: 'сағ жүргізу', mo: 'ай',
      pick: 'Таңдау',
      needB: 'B санаты керек',
    },
    calc: {
      k: 'Құны',
      t: '<em>Өз бағаңызды</em> есептеңіз',
      extra: 'Қосымша жүргізу сағаты:',
      car: 'Емтиханға мектеп көлігі (арнаулы ХҚКО)',
      med: 'Медициналық анықтама біз арқылы (кезексіз)',
      pays: [['full', 'Бірден'], ['k3', 'Kaspi 0-0-3'], ['k12', 'Kaspi 0-0-12']],
      course: 'Курс',
      ex: 'Қосымша жүргізу',
      carL: 'Емтиханға көлік',
      medL: 'Медициналық анықтама',
      total: 'Барлығы',
      month: 'айына',
      go: 'Осы санатқа жазылу',
      h: 'сағ',
      wa: 'Сәлеметсіз бе! RUL автомектебіне жазылғым келеді',
    },
    quiz: {
      k: 'Шағын тест',
      t: 'Бүгін <em>теорияны</em> тапсырар ма едіңіз?',
      of: '{n} сұрақтың {i}-сі',
      right: 'Дұрыс!',
      wrong: 'Қате.',
      next: 'Әрі қарай →',
      res: 'Нәтижеңіз: {n} сұрақтан {s}',
      r: ['Партаға отыратын кез — теорияда бәрін басынан түсіндіреміз.', 'Жаман емес! Біздің билеттермен сенімді тапсырасыз.', 'Керемет! Енді осылай сенімді жүргізуді үйренсеңіз болды.'],
      again: 'Қайта өту',
      Q: [
        ['Бағдаршамның жыпылықтаған сары белгісі нені білдіреді?', ['Қозғалуға тыйым салынады', 'Бағдаршам реттемейді, белгілер мен ережелер бойынша өтіңіз', 'Жақында жасыл жанады'], 1],
        ['Белгісіз тең маңызды жолдар қиылысында кім бірінші өтеді?', ['Жылдам келе жатқаны', 'Оң жақтан жақындап келе жатқаны', 'Солға бұрылатыны'], 1],
        ['Елді мекенде жеңіл көліктің ең жоғары жылдамдығы?', ['60 км/сағ', '70 км/сағ', '80 км/сағ'], 0],
        ['Реттелмейтін жаяу жүргінші өткелінде басып озуға бола ма?', ['Жаяу жүргінші болмаса болады', 'Болмайды', 'Күндіз болады'], 1],
        ['Қауіпсіздік белдігін кім тағуы керек?', ['Тек жүргізуші', 'Жүргізуші және алдыңғы жолаушы', 'Жүргізуші және барлық жолаушылар'], 2],
      ],
    },
    grp: {
      k: 'Жақын топтар',
      t: '<em>Топты</em> таңдаңыз',
      modes: { m: 'Таңертең, 9:00–11:00', e: 'Кешке, 19:00–21:00', w: 'Демалыс, сб және жс' },
      left: 'бос орын: {n}',
      full: 'орын жоқ',
      start: 'басталуы',
      join: 'Жазылу',
    },
    fleet: { a: 'Автопарк — 2022–2024 жылғы көліктер', b: 'Теория сыныпта не онлайн', c: 'Емтихан фигуралары бар өз автодромымыз' },
    foot: { addr: 'Қарағанды · күн сайын 9:00–21:00', note: 'Ануардың сайт концепті. Автомектеп, баға және фото — мысал үшін. ЖҚЕ-ні ресми мәтінмен салыстырыңыз.' },
  },
  en: {
    meta: { title: 'RUL — driving school in Karaganda' },
    nav: { sub: 'driving school', cats: 'Categories', calc: 'Price', quiz: 'Road test', groups: 'Groups', join: 'Sign up' },
    hero: {
      over: 'Karaganda · South-East & Centre',
      t: 'Your licence <em>first time</em> — and no fear behind the wheel',
      p: 'We teach you to drive, not just to pass. Our own training ground, one instructor for the whole course, practice on the city’s exam routes.',
      cta: 'Work out the price',
      cta2: 'Take the mini test',
    },
    nums: [['B, A, C, BE', 'categories'], ['2.5 mo', 'for category B'], ['0-0-12', 'Kaspi instalments'], ['2', 'training grounds']],
    cats: {
      k: 'Categories',
      t: 'What we <em>teach</em>',
      names: { bm: 'Car, manual', ba: 'Car, automatic', a: 'Motorcycle', c: 'Truck', be: 'Car with trailer' },
      th: 'h theory', pr: 'h driving', mo: 'mo',
      pick: 'Choose',
      needB: 'requires category B',
    },
    calc: {
      k: 'Price',
      t: 'Work out <em>your price</em>',
      extra: 'Extra driving hours:',
      car: 'School car for the exam',
      med: 'Medical certificate through us (no queues)',
      pays: [['full', 'Up front'], ['k3', 'Kaspi 0-0-3'], ['k12', 'Kaspi 0-0-12']],
      course: 'Course',
      ex: 'Extra driving',
      carL: 'Exam car',
      medL: 'Medical certificate',
      total: 'Total',
      month: 'per month',
      go: 'Sign up for this category',
      h: 'h',
      wa: 'Hello! I’d like to join RUL driving school',
    },
    quiz: {
      k: 'Mini test',
      t: 'Would you pass the <em>theory</em> today?',
      of: 'Question {i} of {n}',
      right: 'Correct!',
      wrong: 'Wrong.',
      next: 'Next →',
      res: 'Your score: {s} of {n}',
      r: ['Time for class — we’ll go through everything from scratch.', 'Not bad! With our practice tickets you’ll pass with confidence.', 'Excellent! Now let’s make your driving just as confident.'],
      again: 'Try again',
      Q: [
        ['What does a flashing yellow traffic light mean?', ['Driving is prohibited', 'The light isn’t regulating — follow signs and rules', 'Green is coming on soon'], 1],
        ['At an unmarked junction of equal roads, who goes first?', ['Whoever is faster', 'The vehicle approaching from the right', 'The one turning left'], 1],
        ['Speed limit for cars in a built-up area?', ['60 km/h', '70 km/h', '80 km/h'], 0],
        ['May you overtake at an unregulated pedestrian crossing?', ['Yes, if nobody is crossing', 'No', 'Yes, in daylight'], 1],
        ['Who must wear a seat belt?', ['Only the driver', 'Driver and front passenger', 'Driver and all passengers'], 2],
      ],
    },
    grp: {
      k: 'Upcoming groups',
      t: 'Choose a <em>group</em>',
      modes: { m: 'Morning, 9:00–11:00', e: 'Evening, 19:00–21:00', w: 'Weekends, Sat & Sun' },
      left: 'seats left: {n}',
      full: 'full',
      start: 'starts',
      join: 'Join',
    },
    fleet: { a: 'Fleet — 2022–2024 cars', b: 'Theory in class or online', c: 'Our own ground with all exam manoeuvres' },
    foot: { addr: 'Karaganda · daily 9:00–21:00', note: 'A website concept by Anuar. The school, prices and photos are examples. Check the official traffic rules.' },
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'RUL');
const t = i18n.t;
let cat = 'bm', pay = 'k12';
let qi = 0, score = 0, answered = -1;
const byId = Object.fromEntries(C.map((c) => [c[0], c]));

function drawNums() { $('#nums').innerHTML = t('nums').map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join(''); }
function drawCats() {
  $('#catList').innerHTML = C.map(([id, l, p, th, pr, mo]) => `<article class="cat ${id === cat ? 'on' : ''}" data-c="${id}">
    <span class="letter">${l}</span><h3>${t('cats.names')[id]}</h3>
    <p>${th} ${t('cats.th')} · ${pr} ${t('cats.pr')} · ${String(mo).replace('.', ',')} ${t('cats.mo')}${id === 'be' ? ` · ${t('cats.needB')}` : ''}</p>
    <div class="cat-b"><b>${money(p)}</b><button type="button">${t('cats.pick')}</button></div></article>`).join('');
}
const seg = (el, items, cur) => (el.innerHTML = items.map(([k, v]) => `<button type="button" data-k="${k}" class="${k === cur ? 'on' : ''}">${v}</button>`).join(''));
function drawCalc() {
  seg($('#cSel'), C.map((c) => [c[0], `${c[1]} · ${t('cats.names')[c[0]]}`]), cat);
  seg($('#pay'), t('calc.pays'), pay);
  const ex = +$('#extra').value;
  $('#exN').textContent = `${ex} ${t('calc.h')}`;
  const c = byId[cat];
  const rows = [[t('calc.course'), c[2]]];
  if (ex) rows.push([`${t('calc.ex')} · ${ex} ${t('calc.h')}`, ex * EXTRA]);
  if ($('#carExam').checked) rows.push([t('calc.carL'), CAR]);
  if ($('#med').checked) rows.push([t('calc.medL'), MED]);
  const sum = rows.reduce((a, r) => a + r[1], 0);
  const n = { full: 1, k3: 3, k12: 12 }[pay];
  $('#ticket').innerHTML = `<div class="t-top"><span class="letter">${c[1]}</span><span>${t('cats.names')[cat]}</span></div>
    <ul>${rows.map(([a, b]) => `<li><span>${a}</span><b>${money(b)}</b></li>`).join('')}</ul>
    <p class="t-sum">${n > 1 ? `<b>${money(sum / n)}</b> ${t('calc.month')} · ${n}` : `<b>${money(sum)}</b>`}</p>
    <p class="t-tot">${t('calc.total')}: ${money(sum)}</p>
    <button class="btn btn-y btn-big wide" type="button" id="calcGo">${t('calc.go')}</button>`;
}
$('#catList').addEventListener('click', (e) => {
  const a = e.target.closest('[data-c]');
  if (!a) return;
  cat = a.dataset.c;
  drawCats();
  drawCalc();
  if (e.target.closest('button')) $('#calc').scrollIntoView({ behavior: 'smooth' });
});
$('#cSel').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { cat = b.dataset.k; drawCats(); drawCalc(); } });
$('#pay').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { pay = b.dataset.k; drawCalc(); } });
['#extra', '#carExam', '#med'].forEach((s) => $(s).addEventListener('input', drawCalc));
$('#ticket').addEventListener('click', (e) => {
  if (!e.target.closest('#calcGo')) return;
  const c = byId[cat];
  send(`${t('calc.wa')} (демо-сайт)\n${c[1]} · ${t('cats.names')[cat]}\n${t('calc.extra')} ${$('#extra').value}\n${$('#pay .on').textContent}`);
});
const send = (msg) => window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');

// ===== тест =====
function drawQuiz() {
  const Q = t('quiz.Q');
  if (qi >= Q.length) {
    const r = t('quiz.r')[score <= 2 ? 0 : score <= 4 ? 1 : 2];
    $('#qbox').innerHTML = `<div class="q-res"><p class="big">${score}/${Q.length}</p><h3>${fill(t('quiz.res'), { s: score, n: Q.length })}</h3><p>${r}</p>
      <div class="ctas"><button class="btn btn-y" type="button" id="qAgain">${t('quiz.again')}</button><a class="btn btn-ghost" href="#groups">${t('nav.join')}</a></div></div>`;
    return;
  }
  const [q, opts, ok] = Q[qi];
  $('#qbox').innerHTML = `<p class="q-of">${fill(t('quiz.of'), { i: qi + 1, n: Q.length })}</p>
    <div class="q-bar"><i style="width:${(qi / Q.length) * 100}%"></i></div>
    <h3>${q}</h3>
    <div class="opts">${opts.map((o, i) => `<button type="button" data-o="${i}" ${answered >= 0 ? 'disabled' : ''} class="${answered >= 0 ? (i === ok ? 'ok' : i === answered ? 'bad' : '') : ''}">${o}</button>`).join('')}</div>
    ${answered >= 0 ? `<p class="q-fb">${answered === ok ? t('quiz.right') : t('quiz.wrong')}</p><button class="btn btn-y" type="button" id="qNext">${t('quiz.next')}</button>` : ''}`;
}
$('#qbox').addEventListener('click', (e) => {
  const o = e.target.closest('[data-o]');
  if (o && answered < 0) { answered = +o.dataset.o; if (answered === t('quiz.Q')[qi][2]) score++; drawQuiz(); return; }
  if (e.target.closest('#qNext')) { qi++; answered = -1; drawQuiz(); return; }
  if (e.target.closest('#qAgain')) { qi = 0; score = 0; answered = -1; drawQuiz(); }
});

// ===== группы: ближайшие старты по понедельникам/субботам =====
function starts() {
  const n = az();
  const out = [];
  for (let w = 0; w < 3; w++) {
    const mon = new Date(n.getFullYear(), n.getMonth(), n.getDate() + ((8 - n.getDay()) % 7 || 7) + w * 7);
    const sat = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 5);
    out.push(['m', mon], ['e', mon], ['w', sat]);
  }
  return out.slice(0, 6);
}
function drawGroups() {
  const loc = i18n.lang === 'kz' ? 'kk-KZ' : i18n.lang === 'en' ? 'en-GB' : 'ru-RU';
  $('#grpList').innerHTML = starts().map(([m, d], i) => {
    const key = `${m}${d.toDateString()}`;
    const left = busy(key, 25) ? 0 : 2 + (key.length * 7 + i * 3) % 9;
    return `<article class="grp ${left ? '' : 'off'}"><p class="g-d">${t('grp.start')} <b>${d.toLocaleDateString(loc, { day: 'numeric', month: 'long' })}</b></p>
      <h3>${t('grp.modes')[m]}</h3><p class="g-l">${left ? fill(t('grp.left'), { n: left }) : t('grp.full')}</p>
      <button class="btn ${left ? 'btn-y' : 'btn-ghost'}" type="button" data-g="${i}" ${left ? '' : 'disabled'}>${t('grp.join')}</button></article>`;
  }).join('');
}
$('#grpList').addEventListener('click', (e) => {
  const b = e.target.closest('[data-g]');
  if (!b) return;
  const [m, d] = starts()[+b.dataset.g];
  send(`${t('calc.wa')} (демо-сайт)\n${byId[cat][1]} · ${t('cats.names')[cat]}\n${t('grp.modes')[m]}, ${t('grp.start')} ${d.toLocaleDateString('ru-RU')}`);
});

i18n.on(() => { drawNums(); drawCats(); drawCalc(); drawQuiz(); drawGroups(); });
i18n.apply();
reveal();
