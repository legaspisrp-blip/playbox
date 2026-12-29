/* Rooms. One phone (the host) runs the game and broadcasts the whole state; the others send what they tap.
   Transports: Claude live rooms on claude.ai, Supabase Realtime on your own site, or browser tabs for testing. */
const OFFLINE = 'Group rooms need internet, and Playbox could not connect. Check your connection and try again. Solo games still work.';
const Net = {
  async kind() {
    if (Net._k) return Net._k;
    if (window.claude?.use) { const r = await Promise.race([window.claude.use('room'), new Promise(f => setTimeout(f, 12000, null))]).catch(() => null); if (r) { Net.room = r; return Net._k = 'claude'; } return 'none'; }
    return Net._k = CONFIG.SUPABASE_URL && CONFIG.SUPABASE_KEY ? 'supabase' : 'tabs';
  },
  async open(code, hear, fail) {
    if (navigator.onLine === false && !window.claude) throw new Error(OFFLINE);
    const kind = await Net.kind(), name = 'pb-' + code.toLowerCase(), me = Math.random().toString(36).slice(2), parts = {}; let raw, close, mid = 0;
    const got = m => { if (!m || typeof m !== 'object' || m.f === me || typeof m.d !== 'string' || !(m.n > 0 && m.n < 60)) return; const k = m.f + m.i, p = parts[k] = parts[k] || { a: [], c: 0, t: Date.now() }; if (p.a[m.p] == null) { p.a[m.p] = m.d; p.c++; } if (p.c === m.n) { delete parts[k]; let o; try { o = JSON.parse(p.a.join('')); } catch { return; } if (o && typeof o === 'object') hear(o); } for (const q in parts) if (Date.now() - parts[q].t > 8000) delete parts[q]; };
    if (kind === 'claude') { const r = await Net.room.join(name); r.on('m', m => got(m.data), e => fail(e.message)); raw = d => r.emit('m', d).catch(e => { if (e.code === 'not_permitted') fail('You can watch, but the owner has to give you Contributor access before you can play in a room.'); }); close = () => r.leave(); }
    else if (kind === 'supabase') {
      if (!window.supabase) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/vendor/supabase-2.45.4.js'; s.onload = ok; s.onerror = () => no(new Error(OFFLINE)); document.head.append(s); });
      const c = Net.sb = Net.sb || window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY), ch = c.channel(name, { config: { broadcast: { self: false } } }).on('broadcast', { event: 'm' }, m => got(m.payload));
      await new Promise((ok, no) => { const t = setTimeout(() => no(new Error(OFFLINE)), 12000); ch.subscribe(st => { if (st === 'SUBSCRIBED') { clearTimeout(t); ok(); } if (st === 'CHANNEL_ERROR') { clearTimeout(t); no(new Error(OFFLINE)); } }); });
      raw = d => ch.send({ type: 'broadcast', event: 'm', payload: d }); close = () => c.removeChannel(ch);
    } else if (kind === 'tabs') { const b = new BroadcastChannel(name); b.onmessage = e => got(e.data); raw = d => b.postMessage(d); close = () => b.close(); }
    else throw new Error('Live rooms are not available in this view. Sign in to Claude and open the page from its link.');
    return { send(o) { const s = JSON.stringify(o), n = Math.ceil(s.length / 1200), i = '.' + ++mid; for (let p = 0; p < n; p++) raw({ f: me, i, p, n, d: s.slice(p * 1200, p * 1200 + 1200) }); }, close };
  }
};
const engineOf = id => GAMES[id].kind === 'race' ? raceEngine(GAMES[id]) : GAMES[id].engine;
const cleanName = n => String(n || '').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e]/g, '').trim().slice(0, 14) || 'Player';

class Room {
  constructor(code, host, ui) { Object.assign(this, { code, host, ui, me: tab.get('pid') || Math.random().toString(36).slice(2, 10), st: null, seen: {}, last: 0, heard: Date.now(), lastP: null }); tab.set('pid', this.me); }
  my() { return { n: cleanName(store.get('name', '')), a: store.get('avatar', AVATARS[0]) }; }
  async start() {
    this.net = await Net.open(this.code, m => this.hear(m), e => this.ui.error(e)); if (this.dead) return this.net.close();
    if (this.host) { const s = tab.get('host'); this.st = s && s.code === this.code ? s : { code: this.code, h: this.me, pl: [{ id: this.me, ...this.my(), on: 1, pts: 0 }], ph: 'lobby', g: 'bingo', lv: 'line', r: 0, s: null, rk: null }; this.t0 = Date.now(); }
    tab.set('room', { code: this.code, host: this.host }); this.iv = setInterval(() => this.host ? this.loop() : this.ping(), this.host ? 200 : 1000); this.host ? this.push() : this.ping(true);
    try { this.lock = await navigator.wakeLock?.request('screen'); } catch {}
  }
  leave() { this.dead = true; clearInterval(this.iv); try { this.net?.send(this.host ? { t: 'end', id: this.me } : { t: 'bye', id: this.me }); setTimeout(() => this.net?.close(), 300); this.lock?.release(); } catch {} tab.set('room', null); tab.set('host', null); }
  ping(now) { const k = this.k = (this.k || 0) + 1; if (now || k % 2 === 0) this.net.send({ t: 'hi', id: this.me, ...this.my(), p: this.lastP }); this.ui.lost(Date.now() - this.heard > 9000, !this.st); }
  hear(m) {
    if (this.dead) return;
    if (m.t === 'ink' || m.t === 'need') return this.ui.side(m);
    if (!this.host) { if (m.t === 's' && m.st && m.st.code === this.code && (!this.st || this.st.h === m.st.h)) { this.heard = Date.now(); this.st = m.st; this.ui.state(this.st); } else if (m.t === 'end' && this.st?.h === m.id) { this.leave(); this.ui.ended(); } return; }
    const id = String(m.id || '').slice(0, 12); if (!id || id === this.me || id === '__proto__') return; let p = this.st.pl.find(x => x.id === id);
    if (m.t === 'hi') { const n = cleanName(m.n), a = AVATARS.includes(m.a) ? m.a : AVATARS[0]; this.seen[id] = Date.now(); if (!p) { if (this.st.pl.length >= 40) return; this.st.pl.push(p = { id, n, a, on: 1, pts: 0 }); sfx.good(); this.dirty = 1; } else if (!p.on || p.n !== n || p.a !== a) { Object.assign(p, { on: 1, n, a }); this.dirty = 1; } if (m.p) this.apply(id, m.p); }
    if (m.t === 'bye' && p) { p.on = 0; this.seen[id] = 0; if (this.st.ph === 'lobby') this.st.pl = this.st.pl.filter(x => x !== p); this.dirty = 1; }
    if (m.t === 'a' && p) this.apply(id, m);
  }
  apply(id, m) { const s = this.st; if (s.ph !== 'play' || m.r !== s.r || !m.a) return; if (engineOf(s.g).act(s.s, id, m.a, id === this.me)) this.dirty = 1; }
  act(a) { const m = { t: 'a', id: this.me, r: this.st.r, a }; if (a.t === 'p') this.lastP = m; if (this.host) { this.apply(this.me, m); if (this.dirty) this.push(); } else this.net.send(m); }
  side(m) { this.net.send(m); }
  ids() { return this.st.pl.filter(p => p.on).map(p => p.id); }
  loop() {
    const now = Date.now(), dt = Math.min(5, (now - this.t0) / 1000), s = this.st; this.t0 = now;
    for (const p of s.pl) if (p.id !== this.me && p.on && now - (this.seen[p.id] || (this.seen[p.id] = now)) > 9000) { p.on = 0; this.dirty = 1; }
    const me = s.pl.find(p => p.id === this.me), my = this.my(); if (me && (me.n !== my.n || me.a !== my.a)) { Object.assign(me, my); this.dirty = 1; }
    if (s.ph === 'play') { const E = engineOf(s.g); if (E.tick(s.s, dt, this.ids())) this.dirty = 1; if (s.s.over) { s.rk = E.rank(s.s, s.pl.filter(p => p.on).map(p => p.id)).map(({ id, n, label }) => ({ id, n, label })); let place = 0; s.rk.forEach((r, i) => { if (i && r.n < s.rk[i - 1].n) place = i; const p = s.pl.find(p => p.id === r.id), add = r.n > 0 ? [3, 2, 1][place] || 0 : 0; r.add = add; p.pts += add; }); s.ph = 'end'; this.dirty = 1; } }
    if (this.dirty || now - this.last > 1500) this.push();
  }
  push() { this.dirty = 0; this.last = Date.now(); this.net.send({ t: 's', st: this.st }); tab.set('host', this.st); this.ui.state(this.st); }
  setup(g, lv) { this.st.g = g; this.st.lv = lv; this.push(); }
  begin() { const s = this.st, G = GAMES[s.g]; s.pl = s.pl.filter(p => p.on); s.r++; s.rk = null; s.s = engineOf(s.g).init(G.make(s.lv, true), RNG(newSeed()).shuffle(this.ids())); s.ph = 'play'; this.lastP = null; this.t0 = Date.now(); this.push(); }
  lobby() { this.st.ph = 'lobby'; this.st.s = null; this.push(); }
}
