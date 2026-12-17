(function () {
  const PAGES = [
    ['index.html', 'Басты'],
    ['tarih.html', 'Linux деген не'],
    ['otbasy.html', 'Linux отбасы'],
    ['erekshelik.html', 'Ерекшеліктері'],
    ['artyqshylyq.html', 'Артықшылықтары'],
    ['salystyru.html', 'Салыстыру'],
  ];
  let file = location.pathname.split('/').pop() || 'index.html';
  if (!file.includes('.')) file = file + '.html';
  let idx = PAGES.findIndex(p => p[0] === file);
  if (idx < 0) idx = 0;
  const href = f => (f === 'index.html' ? './' : f);

  // шапка
  const nav = document.createElement('header');
  nav.className = 'nav';
  nav.innerHTML = `
    <a class="logo" href="./"><i></i>Linux ОЖ</a>
    <ul class="nav-links">${PAGES.map((p, i) => `<li><a href="${href(p[0])}"${i === idx ? ' aria-current="page"' : ''}>${p[1]}</a></li>`).join('')}</ul>
    <span class="pager"><b>${String(idx + 1).padStart(2, '0')}</b> / ${String(PAGES.length).padStart(2, '0')}</span>
    <button class="burger" aria-label="Мәзір" aria-expanded="false"><span></span></button>`;
  document.body.prepend(nav);
  const burger = nav.querySelector('.burger');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
  });

  // «Келесі»
  const nextPage = PAGES[idx + 1];
  const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  const foot = document.createElement('footer');
  foot.innerHTML = nextPage
    ? `<a class="next" href="${href(nextPage[0])}"><span><small>Келесі</small><b>${nextPage[1]}</b></span><span class="arr">${arrow}</span></a>`
    : `<a class="next" href="./"><span><small>Басына</small><b>Басты бет</b></span><span class="arr">${arrow}</span></a>`;
  foot.insertAdjacentHTML('beforeend', '<p class="keys">← → беттер · ↑ ↓ экрандар</p>');
  document.body.appendChild(foot);

  // стрелки ←/→ — страницы
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea')) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight' && PAGES[idx + 1]) location.href = href(PAGES[idx + 1][0]);
    if (e.key === 'ArrowLeft' && idx > 0) location.href = href(PAGES[idx - 1][0]);
  });

  // появление
  const els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.15 });
    els.forEach(el => io.observe(el));
  } else els.forEach(el => el.classList.add('in'));
})();
