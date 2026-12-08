// Мини-i18n: RU / KZ / EN. Тексты — в словаре, разметка — data-i18n="ключ".
const LANGS = ['ru', 'kz', 'en'];

export function createI18n(dict, def = 'ru') {
  const q = new URLSearchParams(location.search).get('lang');
  let lang = q || localStorage.getItem('lang') || def; // def — язык сайта по умолчанию, не сохраняется
  if (!LANGS.includes(lang)) lang = 'ru';
  const subs = [];

  const pick = (l, key) => key.split('.').reduce((o, p) => (o == null ? o : o[p]), dict[l]);
  const t = (key) => pick(lang, key) ?? pick('ru', key) ?? key;

  function apply() {
    document.documentElement.lang = lang === 'kz' ? 'kk' : lang;
    document.querySelectorAll('[data-i18n]').forEach((el) => (el.textContent = t(el.dataset.i18n)));
    document.querySelectorAll('[data-i18n-html]').forEach((el) => (el.innerHTML = t(el.dataset.i18nHtml)));
    document.querySelectorAll('[data-i18n-ph]').forEach((el) => (el.placeholder = t(el.dataset.i18nPh)));
    document.querySelectorAll('[data-lang-switch] button').forEach((b) =>
      b.classList.toggle('on', b.dataset.lang === lang),
    );
    const title = pick(lang, 'meta.title');
    if (title) document.title = title;
    subs.forEach((f) => f(lang));
  }

  function set(l) {
    lang = l;
    localStorage.setItem('lang', l);
    apply();
  }

  document.querySelectorAll('[data-lang-switch]').forEach((box) => {
    box.innerHTML = LANGS.map(
      (l) => `<button type="button" data-lang="${l}" aria-label="${l}">${l.toUpperCase()}</button>`,
    ).join('');
    box.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) set(b.dataset.lang);
    });
  });

  return {
    t,
    get lang() {
      return lang;
    },
    set,
    apply,
    on(f) {
      subs.push(f);
    },
  };
}

// Появление блоков при скролле
export function reveal(selector = '.rv') {
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
  );
  document.querySelectorAll(selector).forEach((el) => io.observe(el));
}
