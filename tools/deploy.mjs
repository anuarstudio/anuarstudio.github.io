// npm run deploy — собирает сайт и копирует его в папку репозитория GitHub Desktop.
// Папка ищется сама: 3D-портфолио\выкладка\<ник>.github.io (туда клонируешь репозиторий в GitHub Desktop).
// После этого в GitHub Desktop: «Commit to main» → «Push origin». Через 1–2 минуты сайт обновится.
import { readdirSync, existsSync, cpSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = join(root, 'dist');
const base = join(root, '..', 'выкладка');
const DOMAIN = 'anuar.is-a.dev'; // свой адрес; пока is-a.dev не одобрили, сайт работает и на <ник>.github.io

const repos = existsSync(base) ? readdirSync(base).filter((n) => /\.github\.io$/i.test(n) && existsSync(join(base, n, '.git'))) : [];
if (!repos.length) {
  console.error(`Не нашёл репозиторий. В GitHub Desktop: File → Clone repository → <ник>.github.io,
Local path: ${base}
Потом запусти npm run deploy ещё раз.`);
  process.exit(1);
}
if (!existsSync(join(dist, 'index.html'))) {
  console.error('Нет сборки: сначала npm run build (npm run deploy делает это сам).');
  process.exit(1);
}
const repo = join(base, repos[0]);
cpSync(dist, repo, { recursive: true, force: true });
writeFileSync(join(repo, '.nojekyll'), '');
if (process.argv.includes('--domain')) writeFileSync(join(repo, 'CNAME'), DOMAIN + '\n');
console.log(`Скопировал сборку в ${repo}
Дальше в GitHub Desktop: Commit to main → Push origin.`);
