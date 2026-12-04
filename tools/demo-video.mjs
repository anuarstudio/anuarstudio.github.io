// Видео-демо концептов для рассылки: вертикальные 1080×1920, ~15 секунд, как запись экрана телефона.
// Нужен запущенный dev-сервер. Запуск: node tools/demo-video.mjs http://localhost:5179 [папка ...]
// Результат: ../Рассылка лидам/Видео-демо/<ниша>.mp4
// Как работает: headless Chrome по CDP в режиме телефона, Page.startScreencast собирает кадры,
// сценарий плавно листает страницу и нажимает пару кнопок, ffmpeg склеивает кадры по их времени.
import { spawn, execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const base = process.argv[2] || 'http://localhost:5179';
const only = process.argv.slice(3);
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FF = 'Z:/NoCapTools/ffmpeg/ffmpeg.exe';
const OUT = '../Рассылка лидам/Видео-демо';
mkdirSync(OUT, { recursive: true });

// [папка, имя файла, шаги]. Шаг: ['see', селектор] — плавно доехать до блока; ['tap', селектор] — нажать; ['wait', мс]
const SITES = [
  ['arai-business', 'салон-красоты', [['wait', 1500], ['see', '#price, #services, section:nth-of-type(2)'], ['wait', 1200], ['see', '#book, form'], ['wait', 1500]]],
  ['kezek-business', 'барбершоп', [['wait', 1500], ['see', '#price'], ['wait', 1000], ['see', '#book'], ['wait', 1500]]],
  ['ulybka-business', 'стоматология', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1000], ['see', 'section:nth-of-type(4)'], ['wait', 1500]]],
  ['gul-business', 'цветы', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['utro-business', 'кофейня', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['sila-business', 'фитнес', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(4)'], ['wait', 1500]]],
  ['blesk-business', 'детейлинг', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['bilim-business', 'курсы', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['tobe-business', 'бургерная', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['sheber-business', 'ремонт-квартир', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['jel-business', 'одежда', [['wait', 1500], ['see', 'section:nth-of-type(2)'], ['wait', 1200], ['see', 'section:nth-of-type(3)'], ['wait', 1500]]],
  ['komir-grill', 'шашлык', [['wait', 1500], ['see', '#menu'], ['tap', '.wts button:nth-child(3)'], ['tap', '[data-add]'], ['wait', 700], ['see', '#calc'], ['tap', '#appetite button:nth-child(3)'], ['wait', 900], ['tap', '#calcAdd'], ['wait', 2200]]],
  ['dos-vet', 'ветклиника', [['wait', 1500], ['see', '#services'], ['tap', '#pets [data-p=d]'], ['wait', 900], ['see', '#vacc'], ['wait', 1200], ['see', '#book'], ['tap', '#slots button:not([disabled])'], ['wait', 1500]]],
  ['rul-auto', 'автошкола', [['wait', 1500], ['see', '#calc'], ['tap', '#pay button:nth-child(3)'], ['wait', 900], ['see', '#quiz'], ['tap', '#qbox [data-o="1"]'], ['wait', 1300], ['see', '#groups'], ['wait', 1200]]],
  ['kilt-realty', 'недвижимость', [['wait', 1500], ['see', '#catalog'], ['tap', '#fRooms [data-k="2"]'], ['wait', 900], ['tap', '.heart'], ['wait', 700], ['see', '#mortgage'], ['wait', 1500]]],
  ['aru-skin', 'косметика', [['wait', 1500], ['see', '#quiz'], ['tap', '[data-q=skin][data-v=c]'], ['wait', 600], ['tap', '[data-q=care][data-v=pores]'], ['wait', 600], ['tap', '[data-q=mode][data-v=min]'], ['wait', 1300], ['tap', '#qAdd'], ['wait', 2200]]],
  ['fix-point', 'ремонт-телефонов', [['wait', 1500], ['see', '#calc'], ['tap', '#brand [data-k=samsung]'], ['wait', 600], ['tap', '#issue [data-k=battery]'], ['wait', 1200], ['see', '#status'], ['wait', 1500]]],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function cdp(port) {
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
      const pg = list.find((t) => t.type === 'page');
      if (pg) return pg.webSocketDebuggerUrl;
    } catch { /* ещё стартует */ }
    await sleep(200);
  }
  throw new Error('chrome не ответил');
}

async function record([dir, name, steps], port) {
  const prof = join(tmpdir(), `demo-prof-${port}`);
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--hide-scrollbars', '--mute-audio', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=390,693', 'about:blank'], { stdio: 'ignore' });
  const ws = new WebSocket(await cdp(port));
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const wait = new Map();
  const frames = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && wait.has(d.id)) { wait.get(d.id)(d.result); wait.delete(d.id); }
    if (d.method === 'Page.screencastFrame') {
      frames.push([d.params.metadata.timestamp, d.params.data]);
      ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId: d.params.sessionId } }));
    }
  };
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = (expr) => send('Runtime.evaluate', { expression: expr, awaitPromise: true });

  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 693, deviceScaleFactor: 2, mobile: true });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await send('Page.navigate', { url: `${base}/sites/${dir}/?lang=ru` });
  await sleep(3500);
  // плавная прокрутка к блоку за ~1,4 с (без Lenis-зависимостей)
  await js(`window.__see = (sel) => new Promise((done) => {
    const el = document.querySelector(sel); if (!el) return done();
    const from = scrollY, to = Math.max(0, el.getBoundingClientRect().top + scrollY - 70), t0 = performance.now(), D = 1400;
    const f = (now) => { const k = Math.min(1, (now - t0) / D), e = k < .5 ? 2*k*k : 1 - (-2*k+2)**2/2; scrollTo(0, from + (to - from) * e); k < 1 ? requestAnimationFrame(f) : setTimeout(done, 150); };
    requestAnimationFrame(f);
  }); 1`);
  await send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: 780, maxHeight: 1386, everyNthFrame: 1 });
  for (const [k, v] of steps) {
    if (k === 'wait') await sleep(v);
    if (k === 'see') { await js(`__see(${JSON.stringify(v)})`); await sleep(500); }
    if (k === 'tap') { await js(`(() => { const el = document.querySelector(${JSON.stringify(v)}); if (el) { el.scrollIntoView({ block: 'nearest', behavior: 'instant' }); el.click(); } })()`); await sleep(500); }
  }
  await send('Page.stopScreencast');
  ws.close();
  chrome.kill();

  // кадры → mp4 по реальным таймстемпам
  const tmp = join(tmpdir(), `demo-${dir}`);
  rmSync(tmp, { recursive: true, force: true });
  mkdirSync(tmp);
  let list = 'ffconcat version 1.0\n';
  frames.forEach(([ts, data], i) => {
    const f = `f${String(i).padStart(5, '0')}.jpg`;
    writeFileSync(join(tmp, f), Buffer.from(data, 'base64'));
    const next = frames[i + 1] ? frames[i + 1][0] : ts + 0.5;
    list += `file ${f}\nduration ${Math.max(0.01, next - ts).toFixed(3)}\n`;
  });
  list += `file f${String(frames.length - 1).padStart(5, '0')}.jpg\n`;
  writeFileSync(join(tmp, 'list.txt'), list);
  const out = `${OUT}/${name}.mp4`;
  execFileSync(FF, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list.txt'),
    '-vf', 'scale=1080:1920:flags=lanczos,fps=30,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '23', '-movflags', '+faststart', out]);
  rmSync(tmp, { recursive: true, force: true });
  rmSync(prof, { recursive: true, force: true });
  console.log('ok', name, frames.length, 'кадров');
}

let port = 9333;
for (const s of SITES) {
  if (only.length && !only.includes(s[0])) continue;
  if (!existsSync(`sites/${s[0]}/index.html`)) { console.log('нет папки', s[0]); continue; }
  try { await record(s, port++); } catch (e) { console.log('ошибка', s[0], e.message); }
}
