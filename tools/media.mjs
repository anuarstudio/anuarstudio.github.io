// Видео в портфолио без ручной работы:  npm run media  (запускается и сам перед каждой сборкой)
//
// 1. Кидаешь ролик в папку «3D-портфолио/Видео в портфолио/<категория>/»:
//      рилсы/  моушн/  2d/  nocap/
//    Уровень можно указать в конце имени: «Кофейня премиум.mp4», «Клиника старт.mov» (старт / бизнес / премиум).
// 2. Скрипт сжимает ролик до 1280 px (H.264, быстрый старт), делает обложку и лёгкое превью для экранов в городе,
//    добавляет строку в public/media/video/manifest.json и переносит исходник в «готово/».
// 3. Плюс проверка: у каждого ролика в public/media/video есть обложка и превью, в манифесте нет битых ссылок.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, renameSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, extname, basename, dirname } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const VID = join(root, 'public', 'media', 'video');
const INBOX = join(root, '..', 'Видео в портфолио');
const MANIFEST = join(VID, 'manifest.json');
const CATS = { рилсы: 'reel', reels: 'reel', моушн: 'motion', motion: 'motion', '2d': '2d', nocap: 'nocap' };
const LEVELS = { старт: 'start', start: 'start', бизнес: 'business', business: 'business', премиум: 'premium', premium: 'premium' };

function findTool(name) {
  const local = join(process.env.FFMPEG_DIR || 'Z:\\NoCapTools\\ffmpeg', name + '.exe');
  if (existsSync(local)) return local;
  try {
    execFileSync(name, ['-version'], { stdio: 'ignore' });
    return name;
  } catch {
    return null;
  }
}
const FF = findTool('ffmpeg');
const FP = findTool('ffprobe');
const run = (args) => execFileSync(FF, ['-v', 'error', '-y', ...args], { stdio: 'inherit' });

const TR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya', ә: 'a', ғ: 'g', қ: 'q', ң: 'n', ө: 'o', ұ: 'u', ү: 'u', һ: 'h', і: 'i' };
const slug = (s) =>
  [...s.toLowerCase()].map((c) => (TR[c] ?? c)).join('').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'video';

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : { version: 1, items: [] };
const items = manifest.items;
let changed = false;
const notes = [];

function probe(file) {
  if (!FP) return {};
  try {
    const j = JSON.parse(execFileSync(FP, ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', file]).toString());
    return { duration: +(+j.format.duration).toFixed(2), width: j.streams[0].width, height: j.streams[0].height };
  } catch {
    return {};
  }
}
function extras(mp4) {
  const base = mp4.replace(/\.mp4$/i, '');
  if (!existsSync(base + '.jpg')) {
    run(['-ss', '1', '-i', mp4, '-frames:v', '1', '-vf', "scale='min(720,iw)':-2", '-q:v', '4', base + '.jpg']);
    notes.push('обложка: ' + basename(base) + '.jpg');
  }
  if (!existsSync(base + '.prev.mp4')) {
    run(['-ss', '1', '-t', '8', '-i', mp4, '-an', '-vf', "scale=-2:'min(426,ih)',fps=20", '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', base + '.prev.mp4']);
    notes.push('превью: ' + basename(base) + '.prev.mp4');
  }
}
function addEntry(file, { title, category, level, license }) {
  const id = basename(file, '.mp4');
  const p = probe(join(VID, file));
  items.push({
    id,
    title: { ru: title, kk: title, en: title },
    category,
    level,
    file: `media/video/${file}`,
    cover: `media/video/${id}.jpg`,
    ...p,
    size_bytes: statSync(join(VID, file)).size,
    license: license || { ru: 'Работа автора.', en: "Author's work." },
  });
  changed = true;
  notes.push(`в манифест: ${id} (${category}, ${level}) — название поправь в manifest.json, если нужно`);
}

// 1. Входящие
if (existsSync(INBOX)) {
  for (const dir of readdirSync(INBOX, { withFileTypes: true })) {
    if (!dir.isDirectory() || !CATS[dir.name.toLowerCase()]) continue;
    const category = CATS[dir.name.toLowerCase()];
    const src = join(INBOX, dir.name);
    for (const f of readdirSync(src)) {
      if (!/\.(mp4|mov|m4v|webm|mkv)$/i.test(f)) continue;
      if (!FF) {
        notes.push('нет ffmpeg — входящие видео пропущены');
        break;
      }
      let name = basename(f, extname(f)).trim();
      let level = 'business';
      const m = name.match(/[\s_-]+(старт|бизнес|премиум|start|business|premium)$/i);
      if (m) {
        level = LEVELS[m[1].toLowerCase()];
        name = name.slice(0, m.index).trim();
      }
      let id = `${category}-${slug(name)}${m ? '-' + level : ''}`;
      while (existsSync(join(VID, id + '.mp4'))) id += '-2';
      const out = join(VID, id + '.mp4');
      console.log('сжимаю', f, '→', id + '.mp4');
      run(['-i', join(src, f), '-vf', "scale='if(gte(iw,ih),min(1280,iw),-2)':'if(gte(iw,ih),-2,min(1280,ih))'", '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]);
      extras(out);
      addEntry(id + '.mp4', { title: name, category, level });
      const done = join(src, 'готово');
      mkdirSync(done, { recursive: true });
      renameSync(join(src, f), join(done, f));
    }
  }
} else {
  mkdirSync(INBOX, { recursive: true });
  for (const d of ['рилсы', 'моушн', '2d', 'nocap']) mkdirSync(join(INBOX, d), { recursive: true });
  notes.push('создал папку «Видео в портфолио» с подпапками рилсы / моушн / 2d / nocap');
}

// 2. Проверка того, что уже лежит в public/media/video
for (const f of readdirSync(VID)) {
  if (!/\.mp4$/i.test(f) || /\.prev\.mp4$/i.test(f)) continue;
  if (FF) extras(join(VID, f));
  if (!items.some((x) => basename(x.file || '') === f)) {
    const id = basename(f, '.mp4');
    addEntry(f, { title: id, category: id.split('-')[0] in { reel: 1, motion: 1, '2d': 1, nocap: 1 } ? id.split('-')[0] : 'reel', level: 'business' });
  }
}
for (let i = items.length - 1; i >= 0; i--) {
  const f = items[i].file && join(VID, basename(items[i].file));
  if (!f || !existsSync(f)) {
    notes.push(`убрал из манифеста: ${items[i].id} (файла нет)`);
    items.splice(i, 1);
    changed = true;
  }
}
if (changed) writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2) + '\n');
console.log(notes.length ? 'Видео:\n- ' + notes.join('\n- ') : `Видео: всё на месте (${items.length} шт.)`);
