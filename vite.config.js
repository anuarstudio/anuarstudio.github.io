import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
import { readdirSync, existsSync } from 'node:fs';

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

// Каждая папка sites/<имя>/ с index.html подключается к сборке сама — руками сюда ничего не добавлять.
const sites = Object.fromEntries(
  readdirSync(r('./sites'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('_') && existsSync(r(`./sites/${d.name}/index.html`)))
    .map((d) => [d.name, r(`./sites/${d.name}/index.html`)]),
);

export default defineConfig({
  // Относительные пути: сайт работает и на user.github.io, и на user.github.io/repo/
  base: './',
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      input: {
        main: r('./index.html'),
        privacy: r('./privacy.html'),
        ...Object.fromEntries(readdirSync(r('./blog')).filter((f) => f.endsWith('.html')).map((f) => ['blog-' + f.slice(0, -5), r('./blog/' + f)])),
        ...Object.fromEntries(readdirSync(r('./cases')).filter((f) => f.endsWith('.html')).map((f) => ['case-' + f.slice(0, -5), r('./cases/' + f)])),
        ...sites,
      },
    },
  },
});
