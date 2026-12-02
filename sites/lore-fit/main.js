import '../../shared/base.css';
import './style.css';
import * as THREE from 'three';
import { createI18n, reveal } from '../../shared/i18n.js';
import { protoBanner } from '../../shared/proto.js';
import { onScreen } from '../../shared/perf.js';
import { wa } from '../../shared/config.js';

const PHONE = '77080197602';

const T = {
  ru: {
    meta: { title: 'lore evolution — женская фитнес-студия, Астана' },
    nav: { dirs: 'Направления', why: 'О студии', book: 'Запись', cta: 'Записаться' },
    hero: {
      eyebrow: 'Женская фитнес-студия · Астана',
      title: 'Женственность<br/>и <em>сила</em><br/>в гармонии',
      sub: 'Академия красивого и здорового тела. Главный приоритет студии — ваши результаты.',
      cta1: 'Записаться на тренировку',
      cta2: 'Подышать минуту',
      hint: 'Шар дышит вместе с вами. Нажмите «Подышать минуту».',
      inhale: 'Вдох',
      hold: 'Пауза',
      exhale: 'Выдох',
      done: 'Хорошо!',
      idle: 'Дыши',
    },
    dirs: {
      title: 'Направления',
      items: [
        ['🌿', 'Пилатес', 'Работа с глубокими мышцами, осанкой и контролем движения.'],
        ['🤸', 'Стретчинг', 'Растяжка и мягкое расслабление мышц, в том числе с MFR.'],
        ['💪', 'Тренировки для женщин', 'Занятия в женской студии: без лишних глаз и в своём темпе.'],
      ],
    },
    why: {
      quote: 'Здесь женственность<br/>и сила встречаются<br/>в <em>гармонии</em>',
      src: 'из описания студии в Instagram',
      pills: ['Только для женщин', 'Запись по телефону', 'Ваши результаты — главный приоритет'],
    },
    book: {
      title: 'Записаться на тренировку',
      p: 'Выберите направление и время — заявка уйдёт в WhatsApp студии.',
      name: 'Как вас зовут',
      dir: 'Направление',
      dirs: ['Пилатес', 'Стретчинг', 'Пока не знаю, подскажите'],
      time: 'Когда удобно',
      times: ['Утром', 'Днём', 'Вечером', 'В выходные'],
      send: 'Отправить в WhatsApp',
      msg: 'Здравствуйте! Меня зовут {name}. Хочу записаться в lore evolution. Направление: {dir}. Удобное время: {time}.',
    },
    visit: {
      title: 'Где мы',
      addr: 'Астана, ул. Арай, 29/3, мкр Шубар',
      note: 'Запись по телефону и в WhatsApp.',
      gis: 'Открыть в 2ГИС',
    },
    foot: 'lore evolution · Астана',
  },
  kz: {
    meta: { title: 'lore evolution — әйелдерге арналған фитнес-студия, Астана' },
    nav: { dirs: 'Бағыттар', why: 'Студия туралы', book: 'Жазылу', cta: 'Жазылу' },
    hero: {
      eyebrow: 'Әйелдер фитнес-студиясы · Астана',
      title: 'Әйелдік<br/>және <em>күш</em><br/>үйлесімде',
      sub: 'Әдемі және сау дененің академиясы. Студияның басты басымдығы — сіздің нәтижеңіз.',
      cta1: 'Жаттығуға жазылу',
      cta2: 'Бір минут дем алу',
      hint: 'Шар сізбен бірге тыныс алады. «Бір минут дем алу» батырмасын басыңыз.',
      inhale: 'Дем алу',
      hold: 'Үзіліс',
      exhale: 'Дем шығару',
      done: 'Тамаша!',
      idle: 'Дем ал',
    },
    dirs: {
      title: 'Бағыттар',
      items: [
        ['🌿', 'Пилатес', 'Терең бұлшықеттермен, қалыппен және қозғалысты бақылаумен жұмыс.'],
        ['🤸', 'Стретчинг', 'Созылу және бұлшықеттерді жұмсақ босаңсыту, соның ішінде MFR.'],
        ['💪', 'Әйелдерге арналған жаттығулар', 'Әйелдер студиясындағы сабақтар: артық көзсіз, өз қарқыныңызбен.'],
      ],
    },
    why: {
      quote: 'Мұнда әйелдік<br/>пен күш<br/><em>үйлесімде</em> кездеседі',
      src: 'студияның Instagram сипаттамасынан',
      pills: ['Тек әйелдерге', 'Телефон арқылы жазылу', 'Сіздің нәтижеңіз — басты басымдық'],
    },
    book: {
      title: 'Жаттығуға жазылу',
      p: 'Бағыт пен уақытты таңдаңыз — өтінім студияның WhatsApp-на кетеді.',
      name: 'Атыңыз',
      dir: 'Бағыт',
      dirs: ['Пилатес', 'Стретчинг', 'Әзірге білмеймін, кеңес беріңіз'],
      time: 'Қай уақыт ыңғайлы',
      times: ['Таңертең', 'Күндіз', 'Кешке', 'Демалыс күндері'],
      send: 'WhatsApp-қа жіберу',
      msg: 'Сәлеметсіз бе! Менің атым {name}. lore evolution-ға жазылғым келеді. Бағыт: {dir}. Ыңғайлы уақыт: {time}.',
    },
    visit: {
      title: 'Біз қайдамыз',
      addr: 'Астана, Арай к-сі, 29/3, Шұбар ы/а',
      note: 'Телефон және WhatsApp арқылы жазылу.',
      gis: '2ГИС-те ашу',
    },
    foot: 'lore evolution · Астана',
  },
  en: {
    meta: { title: 'lore evolution — women’s fitness studio in Astana' },
    nav: { dirs: 'Classes', why: 'About', book: 'Booking', cta: 'Book now' },
    hero: {
      eyebrow: 'Women’s fitness studio · Astana',
      title: 'Femininity<br/>and <em>strength</em><br/>in harmony',
      sub: 'An academy of a beautiful, healthy body. The studio’s main priority is your results.',
      cta1: 'Book a class',
      cta2: 'Breathe for a minute',
      hint: 'The orb breathes with you. Press “Breathe for a minute”.',
      inhale: 'Inhale',
      hold: 'Hold',
      exhale: 'Exhale',
      done: 'Nice!',
      idle: 'Breathe',
    },
    dirs: {
      title: 'Classes',
      items: [
        ['🌿', 'Pilates', 'Deep-muscle work, posture and control of movement.'],
        ['🤸', 'Stretching', 'Stretching and gentle muscle release, including MFR.'],
        ['💪', 'Training for women', 'Classes in a women’s studio: no prying eyes, at your own pace.'],
      ],
    },
    why: {
      quote: 'Where femininity<br/>and strength meet<br/>in <em>harmony</em>',
      src: 'from the studio’s Instagram description',
      pills: ['Women only', 'Booking by phone', 'Your results come first'],
    },
    book: {
      title: 'Book a class',
      p: 'Pick a class and a time — the request goes to the studio’s WhatsApp.',
      name: 'Your name',
      dir: 'Class',
      dirs: ['Pilates', 'Stretching', 'Not sure, please advise'],
      time: 'Preferred time',
      times: ['Morning', 'Daytime', 'Evening', 'Weekend'],
      send: 'Send to WhatsApp',
      msg: 'Hello! My name is {name}. I’d like to book a class at lore evolution. Class: {dir}. Preferred time: {time}.',
    },
    visit: {
      title: 'Find us',
      addr: 'Astana, 29/3 Aray St, Shubar district',
      note: 'Booking by phone and WhatsApp.',
      gis: 'Open in 2GIS',
    },
    foot: 'lore evolution · Astana',
  },
};

const i18n = createI18n(T);
protoBanner(i18n, 'lore evolution');

function render(l) {
  const d = T[l];
  document.getElementById('cards').innerHTML = d.dirs.items
    .map(([ic, t, p], i) => `<article class="rv in" style="--i:${i}"><b>${ic}</b><h3>${t}</h3><p>${p}</p></article>`)
    .join('');
  document.getElementById('pills').innerHTML = d.why.pills.map((p) => `<span class="rv in">${p}</span>`).join('');
  const fill = (id, arr) => {
    const s = document.getElementById(id);
    const v = Math.max(0, s.selectedIndex);
    s.innerHTML = arr.map((f, i) => `<option value="${i}">${f}</option>`).join('');
    s.selectedIndex = v;
  };
  fill('fDir', d.book.dirs);
  fill('fTime', d.book.times);
  if (!session) phaseEl.textContent = d.hero.idle;
}
let session = null;
const phaseEl = document.getElementById('phase');
const timerEl = document.getElementById('timer');
i18n.on(render);
i18n.apply();
reveal();

document.getElementById('form').addEventListener('submit', (e) => {
  e.preventDefault();
  const d = T[i18n.lang].book;
  const msg = d.msg
    .replace('{name}', document.getElementById('fName').value.trim() || '—')
    .replace('{dir}', d.dirs[document.getElementById('fDir').value])
    .replace('{time}', d.times[document.getElementById('fTime').value]);
  window.open(wa(PHONE, msg), '_blank', 'noopener');
});

// ---------- Дыхание: 4 с вдох, 2 с пауза, 6 с выдох ----------
const CYCLE = [4, 2, 6];
const TOTAL = 60;
const ringEl = document.getElementById('ring');
const breathEl = document.getElementById('breath');
const CIRC = 2 * Math.PI * 44;
ringEl.style.strokeDasharray = CIRC;
const ease = (x) => x * x * (3 - 2 * x);

// возвращает 0..1 — раздутость шара и номер фазы
function breathAt(sec) {
  const c = sec % 12;
  if (c < CYCLE[0]) return { v: ease(c / CYCLE[0]), ph: 0 };
  if (c < CYCLE[0] + CYCLE[1]) return { v: 1, ph: 1 };
  return { v: 1 - ease((c - CYCLE[0] - CYCLE[1]) / CYCLE[2]), ph: 2 };
}

const btn = document.getElementById('breathBtn');
btn.addEventListener('click', () => {
  if (session) {
    session = null;
    breathEl.classList.remove('on');
    phaseEl.textContent = T[i18n.lang].hero.idle;
    return;
  }
  session = { t0: performance.now() };
  breathEl.classList.add('on');
});

// ---------- 3D-шар ----------
const canvas = document.getElementById('orb');
const mobile = matchMedia('(max-width: 820px), (pointer: coarse)').matches;
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: devicePixelRatio < 2, alpha: true });
} catch (e) {
  canvas.remove();
}
if (renderer) {
  renderer.setPixelRatio(Math.min(devicePixelRatio, mobile ? 1.25 : 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  camera.position.z = 7;

  const uni = {
    uTime: { value: 0 },
    uB: { value: 0 },
    uC1: { value: new THREE.Color('#ff9ec7') },
    uC2: { value: new THREE.Color('#b6ff3d') },
    uP: { value: new THREE.Vector2() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms: uni,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uB; uniform vec2 uP;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        vec3 p = position;
        float n = sin(p.x*2.3+uTime*0.9+uP.x)*sin(p.y*2.1+uTime*0.7)*sin(p.z*2.4+uTime*0.8+uP.y);
        float n2 = sin(p.x*5.0-uTime*1.3)*sin(p.y*4.7+uTime)*sin(p.z*5.3);
        float d = 0.16*n*(0.5+uB) + 0.05*n2*uB;
        vec3 np = p*(1.0+d)*(0.78+0.3*uB);
        vec4 mv = modelViewMatrix*vec4(np,1.0);
        vN = normalize(normalMatrix*normalize(p + p*d*2.0));
        vV = normalize(-mv.xyz);
        vP = p;
        gl_Position = projectionMatrix*mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uC1; uniform vec3 uC2; uniform float uTime; uniform float uB;
      varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){
        float fr = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 2.2);
        float g = 0.5 + 0.5*vP.y*0.9 + 0.22*sin(uTime*0.6 + vP.x*2.0);
        vec3 col = mix(uC1, uC2, clamp(g, 0.0, 1.0));
        float l = 0.55 + 0.45*dot(normalize(vN), normalize(vec3(0.5,0.8,0.7)));
        col *= l;
        col += fr*vec3(1.0,0.86,0.95)*(0.5+0.5*uB);
        col += uB*0.12;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, mobile ? 28 : 48), mat);
  scene.add(orb);

  // орбиты из точек: «сила» (зелёные) и «женственность» (розовые)
  const dots = new THREE.Group();
  const mk = (color, n, r, size, tilt) => {
    const g = new THREE.Group();
    const m = new THREE.MeshBasicMaterial({ color });
    const geo = new THREE.SphereGeometry(size, 12, 10);
    for (let i = 0; i < n; i++) {
      const s = new THREE.Mesh(geo, m);
      const a = (i / n) * Math.PI * 2;
      s.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      s.userData.a = a;
      g.add(s);
    }
    g.rotation.set(tilt[0], 0, tilt[1]);
    g.userData = { r };
    dots.add(g);
    return g;
  };
  const r1 = mk('#b6ff3d', 36, 2.5, 0.035, [1.2, 0.3]);
  const r2 = mk('#ff9ec7', 28, 3.0, 0.05, [0.5, -0.6]);
  const r3 = mk('#ffffff', 18, 2.0, 0.025, [-0.4, 0.9]);
  scene.add(dots);

  const mouse = new THREE.Vector2();
  addEventListener('pointermove', (e) => {
    mouse.set((e.clientX / innerWidth) * 2 - 1, -((e.clientY / innerHeight) * 2 - 1));
  });
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = camera.aspect < 0.9 ? 11 : camera.aspect < 1.3 ? 8.5 : 7;
    if (camera.aspect > 1.1) camera.setViewOffset(w, h, -w * 0.2, 0, w, h);
    else camera.setViewOffset(w, h, 0, -h * 0.17, w, h);
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', resize);
  resize();

  const clock = new THREE.Clock();
  let smooth = 0;
  (function loop() {
    requestAnimationFrame(loop);
    if (!onScreen(renderer.domElement)) return;
    if (canvas.getBoundingClientRect().bottom < 0) return;
    clock.getDelta();
    const t = clock.elapsedTime;
    let target;
    if (session) {
      const el = (performance.now() - session.t0) / 1000;
      if (el >= TOTAL) {
        session = null;
        breathEl.classList.remove('on');
        phaseEl.textContent = T[i18n.lang].hero.done;
        target = 0.3;
      } else {
        const b = breathAt(el);
        target = b.v;
        const h = T[i18n.lang].hero;
        phaseEl.textContent = [h.inhale, h.hold, h.exhale][b.ph];
        timerEl.textContent = '0:' + String(Math.ceil(TOTAL - el) % 60).padStart(2, '0');
        ringEl.style.strokeDashoffset = CIRC * (el / TOTAL);
      }
    } else {
      // без сеанса шар дышит медленно сам
      target = 0.35 + 0.3 * Math.sin(t * 0.55);
    }
    smooth += (target - smooth) * 0.2;
    uni.uB.value = smooth;
    uni.uTime.value = t;
    uni.uP.value.set(mouse.x * 1.5, mouse.y * 1.5);
    orb.rotation.y = t * 0.15 + mouse.x * 0.4;
    orb.rotation.x = mouse.y * 0.25;
    dots.rotation.y = t * 0.08;
    [r1, r2, r3].forEach((g, i) => {
      g.rotation.y = t * (0.25 + i * 0.1) * (i % 2 ? -1 : 1);
      g.scale.setScalar(0.88 + smooth * 0.24);
    });
    renderer.render(scene, camera);
  })();
}
