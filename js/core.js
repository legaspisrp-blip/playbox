/* Shared helpers: DOM, storage, no-repeat memory, sound, confetti, dialogs */
const GAMES = {};
const $ = (s, r = document) => r.querySelector(s);
function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'), e = document.createElement(t || 'div');
  if (cls.length) e.className = cls.join(' ');
  for (const k in props || {}) {
    const v = props[k]; if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  if (t === 'button' && !e.hasAttribute('type')) e.type = 'button';
  e.append(...kids.flat(9).filter(k => k != null && k !== false).map(k => k.nodeType ? k : String(k)));
  return e;
}
let icoN = 0;
function ico(name, cls = '', label = '') {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), id = 'i' + ++icoN;
  s.setAttribute('viewBox', '0 0 32 32'); s.setAttribute('class', 'ico ' + cls);
  if (label) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', label); } else s.setAttribute('aria-hidden', 'true');
  if (Object.hasOwn(ICONS, name)) s.innerHTML = ICONS[name].replace(/(id="|url\(#|href="#)/g, '$1' + id);
  return s;
}
/* small line icons for controls */
const LINE = { back: 'M15 5l-7 7 7 7', undo: 'M8 5L4 9l4 4M4 9h10a5 5 0 010 10h-4', erase: 'M9 19h11M5 14L14 5l6 6-8 8H9z', note: 'M5 19l1-4L16 5l3 3L9 18z', hint: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z', on: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 010 6M18 6a8 8 0 010 12', off: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', del: 'M9 6h11v12H9l-6-6zM12 10l4 4M16 10l-4 4', new: 'M20 12a8 8 0 11-3-6M20 3v5h-5', pause: 'M8 5v14M16 5v14', play: 'M7 5l12 7-12 7z', bin: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', shuffle: 'M4 7h4l8 10h4M4 17h4l2-3M14 9l2-2h4M18 5l2 2-2 2M18 15l2 2-2 2' };
const line = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'line'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = `<path d="${LINE[n]}"/>`; return s; };

const store = {
  get(k, d) { try { const v = localStorage.getItem('pb:' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { v == null ? localStorage.removeItem('pb:' + k) : localStorage.setItem('pb:' + k, JSON.stringify(v)); } catch {} }
};
const tab = {
  get(k) { try { return JSON.parse(sessionStorage.getItem('pb:' + k)); } catch { return null; } },
  set(k, v) { try { v == null ? sessionStorage.removeItem('pb:' + k) : sessionStorage.setItem('pb:' + k, JSON.stringify(v)); } catch {} }
};

/* ---- No repeats ----
   Fixed content is dealt like a deck: nothing comes back until every card has been used.
   Generated puzzles are checked against the ones this player has already had. */
const Deck = {
  mark(key, ids) { const s = store.get('seen:' + key, []); store.set('seen:' + key, [...new Set([...s, ...ids])]); },
  peek(key, ids, n) {
    const seen = new Set(store.get('seen:' + key, [])), r = RNG(newSeed());
    const out = r.shuffle(ids.filter(i => !seen.has(i))).slice(0, n);
    if (out.length < n) { store.set('seen:' + key, []); out.push(...r.shuffle(ids.filter(i => !out.includes(i))).slice(0, n - out.length)); }
    return out;
  },
  draw(key, ids, n) { const out = Deck.peek(key, ids, n); Deck.mark(key, out); return out; },
  left(key, ids) { const seen = new Set(store.get('seen:' + key, [])); return ids.filter(i => !seen.has(i)).length; }
};
function freshSeed(key) { const had = store.get('seeds:' + key, []); let s; do s = newSeed(); while (had.includes(s)); store.set('seeds:' + key, [...had, s].slice(-2000)); return s; }

/* ---- Sound ---- */
const sfx = {
  on: store.get('sound', true), ac: null,
  tone(f, at, len, type = 'triangle', vol = .16, to) {
    if (!sfx.on) return;
    try {
      const a = sfx.ac = sfx.ac || new (window.AudioContext || window.webkitAudioContext)(); if (a.state === 'suspended') a.resume();
      const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len);
    } catch {}
  },
  tap() { sfx.tone(420, 0, .06, 'sine', .1); }, flip() { sfx.tone(300, 0, .09, 'sine', .12, 620); },
  good() { [523, 659, 784].forEach((f, i) => sfx.tone(f, i * .07, .16)); }, bad() { sfx.tone(200, 0, .2, 'sawtooth', .07, 120); },
  win() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => sfx.tone(f, i * .11, .26)); }, tick() { sfx.tone(880, 0, .04, 'square', .04); },
  call() { sfx.tone(660, 0, .12); sfx.tone(880, .1, .18); }
};
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function speak(t) { if (!sfx.on) return; try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.rate = .95; speechSynthesis.speak(u); } catch {} }

function confetti() {
  sfx.win(); if (calm()) return;
  const c = h('canvas.confetti', { 'aria-hidden': 'true' }); document.body.append(c);
  const W = c.width = innerWidth, H = c.height = innerHeight, x = c.getContext('2d'), col = ['#ffc629', '#e6335c', '#3d6bff', '#2fb8a6', '#ff8fb8', '#ffffff'];
  const P = Array.from({ length: 130 }, (_, i) => ({ x: i % 2 ? 0 : W, y: H * .7, vx: (i % 2 ? 1 : -1) * (3 + Math.random() * W / 90), vy: -8 - Math.random() * 13, r: Math.random() * 6, s: 6 + Math.random() * 7, c: col[i % 6] }));
  let n = 0; (function f() { x.clearRect(0, 0, W, H); for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .35; p.vx *= .985; p.r += .15; x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2 * Math.abs(Math.cos(p.r)) + 1); x.restore(); } ++n < 170 ? requestAnimationFrame(f) : c.remove(); })();
}
function toast(t) { document.querySelectorAll('.toast').forEach(e => e.remove()); const e = h('div.toast', { role: 'status' }, t); document.body.append(e); setTimeout(() => e.remove(), 2400); }
function modal(...kids) {
  const was = document.activeElement, d = h('dialog', {}, ...kids); document.body.append(d);
  d.addEventListener('close', () => { d.remove(); if (was && was.isConnected) was.focus(); }); d.showModal(); return d;
}
const shake = e => { if (!calm()) e.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], 280); };
const pop = (e, d = 0) => { if (!calm()) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.22)' }, { transform: 'scale(1)' }], { duration: 260, delay: d }); };
const clock = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const btn = (label, fn, cls = '', icon) => h('button.btn' + cls, { onclick: fn }, icon && line(icon), label);
function chips(items, cur, fn, label) {
  const box = h('div.chips', { role: 'group', 'aria-label': label });
  const draw = () => box.replaceChildren(...items.map(([v, t]) => h('button.chip', { 'aria-pressed': String(v === cur), onclick: () => { cur = v; draw(); sfx.tap(); fn(v); } }, t)));
  draw(); return box;
}
function keyboard(fn, enter) {
  const K = {}, key = (k, lab, cls = '') => K[k] = h('button.key' + cls, { 'aria-label': k === 'BACK' ? 'Delete' : k === 'ENTER' ? 'Enter' : k, onclick: () => { sfx.tap(); fn(k); } }, lab || k);
  const el = h('div.kb', {}, ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'].map((r, i) => h('div', {}, i === 2 && enter && key('ENTER', 'Enter', '.wide'), [...r].map(c => key(c)), i === 2 && key('BACK', line('del'), '.wide'))));
  const onkey = e => { if (!el.isConnected) return removeEventListener('keydown', onkey); if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog') || e.target.matches('input')) return; const k = e.key.toUpperCase(); if (/^[A-Z]$/.test(k)) fn(k); else if (k === 'BACKSPACE') fn('BACK'); else if (k === 'ENTER' && enter) { e.preventDefault(); fn('ENTER'); } };
  addEventListener('keydown', onkey); return { el, K };
}
function bumpStreak() {
  const d = new Date(), day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime(), s = store.get('streak', { n: 0, day: 0 });
  if (s.day !== day) store.set('streak', { n: Math.round((day - s.day) / 864e5) === 1 ? s.n + 1 : 1, day });
  store.set('wins', store.get('wins', 0) + 1);
}
const streak = () => { const s = store.get('streak', { n: 0, day: 0 }); return Date.now() - s.day < 2 * 864e5 ? s.n : 0; };
