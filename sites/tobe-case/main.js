import '../../shared/base.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { wa, CONTACT } from '../../shared/config.js';
import { guard } from '../../shared/guard.js';
guard();

gsap.registerPlugin(ScrollTrigger);
const link = wa(CONTACT.whatsapp, 'Здравствуйте! Посмотрел кейс ТӨБЕ Burger — хочу сайт для своего заведения.');
['#waTop', '#waHero', '#waCta'].forEach((s) => (document.querySelector(s).href = link));

// живые превью сайта: масштабируем iframe под рамку устройства
function fit() {
  const lp = document.querySelector('.lp-scr');
  const mb = document.querySelector('.mob-scr');
  lp.style.setProperty('--k', lp.clientWidth / 1440);
  mb.style.setProperty('--m', mb.clientWidth / 390);
  mb.querySelector('iframe').style.height = mb.clientHeight / (mb.clientWidth / 390) + 'px';
}
fit();
addEventListener('resize', fit);

gsap.from('.hero .wrap > *', { y: 40, opacity: 0, duration: 1, stagger: 0.08, ease: 'expo.out' });
gsap.from('.laptop', { y: 80, opacity: 0, duration: 1.3, delay: 0.3, ease: 'expo.out' });
gsap.from('.mob', { y: 120, opacity: 0, rotation: 6, duration: 1.3, delay: 0.5, ease: 'expo.out' });
document.querySelectorAll('.pains li, .feats article, .gets li, .flow > div, .cta .wrap > *').forEach((el) => {
  gsap.from(el, { y: 40, opacity: 0, duration: 0.9, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 92%', once: true } });
});
