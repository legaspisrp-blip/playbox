/* Bingo, Trivia, Memory Match, Guess the Word, Draw and Guess.
   engine runs on one phone (the host's, or yours when playing alone); view(el, ctx) draws whatever state it is given.
   engine: init(spec, ids) -> s, act(s, id, a) -> changed?, tick(s, dt, ids) -> changed?, rank(s, ids) */
const byScore = (s, ids, unit) => ids.map(id => ({ id, n: s.score[id] || 0, label: `${s.score[id] || 0} ${unit}${(s.score[id] || 0) === 1 ? '' : 's'}` })).sort((a, b) => b.n - a.n);
const face = (p, cls = '') => h('span.face' + cls, { title: p.n }, ico(p.a), h('b', {}, p.n));

/* ---------------- Bingo ---------------- */
const BINGO_LINES = { line: [...[0, 1, 2, 3, 4].flatMap(k => [[0, 1, 2, 3, 4].map(i => k * 5 + i), [0, 1, 2, 3, 4].map(i => i * 5 + k)]), [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]], corners: [[0, 4, 20, 24]], cross: [[0, 6, 12, 18, 24, 4, 8, 16, 20]], full: [[...Array(25).keys()]] };
const bingoOrder = s => RNG(s.seed).shuffle([...Array(75).keys()]).map(n => n + 1);
const bingoHas = (card, set, pat) => BINGO_LINES[pat].find(l => l.every(i => !card[i] || set.has(card[i])));
const ball = n => 'BINGO'[Math.floor((n - 1) / 15)] + ' ' + n;
GAMES.bingo = {
  name: 'Bingo', line: 'Eyes down, cards ready', c: '#e6335c', fg: 'light', kind: 'live', min: 1, big: true,
  levels: [['line', 'Any line'], ['corners', '4 corners'], ['cross', 'Big X'], ['full', 'Full card']], def: 'line', bots: 3,
  how: 'Tap a number on your card when it is called. When you complete the pattern, hit Bingo before anyone else does. Every card is different.',
  make: lv => ({ seed: freshSeed('bingo'), pat: lv }),
  engine: {
    init: (sp, ids) => ({ seed: sp.seed, pat: sp.pat, n: 0, gap: 5, left: 3, hold: false, win: [], cards: Object.fromEntries(ids.map((id, i) => [id, (sp.seed + 1 + i * 7919) >>> 0])), no: null }),
    act(s, id, a, isHost) {
      if (s.over) return false;
      if (a.t === 'bingo') { if (bingoHas(Gen.bingoCard(s.cards[id] ?? 0), new Set(bingoOrder(s).slice(0, s.n)), s.pat) && s.cards[id] != null) { s.win.push(id); s.over = true; } else s.no = { id, k: (s.no?.k || 0) + 1 }; return true; }
      if (!isHost) return false;
      if (a.t === 'hold') { s.hold = !s.hold; return true; }
      if (a.t === 'gap') { s.gap = [3, 5, 8].includes(a.v) ? a.v : 5; return true; }
      if (a.t === 'next') { s.left = 0; s.hold = false; return true; }
      return false;
    },
    tick(s, dt, ids) {
      let ch = false; ids.forEach(id => { if (s.cards[id] == null) { let c = (s.seed + 1 + Object.keys(s.cards).length * 7919) >>> 0; s.cards[id] = c; ch = true; } });
      if (s.hold || s.over) return ch; s.left -= dt; if (s.left > 0) return ch;
      if (s.n >= 75) { s.over = s.left < -20; return s.over; } s.n++; s.left = s.n >= 75 ? 0 : s.gap; return true;
    },
    rank: (s, ids) => { const set = new Set(bingoOrder(s).slice(0, s.n)); return ids.map(id => { const w = s.win.includes(id), c = Gen.bingoCard(s.cards[id] ?? 0), hits = c.filter(x => set.has(x)).length; return { id, n: w ? 99 : hits, label: w ? 'Bingo!' : `${hits} numbers` }; }).sort((a, b) => b.n - a.n); }
  },
  bot: (s, id) => { if (!s.botAt) s.botAt = {}; if (bingoHas(Gen.bingoCard(s.cards[id]), new Set(bingoOrder(s).slice(0, s.n)), s.pat)) { s.botAt[id] = (s.botAt[id] || 0) + 1; if (s.botAt[id] > 9) return { t: 'bingo' }; } },
  view(el, cx) {
    let last = -1, lastNo = 0, made = null, card, marks = new Set(), order; const ballEl = h('div.ball'), tail = h('div.tail'), cardEl = h('div.card'), boardEl = h('div.callboard', { 'aria-label': 'Numbers called' }), nums = Array.from({ length: 75 }, (_, i) => h('span', {}, i + 1)), stat = h('p.stat', { 'aria-live': 'polite' });
    'BINGO'.split('').forEach((c, i) => boardEl.append(h('div', {}, h('b', {}, c), nums.slice(i * 15, i * 15 + 15))));
    let auto = store.get('autodaub', false), S; const autoB = h('button.btn', { 'aria-pressed': String(auto), onclick: () => { auto = !auto; store.set('autodaub', auto); autoB.setAttribute('aria-pressed', auto); sfx.tap(); if (S) mk(); } }, 'Mark for me');
    const big = h('button.btn.bingo', { onclick: () => { cx.act({ t: 'bingo' }); sfx.tap(); } }, 'BINGO!'), holdB = btn('Pause', () => cx.act({ t: 'hold' })), cells = [];
    el.append(h('div.callrow', {}, h('div.calls', {}, ballEl, tail), stat), h('div.split.bing', {}, h('div.panel.bcard', {}, h('div.bhead', {}, 'BINGO'.split('').map(c => h('b', {}, c))), cardEl, big), h('div.side', {}, h('div.panel', {}, boardEl),
      h('div.tools', {}, autoB, cx.host && holdB, cx.host && btn('Next ball', () => cx.act({ t: 'next' }))), cx.host && chips([[8, 'Relaxed'], [5, 'Normal'], [3, 'Fast']], 5, v => cx.act({ t: 'gap', v }), 'Calling speed'))));
    const mk = () => { const called = new Set(order.slice(0, S.n)); if (auto) card.forEach(n => called.has(n) && marks.add(n)); cells.forEach((c, i) => { const on = !card[i] || marks.has(card[i]); c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); big.classList.toggle('ready', !!bingoHas(card, marks, S.pat)); tab.set('marks', [made, [...marks]]); };
    return { update(s) {
      S = s; const cs = s.cards[cx.me]; if (cs == null) return;
      if (made !== cs) { made = cs; order = bingoOrder(s); card = Gen.bingoCard(cs); const m = tab.get('marks'); marks = new Set(m && m[0] === cs ? m[1] : []); cells.length = 0;
        cells.push(...card.map(n => h('button', { 'aria-label': n ? ball(n) : 'Free space', onclick: e => { if (!n || S.over) return; if (!order.slice(0, S.n).includes(n)) { shake(e.currentTarget); sfx.bad(); return; } marks.has(n) ? marks.delete(n) : marks.add(n); sfx.flip(); mk(); pop(e.currentTarget); } }, n || ico('glowing-star'))));
        cardEl.replaceChildren(...cells); last = s.n; }
      const cur = order[s.n - 1]; if (s.n !== last) { if (cur) { sfx.call(); speak(ball(cur)); if (!calm()) ballEl.animate([{ transform: 'translateX(120px) rotate(200deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2,.9,.3,1.2)' }); } last = s.n; }
      ballEl.replaceChildren(...(cur ? [h('small', {}, ball(cur)[0]), String(cur)] : [h('small', {}, 'Ready')])); ballEl.style.setProperty('--b', ['#3d6bff', '#e6335c', '#ff9a2e', '#35bf78', '#8a5cf0'][cur ? Math.floor((cur - 1) / 15) : 0]);
      tail.replaceChildren(...order.slice(Math.max(0, s.n - 5), Math.max(0, s.n - 1)).reverse().map(n => h('span', {}, n)));
      const called = new Set(order.slice(0, s.n)); nums.forEach((e, i) => e.className = called.has(i + 1) ? 'on' : '');
      stat.textContent = `${s.hold ? 'Paused. ' : ''}${s.n} of 75 called. Win with ${{ line: 'any full line', corners: 'all four corners', cross: 'both diagonals', full: 'a full card' }[s.pat]}.`; holdB.textContent = s.hold ? 'Resume' : 'Pause';
      if (s.no && s.no.k !== lastNo) { lastNo = s.no.k; if (s.no.id === cx.me) { sfx.bad(); shake(cardEl); toast('Not yet: that pattern is not complete'); } else toast(`${cx.who(s.no.id).n} called too early`); }
      mk();
    } };
  }
};

/* ---------------- Trivia ---------------- */
const TBANK = Gen.triviaBank(), TMAP = Object.fromEntries(TBANK.map(q => [q.id, q])), QT = 15;
GAMES.trivia = {
  name: 'Trivia Quiz', line: 'Quick answers score more', c: '#6b45d6', fg: 'light', kind: 'live', min: 1,
  levels: [['All', 'Mixed'], ...['Animals', 'Science', 'World', 'Food', 'Sports', 'Arts', 'History', 'Everyday'].map(c => [c, c])], def: 'All',
  how: 'Ten questions, fifteen seconds each. The faster you answer correctly, the more points you get.',
  make: lv => ({ seed: newSeed(), ids: Deck.draw('trivia', TBANK.filter(q => lv === 'All' || q.cat === lv).map(q => q.id), 10) }),
  mark: sp => Deck.mark('trivia', sp.ids),
  engine: {
    init: sp => ({ seed: sp.seed, ids: sp.ids, i: 0, ph: 'q', left: QT, ans: {}, score: {}, ok: {} }),
    act(s, id, a) { if (a.t !== 'a' || s.ph !== 'q' || a.i !== s.i || s.ans[id] != null || !(a.k >= 0 && a.k < 4)) return false; s.ans[id] = a.k; if (a.k === Gen.question(TMAP[s.ids[s.i]], s.seed).right) { s.score[id] = (s.score[id] || 0) + 500 + Math.round(500 * Math.max(0, s.left) / QT); s.ok[id] = (s.ok[id] || 0) + 1; } return true; },
    tick(s, dt, ids) { s.left -= dt; if (s.ph === 'q') { if (s.left <= 0 || (ids.length && ids.every(i => s.ans[i] != null))) { s.ph = 'r'; s.left = 3.5; return true; } } else if (s.left <= 0) { if (++s.i >= s.ids.length) { s.i--; s.over = true; } else { s.ph = 'q'; s.left = QT; s.ans = {}; } return true; } return false; },
    rank: (s, ids) => byScore(s, ids, 'point').map(r => ({ ...r, label: `${r.label}, ${s.ok[r.id] || 0} right` }))
  },
  view(el, cx) {
    const box = h('div.quiz'); el.append(box); let shown = '', bar, opts = [], foot, S, mine = null, q;
    const pick = k => { if (!S || S.ph !== 'q' || mine != null || S.ans[cx.me] != null) return; mine = k; sfx.tap(); cx.act({ t: 'a', i: S.i, k }); opts[k].classList.add('mine'); };
    const onkey = e => { if (!box.isConnected) return removeEventListener('keydown', onkey); if (/^[1-4]$/.test(e.key) && !document.querySelector('dialog')) pick(+e.key - 1); }; addEventListener('keydown', onkey);
    return { update(s) {
      S = s; const key = s.i + s.ph;
      if (shown.slice(0, -1) !== String(s.i)) { mine = s.ans[cx.me] ?? null; q = Gen.question(TMAP[s.ids[s.i]], s.seed); bar = h('i'); opts = q.o.map((o, k) => h('button.opt', { onclick: () => pick(k) }, h('b', {}, k + 1), h('span', {}, o))); foot = h('p.stat', { 'aria-live': 'polite' }); box.replaceChildren(h('div.rowline', {}, h('span.stat', {}, `${q.cat}, question ${s.i + 1} of ${s.ids.length}`), h('span.stat.pts')), h('div.panel.ask', {}, h('div.bar', {}, bar), h('h2', {}, q.q)), h('div.opts', {}, opts), foot); }
      if (shown !== key && s.ph === 'r') { const me = s.ans[cx.me]; me === q.right ? sfx.good() : sfx.bad(); if (me === q.right) pop(opts[me]); }
      shown = key; const n = Object.keys(s.ans).length; if (mine != null && s.ans[cx.me] == null && s.ph === 'q') cx.act({ t: 'a', i: s.i, k: mine });
      $('.pts', box).textContent = `${s.score[cx.me] || 0} points`; opts.forEach((o, k) => { o.disabled = s.ph === 'r' || mine != null; if (k === (s.ans[cx.me] ?? mine)) o.classList.add('mine'); if (s.ph === 'r') o.classList.add(k === q.right ? 'right' : 'dim'); });
      foot.textContent = s.ph === 'r' ? (s.ans[cx.me] === q.right ? 'Correct!' : `The answer is ${q.o[q.right]}.`) : cx.ids().length > 1 ? `${n} of ${cx.ids().length} answered` : ' ';
    }, time(left, s) { if (bar) bar.style.transform = `scaleX(${s.ph === 'q' ? Math.max(0, left / QT) : 0})`; } };
  }
};

/* ---------------- Memory Match ---------------- */
GAMES.memory = {
  name: 'Memory Match', line: 'Flip two, find the pair', c: '#8edbff', fg: 'dark', kind: 'live', min: 1, hot: [1, 4],
  levels: [['8', '16 cards'], ['12', '24 cards'], ['18', '36 cards']], def: '8',
  how: 'Flip two cards. If they match you keep the pair and go again. If not, remember where they were.',
  make: lv => ({ seed: freshSeed('memory'), pairs: +lv }),
  engine: {
    init: (sp, ids) => ({ seed: sp.seed, pairs: sp.pairs, ord: ids.slice(), t: 0, up: [], got: {}, score: {}, moves: 0, wait: 0, left: 25, solo: ids.length === 1 }),
    act(s, id, a) { if (a.t !== 'f' || s.over || id !== s.ord[s.t] || s.up.length > 1 || !(a.i >= 0 && a.i < s.pairs * 2) || s.up.includes(a.i) || s.got[a.i] != null) return false;
      s.up.push(a.i); s.left = 25; if (s.up.length === 2) { s.moves++; const d = Gen.memory(s.seed, s.pairs); if (d[s.up[0]] === d[s.up[1]]) { s.up.forEach(i => s.got[i] = s.t); s.score[id] = (s.score[id] || 0) + 1; s.up = []; if (Object.keys(s.got).length === s.pairs * 2) s.over = true; } else s.wait = 1.1; } return true; },
    tick(s, dt, ids) { ids.forEach(i => { if (!s.ord.includes(i)) s.ord.push(i); }); const nxt = () => { for (let k = 0; k < s.ord.length; k++) { s.t = (s.t + 1) % s.ord.length; if (ids.includes(s.ord[s.t])) break; } s.left = 25; s.up = []; };
      if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) { nxt(); return true; } return false; } if (s.solo && ids.length < 2) return false; if (!ids.includes(s.ord[s.t])) { nxt(); return true; } s.left -= dt; if (s.left <= 0) { nxt(); return true; } return false; },
    rank: (s, ids) => byScore(s, ids, 'pair')
  },
  view(el, cx) {
    let S, d, cards = [], was = {}; const board = h('div.memo'), head = h('p.turn', { 'aria-live': 'polite' }), wrap = h('div.panel.memowrap', {}, board); el.append(head, wrap);
    return { update(s) {
      if (!S || S.seed !== s.seed) { d = Gen.memory(s.seed, s.pairs); board.dataset.n = s.pairs; cards = d.map((n, i) => h('button.mc', { onclick: () => { if (!S.over && (cx.hot || S.ord[S.t] === cx.me)) cx.act({ t: 'f', i }); else if (!S.over) toast(`It is ${cx.who(S.ord[S.t]).n}'s turn`); } }, h('span.back', {}, '?'), h('span.front', {}, ico(n)))); board.replaceChildren(...cards); }
      S = s; const open = new Set(s.up); let flip = false, hit = false;
      cards.forEach((c, i) => { const g = s.got[i] != null, u = open.has(i) || g; if (!!was[i] !== u) flip = true; if (g && !c.classList.contains('got')) { hit = true; pop(c, 200); } was[i] = u; c.classList.toggle('up', u); c.classList.toggle('got', g); c.disabled = g; c.setAttribute('aria-label', `Card ${i + 1}, ${u ? d[i].replace(/-/g, ' ') : 'face down'}`); });
      if (hit) sfx.good(); else if (flip) sfx.flip();
      const w = cx.who(s.ord[s.t]); head.textContent = s.solo && s.ord.length === 1 ? `${s.moves} move${s.moves === 1 ? '' : 's'}, ${Object.keys(s.got).length / 2} of ${s.pairs} pairs` : s.ord[s.t] === cx.me && !cx.hot ? 'Your turn: flip two cards' : `${w.n}'s turn`;
    } };
  }
};

/* ---------------- Guess the Word ---------------- */
GAMES.guess = {
  name: 'Guess the Word', line: 'Shout clues, beat the clock', c: '#ff9a2e', fg: 'dark', kind: 'live', min: 2, hot: [2, 6], teams: true, party: true,
  levels: PARTY.map(p => [p.name, p.name]), def: PARTY[0].name,
  how: 'One player guesses while everyone else gives clues without saying the word. You have 60 seconds each turn.',
  make: lv => ({ deck: lv }),
  engine: {
    init: (sp, ids) => ({ deck: sp.deck, ord: ids.slice(), t: 0, ph: 'ready', word: '', k: 0, left: 0, score: {}, log: [] }),
    next(s) { const p = PARTY.find(p => p.name === s.deck); s.word = Deck.draw('party:' + s.deck, p.words, 1)[0]; s.k++; },
    act(s, id, a, isHost, hot) {
      const me = s.ord[s.t], mine = hot || id === me; if (s.over) return false;
      if (a.t === 'go' && s.ph === 'ready' && (mine || isHost)) { s.ph = 'go'; s.left = 60; s.log = []; this.next(s); return true; }
      if ((a.t === 'ok' || a.t === 'skip') && s.ph === 'go' && a.k === s.k && (hot || !mine)) { s.log.push([s.word, a.t === 'ok' ? 1 : 0]); if (a.t === 'ok') s.score[me] = (s.score[me] || 0) + 1; this.next(s); return true; }
      if (a.t === 'cont' && s.ph === 'show' && (mine || isHost)) { if (++s.t >= s.ord.length) { s.t--; s.over = true; } else s.ph = 'ready'; return true; }
      return false;
    },
    tick(s, dt, ids) { ids.forEach(i => { if (!s.ord.includes(i) && s.ord.length < 40) s.ord.push(i); }); if (s.ph === 'go') { s.left -= dt; if (s.left <= 0) { s.ph = 'show'; s.log.push([s.word, 0]); return true; } } else if (!ids.includes(s.ord[s.t])) { if (++s.t >= s.ord.length) { s.t--; s.over = true; } else s.ph = 'ready'; return true; } return false; },
    rank: (s, ids) => byScore(s, ids, 'word')
  },
  view(el, cx) {
    const box = h('div.party'); el.append(box); let key = '', num;
    return { update(s) {
      const g = cx.who(s.ord[s.t]), mine = !cx.hot && s.ord[s.t] === cx.me, k = s.ph + s.t + ':' + s.k; if (s.word && s.ph === 'go') Deck.mark('party:' + s.deck, [s.word]); if (k === key) return; key = k; num = h('b.count', {}, s.ph === 'go' ? Math.ceil(s.left) : '');
      if (s.ph === 'ready') box.replaceChildren(h('div.panel.stage', {}, ico(g.a, 'huge'), h('h2', {}, mine ? 'You guess this turn' : `${g.n} guesses`), h('p', {}, cx.hot ? 'Hold the phone so your team can see the screen and you cannot. They give clues and tap for you.' : mine ? 'The others will see the word and give you clues. Say your guesses out loud.' : 'You will see the word. Give clues, but never say the word itself.'), (cx.hot || mine || cx.host) ? btn('Start 60 seconds', () => { sfx.good(); cx.act({ t: 'go' }); }, '.main') : h('p.stat', {}, `Waiting for ${g.n} to start`)));
      else if (s.ph === 'go') box.replaceChildren(h('div.panel.stage.word', {}, num, mine ? h('h2', {}, 'Listen and guess out loud') : h('h2.bigword', {}, s.word), mine ? h('p', {}, `Category: ${s.deck}`) : null, h('p.stat', {}, `${s.log.filter(l => l[1]).length} right so far`)), mine ? '' : h('div.duo', {}, btn('Skip', () => { sfx.bad(); cx.act({ t: 'skip', k: s.k }); }), btn('Got it', () => { sfx.good(); cx.act({ t: 'ok', k: s.k }); }, '.main')));
      else { sfx.win(); box.replaceChildren(h('div.panel.stage', {}, h('h2', {}, `${mine ? 'You' : g.n} got ${s.log.filter(l => l[1]).length}`), h('ul.recap', {}, s.log.map(l => h('li' + (l[1] ? '.hit' : ''), {}, l[0]))), (cx.hot || mine || cx.host) ? btn('Next turn', () => cx.act({ t: 'cont' }), '.main') : h('p.stat', {}, 'Next turn is coming up'))); }
    }, time(left, s) { if (num && s.ph === 'go') { const n = String(Math.max(0, Math.ceil(left))); if (num.textContent !== n) { num.textContent = n; num.classList.toggle('low', +n <= 10); if (+n <= 5) sfx.tick(); } } } };
  }
};

/* ---------------- Draw and Guess ---------------- */
const plain = t => t.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const near = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a.length < 4) return false; const m = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) m[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return m[a.length][b.length] === 1; };
GAMES.draw = {
  name: 'Draw and Guess', line: 'Bad drawings welcome', c: '#ffb0a0', fg: 'dark', kind: 'live', min: 2, groupOnly: true, party: true,
  levels: [['1', '1 turn each'], ['2', '2 turns each'], ['3', '3 turns each']], def: '2',
  how: 'One player draws a secret word while the rest type guesses. Faster guesses earn more, and the artist scores for every correct guess.',
  make: lv => ({ laps: +lv }),
  engine: {
    init: (sp, ids) => ({ laps: sp.laps, ord: ids.slice(), t: 0, ph: 'pick', left: 12, opts: Deck.peek('draw', DRAW, 3), word: '', score: {}, got: {}, log: [], n: 0 }),
    start(s, w) { s.word = w; Deck.mark('draw', [w]); s.ph = 'draw'; s.left = 80; s.got = {}; s.log = []; },
    turn(s, ids) { const last = s.laps * s.ord.length - 1; do { if (s.t >= last) { s.over = true; return; } s.t++; } while (!ids.includes(s.ord[s.t % s.ord.length])); s.ph = 'pick'; s.left = 12; s.word = ''; s.opts = Deck.peek('draw', DRAW, 3); s.log = []; },
    act(s, id, a) {
      const art = s.ord[s.t % s.ord.length]; if (s.over) return false;
      if (a.t === 'pick' && s.ph === 'pick' && id === art && s.opts[a.k]) { this.start(s, s.opts[a.k]); return true; }
      if (a.t === 'g' && s.ph === 'draw' && id !== art && s.got[id] == null) {
        const x = String(a.x || '').slice(0, 30), p = plain(x), w = plain(s.word); if (!p) return false; s.n++;
        if (p === w) { const pts = 50 + Math.round(s.left * 1.25); s.got[id] = pts; s.score[id] = (s.score[id] || 0) + pts; s.score[art] = (s.score[art] || 0) + 40; s.log.push([id, '', 2, s.n]); } else s.log.push([id, x, near(p, w) ? 1 : 0, s.n]);
        s.log = s.log.slice(-8); return true;
      } return false;
    },
    tick(s, dt, ids) {
      ids.forEach(i => { if (!s.ord.includes(i) && s.t < s.ord.length) s.ord.push(i); }); s.left -= dt; const art = s.ord[s.t % s.ord.length];
      if (s.ph !== 'show' && !ids.includes(art)) { this.turn(s, ids); return true; }
      if (s.ph === 'pick' && s.left <= 0) { this.start(s, s.opts[0]); return true; }
      if (s.ph === 'draw' && (s.left <= 0 || (ids.length > 1 && ids.every(i => i === art || s.got[i] != null)))) { s.ph = 'show'; s.left = 5; return true; }
      if (s.ph === 'show' && s.left <= 0) { this.turn(s, ids); return true; } return false;
    },
    rank: (s, ids) => byScore(s, ids, 'point')
  },
  view(el, cx) {
    const INK = ['#23152b', '#e6335c', '#ff9a2e', '#ffc629', '#35bf78', '#3d6bff', '#8a5cf0', '#8a5a3c', '#ffffff']; let S, strokes = [], cur = null, turn = -1, phase = '', col = INK[0], w = 8, sentAt = 0, sent = 0, hint = '';
    const cv = h('canvas', { width: 1000, height: 750, 'aria-label': 'Drawing' }), g = cv.getContext('2d'), top = h('div.rowline'), over = h('div.cover'), log = h('ul.chat', { 'aria-live': 'polite' }), num = h('b.count');
    const inp = h('input', { id: 'guess', type: 'text', maxlength: 30, autocomplete: 'off', autocapitalize: 'off', enterkeyhint: 'send', placeholder: 'Type your guess', 'aria-label': 'Your guess' }), form = h('form', { onsubmit: e => { e.preventDefault(); if (inp.value.trim()) cx.act({ t: 'g', x: inp.value.trim() }); inp.value = ''; inp.focus(); } }, inp, h('button.btn.main', { type: 'submit' }, 'Guess'));
    const sw = INK.map((c, i) => h('button', { style: `background:${c}`, 'aria-label': ['Black', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Purple', 'Brown', 'Eraser'][i], onclick: () => { col = c; w = i === 8 ? 40 : 8; tools(); } }, i === 8 && line('erase'))), sizes = chips([[4, 'Thin'], [8, 'Medium'], [22, 'Thick']], 8, v => w = v, 'Brush size');
    const tools = () => sw.forEach((b, i) => b.setAttribute('aria-pressed', INK[i] === col)); tools();
    const kit = h('div.kit', {}, h('div.inks', {}, sw), sizes, h('div.tools', {}, btn('Undo', () => { strokes.pop(); paint(); cx.send({ t: 'ink', n: strokes.length, turn }); }, '', 'undo'), btn('Clear', () => { strokes = []; paint(); cx.send({ t: 'ink', n: 0, turn }); }, '', 'bin')));
    el.append(top, h('div.split', {}, h('div.panel.easel', {}, cv, over), h('div.side', {}, log, form, kit)));
    const seg = (s, from) => { g.strokeStyle = g.fillStyle = s.c; g.lineWidth = s.w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); const p = s.p, a = Math.max(0, from - 2); if (p.length === 2) { g.arc(p[0], p[1], s.w / 2, 0, 7); g.fill(); return; } g.moveTo(p[a], p[a + 1]); for (let i = a + 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    const paint = () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 1000, 750); strokes.forEach(s => s && seg(s, 0)); }; paint();
    const pt = e => { const b = cv.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * 1000), Math.round((e.clientY - b.top) / b.height * 750)]; };
    const mine = () => S && S.ph === 'draw' && S.ord[S.t % S.ord.length] === cx.me, flush = all => { if (!cur) return; const at = all ? 0 : sent; if (cur.p.length > at) cx.send({ t: 'ink', k: strokes.length - 1, at, p: cur.p.slice(at), c: cur.c, w: cur.w, turn }); sent = cur.p.length; sentAt = Date.now(); };
    cv.onpointerdown = e => { if (!mine()) return; cv.setPointerCapture(e.pointerId); cur = { c: col, w, p: pt(e) }; strokes.push(cur); sent = 0; seg(cur, 0); };
    cv.onpointermove = e => { if (!cur) return; const n = cur.p.length; for (const q of (e.getCoalescedEvents?.() || [e]).concat(e)) { const [x, y] = pt(q), L = cur.p.length; if (Math.hypot(x - cur.p[L - 2], y - cur.p[L - 1]) > 5) cur.p.push(x, y); } if (cur.p.length > n) seg(cur, n); if (Date.now() - sentAt > 120) flush(); if (cur.p.length > 900) { flush(true); const [x, y] = cur.p.slice(-2); cur = { c: cur.c, w: cur.w, p: [x, y] }; strokes.push(cur); sent = 0; } };
    cv.onpointerup = cv.onpointercancel = () => { flush(true); cur = null; };
    const mask = s => { const show = s.left < 40 ? 1 : 0, two = s.left < 18 && s.word.length > 5 ? 1 : 0, r = RNG(hash(s.word)), ix = r.shuffle([...s.word].map((c, i) => i).filter(i => /[a-z]/.test(s.word[i]))).slice(0, show + two); return [...s.word].map((c, i) => c === ' ' ? '\u2003' : /[a-z]/.test(c) && !ix.includes(i) ? '_' : c).join(' '); };
    return {
      ink(m) { if (!m || m.turn !== turn || mine()) return; if (Number.isInteger(m.n)) { strokes.length = Math.min(strokes.length, Math.max(0, m.n)); return paint(); } if (!Number.isInteger(m.k) || m.k < 0 || m.k > 2000 || !Array.isArray(m.p) || !INK.includes(m.c)) return; const s = strokes[m.k] = strokes[m.k] || { c: m.c, w: Math.min(40, +m.w || 8), p: [] }, at = Math.min(s.p.length, m.at | 0); s.p.length = at; s.p.push(...m.p.map(Number)); at ? seg(s, at) : paint(); },
      need() { if (mine()) strokes.forEach((s, k) => cx.send({ t: 'ink', k, at: 0, p: s.p, c: s.c, w: s.w, turn })); },
      update(s) {
        S = s; const art = s.ord[s.t % s.ord.length], me = art === cx.me, a = cx.who(art); if (s.t !== turn) { turn = s.t; strokes = []; cur = null; paint(); inp.value = ''; if (!me) cx.send({ t: 'need' }); } if (s.word) Deck.mark('draw', [s.word]);
        if (phase !== s.ph + s.t) { phase = s.ph + s.t; over.hidden = s.ph === 'draw'; kit.hidden = !(me && s.ph === 'draw');
          if (s.ph === 'pick') over.replaceChildren(ico(a.a, 'huge'), ...(me ? [h('h2', {}, 'Pick a word to draw'), h('div.tools', {}, s.opts.map((o, k) => btn(o, () => { sfx.good(); cx.act({ t: 'pick', k }); }, '.main')))] : [h('h2', {}, `${a.n} is picking a word`)]));
          if (s.ph === 'show') { sfx.win(); over.replaceChildren(h('h2', {}, `It was “${s.word}”`), h('p', {}, Object.keys(s.got).length ? Object.entries(s.got).map(([i, p]) => `${cx.who(i).n} +${p}`).join(', ') : 'Nobody got it')); } }
        form.hidden = me || s.ph !== 'draw' || s.got[cx.me] != null; const lk = s.log.map(l => l[3]).join(); if (log.dataset.k !== lk) { log.dataset.k = lk; log.replaceChildren(...s.log.map(l => h('li' + ['', '.near', '.hit'][l[2]], {}, h('b', {}, cx.who(l[0]).n), ' ', l[2] === 2 ? 'got it!' : l[1] + (l[2] ? ' (so close)' : '')))); if (s.log.at(-1)?.[2] === 2) sfx.good(); }
        hint = ''; this.time(s.left, s);
      },
      time(left, s) { const me = s.ord[s.t % s.ord.length] === cx.me, t = s.ph === 'draw' ? (me ? `Draw: ${s.word}` : mask({ ...s, left })) : `Turn ${s.t + 1} of ${s.laps * s.ord.length}`, k = t + Math.ceil(left); if (k === hint) return; hint = k; num.textContent = Math.max(0, Math.ceil(left)); num.classList.toggle('low', left < 11); top.replaceChildren(h('span.hintword', {}, t), num); }
    };
  }
};
