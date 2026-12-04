import '../../shared/base.css';
import './style.css';
import Lenis from 'lenis';
import { createI18n, reveal } from '../../shared/i18n.js';
import { CONTACT, wa } from '../../shared/config.js';
import { PROJECTS as ALL_PROJECTS } from '../../shared/projects.js';
import { TEXTS } from './texts.js';
import { CITY_TEXTS } from './texts-city.js';
import { createCity, isMobile, PLOTS, DISTRICTS, WORLD } from './city.js';
import { splitLines, rollText, magnetic, createSound } from './extras.js';
import { loadMedia, titleOf, descOf } from './media.js';
import { guard } from '../../shared/guard.js';
guard();

// тексты города поверх основных
const merge = (a, b) => {
  const o = { ...a };
  for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object' ? merge(a[k], b[k]) : b[k];
  return o;
};
const DICT = Object.fromEntries(Object.keys(TEXTS).map((l) => [l, merge(TEXTS[l], CITY_TEXTS[l] || {})]));
const i18n = createI18n(DICT);
const t = (k) => i18n.t(k);
const showAll = new URLSearchParams(location.search).has('all');
const $ = (s) => document.querySelector(s);
const root = document.documentElement;
// в городе только те проекты, кому хватило участка (см. FREE_PLOTS в city.js)
const PROJECTS = ALL_PROJECTS.filter((p) => PLOTS[p.id]);
const REAL = PROJECTS.filter((p) => !p.soon);
const SOON = PROJECTS.filter((p) => p.soon);
const DIST_LIST = { tokyo: 'reels', drawn: 'anim', tech: 'logos' };

// шаблоны заголовков, которые содержат вложенные data-i18n
document.querySelectorAll('.split').forEach((el) => {
  if (!el.dataset.i18n && !el.dataset.i18nHtml) el._tpl = el.innerHTML;
});
function resplit() {
  document.querySelectorAll('.split').forEach((el) => {
    if (el.dataset.i18n) el.textContent = t(el.dataset.i18n);
    else if (el.dataset.i18nHtml) el.innerHTML = t(el.dataset.i18nHtml);
    else if (el._tpl) {
      el.innerHTML = el._tpl;
      el.querySelectorAll('[data-i18n]').forEach((x) => (x.textContent = t(x.dataset.i18n)));
      el.querySelectorAll('[data-i18n-html]').forEach((x) => (x.innerHTML = t(x.dataset.i18nHtml)));
    }
    splitLines(el);
  });
}
const ext = (a) => {
  a.target = '_blank';
  a.rel = 'noopener';
};

// ---------- Контакты ----------
function applyContacts() {
  document.querySelectorAll('.js-wa').forEach((a) => {
    a.href = wa(CONTACT.whatsapp, t('contact.waText'));
    ext(a);
  });
  const rw = $('.js-reel-wa');
  rw.href = wa(CONTACT.whatsapp, t('reel.waText'));
  ext(rw);
  $('#botWa').href = wa(CONTACT.whatsapp, t('botDlg.waText'));
  ext($('#botWa'));
  document.querySelectorAll('.js-tg').forEach((a) => {
    if (!CONTACT.telegram) return a.remove();
    a.href = `https://t.me/${CONTACT.telegram}`;
    a.target = '_blank';
  });
  document.querySelectorAll('.js-ig').forEach((a) => {
    if (!CONTACT.instagram) return a.remove();
    a.href = `https://instagram.com/${CONTACT.instagram}`;
    a.target = '_blank';
  });
}

let tierTab = 0;
function renderTiers() {
  const tabs = t('tiers.tabs');
  $('#tierTabs').innerHTML = tabs.map((x, i) => `<button type="button" role="tab" aria-selected="${i === tierTab}" class="${i === tierTab ? 'on' : ''}" data-i="${i}">${x}</button>`).join('');
  const lv = t('tiers.levels');
  const items = t('tiers.items')[tierTab];
  $('#tierGrid').innerHTML = lv
    .map(
      ([n, d], i) => `<article class="tier t${i}"><span class="tier-n">0${i + 1}</span><h3>${n}</h3><p>${d}</p>
      <ul>${items[i].map((x) => `<li>${x}</li>`).join('')}</ul><i class="tier-bar"><b style="width:${34 + i * 33}%"></b></i></article>`,
    )
    .join('');
  const w = $('#tierWa');
  w.href = wa(CONTACT.whatsapp, t('tiers.waText') + tabs[tierTab]);
  ext(w);
}
$('#tierTabs').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  tierTab = +b.dataset.i;
  renderTiers();
});

function renderStatic() {
  $('#faqList').innerHTML = t('faq.items')
    .map(([q, a]) => `<details class="rv in"><summary>${q}<i></i></summary><p>${a}</p></details>`)
    .join('');
  $('#ppRows').innerHTML = t('pass.rows')
    .map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
    .join('');
  $('#srvList').innerHTML = t('srv.items')
    .map(
      ([ti, d, o, dist, main], i) =>
        `<article class="rv in ${main ? 'main' : ''}" style="--c:${DISTRICTS.find((x) => x.id === dist).color}"><b>0${i + 1}</b><h3>${ti}</h3><p>${d}</p><span class="offer">${o}</span>
        <a href="#city-sec" class="srv-go" data-dist="${dist}"><i></i>${t(`dist.${dist}.name`)} →</a></article>`,
    )
    .join('');
  const tags = t('tags')
    .split(' · ')
    .map((x) => `<span>${x}</span><i>✦</i>`)
    .join('');
  $('#tags').innerHTML = tags + tags + tags + tags;
  renderTiers();
}

// ---------- Город ----------
const cityEl = $('#city-sec');
const city = createCity({ canvas: $('#city'), cityEl, projects: PROJECTS, labelsEl: $('#labels'), photoSrc: './img/anuar-cut.webp' });
if (!city) document.body.classList.add('no-webgl');
if (new URLSearchParams(location.search).has('debug')) window.__city = city;
// остановки скролл-тура (если WebGL нет — те же по порядку)
const STOPS = city
  ? city.stops
  : [...REAL.map((p) => ({ kind: 'project', id: p.id, district: 'mega' })), ...DISTRICTS.map((d) => ({ kind: d.id === 'mega' ? 'soon' : 'district', id: d.id, district: d.id }))];
cityEl.style.height = `${STOPS.length * (isMobile ? 78 : 72) + 100}vh`;
let media = { reels: [], anim: [], logos: [], mockups: [] };

const nameOf = (p, l) => (p.soon ? p.niche[l] : p.public || showAll ? p.brand : p.niche[l]);
// сайт открывается у всех (по клику — в новой вкладке, портфолио остаётся открытым);
// название бизнеса видно только при public: true (после согласия владельца)
const canOpen = (p) => !p.soon && !!p.path;
const dName = (id) => t(`dist.${id}.name`);

function renderLabels(l) {
  if (!city) return;
  PROJECTS.forEach((p) => {
    city.labelEls[p.id].innerHTML = `<b style="--c:${p.color}"></b>${nameOf(p, l)}${p.soon ? `<em>${t('city.soon')}</em>` : ''}`;
  });
  DISTRICTS.forEach((d) => {
    city.distLabelEls[d.id].innerHTML = `<small>${t(`dist.${d.id}.srv`)}</small>${dName(d.id)}`;
  });
  city.botEl.textContent = t('dist.bubble');
  city.setLines({
    tokyo: { soon: t('screens.soon'), sub: t('screens.tokyo'), jp: 'まもなく' },
    drawn: { soon: t('screens.soon'), sub: t('screens.drawn'), jp: '' },
    tech: { soon: t('screens.soon'), sub: t('screens.tech'), jp: '', logo: t('screens.logo') },
  });
}

// ---------- Список работ ----------
function renderWork(l) {
  const rows = REAL.map(
    (p, i) => `<li><a href="${canOpen(p) ? p.path : '#city-sec'}"${canOpen(p) ? ' target="_blank" rel="noopener"' : ''} data-id="${p.id}" style="--c:${p.color}">
      <span class="wl-n">0${i + 1}</span>
      <span class="wl-name">${rollText(nameOf(p, l))}</span>
      <span class="wl-niche">${p.niche[l]}</span>
      <span class="wl-arr">↗</span></a></li>`,
  );
  if (SOON.length) rows.push(`<li class="wl-soon"><a href="#city-sec" data-id="mega" style="--c:#4d7cff"><span class="wl-n">+${SOON.length}</span>
    <span class="wl-soonlist"><b>${t('work.soonRow')}:</b> ${SOON.map((p) => `<span><i style="--c:${p.color}"></i>${p.niche[l]}</span>`).join('')}</span><span class="wl-arr">→</span></a></li>`);
  rows.push(`<li class="wl-head">${t('work.districts')}</li>`);
  DISTRICTS.filter((d) => d.id !== 'mega').forEach((d, i) => {
    rows.push(`<li><a href="#city-sec" data-id="${d.id}" style="--c:${d.color}"><span class="wl-n">${['Ⅱ', 'Ⅲ', 'Ⅳ'][i]}</span>
      <span class="wl-name">${rollText(dName(d.id))}</span><span class="wl-niche">${t(`dist.${d.id}.srv`)}</span><span class="wl-arr">→</span></a></li>`);
  });
  $('#workList').innerHTML = rows.join('');
}
const wl = $('#workList');
wl.addEventListener('pointerover', (e) => {
  const a = e.target.closest('a[data-id]');
  if (a) city?.focus(a.dataset.id);
});
wl.addEventListener('pointerleave', () => city?.focus(null));
wl.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-id]');
  if (!a) return;
  const p = PROJECTS.find((q) => q.id === a.dataset.id);
  if (p && canOpen(p)) return;
  e.preventDefault();
  city?.focus(null);
  goStop(a.dataset.id);
});

// ---------- Карточка остановки ----------
let curIdx = -1;
function setBtn(btn, text, href, off, extLink) {
  btn.textContent = text;
  btn.href = href;
  btn.classList.toggle('off', !!off);
  if (extLink) ext(btn);
  else btn.removeAttribute('target');
}
function fillCard(card, s, idx) {
  const l = i18n.lang;
  const q = (sel) => card.querySelector(sel);
  const btn = q('.cc-btn');
  const btn2 = q('.cc-btn2');
  btn2.hidden = true;
  btn.dataset.act = '';
  btn2.dataset.act = '';
  if (q('.cc-num')) q('.cc-num').textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(STOPS.length).padStart(2, '0');
  const stat = q('.cc-stat');
  if (stat) stat.textContent = '';
  if (s.kind === 'project') {
    const p = PROJECTS.find((x) => x.id === s.id);
    card.style.setProperty('--c', p.color);
    q('.cc-niche').textContent = p.niche[l];
    q('.cc-brand').textContent = p.soon ? t('city.inWork') : nameOf(p, l);
    q('.cc-desc').textContent = p.desc[l];
    if (stat && p.followers) stat.textContent = `${p.followers} ${t('city.followers')}`;
    if (canOpen(p)) setBtn(btn, t('city.open') + ' →', p.path, false, true);
    else if (p.soon) setBtn(btn, t('soonStop.btn'), wa(CONTACT.whatsapp, t('contact.waText') + p.niche[l]), true, true);
    else setBtn(btn, t('city.hidden'), wa(CONTACT.whatsapp, t('contact.waText') + p.niche[l]), true, true);
  } else if (s.kind === 'soon') {
    card.style.setProperty('--c', '#4d7cff');
    q('.cc-niche').textContent = `${t('dist.kicker')} I · ${t('dist.mega.srv')}`;
    q('.cc-brand').textContent = `${dName('mega')}: ${t('soonStop.title').toLowerCase()}`;
    q('.cc-desc').innerHTML = `${t('soonStop.desc')}<span class="cc-soon">${SOON.map((p) => `<span><i style="--c:${p.color}"></i>${p.niche[l]}</span>`).join('')}</span>`;
    setBtn(btn, t('soonStop.btn'), wa(CONTACT.whatsapp, t('contact.waText')), false, true);
  } else {
    const d = DISTRICTS.find((x) => x.id === s.id);
    const n = ['Ⅱ', 'Ⅲ', 'Ⅳ'][DISTRICTS.indexOf(d) - 1];
    card.style.setProperty('--c', d.color);
    q('.cc-niche').textContent = `${t('dist.kicker')} ${n} · ${t(`dist.${d.id}.srv`)}`;
    q('.cc-brand').textContent = dName(d.id);
    q('.cc-desc').textContent = t(`dist.${d.id}.desc`);
    const list = media[DIST_LIST[d.id]] || [];
    const total = d.id === 'tech' ? list.length + media.mockups.length : list.length;
    if (stat) stat.textContent = total ? `${t('dist.count')}: ${total}` : t('dist.soonScreens');
    if (d.id === 'tech') {
      setBtn(btn, t('dist.bot') + ' →', '#');
      btn.dataset.act = 'bot';
      btn2.hidden = false;
      setBtn(btn2, t('dist.logos'), '#');
      btn2.dataset.act = 'media:logos';
    } else {
      setBtn(btn, t('dist.watch') + ' →', '#');
      btn.dataset.act = `media:${DIST_LIST[d.id]}`;
    }
  }
}
function renderCard(idx, force) {
  if (idx === curIdx && !force) return;
  curIdx = idx;
  const s = STOPS[idx];
  const card = $('#cityCard');
  card.classList.remove('show');
  void card.offsetWidth;
  fillCard(card, s, idx);
  card.classList.add('show');
  $('#cityKicker').textContent = `${t('dist.kicker')} · ${t(`dist.${s.district}.srv`)}`;
  $('#cityTitle').textContent = dName(s.district);
  document.querySelectorAll('#distBar button').forEach((b) => b.classList.toggle('on', b.dataset.id === s.district));
}
function onCardAction(e) {
  const b = e.target.closest('[data-act]');
  if (!b || !b.dataset.act) return;
  e.preventDefault();
  const [act, list] = b.dataset.act.split(':');
  if (act === 'bot') openBot();
  else openMedia(list, 0);
}
$('#cityCard').addEventListener('click', onCardAction);
$('#exCard').addEventListener('click', onCardAction);

function cityIndex() {
  const len = cityEl.offsetHeight - innerHeight;
  const f = Math.min(1, Math.max(0, (scrollY - cityEl.offsetTop) / len));
  return Math.round(f * (STOPS.length - 1));
}
function scrollToStop(idx) {
  const top = cityEl.offsetTop + ((cityEl.offsetHeight - innerHeight) * idx) / (STOPS.length - 1);
  ambient.whoosh();
  const far = Math.abs(cityIndex() - idx) > 1 || scrollY < cityEl.offsetTop - innerHeight;
  lenis ? lenis.scrollTo(top, { duration: far ? 2.4 : 1.6 }) : scrollTo({ top, behavior: 'smooth' });
}
// id здания, квартала или 'mega'
function stopIndexOf(id) {
  let i = STOPS.findIndex((s) => s.id === id);
  if (i < 0 && SOON.some((p) => p.id === id)) i = STOPS.findIndex((s) => s.kind === 'soon');
  return Math.max(0, i);
}
function goStop(id) {
  if (document.body.classList.contains('exploring')) return goTo(id);
  city?.preload(id);
  if (!document.body.classList.contains('loaded')) finishIntro();
  scrollToStop(stopIndexOf(id));
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-dist]');
  if (!a || a.closest('#distBar')) return;
  e.preventDefault();
  goStop(a.dataset.dist);
});

// быстрые кнопки кварталов
function renderDistBar() {
  const html = DISTRICTS.map((d, i) => `<button type="button" data-id="${d.id}" style="--c:${d.color}"><b></b><span>${dName(d.id)}</span><small>${['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][i]} · ${t(`dist.${d.id}.srv`)}</small></button>`).join('');
  $('#distBar').innerHTML = html;
  $('#exDist').innerHTML = html;
}
$('#distBar').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) goStop(b.dataset.id);
});

const proc = $('#process');
const fill = $('#scaffoldFill');
function onScroll() {
  renderCard(cityIndex());
  const r = proc.getBoundingClientRect();
  const k = Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / (r.height * 0.8)));
  fill.style.transform = `scaleX(${k})`;
  document.querySelectorAll('.steps li').forEach((li, i) => li.classList.toggle('done', k > (i + 0.6) / 3));
  document.body.classList.toggle('scrolled', scrollY > 40);
}
addEventListener('scroll', onScroll, { passive: true });

function handlePick(pk) {
  if (!pk) return false;
  if (pk.type === 'project') {
    const p = PROJECTS.find((q) => q.id === pk.id);
    if (canOpen(p)) window.open(p.path, '_blank', 'noopener');
    else goStop(p.id);
  } else if (pk.type === 'bot') openBot();
  else if (pk.type === 'media') openMedia(pk.list, pk.index || 0);
  return true;
}
addEventListener('click', (e) => {
  if (!city || document.body.classList.contains('exploring')) return;
  if (e.target.closest('a,button,summary,details,.minimap,.passport,dialog,.work,.explore-ui,.panel,.hero-text')) return;
  handlePick(city.pickAt(e.clientX, e.clientY));
});

// ---------- Мини-карта: весь город, 4 квартала ----------
const MS = 320 / (WORLD.x1 - WORLD.x0);
const toMap = (x, z) => [(x - WORLD.x0) * MS, (z - WORLD.z0) * MS];
function drawMapOn(mx, bigLabels) {
  const cs = getComputedStyle(root);
  const ink = cs.getPropertyValue('--ink').trim();
  const line = cs.getPropertyValue('--mapline').trim();
  const acc = cs.getPropertyValue('--red').trim();
  mx.clearRect(0, 0, 320, 320);
  const cur = city.currentDistrict();
  // трассы
  mx.strokeStyle = line;
  mx.lineWidth = 4;
  DISTRICTS.forEach((d) => {
    const [x, y] = toMap(d.c[0], d.c[1]);
    mx.beginPath();
    mx.moveTo(x, y);
    const [x2, y2] = toMap(...DISTRICTS[(DISTRICTS.indexOf(d) + 1) % 4].c);
    if (d.id !== 'drawn') mx.lineTo(x2, y2);
    mx.stroke();
  });
  const [cx0, cy0] = toMap(0, -46);
  const [cx1, cy1] = toMap(46, -46);
  mx.beginPath();
  mx.moveTo(cx0, cy0);
  mx.lineTo(cx1, cy1);
  mx.stroke();
  DISTRICTS.forEach((d, i) => {
    const [x, y] = toMap(d.c[0] - 16.5, d.c[1] - 16.5);
    const w = 33 * MS;
    mx.globalAlpha = d.id === cur ? 0.32 : 0.14;
    mx.fillStyle = d.color;
    mx.fillRect(x, y, w, w);
    mx.globalAlpha = 1;
    mx.strokeStyle = d.id === cur ? ink : d.color;
    mx.lineWidth = d.id === cur ? 3 : 1.5;
    mx.strokeRect(x, y, w, w);
    mx.fillStyle = ink;
    mx.font = `700 ${bigLabels ? 17 : 22}px "JetBrains Mono", monospace`;
    mx.textAlign = 'left';
    mx.fillText(['Ⅰ', 'Ⅱ', 'Ⅲ', 'Ⅳ'][i] + (bigLabels ? ' ' + dName(d.id).split(' ')[0] : ''), x + 6, y + (bigLabels ? 19 : 24));
  });
  // улицы и ниши Мегаполиса
  mx.strokeStyle = line;
  mx.lineWidth = 1.5;
  [-12, -6, 0, 6, 12].forEach((v) => {
    const [a, b] = toMap(v, -15);
    const [, b2] = toMap(v, 15);
    mx.beginPath();
    mx.moveTo(a, b);
    mx.lineTo(a, b2);
    mx.stroke();
    const [c1, c2] = toMap(-15, v);
    const [c3] = toMap(15, v);
    mx.beginPath();
    mx.moveTo(c1, c2);
    mx.lineTo(c3, c2);
    mx.stroke();
  });
  PROJECTS.forEach((p) => {
    const [x, y] = toMap(...PLOTS[p.id]);
    const on = STOPS[curIdx]?.id === p.id;
    mx.fillStyle = p.color;
    const r = on ? 9 : p.soon ? 4 : 6;
    mx.fillRect(x - r, y - r, r * 2, r * 2);
    if (on) {
      mx.strokeStyle = ink;
      mx.lineWidth = 2;
      mx.strokeRect(x - 12, y - 12, 24, 24);
    }
  });
  const [ccx, ccz, lx, lz] = city.camXZ();
  const [px, py] = toMap(ccx, ccz);
  const ang = Math.atan2(lz - ccz, lx - ccx);
  mx.globalAlpha = 0.25;
  mx.fillStyle = acc;
  mx.beginPath();
  mx.moveTo(px, py);
  mx.arc(px, py, 70, ang - 0.4, ang + 0.4);
  mx.closePath();
  mx.fill();
  mx.globalAlpha = 1;
  mx.fillStyle = acc;
  mx.beginPath();
  mx.arc(Math.min(312, Math.max(8, px)), Math.min(312, Math.max(8, py)), 7, 0, 7);
  mx.fill();
}
const mm = $('#minimap');
const mmx = mm.getContext('2d');
const em = $('#exMap');
const emx = em.getContext('2d');
let mapT = 0;
function drawMap(now) {
  requestAnimationFrame(drawMap);
  if (!city || now - mapT < 90) return;
  mapT = now;
  if (document.body.classList.contains('exploring')) return drawMapOn(emx, true);
  if (scrollY < cityEl.offsetTop - innerHeight || scrollY > cityEl.offsetTop + cityEl.offsetHeight) return;
  drawMapOn(mmx, false);
}
requestAnimationFrame(drawMap);
function mapClick(e) {
  const c = e.currentTarget;
  const r = c.getBoundingClientRect();
  const x = ((e.clientX - r.left) / r.width) * 320;
  const y = ((e.clientY - r.top) / r.height) * 320;
  let id = null;
  let bd = 16;
  PROJECTS.forEach((p) => {
    const [px, py] = toMap(...PLOTS[p.id]);
    const d = Math.hypot(px - x, py - y);
    if (d < bd) {
      bd = d;
      id = p.id;
    }
  });
  if (!id) {
    let best = 1e9;
    DISTRICTS.forEach((d) => {
      const [px, py] = toMap(...d.c);
      const dd = Math.hypot(px - x, py - y);
      if (dd < best) {
        best = dd;
        id = d.id;
      }
    });
  }
  goStop(id);
}
mm.addEventListener('click', mapClick);
em.addEventListener('click', mapClick);

// ---------- Темы и звук ----------
const ambient = createSound();
const META = { night: '#060914', day: '#e8e3d9', blueprint: '#0b3a8c' };
function setTheme(name) {
  root.dataset.theme = name;
  localStorage.setItem('theme', name);
  document.querySelectorAll('#themes button').forEach((b) => b.classList.toggle('on', b.dataset.theme === name));
  document.querySelector('meta[name="theme-color"]').content = META[name];
  if (root.dataset.prevTheme && root.dataset.prevTheme !== name) ambient.themeSwitch();
  root.dataset.prevTheme = name;
  city?.setTheme(name);
  ambient.setTheme(name);
}
$('#themes').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) setTheme(b.dataset.theme);
});
setTheme(root.dataset.theme || 'night');
$('#sound').addEventListener('click', (e) => {
  const on = ambient.toggle();
  e.currentTarget.setAttribute('aria-pressed', on);
  e.currentTarget.classList.toggle('on', on);
});

// ---------- Просмотр работ (видео, логотипы) ----------
const mdlg = $('#mediaDlg');
let mList = 'reels';
let mIdx = 0;
function openMedia(list, idx) {
  mList = list;
  mIdx = idx;
  renderMedia();
  if (!mdlg.open) mdlg.showModal();
}
function renderMedia() {
  const items = media[mList] || [];
  const stage = $('#mdStage');
  stage.querySelector('video')?.pause();
  const dist = { reels: 'tokyo', anim: 'drawn', logos: 'tech', mockups: 'tech' }[mList];
  $('#mdKicker').textContent = `${dName(dist)} · ${t(`dist.${dist}.srv`)}`;
  const l = i18n.lang;
  $('#mdPrev').hidden = $('#mdNext').hidden = items.length < 2;
  const w = $('#mdWa');
  ext(w);
  if (!items.length) {
    stage.className = 'md-stage empty';
    stage.innerHTML = '<i class="play big"></i>';
    $('#mdTitle').textContent = t('media.emptyT');
    $('#mdText').textContent = t('media.emptyP');
    w.href = wa(CONTACT.whatsapp, t('reel.waText'));
    return;
  }
  const it = items[((mIdx % items.length) + items.length) % items.length];
  const isVid = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(it.src);
  stage.className = `md-stage ${isVid ? 'vid' : 'img'}`;
  stage.innerHTML = isVid
    ? `<video src="${it.src}" ${it.poster ? `poster="${it.poster}"` : ''} controls playsinline autoplay loop></video>`
    : `<img src="${it.src}" alt="${titleOf(it, l)}" />`;
  $('#mdTitle').textContent = titleOf(it, l) || dName(dist);
  const tier = it.tier ? t('tiers.levels')[{ start: 0, business: 1, premium: 2 }[it.tier]]?.[0] : '';
  $('#mdText').textContent = [tier, descOf(it, l)].filter(Boolean).join(' · ');
  w.href = wa(CONTACT.whatsapp, t('media.waText') + (titleOf(it, l) || dName(dist)));
}
$('#mdPrev').addEventListener('click', () => {
  mIdx--;
  renderMedia();
});
$('#mdNext').addEventListener('click', () => {
  mIdx++;
  renderMedia();
});
mdlg.addEventListener('close', () => mdlg.querySelector('video')?.pause());

// ---------- Демо-бот из соседнего чата (src/demos/bot), если он есть ----------
const BOT = import.meta.glob('../demos/bot/{index,bot}.js');
const bdlg = $('#botDlg');
let botOff = null;
let botScenario = 'salon';
async function openBot() {
  botScenario = botScenario === 'salon' ? 'cleaning' : 'salon';
  const mount = $('#botMount');
  bdlg.showModal();
  const load = Object.values(BOT)[0];
  if (!load) {
    mount.innerHTML = `<p class="bot-soon">${t('botDlg.soon')}</p>`;
    return;
  }
  mount.innerHTML = '';
  try {
    const mod = await load();
    const fn = mod.mountBotDemo || mod.mount || mod.default;
    const lang = i18n.lang === 'kz' ? 'kk' : i18n.lang;
    const dark = root.dataset.theme !== 'day';
    const r = await fn(mount, { lang, scenario: botScenario, phone: CONTACT.whatsapp, theme: dark ? 'dark' : 'light' });
    botOff = typeof r === 'function' ? r : () => r?.destroy?.();
  } catch {
    mount.innerHTML = `<p class="bot-soon">${t('botDlg.soon')}</p>`;
  }
}
bdlg.addEventListener('close', () => {
  botOff?.();
  botOff = null;
});
document.querySelectorAll('.js-dlg-close').forEach((b) => b.addEventListener('click', () => b.closest('dialog').close()));
[mdlg, bdlg].forEach((d) => d.addEventListener('click', (e) => e.target === d && d.close()));

// ---------- Шоурил: если рилсы уже есть — открываем их ----------
const reel = $('#reel');
document.querySelectorAll('.js-reel').forEach((b) =>
  b.addEventListener('click', () => {
    if (media.reels.length) openMedia('reels', 0);
    else reel.showModal();
  }),
);
$('.js-reel-close').addEventListener('click', () => reel.close());
reel.addEventListener('click', (e) => {
  if (e.target === reel) reel.close();
});

// ---------- Плавный скролл ----------
let lenis = null;
if (!isMobile && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  lenis = new Lenis({ lerp: 0.09 });
  lenis.stop();
  const raf = (tm) => {
    lenis.raf(tm);
    requestAnimationFrame(raf);
  };
  requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach((a) =>
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 || a.dataset.dist) return;
      e.preventDefault();
      if (!document.body.classList.contains('loaded')) finishIntro();
      lenis.scrollTo(id);
    }),
  );
}
document.querySelectorAll('.js-go-work').forEach((a) => a.addEventListener('click', () => finishIntro()));
magnetic();

// ---------- Звуки интерфейса ----------
let lastTick = 0;
document.addEventListener('pointerover', (e) => {
  if (!e.target.closest?.('.btn, .work-list a, .themes button, .links a, [data-lang-switch] button, .ex-chips button, .dist-bar button, .tier-tabs button, .hs-card, summary')) return;
  const tm = performance.now();
  if (tm - lastTick > 70) {
    lastTick = tm;
    ambient.tick();
  }
});
document.addEventListener('click', (e) => {
  if (e.target.closest?.('a, button, summary')) ambient.click();
});
let lastFocus = null;
wl.addEventListener('pointerover', (e) => {
  const a = e.target.closest('a[data-id]');
  if (a && a.dataset.id !== lastFocus) {
    lastFocus = a.dataset.id;
    ambient.whoosh();
  }
});
wl.addEventListener('pointerleave', () => (lastFocus = null));

// ---------- Свободная прогулка ----------
const exUi = $('#exploreUi');
function exCard(id) {
  const s = STOPS.find((q) => q.id === id) || (PROJECTS.find((p) => p.id === id) && { kind: 'project', id, district: 'mega' });
  if (!s) return;
  fillCard($('#exCard'), s, STOPS.indexOf(s));
  $('#exCard').classList.add('show');
  document.querySelectorAll('#exChips button, #exDist button').forEach((x) => x.classList.toggle('on', x.dataset.id === id));
}
function goTo(id) {
  city?.flyTo(id);
  city?.preload(id);
  ambient.whoosh();
  exCard(id);
}
function renderChips(l) {
  $('#exChips').innerHTML = PROJECTS.map((p) => `<button type="button" data-id="${p.id}" style="--c:${p.color}"><b></b>${nameOf(p, l)}</button>`).join('');
}
$('#exChips').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) goTo(b.dataset.id);
});
$('#exDist').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (b) goTo(b.dataset.id);
});
function setExplore(on) {
  if (!city) return;
  document.body.classList.toggle('exploring', on);
  exUi.hidden = !on;
  city.explore(on);
  city.focus(null);
  if (on) {
    lenis?.stop();
    $('#exCard').classList.remove('show');
    ambient.whoosh();
  } else lenis?.start();
}
city?.onPick((pk) => {
  if (pk.type === 'project') goTo(pk.id);
  else handlePick(pk);
});
document.querySelectorAll('.js-explore').forEach((b) => b.addEventListener('click', () => setExplore(true)));
$('.js-ex-exit').addEventListener('click', () => setExplore(false));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && document.body.classList.contains('exploring') && !document.querySelector('dialog[open]')) setExplore(false);
});
// подсветка чипа квартала, над которым камера
setInterval(() => {
  if (!city || !document.body.classList.contains('exploring')) return;
  const d = city.currentDistrict();
  document.querySelectorAll('#exDist button').forEach((x) => x.classList.toggle('cur', x.dataset.id === d));
  $('#exChips').hidden = d !== 'mega';
}, 400);

// ---------- Язык ----------
let ready = false;
i18n.on((l) => {
  applyContacts();
  renderStatic();
  renderLabels(l);
  renderWork(l);
  renderChips(l);
  renderDistBar();
  renderCard(cityIndex(), true);
  city?.setBoard(t('hero.board'));
  if (ready) resplit();
});
i18n.apply();
let rt = 0;
addEventListener('resize', () => {
  clearTimeout(rt);
  rt = setTimeout(resplit, 200);
});

// работы из соседних чатов
loadMedia().then((m) => {
  media = m;
  city?.setMedia(m);
  renderCard(cityIndex(), true);
});

// ---------- Интро ----------
function finishIntro() {
  if (document.body.classList.contains('loaded')) return;
  city?.skipIntro();
  document.body.classList.add('loaded');
  lenis?.start();
  reveal();
  reveal('.split');
  onScroll();
}
$('#intro').addEventListener('click', () => city?.skipIntro());
addEventListener('wheel', () => city?.skipIntro(), { passive: true, once: true });
addEventListener('touchstart', () => city?.skipIntro(), { passive: true, once: true });
// заголовок показываем сразу, не дожидаясь шрифтов дольше 1 с
let started = false;
const start = () => {
  if (started) return;
  started = true;
  ready = true;
  resplit();
  document.querySelectorAll('.hero .split').forEach((el) => el.classList.add('in'));
  if (city) city.startIntro(finishIntro);
  else finishIntro();
};
document.fonts.ready.then(start);
setTimeout(start, 1000);
setTimeout(finishIntro, 5000);
