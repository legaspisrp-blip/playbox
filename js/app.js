/* Screens: shelf, one game alone, group room */
{
const app = $('#app'), ORDER = ['bingo', 'wordhunt', 'fourpics', 'sudoku', 'draw', 'crossword', 'guess', 'five', 'trivia', 'memory'];
let stop = null, room = null;
const go = r => { if (location.hash.slice(1) === r) route(); else location.hash = r; };
const reset = (game, ...kids) => { stop?.(); stop = null; document.querySelectorAll('dialog').forEach(d => d.close()); app.className = game ? 'play ' + GAMES[game].fg : 'home'; app.style.setProperty('--c', game ? GAMES[game].c : ''); app.replaceChildren(...kids); scrollTo(0, 0); $('meta[name=theme-color]')?.setAttribute('content', getComputedStyle(game ? app : document.body).backgroundColor); };
const soundB = () => { const b = h('button.round', { 'aria-label': 'Sound', 'aria-pressed': String(sfx.on), onclick: () => { sfx.on = !sfx.on; store.set('sound', sfx.on); b.setAttribute('aria-pressed', sfx.on); b.replaceChildren(line(sfx.on ? 'on' : 'off')); sfx.tap(); if (!sfx.on) try { speechSynthesis.cancel(); } catch {} } }, line(sfx.on ? 'on' : 'off')); return b; };
const topbar = (title, back, ...right) => h('header.top', {}, h('button.round', { 'aria-label': 'Back', onclick: back }, line('back')), h('h1', {}, title), h('div.right', {}, right, soundB()));
const rules = id => btn('Rules', () => { const d = modal(h('h2', {}, GAMES[id].name), h('p', {}, GAMES[id].how), h('div.tools', {}, btn('Got it', () => d.close(), '.main'))); });

/* ---- little scenes on the shelf ---- */
const grid = (s, cls, on = '') => h('div.a-grid.' + cls, {}, [...s].map((c, i) => h('i' + (on.includes(String.fromCharCode(65 + i)) ? '.on' : ''), {}, c === '.' ? '' : c)));
const ART = {
  wordhunt: () => grid('PLAYOWREKFUNGAME', 'hunt4', 'ABCDJKL'),
  sudoku: () => grid('5.8.1.3.6', 'sud', 'E'), crossword: () => grid('.F..PLAY.Y..', 'cr', ''),
  fourpics: () => h('div.a-pics', {}, ['ice-cream', 'sunglasses', 'sun', 'beach-with-umbrella'].map(n => h('i', {}, ico(n)))),
  bingo: () => h('div.a-balls', {}, [['B', 7, '#3d6bff'], ['I', 19, '#23152b'], ['N', 42, '#ff9a2e'], ['G', 58, '#35bf78'], ['O', 71, '#8a5cf0']].map(([l, n, c]) => h('div.ball', { style: `--b:${c}` }, h('small', {}, l), n))),
  draw: () => { const d = h('div.a-draw'); d.innerHTML = '<svg viewBox="0 0 120 84" aria-hidden="true"><rect x="4" y="4" width="112" height="76" rx="8" fill="#fff"/><path d="M22 62c10-34 22-34 30-16 6-20 24-22 28 2 8-6 18 0 18 14z" fill="none" stroke="#23152b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="92" cy="22" r="8" fill="none" stroke="#ff9a2e" stroke-width="4"/><path d="M92 8V5M106 22h4M80 12l-3-3" stroke="#ff9a2e" stroke-width="4" stroke-linecap="round"/></svg>'; d.append(ico('pencil')); return d; },
  guess: () => h('div.a-guess', {}, h('span', {}, 'Penguin?'), ico('thinking-face')), five: () => grid('SMILE', 'fv', 'AC'),
  trivia: () => h('div.a-triv', {}, h('i', {}, '?'), ico('light-bulb')), memory: () => h('div.a-memo', {}, h('i', {}, '?'), h('i.up', {}, ico('fox')), h('i.up', {}, ico('fox')), h('i', {}, '?'))
};

/* ---- install as an app (own site only) ---- */
let ask = null; const canInstall = () => !window.claude && 'serviceWorker' in navigator && !matchMedia('(display-mode: standalone)').matches && !navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; });
addEventListener('appinstalled', () => { ask = null; toast('Playbox is installed'); });
async function install() {
  if (ask) { const a = ask; ask = null; a.prompt(); return; }
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  const d = modal(h('h2', {}, 'Install Playbox'), h('p', {}, ios ? 'Tap the Share button (the square with an arrow pointing up), then Add to Home Screen, then Add.' : 'Open your browser menu, then choose Install app or Add to Home screen.'), h('p', {}, 'Solo games then work without internet.'), h('div.tools', {}, btn('Got it', () => d.close(), '.main')));
}
if (!window.claude && 'serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => {});

function home() {
  const code = h('input', { id: 'joincode', type: 'text', maxlength: 4, placeholder: 'Code', autocomplete: 'off', autocapitalize: 'characters', 'aria-label': 'Room code' }), st = streak(), saved = ORDER.filter(i => store.get('save:' + i));
  reset(null, h('header.shelf', {}, h('div.brand', {}, h('h1', {}, 'Playbox'), h('div.right', {}, st > 0 && h('span.streak', {}, ico('fire'), `${st} day${st > 1 ? 's' : ''}`), soundB())),
    h('div.hello', {}, h('p', {}, 'Ten games to play alone, or together with everyone on their own phone.'),
      h('div.joiner', {}, btn('Start a group room', () => go('group'), '.main'), h('form', { onsubmit: e => { e.preventDefault(); const c = code.value.toUpperCase().replace(/[^A-Z]/g, ''); c.length === 4 ? go('room-' + c) : (shake(code), toast('Room codes have four letters')); } }, code, h('button.btn', { type: 'submit' }, 'Join'))))),
    h('main.tiles', {}, ORDER.map(id => { const G = GAMES[id]; return h('button.gt.' + G.fg + (id === 'bingo' || id === 'crossword' ? '.wide' : ''), { style: `--c:${G.c}`, 'data-g': id, onclick: () => { sfx.flip(); go(id); } }, h('div.art', {}, ART[id]()), h('strong', {}, G.name), h('span', {}, saved.includes(id) ? 'Continue your game' : G.line), h('em', {}, G.groupOnly ? 'Group' : G.teams ? 'Teams or group' : 'Alone or group')); })),
    h('footer.foot', {}, canInstall() && btn('Install the app', install, '.main'), h('p', {}, 'Pictures: Fluent Emoji by Microsoft (MIT licence).')));
}

/* ---- alone, or several people sharing one phone ---- */
function solo(id) { const G = GAMES[id]; if (G.groupOnly) return needRoom(id); G.kind === 'race' ? soloRace(id) : soloLive(id); }
function needRoom(id) { const G = GAMES[id]; reset(id, topbar(G.name, () => go('')), h('main.wrap', {}, h('div.panel.stage', {}, ART[id](), h('h2', {}, 'This one needs a crowd'), h('p', {}, G.how), btn('Start a group room', () => { tab.set('want', id); go('group'); }, '.main')))); }
function groupB(id) { return btn('Group', () => { tab.set('want', id); go('group'); }); }

function soloRace(id) {
  const G = GAMES[id], body = h('main.wrap'), timer = h('span.timer'); let sv = store.get('save:' + id), lv = sv?.lv || store.get('lv:' + id, G.def), t = 0, run = true, live = true;
  if (sv && G.levels && !G.levels.some(l => l[0] === lv)) sv = null;
  const nu = () => { store.set('save:' + id, null); sv = null; begin(); };
  const bar = h('div.setup', {}, G.levels && chips(G.levels, lv, v => { lv = v; store.set('lv:' + id, v); nu(); }, 'Difficulty'), h('div.acts', {}, btn('New', nu, '', 'new'), rules(id), groupB(id)));
  reset(id, topbar(G.name, () => go(''), timer), bar, body);
  function begin() {
    const spec = sv?.spec || G.make(lv); let state = sv?.state || null; t = sv?.t || 0; run = true; live = true; const save = () => live && store.set('save:' + id, { lv, spec, state, t }); body.replaceChildren(); timer.textContent = clock(t); save.now = save; keep = save;
    G.mount(body, spec, { saved: state, save: s => { state = JSON.parse(JSON.stringify(s)); save(); }, progress() {}, done: r => { if (!live) return; run = live = false; store.set('save:' + id, null); sv = null; const secs = Math.round(t); let best = null;
      if (r.win) { bumpStreak(); confetti(); if (G.levels) { const k = 'best:' + id + lv; best = store.get(k); if (best == null || secs < best) { store.set(k, secs); best = secs; } } }
      setTimeout(() => { if (!body.isConnected) return; const d = modal(h('h2', {}, r.win ? 'Solved!' : 'So close'), h('p.big', {}, r.text), h('p', {}, `Time ${clock(secs)}` + (best != null ? `. Your best is ${clock(best)}` : '')), h('div.tools', {}, btn('Next puzzle', () => { d.close(); nu(); }, '.main'), btn('All games', () => { d.close(); go(''); }))); }, r.win ? 900 : 300); } });
  }
  let keep = () => {}, was = Date.now(); const iv = setInterval(() => { const n = Date.now(), d = Math.min(2, (n - was) / 1000); was = n; if (run && !document.hidden) { t += d; timer.textContent = clock(t); if (Math.floor(t) % 5 === 0) keep(); } }, 1000);
  stop = () => { clearInterval(iv); keep(); live = false; }; begin();
}

const BOTS = [['Mango', 'monkey-face'], ['Pepper', 'fox'], ['Biscuit', 'dog-face'], ['Olive', 'owl'], ['Waffle', 'panda']];
function soloLive(id) {
  const G = GAMES[id], body = h('main.wrap'), bar = h('div.setup'); let lv = store.get('lv:' + id, G.def), n = store.get('hot:' + id, G.hot ? G.hot[0] : 1), iv = null, view, s, last;
  if (!G.levels.some(l => l[0] === lv)) lv = G.def;
  bar.append(chips(G.levels, lv, v => { lv = v; store.set('lv:' + id, v); begin(); }, 'Options'));
  if (G.hot) bar.append(chips(Array.from({ length: G.hot[1] - G.hot[0] + 1 }, (_, i) => [i + G.hot[0], G.teams ? `${i + G.hot[0]} teams` : i ? `${i + 1} players` : 'Just me']), n, v => { n = v; store.set('hot:' + id, v); begin(); }, 'How many'));
  bar.append(h('div.acts', {}, btn('New', () => begin(), '', 'new'), rules(id), groupB(id))); reset(id, topbar(G.name, () => go('')), bar, body);
  function begin() {
    clearInterval(iv); body.replaceChildren(); const hot = n > 1 && !!G.hot, you = { id: 'me', n: hot ? (G.teams ? 'Team 1' : 'Player 1') : 'You', a: store.get('avatar', AVATARS[0]) };
    const pl = [you]; if (hot) for (let i = 1; i < n; i++) pl.push({ id: 'p' + i, n: `${G.teams ? 'Team' : 'Player'} ${i + 1}`, a: AVATARS.filter(a => a !== you.a)[i] });
    const bots = G.bots ? RNG(newSeed()).shuffle(BOTS.filter(b => b[1] !== you.a)).slice(0, G.bots).map(([n, a], i) => ({ id: 'bot' + i, n, a })) : []; pl.push(...bots);
    const E = G.engine, ids = pl.map(p => p.id), strip = h('div.strip'), stage = h('div'); if (pl.length > 1) body.append(strip); body.append(stage); s = E.init(G.make(lv), ids); let over = false;
    const cx = { me: 'me', host: true, hot, who: i => pl.find(p => p.id === i) || you, ids: () => ids, send() {}, act: a => { if (E.act(s, hot ? s.ord[s.t] : 'me', a, true, hot)) draw(); } };
    view = G.view(stage, cx);
    const draw = () => { view.update(s); if (pl.length > 1) strip.replaceChildren(...pl.map(p => { const e = face(p, s.ord && s.ord[s.t] === p.id ? '.now' : ''); if (s.score) e.append(h('i', {}, s.score[p.id] || 0)); return e; })); if (s.over && !over) { over = true; clearInterval(iv); finish(); } };
    const finish = () => { const rk = E.rank(s, ids), me = rk.find(r => r.id === 'me'), won = pl.length < 2 || hot || rk[0].id === 'me'; if (won) { bumpStreak(); confetti(); } else sfx.bad();
      const title = pl.length < 2 ? (id === 'memory' ? 'All pairs found!' : 'Quiz finished!') : rk[1] && rk[0].n === rk[1].n ? 'It is a draw!' : rk[0].id === 'me' && !hot ? 'You win!' : `${cx.who(rk[0].id).n} win${G.teams || !hot ? 's' : 's'}!`;
      setTimeout(() => { if (!stage.isConnected) return; const d = modal(h('h2', {}, title), pl.length < 2 ? h('p.big', {}, id === 'memory' ? `${s.moves} moves` : me.label) : ranks(rk, cx.who), h('div.tools', {}, btn('Play again', () => { d.close(); begin(); }, '.main'), btn('All games', () => { d.close(); go(''); }))); }, 1000); };
    last = Date.now(); draw();
    iv = setInterval(() => { const now = Date.now(), dt = document.hidden ? 0 : Math.min(1, (now - last) / 1000); last = now; let ch = E.tick(s, dt, ids); for (const b of bots) { const a = !s.over && G.bot(s, b.id); if (a && E.act(s, b.id, a, false)) ch = true; } if (ch) draw(); if (!s.over) view.time?.(s.left, s); }, 100);
  }
  stop = () => clearInterval(iv); begin();
}
const ranks = (rk, who) => h('ol.ranks', {}, rk.map((r, i) => { const p = who(r.id), place = rk.findIndex(x => x.n === r.n && (x.n || 1)); return h('li', {}, place < 3 && r.n > 0 ? ico(['1st-place-medal', '2nd-place-medal', '3rd-place-medal'][place === 1 ? 1 : place === 2 ? 2 : 0]) : h('span.pl', {}, i + 1), face(p), h('span', {}, r.label), r.add ? h('b', {}, '+' + r.add) : ''); }));

/* ---- group ---- */
function groupStart() { const c = Array.from({ length: 4 }, () => 'BCDFGHJKLMNPQRSTVWXZ'[Math.floor(Math.random() * 20)]).join(''); tab.set('host', null); who(c, true); }
function who(code, host) {
  if (store.get('name')) return enter(code, host);
  let av = AVATARS[Math.floor(Math.random() * AVATARS.length)]; const name = h('input', { id: 'nick', type: 'text', maxlength: 14, placeholder: 'Your name', autocomplete: 'off', 'aria-label': 'Your name' }), pick = avatars(() => av, a => av = a);
  reset('bingo', topbar(host ? 'Start a room' : `Join ${code}`, () => go('')), h('main.wrap', {}, h('form.panel.stage', { onsubmit: e => { e.preventDefault(); if (!name.value.trim()) return shake(name); store.set('name', cleanName(name.value)); store.set('avatar', av); enter(code, host); } }, h('h2', {}, 'Who is playing?'), name, pick, h('button.btn.main', { type: 'submit' }, host ? 'Open the room' : 'Join the room')))); name.focus();
}
function avatars(get, set) { const bs = AVATARS.map(a => h('button', { 'aria-label': a.replace(/-/g, ' '), onclick: () => { set(a); sfx.tap(); up(); } }, ico(a))), up = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', AVATARS[i] === get())); up(); return h('div.avatars', { role: 'group', 'aria-label': 'Pick your player' }, bs); }

function enter(code, host) {
  let sig = '', view = null, mounted = null, recv = 0, note = null, wait = false; const mine = tab.get('host'); if (mine?.code === code) host = true;
  history.replaceState(null, '', '#room-' + code);
  const quit = () => { const d = modal(h('h2', {}, host ? 'Close this room?' : 'Leave this room?'), h('p', {}, host ? 'You are the host, so the game ends for everyone.' : 'You can come back with the same code.'), h('div.tools', {}, btn(host ? 'Close room' : 'Leave', () => { d.close(); go(''); }, '.main'), btn('Stay', () => d.close()))); };
  const load = msg => reset('bingo', topbar('Room ' + code, () => go('')), h('main.wrap', {}, h('div.panel.stage', {}, h('h2', {}, msg), h('p', {}, host ? '' : 'Check the code with your host if this takes more than a few seconds.'), btn('Back to games', () => go('')))));
  load(host ? 'Opening the room' : 'Looking for the room');
  const bye = () => { const r = room; room = null; clearInterval(tk); if (r && !r.dead) r.leave(); };
  const find = i => R.st.pl.find(p => p.id === i) || { n: 'Someone', a: AVATARS[0], id: i };
  const ui = {
    error: e => { bye(); reset('bingo', topbar('Room ' + code, () => go('')), h('main.wrap', {}, h('div.panel.stage', {}, h('h2', {}, 'The room is not available'), h('p', {}, String(e)), btn('Back to games', () => go(''), '.main')))); },
    ended: () => { room = null; clearInterval(tk); reset(null); home(); toast('The host closed the room'); },
    lost: (l, never) => { if (l && !never && !wait) { wait = true; note = h('div.lost', { role: 'status' }, 'Waiting for the host to come back'); document.body.append(note); } if (!l && wait) { wait = false; note.remove(); } },
    side: m => { if (m.t === 'ink') view?.ink?.(m); if (m.t === 'need') view?.need?.(); },
    state(st) {
      recv = Date.now(); const s2 = [st.ph, st.r, st.ph === 'lobby' ? '' : st.g].join();
      if (s2 !== sig) { sig = s2; view = null; ({ lobby, play, end })[st.ph](st); }
      update(st);
    }
  };
  const R = room = new Room(code, host, ui); window.__room = R; let people, pickers, cx;
  const strip = st => people.replaceChildren(...st.pl.map(p => { const e = face(p, (p.on ? '' : '.off') + (p.id === R.me ? '.me' : '') + (st.ph === 'play' && st.s.ord && st.s.ord[st.s.t % st.s.ord.length] === p.id ? '.now' : '')); if (p.id === st.h) e.append(h('small', {}, 'host')); if (st.ph === 'play' && GAMES[st.g].kind === 'race') { const q = st.s.p[p.id]; e.append(h('i', {}, q?.done ? 'Done' : Math.round((q?.pct || 0) * 100) + '%')); e.style.setProperty('--p', (q?.pct || 0) * 100 + '%'); } else if (st.ph === 'play' && st.s.score) e.append(h('i', {}, st.s.score[p.id] || 0)); else if (st.ph !== 'play') e.append(h('i', {}, `${p.pts} pt${p.pts === 1 ? '' : 's'}`)); return e; }));
  const setsUI = st => { const want = tab.get('want'); if (host && want) { tab.set('want', null); st.g = want; st.lv = GAMES[want].def || ''; }
    const box = h('div.pickers'), draw = () => { const G = GAMES[R.st.g]; box.replaceChildren(h('div.gpick', { role: 'group', 'aria-label': 'Pick a game' }, ORDER.map(id => h('button', { style: `--c:${GAMES[id].c}`, class: GAMES[id].fg, 'aria-pressed': String(id === R.st.g), onclick: () => { sfx.tap(); R.setup(id, GAMES[id].def || ''); draw(); } }, GAMES[id].name))), G.levels ? chips(G.levels, R.st.lv, v => R.setup(R.st.g, v), 'Options') : '', h('p', {}, G.how)); }; draw(); return box; };
  const startB = () => btn('Start the game', () => { const need = GAMES[R.st.g].min || 1; if (R.ids().length < need) return toast(`${GAMES[R.st.g].name} needs at least ${need} players`); sfx.good(); R.begin(); }, '.main');
  function lobby(st) {
    people = h('div.strip.big'); pickers = h('p.stat'); const k = Net._k, link = k === 'supabase' || k === 'tabs' ? btn('Copy invite link', async () => { try { await navigator.clipboard.writeText(location.href); toast('Link copied'); } catch { toast(`Share the code ${code}`); } }) : null;
    reset(st.g, topbar('Group room', quit), h('main.wrap', {}, h('div.panel.lobby', {}, h('div.codebox', {}, h('span', {}, 'Room code'), h('b', {}, [...code].map(c => h('i', {}, c))), h('p', {}, k === 'claude' ? 'Others open this same page, type the code and tap Join.' : k === 'tabs' ? 'Test mode: online rooms are not set up yet, so only other tabs of this browser can join.' : 'Others open this site, type the code and tap Join.'), link), h('div', {}, h('h2', {}, 'In the room'), people)), host ? h('div.panel', {}, h('h2', {}, 'Pick a game'), setsUI(st), startB()) : h('div.panel.stage', {}, h('h2', {}, 'You are in!'), pickers)));
  }
  function play(st) {
    const G = GAMES[st.g], body = h('div'), left = h('span.timer'); people = h('div.strip'); reset(st.g, topbar(G.name, quit, G.kind === 'race' && left, host && btn('End', () => R.lobby())), h('main.wrap', {}, people, body)); mounted = st.r;
    cx = { me: R.me, host, hot: false, who: find, ids: () => st.pl.filter(p => p.on).map(p => p.id), act: a => R.act(a), send: m => R.side(m) };
    if (G.mark && st.s.ids) G.mark(st.s);
    if (G.kind === 'race') {
      const key = code + st.r, sv = tab.get('race'), io = { group: true, saved: sv?.key === key ? sv.state : null, save: s => tab.set('race', { key, state: s }), progress: (pct, score) => R.act({ t: 'p', pct, score: G === GAMES.five ? score : pct * 100 }), done: r => { R.act({ t: 'p', pct: 1, score: G === GAMES.five ? r.score : 100, done: 1 }); if (r.win) confetti(); body.prepend(h('div.panel.donebar', { role: 'status' }, `Done! ${r.text}. Waiting for the others.`)); body.classList.add('locked'); scrollTo({ top: 0, behavior: 'smooth' }); } };
      const sp = st.s.spec; if (sp.pool) Deck.mark('clues', sp.pool.slice(0, 0)); if (sp.theme) { Deck.mark('theme', [sp.theme]); Deck.mark('hunt:' + sp.theme, sp.words); } if (sp.ids) Deck.mark(st.g === 'five' ? 'five' : 'pics', sp.ids);
      G.mount(body, sp, io); view = { update() {}, time: l => { left.textContent = clock(l); left.classList.toggle('low', l < 30); } };
    } else view = G.view(body, cx);
  }
  function end(st) {
    if (GAMES[st.g].kind !== 'race' && st.rk?.[0]?.id === R.me && st.rk[0].n > 0) { confetti(); bumpStreak(); } else sfx.win();
    people = h('div.strip.big'); const top = st.rk?.[0], tie = st.rk?.[1] && st.rk[1].n === top.n && GAMES[st.g].kind !== 'race';
    reset(st.g, topbar(GAMES[st.g].name, quit), h('main.wrap', {}, h('div.panel.stage', {}, top && top.n > 0 && !tie ? ico(find(top.id).a, 'huge') : '', h('h2', {}, !top || !top.n ? 'Nobody scored this time' : tie ? 'It is a draw!' : top.id === R.me ? 'You win!' : `${find(top.id).n} wins!`), ranks(st.rk || [], find)), host ? h('div.panel', {}, h('h2', {}, 'Play again'), setsUI(st), startB()) : h('p.stat.center', {}, 'The host is choosing the next game'), h('div.panel', {}, h('h2', {}, 'Room standings'), people)));
  }
  function update(st) {
    if (cx) cx.ids = () => st.pl.filter(p => p.on).map(p => p.id); if (st.ph !== 'play') st = { ...st, pl: st.pl.slice().sort((a, b) => b.pts - a.pts) }; strip(st);
    if (st.ph === 'lobby' && !host) pickers.textContent = `Up next: ${GAMES[st.g].name}. Waiting for the host to start.`; if (st.ph === 'play') { view?.update(st.s); }
  }
  const tk = setInterval(() => { const s = R.st; if (s?.ph === 'play' && view?.time) view.time(host ? s.s.left : s.s.left - (Date.now() - recv) / 1000, s.s); }, 200);
  leaveRoom = () => { bye(); note?.remove(); };
  R.start().catch(e => ui.error(e.message || e));
}
let leaveRoom = null;

function route() {
  const r = location.hash.slice(1); if (room && r === 'room-' + room.code) return; if (leaveRoom) { leaveRoom(); leaveRoom = null; }
  const m = /^room-([A-Z]{4})$/.exec(r); if (Object.hasOwn(GAMES, r)) solo(r); else if (r === 'group') groupStart(); else if (m) who(m[1], tab.get('host')?.code === m[1]); else home();
}
addEventListener('hashchange', route); addEventListener('pagehide', () => stop?.());
const back = tab.get('room'); if (back && !location.hash) history.replaceState(null, '', '#room-' + back.code); route();
}
