import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { createI18n } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { wa, CONTACT } from '../../shared/config.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s) => document.querySelector(s);
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
const W = mobile ? 640 : 960;
const MEDIA = '../../media/qara/';

const MENU = {
  ru: [
    ['Эспрессо', 'Двойной шот, 27 секунд. Шоколад и карамель.', 'espresso', 30],
    ['Флэт уайт', 'Двойной эспрессо и бархатное молоко.', 'machine', 40],
    ['Раф с кардамоном', 'Наш фирменный: сливки, ваниль, кардамон.', 'roast', 20],
    ['Капучино', 'Классика с плотной пенкой.', 'machine', 24],
    ['Колд брю', '18 часов холодной экстракции.', 'espresso', 50],
  ],
  kz: [
    ['Эспрессо', 'Қос шот, 27 секунд. Шоколад пен карамель.', 'espresso', 30],
    ['Флэт уайт', 'Қос эспрессо және жұмсақ сүт.', 'machine', 40],
    ['Кардамон раф', 'Фирмалық: кілегей, ваниль, кардамон.', 'roast', 20],
    ['Капучино', 'Тығыз көбігі бар классика.', 'machine', 24],
    ['Колд брю', '18 сағат суық экстракция.', 'espresso', 50],
  ],
  en: [
    ['Espresso', 'Double shot, 27 seconds. Chocolate and caramel.', 'espresso', 30],
    ['Flat white', 'Double espresso and velvet milk.', 'machine', 40],
    ['Cardamom raf', 'Our signature: cream, vanilla, cardamom.', 'roast', 20],
    ['Cappuccino', 'The classic, with dense foam.', 'machine', 24],
    ['Cold brew', '18 hours of cold extraction.', 'espresso', 50],
  ],
};
const T = {
  ru: {
    meta: { title: 'QARA BEAN — свежая обжарка каждый день' },
    nav: { roast: 'Обжарка', menu: 'Меню', visit: 'Где мы', order: 'Заказать' },
    hero: { over: 'Кофейня · Астана · с 2026', b1: 'Два шота.<br/><em>27 секунд.</em>', b2: 'Ни секундой<br/><em>больше.</em>', cue: 'Листайте', sec: 'сек экстракции' },
    roast: { k: 'Обжарка', t: 'Обжариваем<br/><em>каждое утро</em>', p: 'Зерно из Эфиопии и Колумбии. Маленькими партиями, чтобы кофе в вашей чашке был обжарен не раньше, чем вчера.', temp: 'в барабане' },
    cup: { k: 'Чашка', t: 'Тёмный.<br/><em>Честный.</em>', t2: 'Ваш кофе<br/><em>уже готов.</em>', cta: 'Заказать заранее' },
    menu: { k: 'Меню', t: 'Пять напитков,<br/><em>которые мы любим</em>' },
    order: { t: 'Закажите — заберёте без очереди', p: 'Выберите напиток и время, заказ уйдёт в WhatsApp.', drink: 'Напиток', size: 'Размер', time: 'Заберу', name: 'Имя', send: 'Отправить в WhatsApp', times: ['Через 10 минут', 'Через 20 минут', 'Через 30 минут'], msg: 'Здравствуйте! Заказ в QARA BEAN: {drink}, {size}. Заберу: {time}. Имя: {name}.' },
    visit: { k: 'Где мы', t: 'Заходите.<br/><em>Пахнет обжаркой.</em>', wd: 'Пн — Пт', we: 'Сб — Вс', addr: { k: 'Адрес', v: 'Астана, концепт-адрес' } },
    foot: 'QARA BEAN · концепт сайта кофейни',
  },
  kz: {
    meta: { title: 'QARA BEAN — күн сайын жаңа қуырылған кофе' },
    nav: { roast: 'Қуыру', menu: 'Мәзір', visit: 'Біз қайдамыз', order: 'Тапсырыс' },
    hero: { over: 'Кофехана · Астана · 2026 жылдан', b1: 'Екі шот.<br/><em>27 секунд.</em>', b2: 'Бір секунд та<br/><em>артық емес.</em>', cue: 'Төмен айналдырыңыз', sec: 'сек экстракция' },
    roast: { k: 'Қуыру', t: 'Күн сайын<br/><em>таңертең қуырамыз</em>', p: 'Эфиопия мен Колумбия дәндері. Шағын партиямен — кесеңіздегі кофе кешеден ерте қуырылмаған.', temp: 'барабанда' },
    cup: { k: 'Кесе', t: 'Қою.<br/><em>Адал.</em>', t2: 'Кофеңіз<br/><em>дайын.</em>', cta: 'Алдын ала тапсырыс' },
    menu: { k: 'Мәзір', t: 'Біз жақсы көретін<br/><em>бес сусын</em>' },
    order: { t: 'Тапсырыс беріңіз — кезексіз аласыз', p: 'Сусын мен уақытты таңдаңыз, тапсырыс WhatsApp-қа кетеді.', drink: 'Сусын', size: 'Көлемі', time: 'Аламын', name: 'Атыңыз', send: 'WhatsApp-қа жіберу', times: ['10 минуттан кейін', '20 минуттан кейін', '30 минуттан кейін'], msg: 'Сәлеметсіз бе! QARA BEAN-ға тапсырыс: {drink}, {size}. Аламын: {time}. Атым: {name}.' },
    visit: { k: 'Біз қайдамыз', t: 'Кіріңіз.<br/><em>Қуырылған кофе иісі.</em>', wd: 'Дс — Жм', we: 'Сн — Жс', addr: { k: 'Мекенжай', v: 'Астана, концепт-мекенжай' } },
    foot: 'QARA BEAN · кофехана сайтының концепті',
  },
  en: {
    meta: { title: 'QARA BEAN — roasted fresh, every day' },
    nav: { roast: 'Roast', menu: 'Menu', visit: 'Visit', order: 'Order' },
    hero: { over: 'Coffee house · Astana · since 2026', b1: 'Two shots.<br/><em>27 seconds.</em>', b2: 'Not a second<br/><em>more.</em>', cue: 'Scroll', sec: 'sec extraction' },
    roast: { k: 'Roast', t: 'Roasted<br/><em>every morning</em>', p: 'Beans from Ethiopia and Colombia, in small batches, so your cup was roasted no earlier than yesterday.', temp: 'in the drum' },
    cup: { k: 'The cup', t: 'Dark.<br/><em>Honest.</em>', t2: 'Your coffee<br/><em>is ready.</em>', cta: 'Order ahead' },
    menu: { k: 'Menu', t: 'Five drinks<br/><em>we love</em>' },
    order: { t: 'Order ahead — skip the line', p: 'Pick a drink and a time, the order goes to WhatsApp.', drink: 'Drink', size: 'Size', time: 'Pick up', name: 'Name', send: 'Send to WhatsApp', times: ['In 10 minutes', 'In 20 minutes', 'In 30 minutes'], msg: 'Hello! Order at QARA BEAN: {drink}, {size}. Pick up: {time}. Name: {name}.' },
    visit: { k: 'Visit', t: 'Come in.<br/><em>It smells of roast.</em>', wd: 'Mon — Fri', we: 'Sat — Sun', addr: { k: 'Address', v: 'Astana, concept address' } },
    foot: 'QARA BEAN · coffee shop website concept',
  },
};
// ---------- происхождение и подбор кофе ----------
const ORIG = {
  ru: [
    ['Эфиопия', 'Иргачеффе', '1 900–2 200 м', ['жасмин', 'бергамот', 'персик'], 'ethiopia'],
    ['Колумбия', 'Уила', '1 600–1 800 м', ['карамель', 'красное яблоко', 'какао'], 'colombia'],
    ['Кения', 'Ньери', '1 700–1 900 м', ['чёрная смородина', 'грейпфрут', 'тростниковый сахар'], 'kenya'],
  ],
  kz: [
    ['Эфиопия', 'Иргачеффе', '1 900–2 200 м', ['жасмин', 'бергамот', 'шабдалы'], 'ethiopia'],
    ['Колумбия', 'Уила', '1 600–1 800 м', ['карамель', 'қызыл алма', 'какао'], 'colombia'],
    ['Кения', 'Ньери', '1 700–1 900 м', ['қара қарақат', 'грейпфрут', 'қамыс қант'], 'kenya'],
  ],
  en: [
    ['Ethiopia', 'Yirgacheffe', '1,900–2,200 m', ['jasmine', 'bergamot', 'peach'], 'ethiopia'],
    ['Colombia', 'Huila', '1,600–1,800 m', ['caramel', 'red apple', 'cocoa'], 'colombia'],
    ['Kenya', 'Nyeri', '1,700–1,900 m', ['blackcurrant', 'grapefruit', 'cane sugar'], 'kenya'],
  ],
};
const EXTRA = {
  ru: {
    orig: { k: 'Происхождение', t: 'Три страны.<br/><em>Одна чашка.</em>', p: 'Листайте дальше — мы покажем, откуда приезжает каждое зерно.', alt: 'Высота', notes: 'Ноты' },
    quiz: {
      k: 'Подбор',
      t: 'Не знаете, что взять?<br/><em>Три вопроса.</em>',
      q: [
        ['Какой кофе сегодня?', ['Горячий', 'Холодный']],
        ['С молоком?', ['Да, с молоком', 'Нет, чистый']],
        ['Насколько крепкий?', ['Мягкий', 'Покрепче']],
      ],
      res: 'Ваш напиток',
      take: 'Заказать этот',
      again: 'Пройти заново',
    },
  },
  kz: {
    orig: { k: 'Шығу тегі', t: 'Үш ел.<br/><em>Бір кесе.</em>', p: 'Әрі қарай айналдырыңыз — әр дән қайдан келетінін көрсетеміз.', alt: 'Биіктік', notes: 'Дәм ноталары' },
    quiz: {
      k: 'Таңдау',
      t: 'Не алуды білмейсіз бе?<br/><em>Үш сұрақ.</em>',
      q: [
        ['Бүгін қандай кофе?', ['Ыстық', 'Салқын']],
        ['Сүтпен бе?', ['Иә, сүтпен', 'Жоқ, таза']],
        ['Қаншалықты қою?', ['Жұмсақ', 'Қоюырақ']],
      ],
      res: 'Сіздің сусыныңыз',
      take: 'Осыны тапсырыс беру',
      again: 'Қайта бастау',
    },
  },
  en: {
    orig: { k: 'Origins', t: 'Three countries.<br/><em>One cup.</em>', p: 'Keep scrolling — we will show where every bean comes from.', alt: 'Altitude', notes: 'Notes' },
    quiz: {
      k: 'Match',
      t: 'Not sure what to get?<br/><em>Three questions.</em>',
      q: [
        ['What kind of coffee today?', ['Hot', 'Iced']],
        ['With milk?', ['Yes, with milk', 'No, black']],
        ['How strong?', ['Smooth', 'Stronger']],
      ],
      res: 'Your drink',
      take: 'Order this one',
      again: 'Start over',
    },
  },
};
Object.keys(EXTRA).forEach((l) => Object.assign(T[l], EXTRA[l]));
const SIZES = ['250 ml', '350 ml', '450 ml'];

const i18n = createI18n(T);
protoBanner(i18n, 'QARA BEAN');

// ---------- кадры: сначала каждый 4-й, потом остальные ----------
const seqs = {};
function loadSeq(name, count, onFirst) {
  const imgs = new Array(count);
  const order = [];
  for (let s = 4; s >= 1; s = s >> 1) for (let i = 0; i < count; i += s) if (!order.includes(i)) order.push(i);
  let done = 0;
  order.forEach((i, k) => {
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => {
      done++;
      if (k === 0 && onFirst) onFirst();
    };
    im.src = `${MEDIA}${name}-${W}/${String(i + 1).padStart(3, '0')}.webp`;
    imgs[i] = im;
  });
  seqs[name] = { imgs, count, get progress() { return done / count; } };
  return seqs[name];
}
function nearest(seq, i) {
  for (let d = 0; d < seq.count; d++) {
    const a = seq.imgs[i - d];
    if (a?.complete && a.naturalWidth) return a;
    const b = seq.imgs[i + d];
    if (b?.complete && b.naturalWidth) return b;
  }
  return null;
}
function drawCover(cv, img) {
  const dpr = Math.min(devicePixelRatio, 1.5);
  const w = cv.clientWidth * dpr;
  const h = cv.clientHeight * dpr;
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const x = cv.getContext('2d');
  // вертикальный экран + чёрный фон ролика: показываем кадр шире (обе струи видны), поля сливаются с фоном
  const wide = cv.dataset.fit === 'wide' && h > w;
  const k = wide ? (w * 1.7) / img.naturalWidth : Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * k;
  const ih = img.naturalHeight * k;
  if (wide) {
    x.fillStyle = '#000';
    x.fillRect(0, 0, w, h);
  }
  x.drawImage(img, (w - iw) / 2, wide ? h * 0.12 : (h - ih) / 2, iw, ih);
}

const lenis = new Lenis({ lerp: 0.09 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// загрузчик: ждём первый кадр эспрессо
const hero = loadSeq('espresso', 64, () => {
  // первые кадры ролика тёмные — на старте показываем кадр, где уже льётся эспрессо
  const show = () => {
    if (scrollY > 10) return;
    const im = nearest(hero, 14);
    if (im) drawCover($('#hero canvas'), im);
    else setTimeout(show, 120);
  };
  show();
  gsap.to('#loader', { opacity: 0, duration: 0.8, delay: 0.3, onComplete: () => $('#loader').remove() });
  gsap.from('.b0 > *', { y: 60, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out', delay: 0.4 });
});
const ldTick = setInterval(() => {
  $('#ldBar').style.transform = `scaleX(${hero.progress})`;
  if (hero.progress >= 1) clearInterval(ldTick);
}, 100);
// остальные — когда первый экран готов
setTimeout(() => {
  loadSeq('roast', 48);
  loadSeq('machine', 48);
}, 600);

function scene(id, name, frames, extra) {
  const el = document.getElementById(id);
  const cv = el.querySelector('canvas');
  let last = -1;
  ScrollTrigger.create({
    trigger: el,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (st) => {
      const s = seqs[name];
      if (!s) return;
      const i = Math.min(frames - 1, Math.floor(st.progress * frames));
      if (i !== last) {
        const img = nearest(s, i);
        if (img) drawCover(cv, img);
        last = i;
      }
      extra?.(st.progress);
    },
  });
}
// тексты-«биты» внутри сцены по прогрессу
const beat = (sel, a, b) => (p) => {
  const k = Math.max(0, Math.min(1, (p - a) / 0.08)) * Math.max(0, Math.min(1, (b - p) / 0.08));
  const el = $(sel);
  el.style.opacity = k;
  el.style.transform = `translateY(${(1 - k) * 40}px)`;
};
const h0 = beat('.b0', -1, 0.32);
const h1 = beat('.b1', 0.36, 0.64);
const h2 = beat('.b2', 0.68, 1.2);
scene('hero', 'espresso', 64, (p) => {
  h0(p);
  h1(p);
  h2(p);
  $('#secs').textContent = String(Math.round(p * 27)).padStart(2, '0');
  $('.cue').style.opacity = 1 - p * 6;
});
scene('roast', 'roast', 48, (p) => {
  $('#temp').textContent = Math.round(20 + p * 198);
  $('#roast .frame').style.clipPath = `inset(${(1 - Math.min(1, p * 2.5)) * 18}% round 18px)`;
});
const c0 = beat('.c0', -1, 0.5);
const c1 = beat('.c1', 0.55, 1.2);
scene('cup', 'machine', 48, (p) => {
  c0(p);
  c1(p);
});

// появление заголовков секций
gsap.utils.toArray('.menu-head > *, .ocard > *, .vgrid > *').forEach((el) =>
  gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
);
gsap.to('.mq', { xPercent: -50, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: true } });

// ---------- меню с плавающим фото ----------
const float = $('#mfloat');
function renderMenu(l) {
  $('#mlist').innerHTML = MENU[l]
    .map(([n, d, seq, f], i) => `<li data-img="${MEDIA}${seq}-${W}/${String(f).padStart(3, '0')}.webp"><span class="mn">0${i + 1}</span><span class="mt">${n}</span><span class="md">${d}</span></li>`)
    .join('');
  const s = $('#fDrink');
  const v = Math.max(0, s.selectedIndex);
  s.innerHTML = MENU[l].map(([n], i) => `<option value="${i}">${n}</option>`).join('');
  s.selectedIndex = v;
  $('#fTime').innerHTML = T[l].order.times.map((t, i) => `<option value="${i}">${t}</option>`).join('');
  $('#fSize').innerHTML = SIZES.map((z, i) => `<label class="chip"><input type="radio" name="size" value="${i}" ${i === 1 ? 'checked' : ''}/><span>${z}</span></label>`).join('');
  gsap.from('#mlist li', { y: 30, opacity: 0, duration: 0.8, stagger: 0.06, ease: 'expo.out', scrollTrigger: { trigger: '#mlist', start: 'top 85%' } });
}
const ml = $('#mlist');
ml.addEventListener('pointerover', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  float.src = li.dataset.img;
  float.classList.add('on');
});
ml.addEventListener('pointerleave', () => float.classList.remove('on'));
addEventListener('pointermove', (e) => gsap.to(float, { x: e.clientX + 24, y: e.clientY - 120, duration: 0.5, ease: 'power3.out' }));

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const l = i18n.lang;
  const o = T[l].order;
  const msg = o.msg
    .replace('{drink}', MENU[l][$('#fDrink').value][0])
    .replace('{size}', SIZES[document.querySelector('[name=size]:checked')?.value || 1])
    .replace('{time}', o.times[$('#fTime').value])
    .replace('{name}', $('#fName').value.trim() || '—');
  // концепт: заказ приходит Ануару, с пометкой, что это демо
  window.open(wa(CONTACT.whatsapp, msg + ' (демо-сайт)'), '_blank', 'noopener');
});

// ---------- происхождение: карточки ----------
const PH = (n) => `${MEDIA}photos/${n}-${mobile ? 800 : 1400}.webp`;
function renderOrigins(l) {
  const tr = $('#otrack');
  tr.querySelectorAll('.ocard-o').forEach((c) => c.remove());
  ORIG[l].forEach(([c, reg, alt, notes, ph], i) => {
    const a = document.createElement('article');
    a.className = 'ocard-o';
    a.innerHTML = `<div class="oimg"><img src="${PH(ph)}" alt="${c}" loading="lazy" /></div>
      <div class="otxt"><span class="onum">0${i + 1}</span><h3>${c}</h3><p class="oreg">${reg}</p>
      <dl><dt>${T[l].orig.alt}</dt><dd>${alt}</dd><dt>${T[l].orig.notes}</dt><dd>${notes.map((n) => `<span>${n}</span>`).join('')}</dd></dl></div>`;
    tr.appendChild(a);
  });
}
let originsST = null;
function setupOrigins() {
  originsST?.kill();
  const tr = $('#otrack');
  const dist = () => tr.scrollWidth - innerWidth;
  $('#origins').style.height = `${dist() + innerHeight}px`;
  originsST = ScrollTrigger.create({
    trigger: '#origins',
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (st) => {
      tr.style.transform = `translate3d(${-st.progress * dist()}px,0,0)`;
      $('#oprog').style.transform = `scaleX(${st.progress})`;
      // лёгкий параллакс фото внутри карточек
      tr.querySelectorAll('.oimg img').forEach((im, i) => (im.style.transform = `translateX(${(st.progress * 3 - i) * -40}px) scale(1.15)`));
    },
  });
}

// ---------- подбор кофе ----------
let qa = [];
function renderQuiz(l) {
  const q = T[l].quiz;
  const box = $('#qbox');
  if (qa.length === 3 || (qa[0] === 1 && qa.length >= 1)) {
    // холодный — сразу колд брю
    const idx = qa[0] === 1 ? 4 : qa[1] === 1 ? 0 : qa[2] === 1 ? 1 : 3;
    const ph = ['beans', 'latte', 'cappuccino', 'cappuccino', 'iced'][idx];
    const [n, d] = MENU[l][idx];
    box.innerHTML = `<div class="qres"><img src="${PH(ph)}" alt="${n}" /><div><p class="chap">${q.res}</p><h3>${n}</h3><p class="lead">${d}</p>
      <div class="qbtns"><button class="btn btn-acc btn-big" data-take="${idx}">${q.take}</button><button class="btn btn-ghost" data-again>${q.again}</button></div></div></div>`;
  } else {
    const [qq, opts] = q.q[qa.length];
    box.innerHTML = `<div class="qstep"><span class="qn">${qa.length + 1} / 3</span><h3>${qq}</h3><div class="qopts">${opts.map((o, i) => `<button class="qopt" data-a="${i}">${o}</button>`).join('')}</div></div>`;
  }
  gsap.from(box.firstElementChild, { y: 30, opacity: 0, duration: 0.6, ease: 'expo.out' });
}
$('#qbox').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.a !== undefined) qa.push(+b.dataset.a);
  if (b.dataset.again !== undefined) qa = [];
  if (b.dataset.take !== undefined) {
    $('#fDrink').value = b.dataset.take;
    lenis.scrollTo('#order', { duration: 1.6 });
    return;
  }
  renderQuiz(i18n.lang);
});

// ---------- заголовки: строки выезжают из-под маски ----------
function splitHeads() {
  document.querySelectorAll('.split').forEach((h) => {
    h.innerHTML = h.innerHTML
      .split(/<br\s*\/?>/i)
      .map((part) => `<span class="ln"><span>${part}</span></span>`)
      .join('');
    gsap.fromTo(h.querySelectorAll('.ln > span'), { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
}

i18n.on((l) => {
  renderMenu(l);
  renderOrigins(l);
  renderQuiz(l);
  requestAnimationFrame(() => {
    splitHeads();
    setupOrigins();
    ScrollTrigger.refresh();
  });
});
i18n.apply();

// шторка-круг: обжарка раскрывается из центра поверх эспрессо
gsap.fromTo('#roast .pin', { clipPath: 'circle(8% at 50% 60%)' }, { clipPath: 'circle(150% at 50% 60%)', ease: 'none', scrollTrigger: { trigger: '#roast', start: 'top bottom', end: 'top top', scrub: true } });
// финальная надпись: буквы поднимаются
const wm = $('#wm');
wm.innerHTML = [...wm.textContent].map((c) => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
gsap.fromTo('#wm span', { yPercent: 100 }, { yPercent: 0, stagger: 0.04, ease: 'expo.out', duration: 1.2, scrollTrigger: { trigger: '.wordmark', start: 'top 80%' } });

// ---------- курсор (только мышь) ----------
if (!mobile) {
  const cur = $('.cursor');
  const lab = $('#curLabel');
  const xTo = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
  const yTo = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('a, button, .mlist li, select, input, label');
    cur.classList.toggle('big', !!t);
    lab.textContent = e.target.closest('.scene') && !t ? (i18n.lang === 'en' ? 'scroll' : i18n.lang === 'kz' ? 'айналдыр' : 'листай') : '';
    cur.classList.toggle('label', !!lab.textContent);
  });
} else document.querySelector('.cursor').remove();
document.querySelectorAll('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id, { duration: 1.6 });
  }),
);
addEventListener('resize', () => ScrollTrigger.refresh());
// шапка темнеет над светлыми секциями
['#menu', '#visit', '.foot'].forEach((sel) =>
  ScrollTrigger.create({ trigger: sel, start: 'top 60px', end: 'bottom 60px', toggleClass: { targets: '.nav', className: 'on-light' } }),
);
