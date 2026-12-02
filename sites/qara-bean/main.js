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
const $$ = (s) => [...document.querySelectorAll(s)];
const mobile = matchMedia('(max-width: 900px), (pointer: coarse)').matches;
const PH = (n) => `../../media/qara/photos/${n}-${mobile ? 800 : 1400}.webp`;

const MENU = {
  ru: [['Эспрессо', 'Двойной шот, 27 секунд', '900 ₸'], ['Флэт уайт', 'Двойной эспрессо и бархатное молоко', '1 400 ₸'], ['Раф с кардамоном', 'Сливки, ваниль, кардамон', '1 600 ₸'], ['Капучино', 'Классика с плотной пенкой', '1 300 ₸'], ['Колд брю', '18 часов холодной экстракции', '1 500 ₸']],
  kz: [['Эспрессо', 'Қос шот, 27 секунд', '900 ₸'], ['Флэт уайт', 'Қос эспрессо және жұмсақ сүт', '1 400 ₸'], ['Кардамон раф', 'Кілегей, ваниль, кардамон', '1 600 ₸'], ['Капучино', 'Тығыз көбігі бар классика', '1 300 ₸'], ['Колд брю', '18 сағат суық экстракция', '1 500 ₸']],
  en: [['Espresso', 'Double shot, 27 seconds', '900 ₸'], ['Flat white', 'Double espresso and velvet milk', '1,400 ₸'], ['Cardamom raf', 'Cream, vanilla, cardamom', '1,600 ₸'], ['Cappuccino', 'The classic, dense foam', '1,300 ₸'], ['Cold brew', '18 hours of cold extraction', '1,500 ₸']],
};
const T = {
  ru: {
    meta: { title: 'QARA BEAN — свежая обжарка каждый день' },
    nav: { roast: 'Обжарка', menu: 'Меню', visit: 'Где мы', order: 'Заказать' },
    hero: { over: 'QARA BEAN · Астана', t: 'Кофе, ради которого<br/><em>стоит проснуться</em>', p: 'Обжариваем сами каждое утро. Заказ заранее — заберёте без очереди.', cta1: 'Заказать заранее', cta2: 'Меню' },
    roast: { k: 'Обжарка', t: 'Обжариваем<br/><em>каждое утро</em>', p: 'Зерно из Эфиопии, Колумбии и Кении — маленькими партиями.', f: [['218', '°C', 'в барабане'], ['12', 'мин', 'обжарка'], ['48', 'ч', 'максимум свежести']] },
    milk: { k: 'Меню', t: 'Молоко,<br/><em>как бархат</em>' },
    cold: { k: 'Холодный', t: 'Не знаете,<br/><em>что взять?</em>', p: 'Два клика — и мы подскажем.' },
    tags: { a: 'Иргачеффе · Эфиопия', b: 'обжарка сегодня' },
    quiz: { q: [['Горячий', 'Холодный'], ['С молоком', 'Без молока']], res: 'Вам понравится', take: 'Заказать', again: 'Заново' },
    order: { k: 'Заказ', t: 'Закажите сейчас —<br/><em>заберёте без очереди</em>', drink: 'Напиток', size: 'Размер', time: 'Заберу', name: 'Имя', send: 'Отправить в WhatsApp', times: ['Через 10 минут', 'Через 20 минут', 'Через 30 минут'], msg: 'Здравствуйте! Заказ в QARA BEAN: {drink}, {size}. Заберу: {time}. Имя: {name}.' },
    visit: { wd: 'Пн — Пт', we: 'Сб — Вс', addr: { k: 'Адрес', v: 'Астана, концепт-адрес' } },
    foot: 'QARA BEAN · концепт сайта кофейни',
  },
  kz: {
    meta: { title: 'QARA BEAN — күн сайын жаңа қуырылған кофе' },
    nav: { roast: 'Қуыру', menu: 'Мәзір', visit: 'Біз қайдамыз', order: 'Тапсырыс' },
    hero: { over: 'QARA BEAN · Астана', t: 'Ояну үшін<br/><em>тұрарлық кофе</em>', p: 'Күн сайын таңертең өзіміз қуырамыз. Алдын ала тапсырыс — кезексіз аласыз.', cta1: 'Алдын ала тапсырыс', cta2: 'Мәзір' },
    roast: { k: 'Қуыру', t: 'Күн сайын<br/><em>таңертең қуырамыз</em>', p: 'Эфиопия, Колумбия және Кения дәндері — шағын партиямен.', f: [['218', '°C', 'барабанда'], ['12', 'мин', 'қуыру'], ['48', 'сағ', 'ең жаңа']] },
    milk: { k: 'Мәзір', t: 'Барқыттай<br/><em>сүт</em>' },
    cold: { k: 'Салқын', t: 'Не алуды<br/><em>білмейсіз бе?</em>', p: 'Екі басу — біз ұсынамыз.' },
    tags: { a: 'Иргачеффе · Эфиопия', b: 'бүгін қуырылған' },
    quiz: { q: [['Ыстық', 'Салқын'], ['Сүтпен', 'Сүтсіз']], res: 'Сізге ұнайды', take: 'Тапсырыс', again: 'Қайта' },
    order: { k: 'Тапсырыс', t: 'Қазір тапсырыс беріңіз —<br/><em>кезексіз аласыз</em>', drink: 'Сусын', size: 'Көлемі', time: 'Аламын', name: 'Атыңыз', send: 'WhatsApp-қа жіберу', times: ['10 минуттан кейін', '20 минуттан кейін', '30 минуттан кейін'], msg: 'Сәлеметсіз бе! QARA BEAN-ға тапсырыс: {drink}, {size}. Аламын: {time}. Атым: {name}.' },
    visit: { wd: 'Дс — Жм', we: 'Сн — Жс', addr: { k: 'Мекенжай', v: 'Астана, концепт-мекенжай' } },
    foot: 'QARA BEAN · кофехана сайтының концепті',
  },
  en: {
    meta: { title: 'QARA BEAN — roasted fresh, every day' },
    nav: { roast: 'Roast', menu: 'Menu', visit: 'Visit', order: 'Order' },
    hero: { over: 'QARA BEAN · Astana', t: 'Coffee worth<br/><em>waking up for</em>', p: 'Roasted in-house every morning. Order ahead and skip the line.', cta1: 'Order ahead', cta2: 'Menu' },
    roast: { k: 'Roast', t: 'Roasted<br/><em>every morning</em>', p: 'Beans from Ethiopia, Colombia and Kenya, in small batches.', f: [['218', '°C', 'in the drum'], ['12', 'min', 'roast'], ['48', 'h', 'peak freshness']] },
    milk: { k: 'Menu', t: 'Milk,<br/><em>like velvet</em>' },
    cold: { k: 'Iced', t: 'Not sure<br/><em>what to get?</em>', p: 'Two taps and we will suggest.' },
    tags: { a: 'Yirgacheffe · Ethiopia', b: 'roasted today' },
    quiz: { q: [['Hot', 'Iced'], ['With milk', 'Black']], res: 'You will love', take: 'Order', again: 'Again' },
    order: { k: 'Order', t: 'Order now —<br/><em>skip the line</em>', drink: 'Drink', size: 'Size', time: 'Pick up', name: 'Name', send: 'Send to WhatsApp', times: ['In 10 minutes', 'In 20 minutes', 'In 30 minutes'], msg: 'Hello! Order at QARA BEAN: {drink}, {size}. Pick up: {time}. Name: {name}.' },
    visit: { wd: 'Mon — Fri', we: 'Sat — Sun', addr: { k: 'Address', v: 'Astana, concept address' } },
    foot: 'QARA BEAN · coffee shop website concept',
  },
};
const SIZES = ['250 ml', '350 ml', '450 ml'];
const i18n = createI18n(T);
protoBanner(i18n, 'QARA BEAN');

// плавный, но обычный скролл: ничего не «держит» страницу
const lenis = new Lenis({ lerp: 0.12 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

// ---------- сцена: смена кадра по блокам ----------
const layers = $$('.layer');
$$('.layer img[data-src]').forEach((im) => (im.dataset.src = PH(im.dataset.src)));
let cur = 0;
function show(k) {
  if (k === cur) return;
  cur = k;
  layers.forEach((l) => {
    const on = +l.dataset.k === k;
    l.classList.toggle('on', on);
    const v = l.querySelector('video');
    const im = l.querySelector('img');
    if (on && v) {
      if (!v.src && v.dataset.src) v.src = v.dataset.src;
      v.play().catch(() => {});
    } else v?.pause();
    if (on && im && !im.src) im.src = im.dataset.src;
  });
  $('#stageN').textContent = `0${k + 1} / 04`;
}
// заранее подгружаем следующий кадр, чтобы смена была мгновенной
const warm = (k) => {
  const l = layers[k];
  if (!l) return;
  const v = l.querySelector('video');
  const im = l.querySelector('img');
  if (v && !v.src && v.dataset.src) {
    v.preload = 'auto';
    v.src = v.dataset.src;
  }
  if (im && !im.src) im.src = im.dataset.src;
};
$$('.blk').forEach((b) => {
  const k = +b.dataset.k;
  ScrollTrigger.create({
    trigger: b,
    start: 'top 55%',
    end: 'bottom 55%',
    onToggle: (st) => {
      if (!st.isActive) return;
      show(k);
      warm(k + 1);
      gsap.to('body', { backgroundColor: b.dataset.bg, duration: 0.8, ease: 'power2.out' });
    },
  });
  // на телефоне медиа внутри блока
  if (mobile) {
    const m = layers[k].cloneNode(true);
    m.className = 'm-media';
    b.prepend(m);
    const v = m.querySelector('video');
    const im = m.querySelector('img');
    if (v) {
      v.removeAttribute('autoplay');
      ScrollTrigger.create({ trigger: m, start: 'top bottom', end: 'bottom top', onToggle: (st) => (st.isActive ? (v.src || (v.src = v.dataset.src || v.getAttribute('src')), v.play().catch(() => {})) : v.pause()) });
    }
    if (im) ScrollTrigger.create({ trigger: m, start: 'top 150%', once: true, onEnter: () => (im.src = im.dataset.src) });
  }
});
warm(1);

// ---------- сцена следует за курсором: наклон и парение ----------
if (!mobile) {
  const st = $('#stage');
  const rx = gsap.quickTo(st, 'rotationX', { duration: 0.8, ease: 'power3' });
  const ry = gsap.quickTo(st, 'rotationY', { duration: 0.8, ease: 'power3' });
  const t1x = gsap.quickTo('.t1', 'x', { duration: 1, ease: 'power3' });
  const t1y = gsap.quickTo('.t1', 'y', { duration: 1, ease: 'power3' });
  const t2x = gsap.quickTo('.t2', 'x', { duration: 1.2, ease: 'power3' });
  const t2y = gsap.quickTo('.t2', 'y', { duration: 1.2, ease: 'power3' });
  const c = $('.cursor');
  const cx = gsap.quickTo(c, 'x', { duration: 0.25, ease: 'power3' });
  const cy = gsap.quickTo(c, 'y', { duration: 0.25, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    const nx = e.clientX / innerWidth - 0.5;
    const ny = e.clientY / innerHeight - 0.5;
    rx(-ny * 8);
    ry(nx * 10);
    t1x(nx * -40);
    t1y(ny * -30);
    t2x(nx * 30);
    t2y(ny * 40);
    cx(e.clientX);
    cy(e.clientY);
  });
  document.addEventListener('pointerover', (e) => c.classList.toggle('big', !!e.target.closest('a, button, select, input, .mlist li')));
  // сцена чуть «дышит» при скролле
  gsap.to('#stage', { yPercent: -4, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: true } });
} else $('.cursor').remove();

// ---------- заголовки строками ----------
function splitHeads() {
  $$('.split').forEach((h) => {
    h.innerHTML = h.innerHTML.split(/<br\s*\/?>/i).map((p) => `<span class="ln"><span>${p}</span></span>`).join('');
    gsap.fromTo(h.querySelectorAll('.ln > span'), { yPercent: 105 }, { yPercent: 0, duration: 0.7, stagger: 0.07, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 88%' } });
  });
}

// ---------- контент ----------
let qa = [];
function render(l) {
  const t = T[l];
  $('#facts').innerHTML = t.roast.f.map(([n, u, d]) => `<div><b data-n="${n}">0</b><i>${u}</i><span>${d}</span></div>`).join('');
  $$('#facts b').forEach((b) => gsap.to(b, { innerText: +b.dataset.n, snap: { innerText: 1 }, duration: 1.2, ease: 'power2.out', scrollTrigger: { trigger: '#facts', start: 'top 85%' } }));
  $('#mlist').innerHTML = MENU[l].map(([n, d, p], i) => `<li data-i="${i}"><span class="mt">${n}</span><span class="md">${d}</span><span class="mp">${p}</span></li>`).join('');
  const s = $('#fDrink');
  const v = Math.max(0, s.selectedIndex);
  s.innerHTML = MENU[l].map(([n], i) => `<option value="${i}">${n}</option>`).join('');
  s.selectedIndex = v;
  $('#fTime').innerHTML = t.order.times.map((x, i) => `<option value="${i}">${x}</option>`).join('');
  $('#fSize').innerHTML = SIZES.map((z, i) => `<label class="chip"><input type="radio" name="size" value="${i}" ${i === 1 ? 'checked' : ''}/><span>${z}</span></label>`).join('');
  renderQuiz(l);
}
function renderQuiz(l) {
  const q = T[l].quiz;
  const box = $('#quiz');
  if (qa.length === 2 || qa[0] === 1) {
    const idx = qa[0] === 1 ? 4 : qa[1] === 1 ? 0 : 1;
    box.innerHTML = `<div class="qres"><span>${q.res}</span><b>${MENU[l][idx][0]}</b><button class="btn btn-ink" data-take="${idx}">${q.take}</button><button class="qlink" data-again>${q.again}</button></div>`;
  } else box.innerHTML = `<div class="qopts">${q.q[qa.length].map((o, i) => `<button class="qopt" data-a="${i}">${o}</button>`).join('')}</div>`;
  gsap.from(box.firstElementChild, { y: 16, opacity: 0, duration: 0.4, ease: 'power3.out' });
}
$('#quiz').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.a !== undefined) qa.push(+b.dataset.a);
  if (b.dataset.again !== undefined) qa = [];
  if (b.dataset.take !== undefined) {
    $('#fDrink').value = b.dataset.take;
    lenis.scrollTo('#order', { duration: 1.2 });
    return;
  }
  renderQuiz(i18n.lang);
});
// клик по пункту меню — сразу в заказ
$('#mlist').addEventListener('click', (e) => {
  const li = e.target.closest('li');
  if (!li) return;
  $('#fDrink').value = li.dataset.i;
  lenis.scrollTo('#order', { duration: 1.2 });
});

$('#form').addEventListener('submit', (e) => {
  e.preventDefault();
  const l = i18n.lang;
  const o = T[l].order;
  const msg = o.msg
    .replace('{drink}', MENU[l][$('#fDrink').value][0])
    .replace('{size}', SIZES[document.querySelector('[name=size]:checked')?.value || 1])
    .replace('{time}', o.times[$('#fTime').value])
    .replace('{name}', $('#fName').value.trim() || '—');
  window.open(wa(CONTACT.whatsapp, msg + ' (демо-сайт)'), '_blank', 'noopener');
});

i18n.on((l) => {
  render(l);
  requestAnimationFrame(() => {
    splitHeads();
    ScrollTrigger.refresh();
  });
});
i18n.apply();

// первый экран: быстрый вход
gsap.from('.stage', { scale: 0.92, opacity: 0, duration: 1, ease: 'expo.out' });
gsap.from('#s-hero .lead, #s-hero .ctas, #s-hero .over', { y: 24, opacity: 0, duration: 0.8, stagger: 0.08, delay: 0.15, ease: 'expo.out' });

// финальная надпись
const wm = $('#wm');
wm.innerHTML = [...wm.textContent].map((ch) => `<span>${ch === ' ' ? '&nbsp;' : ch}</span>`).join('');
gsap.fromTo('#wm span', { yPercent: 100 }, { yPercent: 0, stagger: 0.03, ease: 'expo.out', duration: 0.9, scrollTrigger: { trigger: '.wordmark', start: 'top 85%' } });

$$('a[href^="#"]').forEach((a) =>
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    e.preventDefault();
    lenis.scrollTo(id, { duration: 1.2, offset: -60 });
  }),
);
// шапка на тёмном блоке заказа
ScrollTrigger.create({ trigger: '#order', start: 'top 60px', end: 'bottom 60px', toggleClass: { targets: '.nav', className: 'on-dark' } });
