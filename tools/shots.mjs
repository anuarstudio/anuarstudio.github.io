// Скриншоты сайтов для сетки работ: node tools/shots.mjs http://localhost:5186
// Нужен запущенный dev-сервер. Результат: public/media/works/<папка>.webp (900px).
import { execFileSync } from 'node:child_process';
import { readdirSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const base = process.argv[2] || 'http://localhost:5186';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const FF = 'Z:/NoCapTools/ffmpeg/ffmpeg.exe';
const out = 'public/media/works';
mkdirSync(out, { recursive: true });
const only = process.argv.slice(3);
for (const d of readdirSync('sites')) {
  if (d.startsWith('_') || !existsSync(`sites/${d}/index.html`) || (only.length && !only.includes(d))) continue;
  const png = join(tmpdir(), `shot-${d}.png`);
  execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--window-size=1440,900', '--virtual-time-budget=9000', `--screenshot=${png}`, `${base}/sites/${d}/?lang=ru`], { stdio: 'ignore', timeout: 60000 });
  execFileSync(FF, ['-v', 'error', '-y', '-i', png, '-vf', 'scale=960:-1', '-q:v', '80', `${out}/${d}.webp`]);
  rmSync(png);
  console.log('ok', d);
}
