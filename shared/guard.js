// Защита прототипов от копирования: работает только на своём домене,
// плашка «Прототип» восстанавливается, если её удалить или спрятать,
// фото и видео нельзя сохранить правым кликом или перетаскиванием.
// Это не замок (код в браузере всегда виден), а защита от простой кражи «Сохранить страницу».

const OWN = [97, 110, 117, 97, 114, 115, 116, 117, 100, 105, 111]; // имя проекта на Vercel
const ok = (h) => {
  const own = String.fromCharCode(...OWN);
  return h === 'localhost' || h === '127.0.0.1' || h === '[::1]' || /^192\.168\.|^10\./.test(h)
    || h === own + '.vercel.app' || (h.startsWith(own + '-') && h.endsWith('.vercel.app'));
};
const HOME = 'https://' + String.fromCharCode(...OWN) + '.vercel.app/';

const STOLEN = {
  ru: ['Это прототип, сделанный Ануаром', 'Сайт показан без разрешения автора. Хотите такой же для своего бизнеса — напишите мне.', 'Перейти к Ануару'],
  kz: ['Бұл Ануар жасаған прототип', 'Сайт авторының рұқсатынсыз көрсетілген. Бизнесіңізге осындай керек болса, маған жазыңыз.', 'Ануарға өту'],
  en: ['This is a prototype made by Anuar', 'This site is shown without the author’s permission. Want one for your business? Message me.', 'Go to Anuar'],
};

function lockPage() {
  const l = (localStorage.getItem('lang') || navigator.language || 'ru').slice(0, 2);
  const [h, p, b] = STOLEN[l] || STOLEN.ru;
  document.documentElement.innerHTML = `<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h}</title></head>
<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#070b1d;color:#fffaf0;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px">
<div><h1 style="font-size:28px;margin:0 0 12px">${h}</h1><p style="opacity:.75;max-width:420px;margin:0 auto 24px">${p}</p>
<a href="${HOME}" style="display:inline-block;padding:14px 24px;border-radius:999px;background:#ffd23f;color:#111;font-weight:700;text-decoration:none">${b} →</a></div></body>`;
}

let started = false;
export function guard({ bar } = {}) {
  if (started) return;
  started = true;
  if (!ok(location.hostname)) { lockPage(); return; }
  // не даём встроить сайт в чужую страницу (на Vercel это ещё и заголовок frame-ancestors)
  if (window.top !== window.self) {
    try { window.top.location = location.href; } catch { lockPage(); return; }
  }

  // фото и видео: без «Сохранить картинку как» и перетаскивания
  const media = (el) => el && el.closest?.('img, video, picture, figure, canvas');
  document.addEventListener('contextmenu', (e) => { if (media(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', (e) => { if (media(e.target)) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    const k = e.key?.toLowerCase();
    if ((e.ctrlKey || e.metaKey) && (k === 's' || k === 'u')) e.preventDefault();
  });
  const st = document.createElement('style');
  st.textContent = 'img,video{-webkit-user-drag:none;user-select:none;-webkit-touch-callout:none}';
  document.head.append(st);

  console.log('%c© Ануар · anuarstudio', 'font:700 14px system-ui;color:#ffd23f');
  console.log('Прототип сделан Ануаром. Копирование и публикация без разрешения запрещены.');

  if (!bar) return;
  // плашка «Прототип» возвращается, если её удалили или спрятали стилями
  const heal = () => {
    if (!bar.isConnected) document.body.append(bar);
    const cs = getComputedStyle(bar);
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.5 || bar.offsetHeight < 8) {
      bar.removeAttribute('style');
      bar.className = 'proto-bar';
      bar.style.setProperty('display', 'flex', 'important');
      bar.style.setProperty('visibility', 'visible', 'important');
      bar.style.setProperty('opacity', '1', 'important');
    }
  };
  new MutationObserver(heal).observe(document.body, { childList: true });
  setInterval(heal, 1500);
}
