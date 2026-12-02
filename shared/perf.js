// Производительность 3D на сайтах: не рисуем, когда холст не виден или вкладка скрыта.
const seen = new WeakMap();
export function onScreen(el) {
  if (document.hidden) return false;
  let s = seen.get(el);
  if (!s) {
    s = { v: true };
    seen.set(el, s);
    new IntersectionObserver(([e]) => (s.v = e.isIntersecting), { rootMargin: '120px' }).observe(el);
  }
  return s.v;
}
