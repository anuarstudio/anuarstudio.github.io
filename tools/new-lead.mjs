// Новый лид одной командой:
//   npm run new-lead -- --folder king-barber --brand "King Barber" --niche "Барбершоп|Барбершоп|Barbershop" --wa 77011234567 --ig king_barber --followers 12K --color "#c9a36a" --icon gem
// Делает: копирует шаблон tools/lead-template → sites/<folder>/, подставляет данные,
// добавляет проект в shared/projects.js (занимает первый участок «строится»).
// Сборка (vite.config.js) и город подхватят сайт сами.
import { readFileSync, writeFileSync, mkdirSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const args = {};
const av = process.argv.slice(2);
for (let i = 0; i < av.length; i++) if (av[i].startsWith('--')) args[av[i].slice(2)] = av[i + 1]?.startsWith('--') ? true : av[++i];

const need = ['folder', 'brand', 'niche', 'wa'];
const miss = need.filter((k) => !args[k]);
if (miss.length) {
  console.log(`Не хватает: ${miss.map((k) => '--' + k).join(', ')}

Пример:
  npm run new-lead -- --folder king-barber --brand "King Barber" --niche "Барбершоп|Барбершоп|Barbershop" --wa 77011234567 --ig king_barber --followers 12K --color "#c9a36a"

--folder     папка сайта (латиница, через дефис)
--brand      название бизнеса
--niche      ниша "RU|KZ|EN" (если одна — подставится во все языки)
--wa         WhatsApp без +
--ig         Instagram без @ (необязательно)
--followers  подписчики, например 12K (необязательно)
--color      цвет бренда (по умолчанию #4d7cff)
--icon       объект на крыше в городе: gem, pie, bubbles, flower, balloons, tooth, car, orb, dish (по умолчанию gem)
--id         короткий id в projects.js (по умолчанию = folder)
--city       город (по умолчанию Астана)`);
  process.exit(1);
}

const folder = String(args.folder).toLowerCase().replace(/[^a-z0-9-]/g, '-');
const id = String(args.id || folder);
const [nRu, nKz = nRu, nEn = nRu] = String(args.niche).split('|').map((s) => s.trim());
const color = String(args.color || '#4d7cff');
const city = String(args.city || 'Астана');
const wa = String(args.wa).replace(/\D/g, '');
const ig = String(args.ig || '').replace(/^@/, '');
const esc = (s) => String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'");

const dst = join(root, 'sites', folder);
if (existsSync(dst)) {
  console.error(`Папка sites/${folder} уже есть — выбери другое имя.`);
  process.exit(1);
}
const projFile = join(root, 'shared', 'projects.js');
let proj = readFileSync(projFile, 'utf8');
if (new RegExp(`id: '${id}'`).test(proj)) {
  console.error(`id '${id}' уже есть в shared/projects.js`);
  process.exit(1);
}

// 1. сайт из шаблона
const tpl = join(root, 'tools', 'lead-template');
mkdirSync(dst, { recursive: true });
const map = { __BRAND__: args.brand, __WA__: wa, __IG__: ig, __COLOR__: color, __CITY__: city, __NICHE_RU__: nRu, __NICHE_KZ__: nKz, __NICHE_EN__: nEn };
for (const f of readdirSync(tpl)) {
  let s = readFileSync(join(tpl, f), 'utf8');
  for (const [k, v] of Object.entries(map)) s = s.split(k).join(f.endsWith('.js') ? esc(v) : v);
  writeFileSync(join(dst, f), s);
}

// 2. проект в shared/projects.js: перед блоком «строится», первый участок «строится» уходит под него
const entry = `  {
    id: '${esc(id)}',
    path: 'sites/${folder}/',
    brand: '${esc(args.brand)}',${ig ? `\n    ig: '${esc(ig)}',` : ''}${args.followers ? `\n    followers: '${esc(args.followers)}',` : ''}
    color: '${esc(color)}',
    icon: '${esc(args.icon || 'gem')}',
    public: false,
    niche: { ru: '${esc(nRu)}', kz: '${esc(nKz)}', en: '${esc(nEn)}' },
    desc: {
      ru: '${esc(nRu)}: прототип сайта с 3D и записью в WhatsApp.',
      kz: '${esc(nKz)}: 3D және WhatsApp арқылы жазылуы бар сайт прототипі.',
      en: '${esc(nEn)}: a website prototype with 3D and WhatsApp booking.',
    },
  },
`;
const marker = '  // ---- Участки «строится»';
const freed = proj.match(/^ {2}\{ id: '(soon-[^']+)'.*\n/m);
if (freed) proj = proj.replace(freed[0], '');
proj = proj.includes(marker) ? proj.replace(marker, entry + '\n' + marker) : proj.replace(/\n\];\s*$/, '\n' + entry + '];\n');
writeFileSync(projFile, proj);

// 3. строка в журнал лидов
const log = join(root, '..', 'Лиды — журнал.md');
if (!existsSync(log)) writeFileSync(log, '# Журнал лидов\n\nСюда команда new-lead дописывает каждый новый сайт. Статус меняй руками: прототип → отправлен → ответил → согласился на портфолио (public: true).\n\n| Дата | Бизнес | Ниша | Instagram | WhatsApp | Сайт | Статус |\n|---|---|---|---|---|---|---|\n');
writeFileSync(log, readFileSync(log, 'utf8') + `| ${new Date().toISOString().slice(0, 10)} | ${args.brand} | ${nRu} | ${ig ? '@' + ig : '—'} | ${wa} | sites/${folder}/ | прототип |\n`);

console.log(`Готово: sites/${folder}/
- тексты сайта: sites/${folder}/content.js (заполни факты, ничего не выдумывай)
- в городе: участок ${freed ? `вместо «${freed[1]}»` : 'из свободных'}, объект на крыше: ${args.icon || 'gem'}
- журнал: Лиды — журнал.md
Посмотреть: npm run dev → http://localhost:5179/sites/${folder}/`);
