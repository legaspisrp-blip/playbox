/* Word Hunt, Sudoku, Crossword, 4 Pics 1 Word, 5-Letter Word.
   make(level) returns a small spec; mount(el, spec, io) plays it. In a group everyone mounts the same spec and races.
   io: { group, saved, save(state), progress(pct, score), done({score, text, win}) } */

GAMES.wordhunt = {
  name: 'Word Hunt', line: 'Drag across the hidden words', c: '#2fb8a6', fg: 'dark', kind: 'race', limit: 300,
  levels: [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], def: 'medium',
  how: 'Drag across letters to mark a word, or tap its first and last letter. Words run in straight lines, and on Hard they can run backwards.',
  make(lv) {
    const [size, n, dirs, max] = { easy: [8, 6, 3, 7], medium: [10, 9, 4, 9], hard: [12, 12, 8, 11] }[lv];
    const [name] = Deck.draw('theme', THEMES.map(t => t.name), 1), t = THEMES.find(x => x.name === name);
    return { seed: freshSeed('wordhunt'), theme: name, words: Deck.draw('hunt:' + name, t.words.filter(w => w.length <= max), n), size, dirs };
  },
  mount(el, sp, io) {
    const g = Gen.wordhunt(sp.seed, sp.words, sp.size, sp.dirs), S = sp.size, found = io.saved?.found || {}, COL = ['#ffc629', '#ff8fb8', '#8edbff', '#ffab5c', '#b9a2ff', '#8ee6b8'];
    const cells = g.grid.map(c => h('span', {}, c));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', `0 0 ${S * 10} ${S * 10}`);
    const ln = (a, b, c) => { const l = document.createElementNS(svg.namespaceURI, 'line'); const p = i => [(i % S) * 10 + 5, Math.floor(i / S) * 10 + 5]; [['x1', p(a)[0]], ['y1', p(a)[1]], ['x2', p(b)[0]], ['y2', p(b)[1]], ['stroke', c]].forEach(([k, v]) => l.setAttribute(k, v)); return l; };
    const grid = h('div.hunt', { tabindex: 0, role: 'application', 'aria-label': 'Letter grid. Arrow keys move, Enter marks the first and last letter.', style: `--n:${S}` }, svg, cells);
    const list = h('ul.wordlist'), word = {}; sp.words.forEach(w => list.append(word[w] = h('li', {}, w)));
    let live = null, start = -1, anchor = -1, cur = 0;
    const path = (a, b) => {
      let dy = Math.floor(b / S) - Math.floor(a / S), dx = b % S - a % S; if (!dy && !dx) return [a];
      const o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), sx = Math.round(Math.cos(o * Math.PI / 4)), sy = Math.round(Math.sin(o * Math.PI / 4)); let n = Math.max(Math.abs(dx), Math.abs(dy)), y = Math.floor(a / S), x = a % S; const out = [a];
      while (n--) { y += sy; x += sx; if (y < 0 || x < 0 || y >= S || x >= S) break; out.push(y * S + x); } return out;
    };
    const mark = (w, p, quiet) => { const c = COL[Object.keys(found).indexOf(w) % 6]; svg.append(ln(p[0], p[1], c)); word[w].classList.add('hit'); word[w].style.setProperty('--hit', c); if (!quiet) { sfx.good(); pop(word[w]); } };
    const check = p => {
      const s = p.map(i => g.grid[i]).join(''), r = [...s].reverse().join(''), w = sp.words.find(w => !found[w] && (w === s || w === r));
      if (!w) { if (p.length > 2) sfx.bad(); return; }
      found[w] = [p[0], p[p.length - 1]]; mark(w, found[w]); if (!calm()) p.forEach((i, k) => pop(cells[i], k * 35)); io.save({ found });
      const n = Object.keys(found).length; io.progress(n / sp.words.length, n);
      if (n === sp.words.length) io.done({ score: n, win: true, text: `All ${n} words found` });
    };
    const at = e => { const b = grid.getBoundingClientRect(), f = v => Math.min(S - 1, Math.max(0, Math.floor(v * S))); return f((e.clientY - b.top) / b.height) * S + f((e.clientX - b.left) / b.width); };
    const show = p => { live?.remove(); live = null; if (p) { live = ln(p[0], p[p.length - 1], 'var(--trace)'); svg.append(live); } };
    const tapAt = i => { if (anchor < 0) { anchor = i; show([i, i]); return; } const p = path(anchor, i); show(); if (p[p.length - 1] === i && p.length > 1) check(p); anchor = -1; };
    grid.onpointerdown = e => { grid.setPointerCapture(e.pointerId); start = at(e); if (anchor < 0) show([start, start]); };
    grid.onpointermove = e => { if (start < 0) return; const i = at(e); if (i !== start) { anchor = -1; show(path(start, i)); } };
    grid.onpointerup = e => { if (start < 0) return; const i = at(e); if (i === start) tapAt(i); else { show(); check(path(start, i)); } start = -1; };
    grid.onpointercancel = () => { start = anchor = -1; show(); };
    grid.onkeydown = e => { const d = { ArrowUp: -S, ArrowDown: S, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); const n = cur + d; if (n >= 0 && n < S * S && !(Math.abs(d) === 1 && Math.floor(n / S) !== Math.floor(cur / S))) { cells[cur].classList.remove('cur'); cur = n; cells[cur].classList.add('cur'); } } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tapAt(cur); } };
    el.append(h('h2.theme', {}, sp.theme), h('div.split', {}, h('div.panel', {}, grid), h('div.side', {}, list,
      !io.group && btn('Hint', () => { const p = g.place.find(p => !found[p.w]); if (p) { const c = cells[p.cells[0]]; c.classList.add('glow'); setTimeout(() => c.classList.remove('glow'), 1800); word[p.w].classList.add('glow'); setTimeout(() => word[p.w].classList.remove('glow'), 1800); } }, '', 'hint'))));
    Object.keys(found).forEach(w => mark(w, found[w], true));
  }
};

GAMES.sudoku = {
  name: 'Sudoku', line: 'One to nine, no doubles', c: '#3d6bff', fg: 'light', kind: 'race', limit: 1200,
  levels: [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']], def: 'easy',
  how: 'Fill every row, column and 3×3 box with 1 to 9, each used once. Turn on Notes to pencil in options.',
  make: lv => ({ seed: freshSeed('sudoku'), clues: { easy: 42, medium: 34, hard: 28 }[lv] }),
  mount(el, sp, io) {
    const { puz, sol } = Gen.sudoku(sp.seed, sp.clues), v = io.saved?.v || puz.slice(), notes = io.saved?.notes || {}, undo = []; let sel = v.indexOf(0), pen = false, miss = io.saved?.miss || 0, over = false; if (sel < 0) sel = 40;
    const missEl = h('span.stat'), board = h('div.sudoku', { role: 'group', 'aria-label': 'Sudoku grid' });
    const cells = puz.map((_, i) => h('button', { tabindex: -1, onclick: () => { sel = i; sfx.tap(); draw(); cells[i].focus({ preventScroll: true }); } })); board.append(...cells);
    const keys = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => h('button.num', { onclick: () => put(n) }, n, h('small')));
    const penB = h('button.btn', { 'aria-pressed': 'false', onclick: () => { pen = !pen; sfx.tap(); draw(); } }, line('note'), 'Notes');
    const peers = (a, b) => (a / 9 | 0) === (b / 9 | 0) || a % 9 === b % 9 || ((a / 27 | 0) === (b / 27 | 0) && ((a % 9) / 3 | 0) === ((b % 9) / 3 | 0));
    function draw() {
      cells.forEach((c, i) => {
        c.className = (puz[i] ? 'given ' : '') + (i === sel ? 'sel ' : peers(i, sel) ? 'peer ' : '') + (v[i] && v[i] === v[sel] && i !== sel ? 'same ' : '') + (v[i] && v[i] !== sol[i] ? 'wrong' : '');
        c.tabIndex = i === sel ? 0 : -1; c.setAttribute('aria-label', `Row ${(i / 9 | 0) + 1}, column ${i % 9 + 1}, ${v[i] || 'empty'}`);
        if (v[i] || !notes[i]?.length) c.textContent = v[i] || ''; else c.replaceChildren(h('i', {}, [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => h('b', {}, notes[i].includes(n) ? n : ''))));
      });
      keys.forEach((k, i) => { const left = 9 - v.filter((x, j) => x === i + 1 && x === sol[j]).length; k.lastChild.textContent = left; k.disabled = !left; });
      penB.setAttribute('aria-pressed', pen); missEl.textContent = `Mistakes: ${miss}`;
    }
    const snap = () => undo.push([v.slice(), JSON.stringify(notes)]), save = () => io.save({ v, notes, miss });
    function put(n) {
      if (over || puz[sel] || (v[sel] && v[sel] === sol[sel])) return; snap();
      if (pen && n) { v[sel] = 0; const a = notes[sel] || []; notes[sel] = a.includes(n) ? a.filter(x => x !== n) : [...a, n]; sfx.tap(); }
      else { v[sel] = n; delete notes[sel]; if (n) { if (n === sol[sel]) { sfx.flip(); for (const k in notes) if (peers(+k, sel)) notes[k] = notes[k].filter(x => x !== n); done(sel); } else { miss++; sfx.bad(); shake(cells[sel]); } } }
      draw(); save(); tell();
    }
    function done(i) { for (const u of [k => (k / 9 | 0) === (i / 9 | 0), k => k % 9 === i % 9, k => (k / 27 | 0) === (i / 27 | 0) && ((k % 9) / 3 | 0) === ((i % 9) / 3 | 0)]) { const a = [...Array(81).keys()].filter(u); if (a.every(k => v[k] === sol[k])) { a.forEach((k, j) => pop(cells[k], j * 35)); sfx.good(); } } }
    function tell() { const need = puz.filter(x => !x).length, ok = v.filter((x, i) => !puz[i] && x === sol[i]).length; io.progress(ok / need, Math.round(ok / need * 100)); if (ok === need && !over) { over = true; io.done({ score: 100, win: true, text: miss ? `${miss} mistake${miss > 1 ? 's' : ''}` : 'No mistakes' }); } }
    board.onkeydown = e => { const d = { ArrowUp: -9, ArrowDown: 9, ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); const n = sel + d; if (n >= 0 && n < 81 && !(Math.abs(d) === 1 && (n / 9 | 0) !== (sel / 9 | 0))) { sel = n; draw(); cells[sel].focus(); } } else if (/^[1-9]$/.test(e.key)) put(+e.key); else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') put(0); else if (e.key === 'n') penB.click(); };
    el.append(h('div.split', {}, h('div.panel', {}, board), h('div.side', {}, h('div.nums', {}, keys), h('div.tools', {}, penB,
      btn('Erase', () => put(0), '', 'erase'), btn('Undo', () => { const u = undo.pop(); if (!u || over) return; u[0].forEach((x, i) => v[i] = x); for (const k in notes) delete notes[k]; Object.assign(notes, JSON.parse(u[1])); sfx.tap(); draw(); save(); tell(); }, '', 'undo'),
      !io.group && btn('Hint', () => { if (over) return; if (v[sel] === sol[sel]) sel = v.findIndex((x, i) => x !== sol[i]); if (sel < 0) return; pen = false; put(sol[sel]); }, '', 'hint')), missEl)));
    draw(); if (io.saved) tell();
  }
};

GAMES.crossword = {
  name: 'Crossword', line: 'Clues that cross', c: '#ff6b4a', fg: 'dark', kind: 'race', limit: 900,
  levels: [['easy', 'Small'], ['medium', 'Medium'], ['hard', 'Large']], def: 'medium',
  how: 'Tap a square and type. Tap it again to switch between across and down. A word locks in when it is right.',
  make(lv) { const [want, max] = { easy: [7, 9], medium: [11, 11], hard: [15, 13] }[lv]; const seed = freshSeed('crossword'); const pool = Deck.peek('clues', CLUES.map(c => c.w), want * 3); const put = Gen.crossword(seed, pool.map(w => CLUES.find(c => c.w === w)), want, max).list.map(x => x.w); Deck.mark('clues', put); return { seed, pool, want, max }; },
  mount(el, sp, io) {
    const x = Gen.crossword(sp.seed, sp.pool.map(w => CLUES.find(c => c.w === w)), sp.want, sp.max), v = io.saved?.v || {}, locked = new Set(); let word = x.list[0], at = 0, over = false;
    const cells = x.cells.map((c, i) => c ? h('button', { tabindex: -1, onclick: () => pick(i) }, x.starts[i] && h('small', {}, x.starts[i]), h('b')) : h('i'));
    const board = h('div.cross', { style: `--w:${x.w};--h:${x.h}` }, cells), clue = h('button.clue', { onclick: () => step(1), 'aria-live': 'polite' }), items = new Map();
    const pick = i => { sfx.tap(); const ws = x.list.filter(e => e.cells.includes(i)); word = ws.includes(word) && word.cells[at] === i && ws.length > 1 ? ws.find(e => e !== word) : ws.includes(word) ? word : ws[0]; at = word.cells.indexOf(i); draw(); };
    const step = d => { const n = x.list.length; let k = x.list.indexOf(word); for (let j = 0; j < n; j++) { k = (k + d + n) % n; if (!isDone(x.list[k]) || j === n - 1) break; } word = x.list[k]; at = Math.max(0, word.cells.findIndex(c => !v[c])); draw(); };
    const isDone = e => e.cells.every((c, i) => v[c] === e.w[i]);
    function draw() {
      cells.forEach((c, i) => { if (!x.cells[i]) return; c.className = (locked.has(i) ? 'ok ' : '') + (word.cells[at] === i ? 'sel' : word.cells.includes(i) ? 'on' : ''); c.lastChild.textContent = v[i] || ''; c.setAttribute('aria-label', `Row ${(i / x.w | 0) + 1}, column ${i % x.w + 1}, ${v[i] || 'empty'}`); });
      clue.replaceChildren(h('strong', {}, `${word.n} ${word.d ? 'down' : 'across'}`), ` ${word.c} (${word.w.length})`);
      items.forEach((li, e) => { li.className = (e === word ? 'on ' : '') + (isDone(e) ? 'done' : ''); });
    }
    function type(k) {
      if (over) return; const c = word.cells[at];
      if (k === 'BACK') { if (v[c] && !locked.has(c)) delete v[c]; else if (at > 0) { at--; if (!locked.has(word.cells[at])) delete v[word.cells[at]]; } }
      else { if (!locked.has(c)) v[c] = k; const hit = x.list.filter(e => e.cells.includes(c) && isDone(e) && !e.cells.every(q => locked.has(q))); lock(hit);
        if (hit.includes(word)) { if (!x.list.every(isDone)) step(1); } else if (at < word.w.length - 1) at++; }
      draw(); io.save({ v }); tell();
    }
    function lock(ws, quiet) { ws.forEach(e => { e.cells.forEach((q, i) => { locked.add(q); if (!quiet) pop(cells[q], i * 45); }); if (!quiet) sfx.good(); }); }
    function tell() { const n = x.list.filter(isDone).length; io.progress(n / x.list.length, n); if (n === x.list.length && !over) { over = true; io.done({ score: n, win: true, text: `${n} words solved` }); } }
    const kb = keyboard(type), col = d => h('div', {}, h('h3', {}, d ? 'Down' : 'Across'), h('ol', {}, x.list.filter(e => e.d === d).map(e => { const li = h('li', {}, h('button', { onclick: () => { word = e; at = Math.max(0, e.cells.findIndex(c => !v[c])); draw(); board.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); } }, h('b', {}, e.n), ' ' + e.c)); items.set(e, li); return li; })));
    board.onkeydown = e => { const m = { ArrowUp: [-x.w, 1], ArrowDown: [x.w, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!m) return; e.preventDefault(); const c = word.cells[at], n = c + m[0]; if (!x.cells[n] || (Math.abs(m[0]) === 1 && (n / x.w | 0) !== (c / x.w | 0))) return; const ws = x.list.filter(q => q.cells.includes(n)); word = ws.find(q => q.d === m[1]) || ws[0]; at = word.cells.indexOf(n); draw(); };
    el.append(h('div.split', {}, h('div.panel', {}, board), h('div.side', {}, h('div.cluebar', {}, h('button.btn.sq', { 'aria-label': 'Previous clue', onclick: () => step(-1) }, line('prev')), clue, h('button.btn.sq', { 'aria-label': 'Next clue', onclick: () => step(1) }, line('next'))), kb.el,
      !io.group && h('div.tools', {}, btn('Reveal a letter', () => { if (over || isDone(word)) return; const i = word.cells.findIndex((c, i) => v[c] !== word.w[i]); at = i; type(word.w[i]); }, '', 'hint')))), h('div.clues.panel', {}, col(0), col(1)));
    lock(x.list.filter(isDone), true); draw(); if (io.saved) tell();
  }
};

GAMES.fourpics = {
  name: '4 Pics 1 Word', line: 'What do they share?', c: '#ff8fb8', fg: 'dark', kind: 'race', limit: 300,
  how: 'All four pictures point to the same word. Tap letters to spell it. Hints cost coins; every word you solve earns ten.',
  make: () => ({ seed: freshSeed('fourpics'), ids: Deck.draw('pics', PICS.map(p => p.w), 5) }),
  mount(el, sp, io) {
    const box = h('div.four'); el.append(box); let queue = io.saved?.queue || sp.ids.slice(), solved = io.saved?.solved || 0, busy = false; const total = sp.ids.length; let coins = store.get('coins', 50);
    const pay = n => { coins += n; store.set('coins', coins); };
    function show() {
      const p = PICS.find(q => q.w === queue[0]), r = RNG(sp.seed ^ hash(p.w)), W = p.w, fill = Array(W.length).fill(-1), fixed = new Set();
      const extra = []; while (extra.length + W.length < Math.max(10, Math.min(14, W.length + 5))) extra.push(r.pick('ABCDEFGHIKLMNOPRSTUWY')); const bank = r.shuffle([...W, ...extra]), gone = new Set();
      const slots = fill.map((_, i) => h('button.slot', { onclick: () => { if (busy || fixed.has(i) || fill[i] < 0) return; fill[i] = -1; sfx.tap(); draw(); } }));
      const tiles = bank.map((c, i) => h('button.tile', { 'aria-label': c, onclick: () => add(i) }, c)), row = h('div.slots', {}, slots);
      const pics = h('div.pics', {}, r.shuffle(p.p).map((n, i) => h('button', { style: `--t:${['#ffe08a', '#a8e6dc', '#c3d2ff', '#ffc3b3'][i]}`, 'aria-label': n.replace(/-/g, ' '), onclick: e => { sfx.flip(); e.currentTarget.animate(calm() ? [] : [{ transform: 'rotate(0) scale(1)' }, { transform: 'rotate(-5deg) scale(1.07)' }, { transform: 'rotate(4deg) scale(1.07)' }, { transform: 'none' }], 420); } }, ico(n))));
      const coinEl = h('span.coins', {}, ico('coin'), coins);
      function add(i) { if (busy || fill.includes(i) || gone.has(i)) return; const s = fill.indexOf(-1); if (s < 0) return; fill[s] = i; sfx.tap(); draw(); pop(slots[s]); if (!fill.includes(-1)) check(); }
      function check() {
        if (fill.map(i => bank[i]).join('') !== W) { sfx.bad(); shake(row); row.classList.add('no'); setTimeout(() => row.classList.remove('no'), 500); return; }
        busy = true; sfx.good(); slots.forEach((s, i) => { s.classList.add('yes'); pop(s, i * 60); }); if (!io.group) pay(10); queue.shift(); solved++; io.save({ queue, solved }); io.progress(solved / total, solved);
        setTimeout(() => { busy = false; queue.length ? show() : io.done({ score: solved, win: true, text: `${solved} word${solved > 1 ? 's' : ''} solved` }); }, 900);
      }
      function draw() { slots.forEach((s, i) => { s.textContent = fill[i] < 0 ? '' : bank[fill[i]]; s.classList.toggle('fixed', fixed.has(i)); s.setAttribute('aria-label', fill[i] < 0 ? `Letter ${i + 1}, empty` : `Letter ${i + 1}, ${bank[fill[i]]}`); }); tiles.forEach((t, i) => { t.disabled = fill.includes(i); t.classList.toggle('gone', gone.has(i)); }); coinEl.lastChild.textContent = coins; }
      const cost = (n, f) => () => { if (busy) return; if (coins < n) return toast('Not enough coins. Solve a word to earn ten.'); if (f()) { pay(-n); sfx.flip(); draw(); if (!fill.includes(-1)) check(); } };
      const reveal = cost(15, () => { const i = fill.findIndex((b, i) => b < 0 || bank[b] !== W[i]); if (i < 0) return false; let b = bank.findIndex((c, k) => c === W[i] && !gone.has(k) && !fill.some((f, j) => f === k && bank[f] === W[j])); if (b < 0) return false; fill.forEach((f, j) => { if (f === b) fill[j] = -1; }); fill[i] = b; fixed.add(i); return true; });
      const thin = cost(10, () => { const need = [...W], bad = bank.map((c, i) => i).filter(i => { const k = need.indexOf(bank[i]); if (k >= 0) { need.splice(k, 1); return false; } return !gone.has(i) && !fixed.has(fill.indexOf(i)); }).slice(0, 3); bad.forEach(i => { gone.add(i); const s = fill.indexOf(i); if (s >= 0) fill[s] = -1; }); return bad.length > 0; });
      box.replaceChildren(h('div.split', {}, h('div.panel', {}, pics), h('div.side', {}, h('div.rowline', {}, h('span.stat', {}, `Word ${solved + 1} of ${total}`), !io.group && coinEl), row, h('div.bank', {}, tiles),
        h('div.tools', {}, !io.group && btn('Reveal (15)', reveal, '', 'hint'), !io.group && btn('Remove 3 (10)', thin, '', 'bin'), queue.length > 1 && btn('Later', () => { if (busy) return; queue.push(queue.shift()); sfx.tap(); io.save({ queue, solved }); show(); }, '', 'next')))));
      box.onkeydown = null; keyHandler = e => { const k = e.key.toUpperCase(); if (k === 'BACKSPACE') { for (let i = fill.length - 1; i >= 0; i--) if (fill[i] >= 0 && !fixed.has(i)) { fill[i] = -1; draw(); break; } } else if (/^[A-Z]$/.test(k)) { const i = bank.findIndex((c, j) => c === k && !fill.includes(j) && !gone.has(j)); if (i >= 0) add(i); } };
      draw();
    }
    let keyHandler; const onkey = e => { if (!box.isConnected) return removeEventListener('keydown', onkey); if (!e.ctrlKey && !e.metaKey && !document.querySelector('dialog') && !e.target.matches('input')) keyHandler?.(e); }; addEventListener('keydown', onkey);
    queue.length ? show() : io.done({ score: solved, win: true, text: 'All solved' });
  }
};

GAMES.five = {
  name: '5-Letter Word', line: 'Six tries to crack it', c: '#35bf78', fg: 'dark', kind: 'race', limit: 420,
  how: 'Guess the word in six tries. Green means right letter, right place. Yellow means it is in the word, but elsewhere.',
  make: (lv, group) => ({ ids: Deck.draw('five', FIVES, group ? 3 : 1) }),
  mount(el, sp, io) {
    const box = h('div.five'); el.append(box); let k = io.saved?.k || 0, score = io.saved?.score || 0, past = io.saved?.past || [];
    function judge(g, W) { const r = Array(5).fill('no'), left = [...W]; for (let i = 0; i < 5; i++) if (g[i] === W[i]) { r[i] = 'yes'; left[i] = ''; } for (let i = 0; i < 5; i++) if (r[i] === 'no') { const j = left.indexOf(g[i]); if (j >= 0) { r[i] = 'near'; left[j] = ''; } } return r; }
    function show() {
      const W = sp.ids[k].toUpperCase(); let cur = '', busy = false;
      const rows = Array.from({ length: 6 }, () => Array.from({ length: 5 }, () => h('span'))), grid = h('div.guesses', { role: 'group', 'aria-label': 'Your guesses' }, rows.map(r => h('div', {}, r)));
      const rank = { no: 1, near: 2, yes: 3 }, best = {}, say = h('p.sr', { 'aria-live': 'polite' });
      const paint = (n, g, quick) => { const j = judge(g, W); [...g].forEach((c, i) => { const t = rows[n][i]; t.textContent = c; const set = () => t.className = j[i]; if (quick || calm()) set(); else { t.animate([{ transform: 'rotateX(0)' }, { transform: 'rotateX(90deg)' }, { transform: 'rotateX(0)' }], { duration: 420, delay: i * 130, fill: 'backwards' }); setTimeout(() => { set(); sfx.flip(); }, i * 130 + 210); } if ((rank[j[i]] || 0) > (rank[best[c]] || 0)) best[c] = j[i]; });
        setTimeout(() => { for (const c in best) kb.K[c].className = 'key ' + best[c]; }, quick ? 0 : 860); say.textContent = [...g].map((c, i) => `${c} ${{ yes: 'correct', near: 'elsewhere', no: 'absent' }[j[i]]}`).join(', '); };
      const kb = keyboard(c => {
        if (busy) return; const row = rows[past.length]; if (!row) return;
        if (c === 'BACK') cur = cur.slice(0, -1);
        else if (c === 'ENTER') {
          if (cur.length < 5) { shake(row[0].parentNode); return toast('Five letters, please'); }
          if (!ALLOWED.has(cur.toLowerCase())) { shake(row[0].parentNode); sfx.bad(); return toast('That word is not in the dictionary'); }
          const g = cur; cur = ''; busy = true; paint(past.length, g); past.push(g); io.save({ k, score, past });
          const win = g === W; if (!win && past.length < 6) { setTimeout(() => busy = false, 900); return; }
          if (win) score += 7 - past.length; const tries = past.length; past = []; k++; io.save({ k, score, past });
          setTimeout(() => { if (win) { sfx.good(); rows[tries - 1].forEach((t, i) => pop(t, i * 80)); } else toast(`The word was ${W}`); io.progress(k / sp.ids.length, score);
            setTimeout(() => k < sp.ids.length ? show() : io.done({ score, win: sp.ids.length > 1 ? score > 0 : win, text: sp.ids.length > 1 ? `${score} points` : win ? `${W} in ${tries}` : `The word was ${W}` }), 1100); }, calm() ? 100 : 950);
          return;
        } else if (cur.length < 5) { cur += c; pop(row[cur.length - 1]); }
        row.forEach((t, i) => t.textContent = cur[i] || '');
      }, true);
      box.replaceChildren(sp.ids.length > 1 ? h('p.stat', {}, `Word ${k + 1} of ${sp.ids.length}, ${score} points`) : '', grid, kb.el, say); past.forEach((g, i) => paint(i, g, true));
    }
    k < sp.ids.length ? show() : io.done({ score, win: score > 0, text: `${score} points` });
  }
};

/* One engine runs a race for any of the games above */
const raceEngine = g => ({
  init: (spec) => ({ spec, left: g.limit, p: {} }),
  act(s, id, a) { if (a.t !== 'p' || s.over) return false; const o = s.p[id]; const n = { pct: Math.max(0, Math.min(1, +a.pct || 0)), score: Math.max(0, Math.min(100, +a.score || 0)), done: !!a.done, at: o?.done ? o.at : g.limit - s.left }; if (o && (o.done || (o.pct === n.pct && o.score === n.score && o.done === n.done))) return false; s.p[id] = n; if (n.done) s.left = Math.min(s.left, 120); return true; },
  tick(s, dt, ids) { s.left -= dt; if (s.left <= 0 || (ids.length && ids.every(i => s.p[i]?.done))) { s.over = true; return true; } return false; },
  rank: (s, ids) => ids.map(id => ({ id, n: s.p[id]?.score || 0, at: s.p[id]?.at ?? 1e9, label: s.p[id]?.done ? `Finished${g === GAMES.five ? `, ${s.p[id].score} points` : ''}` : `${Math.round((s.p[id]?.pct || 0) * 100)}%` })).sort((a, b) => b.n - a.n || a.at - b.at)
});
