/* Puzzle generators. Pure functions: the same seed always builds the same puzzle, on every phone. */
function RNG(seed) {
  let a = seed >>> 0;
  const r = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  r.int = n => Math.floor(r() * n);
  r.pick = a => a[r.int(a.length)];
  r.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r.int(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return r;
}
const newSeed = () => (Math.random() * 4294967296) >>> 0;
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

const Gen = {
  /* ---- Sudoku: always exactly one solution ---- */
  sudoku(seed, clues) {
    const r = RNG(seed), pop = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
    const box = i => 3 * Math.floor(i / 27) + Math.floor((i % 9) / 3);
    const solve = (g, limit, rand) => {
      g = g.slice(); const R = Array(9).fill(0), C = Array(9).fill(0), B = Array(9).fill(0);
      for (let i = 0; i < 81; i++) if (g[i]) { const b = 1 << g[i]; R[i / 9 | 0] |= b; C[i % 9] |= b; B[box(i)] |= b; }
      let n = 0, first = null;
      const go = () => {
        let at = -1, best = 10, mask = 0;
        for (let i = 0; i < 81; i++) if (!g[i]) { const m = 1022 & ~(R[i / 9 | 0] | C[i % 9] | B[box(i)]), c = pop(m); if (c < best) { best = c; at = i; mask = m; if (c < 2) break; } }
        if (at < 0) { n++; first = first || g.slice(); return n >= limit; }
        let ds = []; for (let d = 1; d < 10; d++) if (mask >> d & 1) ds.push(d);
        if (rand) ds = r.shuffle(ds);
        for (const d of ds) {
          const b = 1 << d; g[at] = d; R[at / 9 | 0] |= b; C[at % 9] |= b; B[box(at)] |= b;
          if (go()) return true;
          g[at] = 0; R[at / 9 | 0] ^= b; C[at % 9] ^= b; B[box(at)] ^= b;
        }
        return false;
      };
      go(); return { n, first };
    };
    const sol = solve(Array(81).fill(0), 1, true).first, puz = sol.slice(); let left = 81;
    for (const i of r.shuffle([...Array(81).keys()])) {
      if (left <= clues) break;
      const v = puz[i]; puz[i] = 0;
      if (solve(puz, 2).n !== 1) puz[i] = v; else left--;
    }
    return { puz, sol };
  },

  /* ---- Word Hunt grid ---- */
  wordhunt(seed, list, size, dirs) {
    const D = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]].slice(0, dirs);
    const rude = /ASS|FUCK|FUK|SHIT|CUNT|DICK|COCK|TIT|SEX|CUM|FAG|NIG|PISS|SLUT|WHOR|RAPE|NAZI|DAMN|PUTA|GAGO|TITE|PUKI|PORN/;
    for (let t = 0; ; t++) {
      const r = RNG(seed + t * 7919), g = Array(size * size).fill(''), place = []; let ok = true;
      for (const w of list.slice().sort((a, b) => b.length - a.length)) {
        const opts = [];
        for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) for (const [dy, dx] of D) {
          const ey = y + dy * (w.length - 1), ex = x + dx * (w.length - 1);
          if (ey < 0 || ex < 0 || ey >= size || ex >= size) continue;
          let hit = 0, fine = true;
          for (let k = 0; k < w.length; k++) { const c = g[(y + dy * k) * size + x + dx * k]; if (c) { if (c !== w[k]) { fine = false; break; } hit++; } }
          if (fine && hit < w.length) opts.push([y, x, dy, dx, hit]);
        }
        if (!opts.length) { ok = false; break; }
        const crossing = opts.filter(o => o[4]), [y, x, dy, dx] = r.pick(crossing.length && r() < .5 ? crossing : opts), cells = [];
        for (let k = 0; k < w.length; k++) { const i = (y + dy * k) * size + x + dx * k; g[i] = w[k]; cells.push(i); }
        place.push({ w, cells });
      }
      if (!ok) continue;
      const pool = 'AAAABBCCDDEEEEEFGGHHIIIIKLLLMMNNNNOOOOPPRRRRSSSTTTTUUVWY', own = g.slice();
      const text = a => { const out = []; for (const [dy, dx] of [[0, 1], [1, 0], [1, 1], [-1, 1]]) for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { if (y - dy >= 0 && y - dy < size && x - dx >= 0) continue; let s = ''; for (let a1 = y, b = x; a1 >= 0 && a1 < size && b < size; a1 += dy, b += dx) s += a[a1 * size + b]; out.push(s, [...s].reverse().join('')); } return out; };
      const count = (a, re) => text(a).reduce((n, s) => n + (s.match(re) || []).length, 0);
      const base = count(own.map(c => c || '.'), new RegExp(rude, 'g'));
      /* fill the gaps: no rude words, and each word appears exactly once unless it sits inside another one */
      const rev = w => [...w].reverse().join(''), solo = list.filter(w => !list.some(o => o !== w && (o.includes(w) || o.includes(rev(w)))) && w !== rev(w));
      const once = a => { const all = text(a); return solo.every(w => { let n = 0; for (const s of all) { let i = -1; while ((i = s.indexOf(w, i + 1)) >= 0) n++; } return n === 1; }); };
      let full, good = false;
      for (let k = 0; k < 25 && !good; k++) { full = own.map(c => c || r.pick(pool)); good = count(full, new RegExp(rude, 'g')) <= base && once(full); }
      if (!good && t < 40) continue;
      return { size, grid: full, place };
    }
  },

  /* ---- Crossword: words crossing on a compact grid ---- */
  crossword(seed, pool, want, max) {
    let best = null;
    for (let t = 0; t < 40; t++) {
      const r = RNG(seed + t * 104729), g = new Map(), put = [], used = new Set(), key = (y, x) => y * 100 + x, at = (y, x) => g.get(key(y, x));
      let y0 = 50, y1 = 50, x0 = 50, x1 = 50;
      const add = (e, y, x, d) => { for (let k = 0; k < e.w.length; k++) used.add(key(y + (d ? k : 0), x + (d ? 0 : k)) * 2 + d), g.set(key(y + (d ? k : 0), x + (d ? 0 : k)), e.w[k]); put.push({ ...e, y, x, d }); y0 = Math.min(y0, y); x0 = Math.min(x0, x); y1 = Math.max(y1, y + (d ? e.w.length - 1 : 0)); x1 = Math.max(x1, x + (d ? 0 : e.w.length - 1)); };
      const order = r.shuffle(pool).filter(e => e.w.length <= max), i0 = order.findIndex(e => e.w.length >= 6); if (i0 < 0) return best;
      add(order.splice(i0, 1)[0], 50, 50, 0);
      for (let pass = 0; pass < 2 && put.length < want; pass++) for (let i = 0; i < order.length && put.length < want; i++) {
        const e = order[i], L = e.w.length; let top = null;
        for (const p of put) for (let a = 0; a < p.w.length; a++) for (let b = 0; b < L; b++) if (p.w[a] === e.w[b]) {
          const d = 1 - p.d, cy = p.y + (p.d ? a : 0), cx = p.x + (p.d ? 0 : a), y = cy - (d ? b : 0), x = cx - (d ? 0 : b), dy = d, dx = 1 - d;
          const h = Math.max(y1, y + dy * (L - 1)) - Math.min(y0, y) + 1, w = Math.max(x1, x + dx * (L - 1)) - Math.min(x0, x) + 1;
          if (h > max || w > max || at(y - dy, x - dx) || at(y + dy * L, x + dx * L)) continue;
          let cross = 0, ok = true;
          for (let k = 0; k < L; k++) { const yy = y + dy * k, xx = x + dx * k, c = at(yy, xx); if (c) { if (c !== e.w[k] || used.has(key(yy, xx) * 2 + d)) { ok = false; break; } cross++; } else if (at(yy + dx, xx + dy) || at(yy - dx, xx - dy)) { ok = false; break; } }
          if (!ok || cross === L) continue;
          const s = cross * 10 - h * w / 12 + r(); if (!top || s > top.s) top = { s, y, x, d };
        }
        if (top) { add(e, top.y, top.x, top.d); order.splice(i--, 1); }
      }
      if (!best || put.length > best.put.length) best = { put, y0, x0, h: y1 - y0 + 1, w: x1 - x0 + 1 };
      if (put.length >= want) break;
    }
    const { put, y0, x0, h, w } = best, cells = Array(h * w).fill(null), starts = {};
    for (const p of put) { p.y -= y0; p.x -= x0; p.cells = [...p.w].map((c, k) => { const i = (p.y + (p.d ? k : 0)) * w + p.x + (p.d ? 0 : k); cells[i] = c; return i; }); starts[p.cells[0]] = 1; }
    Object.keys(starts).map(Number).sort((a, b) => a - b).forEach((c, i) => starts[c] = i + 1);
    const list = put.map(p => ({ w: p.w, c: p.c, d: p.d, cells: p.cells, n: starts[p.cells[0]] })).sort((a, b) => a.d - b.d || a.n - b.n);
    return { h, w, cells, starts, list };
  },

  /* ---- Bingo card: 5 columns B I N G O, centre free (0) ---- */
  bingoCard(seed) {
    const r = RNG(seed), card = Array(25).fill(0);
    for (let c = 0; c < 5; c++) r.shuffle([...Array(15).keys()]).slice(0, 5).forEach((n, y) => card[y * 5 + c] = c * 15 + n + 1);
    card[12] = 0; return card;
  },

  /* ---- Trivia: hand-written, plus questions built from the tables ---- */
  triviaBank() {
    const b = TRIVIA.map(t => ({ id: 'q' + hash(t.q), ...t }));
    const T = (id, cat, q, right, all) => b.push({ id, cat, q, right, all });
    CAPITALS.forEach(([c, k]) => { T('c>' + c, 'World', `What is the capital of ${/^(Philippines|Netherlands|United)/.test(c) ? 'the ' : ''}${c}?`, k, CAPITALS.map(x => x[1])); T('k>' + c, 'World', `${k} is the capital of which country?`, c, CAPITALS.map(x => x[0])); });
    ELEMENTS.forEach(([n, s]) => T('e>' + n, 'Science', `What is the chemical symbol for ${n.toLowerCase()}?`, s, ELEMENTS.map(x => x[1])));
    return b;
  },
  question(q, seed) {
    const r = RNG(seed ^ hash(q.id)), a = q.a || [q.right, ...r.shuffle(q.all.filter(x => x !== q.right)).slice(0, 3)], o = r.shuffle(a);
    return { q: q.q, cat: q.cat, o, right: o.indexOf(a[0]) };
  },
  memory(seed, pairs) { const r = RNG(seed); return r.shuffle([...r.shuffle(MEMO).slice(0, pairs)].flatMap(x => [x, x])); }
};
if (typeof module !== 'undefined') module.exports = { Gen, RNG, hash };
