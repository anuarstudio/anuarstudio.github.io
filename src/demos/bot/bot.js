// Демо-бот для сайта: чат-виджет без зависимостей.
// import { mountBotDemo } from './bot.js';
// const bot = mountBotDemo(el, { lang: 'ru', scenario: 'salon' | 'cleaning' });
// bot.setLang('kk') · bot.setScenario('cleaning') · bot.restart() · bot.destroy()
// Итог — заявка, которая открывается в WhatsApp. Цены не показываем: для уборки считаем время и бригаду.

const DEFAULT_PHONE = '77780095029';

const T = {
  ru: {
    botName: 'Демо-бот', online: 'онлайн · демо', restart: 'Начать заново', placeholder: 'Напишите ответ…', send: 'Отправить',
    salon: 'Запись в салон', cleaning: 'Расчёт уборки',
    salonHello: 'Здравствуйте! Я демо-бот салона красоты. Запишу вас на удобное время за минуту.',
    cleanHello: 'Здравствуйте! Я демо-бот клининга. Прикину время и бригаду, а заявку отправлю менеджеру.',
    service: 'Что хотите сделать?',
    services: ['Стрижка', 'Маникюр', 'Окрашивание', 'Брови и ресницы'],
    master: 'К какому мастеру?', masters: ['Любой свободный', 'Топ-мастер'],
    day: 'Выберите день', time: 'Выберите время', today: 'Сегодня', tomorrow: 'Завтра',
    name: 'Как вас зовут?', phone: 'Ваш номер телефона?', phoneBad: 'Не получилось распознать номер. Нужно 10–11 цифр, например 777 123 45 67.',
    summarySalon: 'Проверьте заявку', summaryClean: 'Расчёт готов',
    type: 'Какая уборка нужна?', types: ['Поддерживающая', 'Генеральная', 'После ремонта'],
    area: 'Площадь помещения, м²?', areaBad: 'Введите число от 10 до 500.', areaChips: ['40', '60', '90', '120'],
    rooms: 'Сколько комнат?', roomsChips: ['1', '2', '3', '4+'],
    extras: 'Что добавить? Можно несколько', extrasList: ['Окна', 'Холодильник', 'Духовка', 'Балкон'], extrasDone: 'Готово',
    estimate: 'Примерно', hours: 'ч', team: 'Бригада', people: 'чел.', priceNote: 'Точную стоимость назовёт менеджер после уточнения деталей.',
    send_wa: 'Отправить заявку в WhatsApp', sent: 'Откроется WhatsApp с готовым сообщением. Вам останется нажать «Отправить».',
    again: 'Попробовать другой сценарий', demoNote: 'Это демо: заявка никуда не уходит, пока вы сами не отправите её в WhatsApp.',
    waGreeting: 'Здравствуйте! Заявка из демо-бота.', l_service: 'Услуга', l_master: 'Мастер', l_date: 'Дата', l_time: 'Время', l_name: 'Имя', l_phone: 'Телефон',
    l_type: 'Уборка', l_area: 'Площадь', l_rooms: 'Комнат', l_extras: 'Дополнительно', l_est: 'Оценка', none: 'нет',
    weekdays: ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'],
  },
  kk: {
    botName: 'Демо-бот', online: 'онлайн · демо', restart: 'Қайта бастау', placeholder: 'Жауабыңызды жазыңыз…', send: 'Жіберу',
    salon: 'Салонға жазылу', cleaning: 'Тазалауды есептеу',
    salonHello: 'Сәлеметсіз бе! Мен сұлулық салонының демо-ботымын. Ыңғайлы уақытқа бір минутта жазамын.',
    cleanHello: 'Сәлеметсіз бе! Мен тазалау қызметінің демо-ботымын. Уақыт пен бригаданы есептеп, өтінімді менеджерге жіберемін.',
    service: 'Не істегіңіз келеді?',
    services: ['Шаш қию', 'Маникюр', 'Бояу', 'Қас және кірпік'],
    master: 'Қай шеберге?', masters: ['Кез келген бос шебер', 'Үздік шебер'],
    day: 'Күнді таңдаңыз', time: 'Уақытты таңдаңыз', today: 'Бүгін', tomorrow: 'Ертең',
    name: 'Атыңыз кім?', phone: 'Телефон нөміріңіз?', phoneBad: 'Нөмір танылмады. 10–11 сан керек, мысалы 777 123 45 67.',
    summarySalon: 'Өтінімді тексеріңіз', summaryClean: 'Есептеу дайын',
    type: 'Қандай тазалау керек?', types: ['Күнделікті', 'Жалпы', 'Жөндеуден кейін'],
    area: 'Үй-жайдың ауданы, м²?', areaBad: '10-нан 500-ге дейін сан енгізіңіз.', areaChips: ['40', '60', '90', '120'],
    rooms: 'Неше бөлме?', roomsChips: ['1', '2', '3', '4+'],
    extras: 'Не қосамыз? Бірнешеуін таңдауға болады', extrasList: ['Терезе', 'Тоңазытқыш', 'Духовка', 'Балкон'], extrasDone: 'Дайын',
    estimate: 'Шамамен', hours: 'сағ', team: 'Бригада', people: 'адам', priceNote: 'Нақты бағаны менеджер егжей-тегжейін нақтылаған соң айтады.',
    send_wa: 'Өтінімді WhatsApp-қа жіберу', sent: 'WhatsApp дайын хабарламамен ашылады. «Жіберу» түймесін басу ғана қалады.',
    again: 'Басқа сценарийді көру', demoNote: 'Бұл демо: өзіңіз WhatsApp-қа жібермейінше өтінім ешқайда кетпейді.',
    waGreeting: 'Сәлеметсіз бе! Демо-боттан өтінім.', l_service: 'Қызмет', l_master: 'Шебер', l_date: 'Күні', l_time: 'Уақыты', l_name: 'Аты', l_phone: 'Телефон',
    l_type: 'Тазалау', l_area: 'Ауданы', l_rooms: 'Бөлме', l_extras: 'Қосымша', l_est: 'Бағалау', none: 'жоқ',
    weekdays: ['жс', 'дс', 'сс', 'ср', 'бс', 'жм', 'сб'],
  },
  en: {
    botName: 'Demo bot', online: 'online · demo', restart: 'Start over', placeholder: 'Type your answer…', send: 'Send',
    salon: 'Salon booking', cleaning: 'Cleaning estimate',
    salonHello: 'Hello! I am the demo bot of a beauty salon. I will book you a time in a minute.',
    cleanHello: 'Hello! I am the demo bot of a cleaning company. I will estimate time and crew size and pass the request to a manager.',
    service: 'What would you like?',
    services: ['Haircut', 'Manicure', 'Coloring', 'Brows & lashes'],
    master: 'Which master?', masters: ['Any available', 'Top master'],
    day: 'Pick a day', time: 'Pick a time', today: 'Today', tomorrow: 'Tomorrow',
    name: 'What is your name?', phone: 'Your phone number?', phoneBad: 'I could not read the number. 10–11 digits, e.g. 777 123 45 67.',
    summarySalon: 'Check your request', summaryClean: 'Estimate ready',
    type: 'What kind of cleaning?', types: ['Regular', 'Deep', 'After renovation'],
    area: 'Area in m²?', areaBad: 'Enter a number from 10 to 500.', areaChips: ['40', '60', '90', '120'],
    rooms: 'How many rooms?', roomsChips: ['1', '2', '3', '4+'],
    extras: 'Anything extra? Pick several', extrasList: ['Windows', 'Fridge', 'Oven', 'Balcony'], extrasDone: 'Done',
    estimate: 'About', hours: 'h', team: 'Crew', people: 'people', priceNote: 'A manager will give the exact price after clarifying the details.',
    send_wa: 'Send request to WhatsApp', sent: 'WhatsApp will open with a ready message. Just press Send.',
    again: 'Try another scenario', demoNote: 'This is a demo: nothing is sent until you send it in WhatsApp yourself.',
    waGreeting: 'Hello! Request from the demo bot.', l_service: 'Service', l_master: 'Master', l_date: 'Date', l_time: 'Time', l_name: 'Name', l_phone: 'Phone',
    l_type: 'Cleaning', l_area: 'Area', l_rooms: 'Rooms', l_extras: 'Extras', l_est: 'Estimate', none: 'none',
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
};

const CSS = `
.bd{--bd-bg:#0e1016;--bd-panel:#161923;--bd-line:#262b3a;--bd-text:#eceef5;--bd-dim:#9aa0b4;--bd-acc:#ff3b47;--bd-acc2:#35e0ff;
 display:flex;flex-direction:column;height:100%;min-height:420px;background:var(--bd-bg);color:var(--bd-text);font:15px/1.45 system-ui,'Segoe UI',Arial,sans-serif;border:1px solid var(--bd-line);border-radius:20px;overflow:hidden;position:relative;box-shadow:0 20px 60px -20px #000a,0 0 0 1px #0004}
.bd *{box-sizing:border-box}
.bd[data-theme=light]{--bd-bg:#f6f7fb;--bd-panel:#fff;--bd-line:#dde1ee;--bd-text:#161a28;--bd-dim:#667;--bd-acc2:#0a8fb0}
.bd-head{display:flex;align-items:center;gap:12px;padding:12px 14px;background:var(--bd-panel);border-bottom:1px solid var(--bd-line)}
.bd-ava{width:40px;height:40px;flex:none}
.bd-title{flex:1;min-width:0}.bd-title b{display:block}.bd-title small{color:var(--bd-dim);display:flex;align-items:center;gap:6px}
.bd-title small::before{content:'';width:7px;height:7px;border-radius:50%;background:#3ddc84;box-shadow:0 0 8px #3ddc84}
.bd-ctl{display:flex;gap:6px;align-items:center}
.bd-ctl button{background:transparent;color:var(--bd-dim);border:1px solid var(--bd-line);border-radius:8px;padding:4px 8px;font:600 12px inherit;font-family:inherit;cursor:pointer}
.bd-ctl button[aria-pressed=true]{color:#fff;background:var(--bd-acc);border-color:var(--bd-acc)}
.bd-ctl button:hover{border-color:var(--bd-acc2)}
.bd-log{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}
.bd-m{max-width:86%;padding:10px 13px;border-radius:16px;animation:bdIn .25s ease both;white-space:pre-wrap;word-wrap:break-word}
.bd-m.bot{background:var(--bd-panel);border:1px solid var(--bd-line);border-bottom-left-radius:4px;align-self:flex-start}
.bd-m.me{background:var(--bd-acc);color:#fff;border-bottom-right-radius:4px;align-self:flex-end}
.bd-m.note{align-self:center;background:transparent;color:var(--bd-dim);font-size:12px;text-align:center;max-width:94%}
.bd-card{background:var(--bd-panel);border:1px solid var(--bd-line);border-left:3px solid var(--bd-acc2);border-radius:14px;padding:12px 14px;align-self:flex-start;max-width:94%;animation:bdIn .25s ease both}
.bd-card h4{margin:0 0 8px;font-size:14px;color:var(--bd-acc2)}
.bd-card dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:3px 12px}.bd-card dt{color:var(--bd-dim)}.bd-card dd{margin:0;font-weight:600}
.bd-card p{margin:10px 0 0;color:var(--bd-dim);font-size:13px}
.bd-typing{display:flex;gap:4px;padding:12px 14px}.bd-typing i{width:7px;height:7px;border-radius:50%;background:var(--bd-dim);animation:bdDot 1s infinite}.bd-typing i:nth-child(2){animation-delay:.15s}.bd-typing i:nth-child(3){animation-delay:.3s}
.bd-foot{padding:10px 12px 12px;background:var(--bd-panel);border-top:1px solid var(--bd-line);min-height:64px}
.bd-chips{display:flex;flex-wrap:wrap;gap:8px}
.bd-chip{background:transparent;color:var(--bd-text);border:1px solid var(--bd-acc2);border-radius:999px;padding:8px 14px;font:600 14px inherit;font-family:inherit;cursor:pointer;transition:.15s}
.bd-chip:hover{background:var(--bd-acc2);color:#04121a;box-shadow:0 0 16px -2px var(--bd-acc2)}
.bd-chip[aria-pressed=true]{background:var(--bd-acc2);color:#04121a}
.bd-chip.main{background:var(--bd-acc);border-color:var(--bd-acc);color:#fff;box-shadow:0 0 22px -4px var(--bd-acc)}
.bd-chip.main:hover{background:var(--bd-acc);color:#fff;filter:brightness(1.12)}
.bd-form{display:flex;gap:8px}.bd-form input{flex:1;min-width:0;background:var(--bd-bg);color:var(--bd-text);border:1px solid var(--bd-line);border-radius:12px;padding:10px 12px;font:inherit;outline:none}
.bd-form input:focus{border-color:var(--bd-acc2)}.bd-form button{background:var(--bd-acc);color:#fff;border:0;border-radius:12px;padding:0 16px;font:700 14px inherit;font-family:inherit;cursor:pointer}
.bd-form+.bd-chips{margin-top:8px}
@keyframes bdIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}@keyframes bdDot{0%,60%,100%{opacity:.25;transform:none}30%{opacity:1;transform:translateY(-3px)}}
@media (prefers-reduced-motion:reduce){.bd *{animation:none!important}}
`;

const ROBOT = `<svg class="bd-ava" viewBox="0 0 40 40" aria-hidden="true"><rect x="7" y="11" width="26" height="20" rx="7" fill="#1d2130" stroke="#35e0ff" stroke-width="2"/><circle cx="15" cy="21" r="3" fill="#35e0ff"/><circle cx="25" cy="21" r="3" fill="#ff3b47"/><path d="M20 11V5" stroke="#35e0ff" stroke-width="2" stroke-linecap="round"/><circle cx="20" cy="4" r="2.4" fill="#ff3b47"/><path d="M16 27h8" stroke="#9aa0b4" stroke-width="2" stroke-linecap="round"/></svg>`;

let cssDone = false;
const injectCss = () => { if (cssDone) return; cssDone = true; const s = document.createElement('style'); s.setAttribute('data-bot-demo', ''); s.textContent = CSS; document.head.appendChild(s); };

const digits = (s) => String(s).replace(/\D/g, '');
export function normalizePhone(s) {
  let d = digits(s);
  if (d.length === 11 && (d[0] === '8' || d[0] === '7')) d = d.slice(1);
  return d.length === 10 ? d : null;
}
const fmtPhone = (d) => `+7 ${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}`;

/** Оценка уборки: часы и бригада. Без цен. */
export function estimateCleaning({ type, area, rooms, extras }) {
  const k = [0.07, 0.12, 0.17][type] ?? 0.1; // ч на м² на человека
  let manHours = area * k + (rooms - 1) * 0.3 + extras * 0.6;
  const people = manHours > 12 ? 4 : manHours > 7 ? 3 : manHours > 3.5 ? 2 : 1;
  const hours = Math.max(1, Math.round((manHours / people) * 2) / 2);
  return { hours, people };
}

export function mountBotDemo(el, opts = {}) {
  injectCss();
  const o = { lang: 'ru', scenario: 'salon', phone: DEFAULT_PHONE, theme: 'dark', delay: 450, onLead: null, ...opts };
  let run = 0, root, log, foot, alive = true;
  const t = () => T[o.lang] || T.ru;

  const build = () => {
    el.innerHTML = '';
    root = document.createElement('div');
    root.className = 'bd';
    root.dataset.theme = o.theme;
    root.innerHTML = `<div class="bd-head">${ROBOT}<div class="bd-title"><b></b><small></small></div><div class="bd-ctl"></div></div><div class="bd-log" role="log" aria-live="polite"></div><div class="bd-foot"></div>`;
    el.appendChild(root);
    log = root.querySelector('.bd-log');
    foot = root.querySelector('.bd-foot');
    head();
  };
  const head = () => {
    root.querySelector('.bd-title b').textContent = t().botName;
    root.querySelector('.bd-title small').textContent = t().online;
    const ctl = root.querySelector('.bd-ctl');
    ctl.innerHTML = '';
    for (const l of ['ru', 'kk', 'en']) {
      const b = document.createElement('button');
      b.textContent = l === 'kk' ? 'KZ' : l.toUpperCase();
      b.setAttribute('aria-pressed', String(l === o.lang));
      b.onclick = () => api.setLang(l);
      ctl.appendChild(b);
    }
    const r = document.createElement('button');
    r.textContent = '↺'; r.title = t().restart; r.setAttribute('aria-label', t().restart);
    r.onclick = () => api.restart();
    ctl.appendChild(r);
  };

  const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
  const scroll = () => { log.scrollTop = log.scrollHeight; };
  const add = (cls, text) => { const m = document.createElement('div'); m.className = 'bd-m ' + cls; m.textContent = text; log.appendChild(m); scroll(); return m; };
  const say = async (id, text) => {
    const ty = document.createElement('div'); ty.className = 'bd-m bot bd-typing'; ty.innerHTML = '<i></i><i></i><i></i>'; log.appendChild(ty); scroll();
    await sleep(o.delay);
    if (id !== run) return;
    ty.remove(); add('bot', text);
  };
  const clearFoot = () => { foot.innerHTML = ''; };
  const chips = (items, { main = false, multi = false } = {}) => new Promise((res) => {
    clearFoot();
    const w = document.createElement('div'); w.className = 'bd-chips';
    const picked = new Set();
    items.forEach((label, i) => {
      const b = document.createElement('button');
      b.className = 'bd-chip' + (main ? ' main' : ''); b.textContent = label;
      b.onclick = () => {
        if (multi) { picked.has(i) ? picked.delete(i) : picked.add(i); b.setAttribute('aria-pressed', String(picked.has(i))); return; }
        res(i);
      };
      w.appendChild(b);
    });
    if (multi) { const d = document.createElement('button'); d.className = 'bd-chip main'; d.textContent = t().extrasDone; d.onclick = () => res([...picked].sort()); w.appendChild(d); }
    foot.appendChild(w);
  });
  const ask = (validate, quick = [], type = 'text') => new Promise((res) => {
    clearFoot();
    const f = document.createElement('form'); f.className = 'bd-form';
    f.innerHTML = `<input type="${type}" autocomplete="off" placeholder="${t().placeholder}" aria-label="${t().placeholder}"><button>${t().send}</button>`;
    const inp = f.querySelector('input');
    f.onsubmit = (e) => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; const r = validate(v); if (r.ok) res(r.value); else { add('bot', r.error); inp.select(); } };
    foot.appendChild(f);
    if (quick.length) { const w = document.createElement('div'); w.className = 'bd-chips'; quick.forEach((q) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bd-chip'; b.textContent = q; b.onclick = () => { inp.value = q; f.requestSubmit(); }; w.appendChild(b); }); foot.appendChild(w); }
    if (!matchMedia('(pointer:coarse)').matches) inp.focus({ preventScroll: true });
  });
  const days = () => {
    const out = [], base = new Date();
    for (let i = 0; i < 6; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i);
      const dd = String(d.getDate()).padStart(2, '0') + '.' + String(d.getMonth() + 1).padStart(2, '0');
      out.push({ label: (i === 0 ? t().today : i === 1 ? t().tomorrow : t().weekdays[d.getDay()]) + ' ' + dd, date: dd });
    }
    return out;
  };
  const slots = (dayIdx) => { // детерминированно «занятые» окна, чтобы демо выглядело живым
    const all = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
    return all.filter((_, i) => (i + dayIdx * 3) % 4 !== 1);
  };
  const card = (title, rows, note) => {
    const c = document.createElement('div'); c.className = 'bd-card';
    const h = document.createElement('h4'); h.textContent = title; c.appendChild(h);
    const dl = document.createElement('dl');
    rows.forEach(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; dl.append(dt, dd); });
    c.appendChild(dl);
    if (note) { const p = document.createElement('p'); p.textContent = note; c.appendChild(p); }
    log.appendChild(c); scroll();
  };
  const finish = async (id, lines) => {
    const text = [t().waGreeting, '', ...lines.map(([k, v]) => `${k}: ${v}`)].join('\n');
    const url = `https://wa.me/${o.phone}?text=${encodeURIComponent(text)}`;
    if (typeof o.onLead === 'function') { try { o.onLead({ scenario: o.scenario, lang: o.lang, text, url }); } catch { /* демо */ } }
    clearFoot();
    const w = document.createElement('div'); w.className = 'bd-chips';
    const a = document.createElement('a'); a.className = 'bd-chip main'; a.textContent = t().send_wa; a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.style.textDecoration = 'none';
    a.onclick = () => { if (id === run) add('note', t().sent); };
    const other = o.scenario === 'salon' ? 'cleaning' : 'salon';
    const b = document.createElement('button'); b.className = 'bd-chip'; b.textContent = t()[other]; b.onclick = () => api.setScenario(other);
    w.append(a, b); foot.appendChild(w);
    add('note', t().demoNote);
  };

  const salon = async (id) => {
    const L = t();
    await say(id, L.salonHello); if (id !== run) return;
    await say(id, L.service);
    const si = await chips(L.services); if (id !== run) return; add('me', L.services[si]);
    await say(id, L.master);
    const mi = await chips(L.masters); if (id !== run) return; add('me', L.masters[mi]);
    await say(id, L.day);
    const ds = days(); const di = await chips(ds.map((d) => d.label)); if (id !== run) return; add('me', ds[di].label);
    await say(id, L.time);
    const ts = slots(di); const ti = await chips(ts); if (id !== run) return; add('me', ts[ti]);
    await say(id, L.name);
    const name = await ask((v) => (v.length >= 2 ? { ok: true, value: v.slice(0, 40) } : { ok: false, error: L.name })); if (id !== run) return; add('me', name);
    await say(id, L.phone);
    const ph = await ask((v) => { const p = normalizePhone(v); return p ? { ok: true, value: p } : { ok: false, error: L.phoneBad }; }, [], 'tel'); if (id !== run) return; add('me', fmtPhone(ph));
    await say(id, L.summarySalon);
    const rows = [[L.l_service, L.services[si]], [L.l_master, L.masters[mi]], [L.l_date, ds[di].label], [L.l_time, ts[ti]], [L.l_name, name], [L.l_phone, fmtPhone(ph)]];
    card(L.salon, rows);
    await finish(id, rows);
  };

  const cleaning = async (id) => {
    const L = t();
    await say(id, L.cleanHello); if (id !== run) return;
    await say(id, L.type);
    const ty = await chips(L.types); if (id !== run) return; add('me', L.types[ty]);
    await say(id, L.area);
    const area = await ask((v) => { const n = parseInt(v, 10); return n >= 10 && n <= 500 ? { ok: true, value: n } : { ok: false, error: L.areaBad }; }, L.areaChips, 'number'); if (id !== run) return; add('me', area + ' м²');
    await say(id, L.rooms);
    const ri = await chips(L.roomsChips); if (id !== run) return; add('me', L.roomsChips[ri]);
    await say(id, L.extras);
    const ex = await chips(L.extrasList, { multi: true }); if (id !== run) return; add('me', ex.length ? ex.map((i) => L.extrasList[i]).join(', ') : L.none);
    await say(id, L.name);
    const name = await ask((v) => (v.length >= 2 ? { ok: true, value: v.slice(0, 40) } : { ok: false, error: L.name })); if (id !== run) return; add('me', name);
    await say(id, L.phone);
    const ph = await ask((v) => { const p = normalizePhone(v); return p ? { ok: true, value: p } : { ok: false, error: L.phoneBad }; }, [], 'tel'); if (id !== run) return; add('me', fmtPhone(ph));
    const est = estimateCleaning({ type: ty, area, rooms: ri + 1, extras: ex.length });
    const estText = `${L.estimate} ${est.hours} ${L.hours}, ${L.team.toLowerCase()}: ${est.people} ${L.people}`;
    await say(id, L.summaryClean);
    const rows = [[L.l_type, L.types[ty]], [L.l_area, area + ' м²'], [L.l_rooms, L.roomsChips[ri]], [L.l_extras, ex.length ? ex.map((i) => L.extrasList[i]).join(', ') : L.none], [L.l_est, estText], [L.l_name, name], [L.l_phone, fmtPhone(ph)]];
    card(L.cleaning, rows, L.priceNote);
    await finish(id, rows);
  };

  const start = () => { const id = ++run; build(); (o.scenario === 'cleaning' ? cleaning : salon)(id); };

  const api = {
    restart: start,
    setLang(l) { if (T[l]) { o.lang = l; start(); } },
    setScenario(s) { if (s === 'salon' || s === 'cleaning') { o.scenario = s; start(); } },
    destroy() { alive = false; run++; el.innerHTML = ''; },
    get state() { return { lang: o.lang, scenario: o.scenario, alive }; },
  };
  start();
  return api;
}

export default mountBotDemo;
