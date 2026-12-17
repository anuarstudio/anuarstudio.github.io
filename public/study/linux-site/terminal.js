/* Интерактивный фейковый терминал Linux. Без бэкенда.
   Вставляется в <section id="terminal-demo">. */
(function () {
  const host = document.getElementById('terminal-demo');
  if (!host) return;

  host.innerHTML = `
    <div class="term-head reveal">
      <h2 class="term-title">Тікелей эфир</h2>
      <p class="term-sub">Нағыз терминал сияқты. Команда жазып көріңіз.</p>
    </div>
    <div class="term" role="region" aria-label="Linux терминалы">
      <div class="term-bar">
        <span class="term-dot"></span><span class="term-dot"></span><span class="term-dot"></span>
        <span class="term-name">anuar@linux: ~</span>
      </div>
      <div class="term-body" tabindex="-1">
        <div class="term-out" aria-live="polite"></div>
        <label class="term-line">
          <span class="term-ps"></span>
          <input class="term-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Команда">
        </label>
      </div>
    </div>
    <div class="term-chips" aria-label="Дайын командалар"></div>`;

  const out = host.querySelector('.term-out');
  const input = host.querySelector('.term-in');
  const body = host.querySelector('.term-body');
  const psEl = host.querySelector('.term-ps');
  const chipsEl = host.querySelector('.term-chips');

  const HOME = '/home/anuar';
  let cwd = HOME;
  let busy = false;
  const history = [];
  let hIdx = 0;
  const installed = new Set(['bash', 'coreutils', 'apt', 'neofetch']);

  const fs = {
    '/': ['bin', 'boot', 'dev', 'etc', 'home', 'lib', 'media', 'opt', 'proc', 'root', 'tmp', 'usr', 'var'],
    '/home': ['anuar'],
    '/home/anuar': ['Desktop', 'Documents', 'Downloads', 'Music', 'Pictures', 'kolledzh', 'taqyryp6.txt'],
    '/home/anuar/kolledzh': ['linux-sait', 'sql-test', 'demal-capsule'],
    '/etc': ['hostname', 'os-release', 'passwd', 'apt', 'ssh'],
    '/usr': ['bin', 'lib', 'share', 'local'],
  };
  const files = {
    '/home/anuar/taqyryp6.txt': 'Тақырып 6. Linux отбасының операциялық жүйелері.\nLinux — тегін, еркін, қауіпсіз.',
    '/etc/hostname': 'linux',
    '/etc/os-release': 'PRETTY_NAME="Ubuntu 24.04.1 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nID=ubuntu\nID_LIKE=debian',
  };

  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const short = p => (p === HOME ? '~' : p.startsWith(HOME + '/') ? '~' + p.slice(HOME.length) : p);
  const ps = () => `<span class="t-user">anuar@linux</span>:<span class="t-path">${esc(short(cwd))}</span>$`;
  const renderPs = () => { psEl.innerHTML = ps(); };
  const scroll = () => { body.scrollTop = body.scrollHeight; };
  const print = (html, cls) => {
    const d = document.createElement('div');
    d.className = 'term-row' + (cls ? ' ' + cls : '');
    d.innerHTML = html;
    out.appendChild(d);
    scroll();
    return d;
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const resolve = p => {
    if (!p || p === '~') return HOME;
    if (p.startsWith('~/')) p = HOME + p.slice(1);
    const parts = (p.startsWith('/') ? [] : cwd.split('/')).concat(p.split('/'));
    const st = [];
    for (const x of parts) {
      if (!x || x === '.') continue;
      if (x === '..') st.pop(); else st.push(x);
    }
    return '/' + st.join('/');
  };

  const TUX = [
    '        .--.       ',
    '       |o_o |      ',
    '       |:_/ |      ',
    '      //   \\ \\     ',
    '     (|     | )    ',
    "    /'\\_   _/`\\    ",
    '    \\___)=(___/    ',
  ];

  const cmds = {
    help() {
      print(`<span class="t-acc">Командалар:</span>
  <b>ls</b>, <b>ls -l</b>      файлдар тізімі
  <b>pwd</b>             қай папкадамын
  <b>cd</b> папка        папкаға өту
  <b>cat</b> файл        файлды оқу
  <b>whoami</b>          мен кіммін
  <b>uname -a</b>        жүйе туралы
  <b>neofetch</b>        жүйе + пингвин
  <b>sudo apt install</b> пакет   бағдарлама орнату
  <b>uptime</b>, <b>free -h</b>, <b>date</b>, <b>echo</b>, <b>history</b>, <b>clear</b>
<span class="t-dim">↑ ↓ — тарих,  Tab — толықтыру</span>`);
    },
    pwd() { print(esc(cwd)); },
    whoami() { print('anuar'); },
    hostname() { print('linux'); },
    date() {
      const d = new Date();
      print(d.toLocaleString('kk-KZ', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    },
    uname(a) {
      if (a.includes('-a')) print('Linux linux 6.8.0-45-generic #45-Ubuntu SMP PREEMPT_DYNAMIC x86_64 x86_64 x86_64 GNU/Linux');
      else if (a.includes('-r')) print('6.8.0-45-generic');
      else print('Linux');
    },
    uptime() { print(' 10:24:07 up 47 days,  3:12,  1 user,  load average: 0.08, 0.05, 0.01'); },
    free() {
      print(`               total        used        free      shared  buff/cache   available
Mem:           3.8Gi       1.1Gi       1.6Gi        52Mi       1.1Gi       2.4Gi
Swap:          2.0Gi          0B       2.0Gi`);
    },
    echo(a) { print(esc(a.join(' ').replace(/^["']|["']$/g, ''))); },
    history() { print(history.map((h, i) => `  ${String(i + 1).padStart(3)}  ${esc(h)}`).join('\n')); },
    clear() { out.innerHTML = ''; },
    ls(a) {
      const flags = a.filter(x => x.startsWith('-')).join('');
      const target = resolve(a.find(x => !x.startsWith('-')) || cwd);
      const list = fs[target];
      if (!list) {
        if (files[target]) return print(esc(a.find(x => !x.startsWith('-'))));
        return print(`ls: '${esc(target)}' қол жетімсіз: Ондай файл немесе каталог жоқ`, 't-err');
      }
      const isDir = n => !!fs[(target === '/' ? '' : target) + '/' + n] || ['bin', 'boot', 'dev', 'etc', 'lib', 'media', 'opt', 'proc', 'root', 'tmp', 'var', 'Desktop', 'Documents', 'Downloads', 'Music', 'Pictures', 'linux-sait', 'sql-test', 'demal-capsule', 'apt', 'ssh', 'share', 'local'].includes(n);
      const shown = flags.includes('a') ? ['.', '..', '.bashrc', '.profile', ...list] : list;
      if (flags.includes('l')) {
        const rows = [`итого ${shown.length * 4}`];
        shown.forEach(n => {
          const dir = isDir(n) || n === '.' || n === '..';
          const perm = dir ? 'drwxr-xr-x' : '-rw-r--r--';
          const owner = target.startsWith('/home') ? 'anuar anuar' : 'root  root ';
          const size = dir ? '4096' : String(220 + n.length * 37).padStart(4);
          rows.push(`<span class="t-perm">${perm}</span> 1 ${owner} ${size} дек 17 09:41 ${dir ? `<span class="t-dir">${esc(n)}</span>` : esc(n)}`);
        });
        print(rows.join('\n'));
      } else {
        print(shown.map(n => (isDir(n) || n === '.' || n === '..') ? `<span class="t-dir">${esc(n)}</span>` : esc(n)).join('   '));
      }
    },
    cd(a) {
      const t = resolve(a[0] || '~');
      if (fs[t] || ['/bin', '/boot', '/dev', '/lib', '/media', '/opt', '/proc', '/tmp', '/var', '/home/anuar/Desktop', '/home/anuar/Documents', '/home/anuar/Downloads', '/home/anuar/Music', '/home/anuar/Pictures'].includes(t)) {
        if (t === '/root') return print('bash: cd: /root: Рұқсат жоқ', 't-err');
        cwd = t; renderPs();
      } else if (t === '/root') {
        print('bash: cd: /root: Рұқсат жоқ', 't-err');
      } else print(`bash: cd: ${esc(a[0])}: Ондай файл немесе каталог жоқ`, 't-err');
    },
    cat(a) {
      if (!a[0]) return print('cat: файл атын жазыңыз', 't-err');
      const p = resolve(a[0]);
      if (p === '/etc/shadow') return print('cat: /etc/shadow: Рұқсат жоқ', 't-err');
      if (files[p]) print(esc(files[p]));
      else if (fs[p]) print(`cat: ${esc(a[0])}: Бұл каталог`, 't-err');
      else print(`cat: ${esc(a[0])}: Ондай файл немесе каталог жоқ`, 't-err');
    },
    neofetch() {
      const info = [
        '<span class="t-acc">anuar</span>@<span class="t-acc">linux</span>',
        '-----------',
        '<span class="t-acc">OS:</span> Ubuntu 24.04.1 LTS x86_64',
        '<span class="t-acc">Host:</span> Lenovo ThinkPad T440 (2013)',
        '<span class="t-acc">Kernel:</span> 6.8.0-45-generic',
        '<span class="t-acc">Uptime:</span> 47 days, 3 hours',
        '<span class="t-acc">Packages:</span> 2143 (dpkg), 12 (snap)',
        '<span class="t-acc">Shell:</span> bash 5.2.21',
        '<span class="t-acc">DE:</span> GNOME 46',
        '<span class="t-acc">CPU:</span> Intel i3-4010U (4) @ 1.70GHz',
        '<span class="t-acc">Memory:</span> 1104MiB / 3890MiB',
        '',
        '<span class="sw s1"></span><span class="sw s2"></span><span class="sw s3"></span><span class="sw s4"></span><span class="sw s5"></span><span class="sw s6"></span>',
      ];
      const rows = [];
      for (let i = 0; i < Math.max(TUX.length, info.length); i++) {
        rows.push(`<span class="t-tux">${esc(TUX[i] || ' '.repeat(19))}</span>  ${info[i] || ''}`);
      }
      print(rows.join('\n'), 't-neo');
    },
    async apt(a, sudo) {
      const sub = a[0];
      if (!sudo && ['install', 'remove', 'update', 'upgrade'].includes(sub)) {
        print(`E: /var/lib/dpkg/lock-frontend құлып файлын ашу мүмкін емес - open (13: Рұқсат жоқ)
E: Әкімші (root) құқығы керек. <span class="t-acc">sudo</span> қолданыңыз.`, 't-err');
        return;
      }
      if (sub === 'update') {
        for (const l of ['Hit:1 http://kz.archive.ubuntu.com/ubuntu noble InRelease', 'Get:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]', 'Fetched 126 kB in 1s (142 kB/s)', 'Reading package lists... Done', 'All packages are up to date.']) { print(l); await sleep(260); }
        return;
      }
      if (sub === 'upgrade') { print('Reading package lists... Done'); await sleep(300); print('0 upgraded, 0 newly installed, 0 to remove and 0 not upgraded.'); return; }
      if (sub === 'remove') {
        const p = a[1];
        if (!p) return print('E: пакет атын жазыңыз', 't-err');
        installed.delete(p); print(`Removing ${esc(p)} ... <span class="t-ok">✓</span>`); return;
      }
      if (sub !== 'install') return print('Қолданылуы: sudo apt install <пакет>', 't-dim');
      const pkgs = a.slice(1).filter(x => !x.startsWith('-'));
      if (!pkgs.length) return print('E: пакет атын жазыңыз. Мысалы: sudo apt install cowsay', 't-err');
      print('Reading package lists... Done'); await sleep(250);
      print('Building dependency tree... Done'); await sleep(250);
      for (const p of pkgs) {
        if (installed.has(p)) { print(`${esc(p)} is already the newest version.`); continue; }
        const size = (Math.random() * 3 + 0.4).toFixed(1);
        print(`The following NEW packages will be installed:\n  <span class="t-acc">${esc(p)}</span>`);
        print(`Need to get ${size} MB of archives.`);
        const bar = print('');
        const W = 28;
        for (let i = 0; i <= W; i++) {
          const pct = Math.round(i / W * 100);
          bar.innerHTML = `Get:1 http://kz.archive.ubuntu.com ${esc(p)}  [<span class="t-bar">${'#'.repeat(i)}</span>${'.'.repeat(W - i)}] ${String(pct).padStart(3)}%`;
          scroll();
          await sleep(45 + Math.random() * 50);
        }
        await sleep(150);
        print(`Unpacking ${esc(p)} ...`); await sleep(280);
        print(`Setting up ${esc(p)} ... <span class="t-ok">✓ орнатылды</span>`);
        installed.add(p);
      }
    },
    cowsay(a) {
      const msg = a.join(' ') || 'Сәлем!';
      const line = '_'.repeat(msg.length + 2), line2 = '-'.repeat(msg.length + 2);
      print(esc(` ${line}\n< ${msg} >\n ${line2}\n        \\   ^__^\n         \\  (oo)\\_______\n            (__)\\       )\\/\\\n                ||----w |\n                ||     ||`));
    },
    async sl() {
      const train = [
        '      ====        ________                ___________ ',
        '  _D _|  |_______/        \\__I_I_____===__|_________| ',
        '   |(_)---  |   H\\________/ |   |        =|___ ___|   ',
        '   /     |  |   H  |  |     |   |         ||_| |_||   ',
        '  |      |  |   H  |__--------------------| [___] |   ',
        '  | ________|___H__/__|_____/[][]~\\_______|       |   ',
        '  |/ |   |-----------I_____I [][] []  D   |=======|__ ',
      ];
      const d = print('', 't-train');
      const cols = 60;
      for (let off = cols; off > -train[0].length; off -= 2) {
        d.textContent = train.map(r => (off > 0 ? ' '.repeat(off) + r : r.slice(-off)).slice(0, cols)).join('\n');
        await sleep(40);
      }
      out.removeChild(d);
    },
    rm(a) {
      if (a.includes('/') && a.some(x => x.includes('r'))) {
        print("rm: '/' түбірімен рекурсивті жұмыс істеу қауіпті\nrm: қорғанысты өшіру үшін --no-preserve-root керек\n<span class=\"t-acc\">Linux сізді қорғайды 😉</span>", 't-err');
      } else print('rm: бұл демода файл өшірілмейді', 't-dim');
    },
    exit() { print('logout\n<span class="t-acc">Рақмет! 🐧</span>'); },
    tux() { print(`<span class="t-tux">${esc(TUX.join('\n'))}</span>`); },
  };
  const needsInstall = { cowsay: 'cowsay', sl: 'sl' };

  async function run(raw) {
    const line = raw.trim();
    print(`${ps()} ${esc(raw)}`, 't-cmd');
    if (!line) return;
    history.push(line); hIdx = history.length;
    let parts = line.split(/\s+/);
    let sudo = false;
    if (parts[0] === 'sudo') {
      sudo = true; parts = parts.slice(1);
      if (!parts.length) return print('usage: sudo command', 't-dim');
      print('[sudo] anuar үшін құпиясөз: <span class="t-dim">••••••••</span>');
      await sleep(500);
    }
    const [name, ...args] = parts;
    if (name === 'apt' || name === 'apt-get') return cmds.apt(args, sudo);
    if (needsInstall[name] && !installed.has(needsInstall[name])) {
      return print(`Command '${esc(name)}' not found, but can be installed with:\n<span class="t-acc">sudo apt install ${needsInstall[name]}</span>`, 't-err');
    }
    const fn = cmds[name];
    if (!fn) return print(`${esc(name)}: команда табылмады. <span class="t-dim">help деп жазыңыз</span>`, 't-err');
    if (name === 'free') return fn(args);
    return fn(args, sudo);
  }

  async function submit(value) {
    if (busy) return;
    busy = true; input.value = ''; input.disabled = true;
    try { await run(value); } finally {
      busy = false; input.disabled = false; renderPs(); scroll();
      if (document.activeElement === document.body || matchMedia('(hover:hover)').matches) input.focus({ preventScroll: true });
    }
  }

  async function typeAndRun(cmd) {
    if (busy) return;
    input.focus({ preventScroll: true });
    input.value = '';
    for (const ch of cmd) { input.value += ch; await sleep(35); }
    await sleep(120);
    submit(input.value);
  }

  const names = Object.keys(cmds).concat(['sudo', 'apt']);
  input.addEventListener('keydown', e => {
    e.stopPropagation(); // стрелки не листают страницы, пока печатаем
    if (e.key === 'Enter') { e.preventDefault(); submit(input.value); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) input.value = history[--hIdx]; }
    else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
    else if (e.key === 'Tab') {
      e.preventDefault();
      const v = input.value; const parts = v.split(' ');
      const last = parts.pop();
      const pool = parts.length ? (fs[cwd] || []) : names;
      const m = pool.filter(n => n.startsWith(last));
      if (m.length === 1) input.value = [...parts, m[0]].join(' ') + (parts.length ? '' : ' ');
      else if (m.length > 1) print(m.join('   '), 't-dim');
    } else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.innerHTML = ''; }
    else if (e.key === 'Escape') input.blur();
  });
  host.querySelector('.term').addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });

  ['neofetch', 'whoami', 'pwd', 'ls -l', 'uname -a', 'sudo apt install cowsay', 'cowsay Сәлем!', 'help'].forEach(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'term-chip'; b.textContent = c;
    b.addEventListener('click', () => typeAndRun(c));
    chipsEl.appendChild(b);
  });

  renderPs();
  print('<span class="t-dim">Ubuntu 24.04.1 LTS · tty1 · бастау үшін</span> <span class="t-acc">help</span> <span class="t-dim">деп жазыңыз</span>');
})();
