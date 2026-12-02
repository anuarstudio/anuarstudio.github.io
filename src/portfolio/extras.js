// Премиум-детали: маски по строкам, «перекатывающиеся» буквы, магнитные кнопки, звук.

// Разбить заголовок на строки и показывать их из-под маски
export function splitLines(el) {
  const tmp = document.createElement('div');
  tmp.innerHTML = el.innerHTML;
  const words = [];
  const walk = (node, wrap) => {
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        n.textContent.split(/(\s+)/).forEach((w) => {
          if (!w) return;
          if (/^\s+$/.test(w)) words.push({ space: true });
          else words.push({ text: w, wrap });
        });
      } else if (n.nodeName === 'BR') words.push({ br: true });
      else walk(n, n.nodeName.toLowerCase());
    });
  };
  walk(tmp, null);
  el.innerHTML = words
    .map((w) => (w.space ? ' ' : w.br ? '<br>' : w.wrap ? `<${w.wrap} class="w">${w.text}</${w.wrap}>` : `<span class="w">${w.text}</span>`))
    .join('');
  const ws = [...el.querySelectorAll('.w')];
  const lines = [];
  let top = null;
  ws.forEach((w) => {
    const t = w.offsetTop;
    if (top === null || Math.abs(t - top) > 4) {
      lines.push([]);
      top = t;
    }
    lines[lines.length - 1].push(w.outerHTML);
  });
  el.innerHTML = lines.map((l, i) => `<span class="ln"><span class="li" style="--i:${i}">${l.join(' ')}</span></span>`).join('');
}

// «Перекатывающиеся» буквы
export function rollText(text) {
  return [...text]
    .map((ch, i) => (ch === ' ' ? '<span class="rl sp"> </span>' : `<span class="rl" style="--d:${i * 18}ms"><span>${ch}</span><span>${ch}</span></span>`))
    .join('');
}

// Магнитные кнопки
export function magnetic(root = document) {
  if (matchMedia('(pointer: coarse)').matches) return;
  root.addEventListener('pointermove', (e) => {
    const b = e.target.closest?.('.mag');
    document.querySelectorAll('.mag.pull').forEach((x) => {
      if (x !== b) {
        x.classList.remove('pull');
        x.style.transform = '';
      }
    });
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = (e.clientX - r.left - r.width / 2) * 0.25;
    const y = (e.clientY - r.top - r.height / 2) * 0.35;
    b.classList.add('pull');
    b.style.transform = `translate(${x}px, ${y}px)`;
  });
}

// ---------- Звук: всё синтезируется в браузере, без файлов и без чужой музыки ----------
// Тихая фоновая музыка (мягкие аккорды, бас, редкие колокольчики) + негромкие звуки интерфейса.
// По умолчанию выключено, включается кнопкой «Звук».
export function createSound() {
  let ctx = null;
  let on = false;
  let master;
  let ui;
  let verb;
  let music;
  let theme = 'night';
  let timer = null;
  let nextBar = 0;
  let bar = 0;

  // Ночь — спокойный минор, Макет — светлый мажор, Чертёж — прозрачные квинты
  const SONG = {
    night: { len: 5.2, prog: [[57, 60, 64, 67, 71], [53, 57, 60, 64, 67], [48, 55, 59, 64], [55, 59, 62, 66]], scale: [69, 72, 74, 76, 79, 81] },
    day: { len: 4.6, prog: [[60, 64, 67, 71], [57, 60, 64, 67], [53, 57, 60, 64, 69], [55, 59, 62, 67]], scale: [72, 74, 76, 79, 81, 84] },
    blueprint: { len: 6, prog: [[50, 57, 62, 64], [46, 53, 58, 62], [48, 55, 60, 62], [45, 52, 57, 59]], scale: [74, 76, 79, 81, 86] },
  };
  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function noiseBuffer(sec) {
    const len = Math.floor(ctx.sampleRate * sec);
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    return b;
  }
  function impulse(sec) {
    const len = ctx.sampleRate * sec;
    const b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5);
    }
    return b;
  }
  let clickNoise = null;
  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    master.connect(comp).connect(ctx.destination);
    verb = ctx.createConvolver();
    verb.buffer = impulse(3);
    const vg = ctx.createGain();
    vg.gain.value = 0.5;
    verb.connect(vg).connect(master);
    // музыка идёт через тёплый фильтр, чтобы не резала слух
    music = ctx.createGain();
    music.gain.value = 0.55;
    const warm = ctx.createBiquadFilter();
    warm.type = 'lowpass';
    warm.frequency.value = 2400;
    music.connect(warm).connect(master);
    warm.connect(verb);
    ui = ctx.createGain();
    ui.gain.value = 0.8;
    ui.connect(master);
    ui.connect(verb);
    clickNoise = noiseBuffer(0.4);
  }
  const now = () => ctx.currentTime;
  function env(g, peak, a, d, t0) {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
  }
  function tone(freq, freq2, peak, a, d, type = 'sine', dest = ui, t0 = now(), detune = 0) {
    const o = ctx.createOscillator();
    o.type = type;
    o.detune.value = detune;
    o.frequency.setValueAtTime(freq, t0);
    if (freq2) o.frequency.exponentialRampToValueAtTime(freq2, t0 + a + d);
    const g = ctx.createGain();
    o.connect(g).connect(dest);
    env(g, peak, a, d, t0);
    o.start(t0);
    o.stop(t0 + a + d + 0.05);
  }
  function tick(f, peak, d, t0 = now()) {
    const s = ctx.createBufferSource();
    s.buffer = clickNoise;
    const bq = ctx.createBiquadFilter();
    bq.type = 'bandpass';
    bq.frequency.value = f;
    bq.Q.value = 1.2;
    const g = ctx.createGain();
    s.connect(bq).connect(g).connect(ui);
    env(g, peak, 0.002, d, t0);
    s.start(t0);
    s.stop(t0 + d + 0.05);
  }

  // ---------- музыка: планируем такт заранее ----------
  function playBar(t0) {
    const song = SONG[theme] || SONG.night;
    const chord = song.prog[bar % song.prog.length];
    const L = song.len;
    // пэд: два чуть расстроенных треугольника на ноту, медленная атака
    chord.forEach((n, i) => {
      [-7, 7].forEach((dt) => tone(mtof(n), 0, 0.012, 1.4, L - 0.4, 'triangle', music, t0 + i * 0.04, dt));
    });
    // мягкий бас
    tone(mtof(chord[0] - 12), 0, 0.05, 0.25, L - 0.6, 'sine', music, t0);
    // колокольчики: 2–4 ноты из лада, иногда тишина
    const n = Math.random() < 0.25 ? 0 : 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const m = song.scale[Math.floor(Math.random() * song.scale.length)];
      const at = t0 + 0.6 + (i * L * 0.8) / Math.max(1, n) + Math.random() * 0.3;
      tone(mtof(m), 0, 0.022, 0.006, 1.6, 'sine', music, at);
      tone(mtof(m) * 2, 0, 0.006, 0.004, 0.7, 'sine', music, at);
    }
    bar++;
    return L;
  }
  function loop() {
    if (!on || !ctx) return;
    while (nextBar < now() + 0.6) nextBar += playBar(Math.max(nextBar, now() + 0.05));
    timer = setTimeout(loop, 250);
  }
  function startMusic() {
    clearTimeout(timer);
    nextBar = now() + 0.1;
    loop();
  }

  return {
    get on() {
      return on;
    },
    toggle() {
      if (!ctx) init();
      if (ctx.state === 'suspended') ctx.resume();
      on = !on;
      master.gain.cancelScheduledValues(now());
      master.gain.setValueAtTime(master.gain.value, now());
      master.gain.linearRampToValueAtTime(on ? 0.6 : 0, now() + (on ? 1.5 : 0.4));
      if (on) startMusic();
      else clearTimeout(timer);
      return on;
    },
    setTheme(t) {
      theme = t;
    },
    // наведение — едва слышный «тик»
    tick() {
      if (!on) return;
      tick(3200, 0.012, 0.03);
    },
    // нажатие — мягкий деревянный «тук»
    click() {
      if (!on) return;
      tone(660, 440, 0.03, 0.003, 0.12);
      tick(2200, 0.01, 0.03);
    },
    // перелёт камеры — тихое восходящее «вжух» нотой
    whoosh() {
      if (!on) return;
      tone(330, 495, 0.015, 0.3, 0.7, 'triangle');
    },
    pop(i = 0) {
      if (!on) return;
      tone(260 - i * 6, 180, 0.02, 0.004, 0.1, 'sine', ui, now() + i * 0.07);
    },
    themeSwitch() {
      if (!on) return;
      this.chime();
    },
    chime(delay = 0) {
      if (!on) return;
      const t0 = now() + delay;
      const song = SONG[theme] || SONG.night;
      song.prog[0].slice(-3).forEach((m, i) => tone(mtof(m + 12), 0, 0.012, 0.01, 1.4, 'sine', ui, t0 + i * 0.07));
    },
  };
}
