// DOS — концепт уровня «Бизнес»: ветклиника 24/7 (Астана).
// Переключатель питомца меняет услуги и цены; график прививок по дате рождения;
// запись: услуга → врач → день → свободное время → WhatsApp. Ночью — плашка «Срочно».
import '../../shared/base.css';
import './style.css';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';
import { $, $$, money, fill, az, nextDays, dayKey, busy, toast } from '../../shared/kit.js';

// [для кого: c — кошки, d — собаки, r — кролики/хорьки, RU, KZ, EN, цена ₸, «от»]
const S = [
  ['cdr', 'Приём терапевта', 'Терапевт қабылдауы', 'GP consultation', 6000, 0],
  ['cdr', 'Повторный приём', 'Қайта қабылдау', 'Follow-up visit', 4000, 0],
  ['cdr', 'Вызов врача на дом', 'Дәрігерді үйге шақыру', 'Home visit', 12000, 1],
  ['cd', 'Комплексная прививка', 'Кешенді екпе', 'Combined vaccine', 9000, 1],
  ['cd', 'Прививка от бешенства', 'Құтыруға қарсы екпе', 'Rabies vaccine', 3500, 0],
  ['r', 'Прививка ВГБК + миксоматоз', 'ВГБК + миксоматоз екпесі', 'RHD + myxomatosis vaccine', 8000, 0],
  ['cdr', 'Чипирование с паспортом', 'Чип және паспорт', 'Microchip + passport', 7000, 0],
  ['c', 'Кастрация кота', 'Мысықты піштіру', 'Cat neutering (male)', 15000, 0],
  ['c', 'Стерилизация кошки', 'Мысықты стерилизациялау', 'Cat spaying', 25000, 1],
  ['d', 'Кастрация собаки', 'Итті піштіру', 'Dog neutering (male)', 25000, 1],
  ['d', 'Стерилизация собаки', 'Итті стерилизациялау', 'Dog spaying', 35000, 1],
  ['r', 'Кастрация кролика / хорька', 'Қоянды / күзенді піштіру', 'Rabbit / ferret neutering', 18000, 0],
  ['cdr', 'УЗИ брюшной полости', 'Іш қуысының УЗИ', 'Abdominal ultrasound', 9000, 0],
  ['cdr', 'Анализ крови (общий + биохимия)', 'Қан анализі (жалпы + биохимия)', 'Blood test (CBC + chemistry)', 11000, 0],
  ['cd', 'Рентген', 'Рентген', 'X-ray', 8000, 1],
  ['cd', 'Чистка зубов ультразвуком', 'Тісті ультрадыбыспен тазалау', 'Ultrasonic dental cleaning', 18000, 1],
  ['cdr', 'Стрижка когтей', 'Тырнақ алу', 'Nail trim', 2000, 0],
  ['cdr', 'Стационар, сутки', 'Стационар, тәулік', 'Inpatient care, per day', 10000, 1],
];
// график прививок: [неделя жизни, ключ подписи]
const V = {
  d: [[6, 'worm'], [8, 'dogA'], [12, 'dogB'], [52, 'dogY'], [104, 'year']],
  c: [[6, 'worm'], [9, 'catA'], [12, 'catB'], [52, 'catY'], [104, 'year']],
  r: [[5, 'worm'], [7, 'rabA'], [20, 'rabB'], [46, 'rabB'], [72, 'rabB']],
};
// врачи (вымышленные, концепт): [id, имя, роль-ключ, для кого]
const D = [['aig', 'Айгерим С.', 'gp', 'cdr'], ['dan', 'Данияр К.', 'surg', 'cd'], ['ali', 'Алия Т.', 'derm', 'cd'], ['mar', 'Марат Б.', 'exot', 'r']];
const HOURS = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

const dict = {
  ru: {
    meta: { title: 'DOS — ветеринарная клиника 24/7 в Астане' },
    sos: { t: 'Срочно нужна помощь? Принимаем круглосуточно.', a: 'Написать дежурному врачу →' },
    nav: { services: 'Услуги и цены', vacc: 'Прививки', team: 'Врачи', book: 'Записаться' },
    pets: { c: 'Кошка', d: 'Собака', r: 'Кролик / хорёк' },
    hero: {
      over: 'Астана · Левый берег · 24/7',
      t: 'Лечим так, как <em>лечили бы своих</em>',
      p: 'Терапия, хирургия, УЗИ и анализы в одном месте. Объясняем, что делаем и сколько это стоит, — до начала лечения.',
      cta: 'Записаться к врачу',
      cta2: 'График прививок',
      c1: 'Анализы за 30 минут',
      c2: 'Стационар с видеонаблюдением',
    },
    srv: { k: 'Услуги и цены', t: 'Цены <em>без сюрпризов</em>', note: 'Цены для примера. «От» — зависит от веса питомца и сложности.', from: 'от', book: 'Записаться' },
    vac: {
      k: 'Прививки',
      t: 'План прививок <em>по дате рождения</em>',
      p: 'Укажите дату рождения — покажем, когда и какую прививку делать. Напомним в WhatsApp, если запишетесь.',
      born: 'Дата рождения питомца',
      done: 'пора было',
      soon: 'скоро',
      next: 'следующая',
      note: 'График примерный — точный составит врач на первом приёме.',
      L: {
        worm: 'Обработка от глистов за 10 дней до прививки',
        dogA: 'Комплексная: чума, парвовирус, аденовирус, парагрипп, лептоспироз',
        dogB: 'Повтор комплексной + бешенство',
        dogY: 'Ревакцинация: комплексная + бешенство',
        catA: 'Комплексная: панлейкопения, калицивироз, ринотрахеит',
        catB: 'Повтор комплексной + бешенство',
        catY: 'Ревакцинация: комплексная + бешенство',
        rabA: 'ВГБК + миксоматоз',
        rabB: 'Повтор ВГБК + миксоматоз',
        year: 'Ежегодная прививка, дальше — раз в год',
      },
    },
    team: { k: 'Врачи', t: 'Кто будет <em>лечить</em>', roles: { gp: 'Терапевт, главный врач', surg: 'Хирург', derm: 'Дерматолог, УЗИ', exot: 'Экзотические животные' }, for: 'Принимает' },
    book: {
      k: 'Запись',
      t: 'Выберите <em>удобное время</em>',
      srv: 'Услуга',
      doc: 'Врач',
      any: 'Любой свободный врач',
      pet: 'Кличка и возраст',
      tel: 'Ваш телефон',
      go: 'Записаться в WhatsApp',
      pick: 'Выберите время',
      wa: 'Здравствуйте! Хочу записаться в DOS',
      days: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
    },
    faq: [
      ['Можно прийти без записи?', 'Да, но по записи без ожидания. Экстренных принимаем сразу, в любое время.'],
      ['Как подготовить питомца к операции?', 'Не кормить 8–12 часов, воду — можно. Подробную памятку отправим после записи.'],
      ['Можно оплатить через Kaspi?', 'Да: Kaspi QR, перевод, карта или наличные.'],
    ],
    foot: { addr: 'Астана, Левый берег · круглосуточно · парковка у входа', note: 'Концепт сайта от Ануара. Клиника, врачи и цены вымышлены, фото — иллюстрации.' },
  },
  kz: {
    meta: { title: 'DOS — 24/7 ветеринарлық клиника, Астана' },
    sos: { t: 'Шұғыл көмек керек пе? Тәулік бойы қабылдаймыз.', a: 'Кезекші дәрігерге жазу →' },
    nav: { services: 'Қызметтер мен баға', vacc: 'Екпелер', team: 'Дәрігерлер', book: 'Жазылу' },
    pets: { c: 'Мысық', d: 'Ит', r: 'Қоян / күзен' },
    hero: {
      over: 'Астана · Сол жағалау · 24/7',
      t: 'Өз үй жануарымыздай <em>емдейміз</em>',
      p: 'Терапия, хирургия, УЗИ және анализдер бір жерде. Емдеуді бастамас бұрын не істейтінімізді және бағасын түсіндіреміз.',
      cta: 'Дәрігерге жазылу',
      cta2: 'Екпе кестесі',
      c1: 'Анализ 30 минутта',
      c2: 'Бейнебақылаулы стационар',
    },
    srv: { k: 'Қызметтер мен баға', t: '<em>Күтпеген</em> баға жоқ', note: 'Баға мысал үшін. «Бастап» — жануардың салмағы мен күрделілігіне байланысты.', from: 'бастап', book: 'Жазылу' },
    vac: {
      k: 'Екпелер',
      t: 'Туған күні бойынша <em>екпе жоспары</em>',
      p: 'Туған күнін көрсетіңіз — қай екпені қашан жасау керегін көрсетеміз. Жазылсаңыз, WhatsApp-та еске саламыз.',
      born: 'Жануардың туған күні',
      done: 'уақыты өтті',
      soon: 'жақында',
      next: 'келесі',
      note: 'Кесте шамамен — нақтысын бірінші қабылдауда дәрігер құрады.',
      L: {
        worm: 'Екпеден 10 күн бұрын құртқа қарсы өңдеу',
        dogA: 'Кешенді: оба, парвовирус, аденовирус, парагрипп, лептоспироз',
        dogB: 'Кешенді екпені қайталау + құтыру',
        dogY: 'Қайта екпе: кешенді + құтыру',
        catA: 'Кешенді: панлейкопения, калицивироз, ринотрахеит',
        catB: 'Кешенді екпені қайталау + құтыру',
        catY: 'Қайта екпе: кешенді + құтыру',
        rabA: 'ВГБК + миксоматоз',
        rabB: 'ВГБК + миксоматоз қайталау',
        year: 'Жыл сайынғы екпе, әрі қарай — жылына бір рет',
      },
    },
    team: { k: 'Дәрігерлер', t: 'Кім <em>емдейді</em>', roles: { gp: 'Терапевт, бас дәрігер', surg: 'Хирург', derm: 'Дерматолог, УЗИ', exot: 'Экзотикалық жануарлар' }, for: 'Қабылдайды' },
    book: {
      k: 'Жазылу',
      t: '<em>Ыңғайлы уақытты</em> таңдаңыз',
      srv: 'Қызмет',
      doc: 'Дәрігер',
      any: 'Кез келген бос дәрігер',
      pet: 'Аты және жасы',
      tel: 'Телефоныңыз',
      go: 'WhatsApp арқылы жазылу',
      pick: 'Уақытты таңдаңыз',
      wa: 'Сәлеметсіз бе! DOS-қа жазылғым келеді',
      days: ['Жс', 'Дс', 'Сс', 'Ср', 'Бс', 'Жм', 'Сб'],
    },
    faq: [
      ['Жазылмай келуге бола ма?', 'Иә, бірақ жазылсаңыз күтпейсіз. Шұғыл жағдайда кез келген уақытта бірден қабылдаймыз.'],
      ['Операцияға қалай дайындау керек?', '8–12 сағат тамақ бермеңіз, су беруге болады. Толық нұсқаулықты жазылғаннан кейін жібереміз.'],
      ['Kaspi арқылы төлеуге бола ма?', 'Иә: Kaspi QR, аударым, карта не қолма-қол.'],
    ],
    foot: { addr: 'Астана, Сол жағалау · тәулік бойы · кіреберісте тұрақ', note: 'Ануардың сайт концепті. Клиника, дәрігерлер мен баға ойдан алынған, фото — иллюстрация.' },
  },
  en: {
    meta: { title: 'DOS — 24/7 veterinary clinic in Astana' },
    sos: { t: 'Need urgent help? We are open around the clock.', a: 'Message the vet on duty →' },
    nav: { services: 'Services & prices', vacc: 'Vaccines', team: 'Vets', book: 'Book' },
    pets: { c: 'Cat', d: 'Dog', r: 'Rabbit / ferret' },
    hero: {
      over: 'Astana · Left Bank · 24/7',
      t: 'We treat them <em>like our own</em>',
      p: 'Medicine, surgery, ultrasound and lab tests in one place. We explain what we do and what it costs — before treatment starts.',
      cta: 'Book a vet',
      cta2: 'Vaccine schedule',
      c1: 'Lab results in 30 min',
      c2: 'Inpatient ward with cameras',
    },
    srv: { k: 'Services & prices', t: 'Prices <em>with no surprises</em>', note: 'Example prices. “From” depends on the pet’s weight and complexity.', from: 'from', book: 'Book' },
    vac: {
      k: 'Vaccines',
      t: 'A vaccine plan <em>by date of birth</em>',
      p: 'Enter the birth date — we show which vaccine is due and when. We remind you on WhatsApp once you book.',
      born: 'Pet’s date of birth',
      done: 'overdue',
      soon: 'soon',
      next: 'next',
      note: 'An approximate plan — the vet will confirm it at the first visit.',
      L: {
        worm: 'Deworming 10 days before the vaccine',
        dogA: 'Combined: distemper, parvovirus, adenovirus, parainfluenza, leptospirosis',
        dogB: 'Combined booster + rabies',
        dogY: 'Revaccination: combined + rabies',
        catA: 'Combined: panleukopenia, calicivirus, rhinotracheitis',
        catB: 'Combined booster + rabies',
        catY: 'Revaccination: combined + rabies',
        rabA: 'RHD + myxomatosis',
        rabB: 'RHD + myxomatosis booster',
        year: 'Annual vaccine, then once a year',
      },
    },
    team: { k: 'Vets', t: 'Who will <em>treat</em> your pet', roles: { gp: 'GP, head vet', surg: 'Surgeon', derm: 'Dermatology, ultrasound', exot: 'Exotic pets' }, for: 'Sees' },
    book: {
      k: 'Booking',
      t: 'Pick a <em>convenient time</em>',
      srv: 'Service',
      doc: 'Vet',
      any: 'Any available vet',
      pet: 'Pet’s name and age',
      tel: 'Your phone',
      go: 'Book via WhatsApp',
      pick: 'Pick a time',
      wa: 'Hello! I’d like to book at DOS',
      days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
    faq: [
      ['Can I come without booking?', 'Yes, but booked visits have no wait. Emergencies are seen right away, any time.'],
      ['How do I prepare my pet for surgery?', 'No food for 8–12 hours, water is fine. We send a full checklist after booking.'],
      ['Can I pay with Kaspi?', 'Yes: Kaspi QR, transfer, card or cash.'],
    ],
    foot: { addr: 'Astana, Left Bank · open 24/7 · parking at the door', note: 'A website concept by Anuar. The clinic, vets and prices are fictional; photos are illustrations.' },
  },
};

const i18n = createI18n(dict);
protoBanner(i18n, 'DOS');
const t = i18n.t;
const L = () => ({ ru: 1, kz: 2, en: 3 })[i18n.lang] || 1;
let pet = 'c';
let day = 0, time = '';
const days = nextDays(10);

const petBtns = () => Object.entries(t('pets')).map(([k, v]) => `<button type="button" data-p="${k}" class="${k === pet ? 'on' : ''}"><i class="ic ic-${k}"></i>${v}</button>`).join('');
const price = (s) => `${s[5] ? t('srv.from') + ' ' : ''}${money(s[4])}`;
const mine = () => S.filter((s) => s[0].includes(pet));

function drawPets() { ['#petsHero', '#pets', '#petsVac'].forEach((s) => ($(s).innerHTML = petBtns())); }
function drawSrv() {
  const l = L();
  $('#srv').innerHTML = mine().map((s) => `<div class="row"><span>${s[l]}</span><b>${price(s)}</b><button type="button" data-b="${S.indexOf(s)}">${t('srv.book')}</button></div>`).join('');
}
function drawVacc() {
  const v = $('#born').value;
  const born = v ? new Date(v) : new Date(az().getFullYear(), az().getMonth() - 1, az().getDate());
  if (!v) $('#born').value = born.toISOString().slice(0, 10);
  const now = az();
  let nextMarked = false;
  const fmt = new Intl.DateTimeFormat(i18n.lang === 'kz' ? 'kk-KZ' : i18n.lang === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  $('#timeline').innerHTML = V[pet].map(([w, k]) => {
    const d = new Date(born.getTime() + w * 7 * 864e5);
    const past = d < now;
    const soon = !past && d - now < 30 * 864e5;
    let tag = '';
    let cls = past ? 'past' : '';
    if (!past && !nextMarked) { nextMarked = true; cls = 'next'; tag = soon ? t('vac.soon') : t('vac.next'); }
    return `<li class="${cls}"><time>${fmt.format(d)}</time><p>${t('vac.L')[k]}</p>${tag ? `<span class="tag">${tag}</span>` : ''}</li>`;
  }).join('') + `<li class="note">${t('vac.note')}</li>`;
}
function drawTeam() {
  $('#teamList').innerHTML = D.map(([id, n, r, f]) => `<article class="doc"><div class="ava ava-${id}">${n[0]}</div><h3>${n}</h3><p>${t('team.roles')[r]}</p>
    <p class="for">${t('team.for')}: ${[...f].map((x) => t('pets')[x]).join(', ')}</p></article>`).join('');
}
function drawBook() {
  const l = L();
  const cur = $('#bSrv').value;
  $('#bSrv').innerHTML = mine().map((s) => `<option value="${S.indexOf(s)}">${s[l]} — ${price(s)}</option>`).join('');
  if (cur && [...$('#bSrv').options].some((o) => o.value === cur)) $('#bSrv').value = cur;
  const dc = $('#bDoc').value;
  $('#bDoc').innerHTML = `<option value="">${t('book.any')}</option>` + D.filter((d) => d[3].includes(pet)).map((d) => `<option value="${d[0]}">${d[1]} · ${t('team.roles')[d[2]]}</option>`).join('');
  if (dc && [...$('#bDoc').options].some((o) => o.value === dc)) $('#bDoc').value = dc;
  $('#days').innerHTML = days.map((d, i) => `<button type="button" data-d="${i}" class="${i === day ? 'on' : ''}"><small>${t('book.days')[d.getDay()]}</small>${d.getDate()}</button>`).join('');
  drawSlots();
}
function drawSlots() {
  const doc = $('#bDoc').value || 'any';
  const d = days[day];
  const now = az();
  const today = dayKey(d) === dayKey(now);
  $('#slots').innerHTML = HOURS.map((h) => {
    const off = (today && +h.slice(0, 2) <= now.getHours()) || busy(`${doc}${dayKey(d)}${h}`, doc === 'any' ? 20 : 40);
    return `<button type="button" data-t="${h}" ${off ? 'disabled' : ''} class="${h === time && !off ? 'on' : ''}">${h}</button>`;
  }).join('');
  if (!$('#slots .on')) time = '';
  $('#bGo').textContent = time ? t('book.go') : t('book.pick');
  $('#bGo').disabled = !time;
}
function setPet(p) { pet = p; drawPets(); drawSrv(); drawVacc(); drawBook(); }

document.addEventListener('click', (e) => {
  const p = e.target.closest('[data-p]');
  if (p) setPet(p.dataset.p);
  const b = e.target.closest('[data-b]');
  if (b) { $('#bSrv').value = b.dataset.b; $('#book').scrollIntoView({ behavior: 'smooth' }); }
});
$('#born').addEventListener('change', drawVacc);
$('#bDoc').addEventListener('change', drawSlots);
$('#days').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { day = +b.dataset.d; drawBook(); } });
$('#slots').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !b.disabled) { time = b.dataset.t; drawSlots(); } });
$('#bookForm').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!time) return toast(t('book.pick'));
  const s = S[$('#bSrv').value];
  const doc = D.find((d) => d[0] === $('#bDoc').value);
  const d = days[day];
  const msg = [
    t('book.wa') + ' (демо-сайт)',
    `${t('pets')[pet]}: ${$('#bPet').value}`,
    `${t('book.srv')}: ${s[L()]}`,
    `${t('book.doc')}: ${doc ? doc[1] : t('book.any')}`,
    `${d.toLocaleDateString('ru-RU')} ${time}`,
    `${t('book.tel')}: ${$('#bTel').value}`,
  ].join('\n');
  window.open(wa(CONTACT.whatsapp, msg), '_blank', 'noopener');
});
$('#sosTel').addEventListener('click', (e) => { e.preventDefault(); window.open(wa(CONTACT.whatsapp, t('sos.t') + ' (демо-сайт)'), '_blank', 'noopener'); });

function drawFaq() {
  $('#faq').innerHTML = t('faq').map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('');
}
// ночью (22:00–8:00) плашка «Срочно» становится заметнее
document.body.classList.toggle('night', az().getHours() >= 22 || az().getHours() < 8);

i18n.on(() => { drawPets(); drawSrv(); drawVacc(); drawTeam(); drawBook(); drawFaq(); });
i18n.apply();
reveal();
