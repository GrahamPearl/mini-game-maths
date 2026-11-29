// Rabbit's Math Quest · Classroom Server (no dependencies)
// Run with:  node server.js      (Node 14 or newer)
// Students open  http://<teacher-computer-ip>:3000  in their browsers.
//
// Folder layout (keep it together):
//   server.js   index.html   css/*.css   js/*.js   [vendor/]   [music/]
// Put reward music (mp3/ogg/wav) in the "music" folder. Data is saved to class_data.json.
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const AUDIO = { '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.m4a': 'audio/mp4', '.aac': 'audio/aac', '.webm': 'audio/webm' };
const MUSIC = path.join(__dirname, 'music'); // put reward tracks here
const PORT = process.env.PORT || 3000, DATA = path.join(__dirname, 'class_data.json');
let db = { roster: null, results: {} };
try { db = { ...db, ...JSON.parse(fs.readFileSync(DATA, 'utf8')) }; } catch (e) {}
const save = () => fs.writeFile(DATA, JSON.stringify(db), () => {});

// ---- Static assets: /css/*, /js/*, /vendor/* ----
const STATIC = {
  '/css/': { dir: 'css', type: 'text/css; charset=utf-8', ext: '.css' },
  '/js/': { dir: 'js', type: 'application/javascript; charset=utf-8', ext: '.js' },
  '/vendor/': { dir: 'vendor', type: 'application/javascript; charset=utf-8', ext: '.js' }
};
function serveStatic(res, rule, urlPath) {
  let name;
  try { name = decodeURIComponent(urlPath.slice(urlPath.indexOf('/', 1) + 1)); } catch (e) { name = ''; }
  const base = path.join(__dirname, rule.dir), file = path.join(base, path.basename(name)); // basename blocks ../ tricks
  if (path.extname(file).toLowerCase() !== rule.ext) { res.writeHead(404); return res.end(); }
  fs.readFile(file, (e, b) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': rule.type, 'Cache-Control': 'no-cache' });
    res.end(b);
  });
}
// List of files the service worker should pre-cache for offline use
function precacheList() {
  const out = ['./', './index.html'];
  ['css', 'js'].forEach(d => {
    try { fs.readdirSync(path.join(__dirname, d)).sort().forEach(f => out.push(`./${d}/${f}`)); } catch (e) {}
  });
  return out;
}

const players = new Map(), duels = new Map(); let seq = 1;
const send = (res, ev, data) => { try { res.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`); } catch (e) {} };
const pub = p => ({ id: p.id, name: p.name, duel: !!p.duel, info: p.info || {}, seen: p.seen });
const lobby = () => [...players.values()].filter(p => p.res).map(pub);
const live = () => [...players.values()].filter(p => Date.now() - p.seen < 30000).map(pub);
const pushLobby = () => players.forEach(p => p.res && send(p.res, 'lobby', lobby()));
const emit = (d, ev, data) => [d.a, d.b].forEach(id => { const p = players.get(id); if (p && p.res) send(p.res, ev, data); });

function closeDuel(d) {
  clearTimeout(d.next); if (d.cur) { clearTimeout(d.cur.t); clearTimeout(d.cur.g); d.cur = null; }
  [d.a, d.b].forEach(id => { const p = players.get(id); if (p) p.duel = null; });
  duels.delete(d.id); pushLobby();
}
function startDuel(a, b) {
  const pa = players.get(a), pb = players.get(b);
  if (!pa || !pb || pa.duel || pb.duel || !pa.res || !pb.res || a === b) return false;
  // same question settings for both: use the LOWER level player's settings so it is fair
  const lo = (pa.info.lvl || 1) <= (pb.info.lvl || 1) ? pa : pb;
  const d = { id: 'd' + seq++, a, b, rounds: 5, round: 0, scores: { [a]: 0, [b]: 0 }, cur: null, next: null };
  duels.set(d.id, d); pa.duel = pb.duel = d.id;
  emit(d, 'start', { duel: d.id, names: { [a]: pa.name, [b]: pb.name }, cfg: lo.info.cfg || null, rounds: d.rounds });
  d.next = setTimeout(() => startRound(d), 4000); pushLobby(); return true;
}
function startRound(d) {
  d.round++;
  d.cur = { seed: (Math.random() * 2147483647) | 0, got: {}, t: setTimeout(() => endRound(d), 25000), g: null };
  emit(d, 'round', { n: d.round, of: d.rounds, seed: d.cur.seed });
}
function endRound(d) {
  const c = d.cur; if (!c) return; d.cur = null; clearTimeout(c.t); clearTimeout(c.g);
  const pts = {}; let winner = null;
  Object.keys(c.got).forEach(id => { pts[id] = c.got[id] === 1 ? 100 : 50; d.scores[id] += pts[id]; if (c.got[id] === 1) winner = id; });
  emit(d, 'roundEnd', { n: d.round, pts, scores: d.scores, winner });
  d.next = setTimeout(() => {
    if (d.round >= d.rounds) { emit(d, 'end', { scores: d.scores }); closeDuel(d); } else startRound(d);
  }, d.round >= d.rounds ? 3000 : 3500);
}
function leave(id) {
  const p = players.get(id); if (!p || !p.duel) return;
  const d = duels.get(p.duel); if (!d) return;
  emit(d, 'end', { scores: d.scores, forfeit: id }); closeDuel(d);
}

const body = req => new Promise(r => { let s = ''; req.on('data', c => { s += c; if (s.length > 5e7) req.destroy(); }); req.on('end', () => { try { r(JSON.parse(s || '{}')); } catch (e) { r({}); } }); });
const json = (res, o, code = 200) => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(o)); };

http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://x'), p = u.pathname;
  if (req.method === 'GET' && (p === '/' || p === '/index.html')) {
    return fs.readFile(path.join(__dirname, 'index.html'), (e, b) => {
      res.writeHead(e ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(e ? 'Put index.html next to server.js' : b);
    });
  }
  if (p === '/events') {
    const id = u.searchParams.get('id'), name = u.searchParams.get('name') || id;
    if (!id) return json(res, {}, 400);
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
    res.write(':ok\n\n');
    const pl = players.get(id) || { id, info: {} };
    if (pl.res && pl.res !== res) { try { pl.res.end(); } catch (e) {} }
    Object.assign(pl, { name, res, seen: Date.now() }); players.set(id, pl);
    send(res, 'lobby', lobby()); pushLobby();
    const ka = setInterval(() => { try { res.write(':ka\n\n'); } catch (e) {} }, 20000);
    req.on('close', () => { clearInterval(ka); if (pl.res === res) { pl.res = null; leave(id); pushLobby(); } });
    return;
  }
  const PWA = {
    '/manifest.webmanifest': () => ['application/manifest+json', JSON.stringify({ name: "Rabbit's Math Quest", short_name: 'Math Quest', start_url: '/', display: 'standalone', background_color: '#e0f2fe', theme_color: '#f97316', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] })],
    '/icon.svg': () => ['image/svg+xml', '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="22" fill="#f97316"/><text x="50" y="68" font-size="56" text-anchor="middle">🐰</text></svg>'],
    // Network-first service worker; pre-caches index.html plus every file in css/ and js/ (list is built on each request)
    '/sw.js': () => ['application/javascript', "const V='rmq-v2';self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(" + JSON.stringify(precacheList()) + ")));self.skipWaiting();});self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x))))));self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api')||u.pathname==='/events')return;e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request)));});"]
  };
  if (req.method === 'GET' && PWA[p]) { const [type, text] = PWA[p](); res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache' }); return res.end(text); }
  if (req.method === 'GET') {
    const key = Object.keys(STATIC).find(k => p.startsWith(k));
    if (key) return serveStatic(res, STATIC[key], p);
  }
  if (req.method === 'GET' && p === '/api/music') {
    return fs.readdir(MUSIC, (e, f) => json(res, (f || []).filter(n => AUDIO[path.extname(n).toLowerCase()]).map(n => ({ title: n.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '), url: 'music/' + n }))));
  }
  if (req.method === 'GET' && p.startsWith('/music/')) {
    const f = path.join(MUSIC, path.basename(decodeURIComponent(p))), ext = path.extname(f).toLowerCase();
    return fs.stat(f, (e, st) => {
      if (e || !AUDIO[ext]) { res.writeHead(404); return res.end(); }
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || ''); let a = 0, b = st.size - 1, code = 200;
      if (m) { a = m[1] ? +m[1] : 0; b = m[2] ? Math.min(+m[2], b) : b; code = 206; }
      const h = { 'Content-Type': AUDIO[ext], 'Accept-Ranges': 'bytes', 'Content-Length': b - a + 1 };
      if (code === 206) h['Content-Range'] = `bytes ${a}-${b}/${st.size}`;
      res.writeHead(code, h); fs.createReadStream(f, { start: a, end: b }).pipe(res);
    });
  }
  if (req.method === 'GET') {
    if (p === '/api/live') return json(res, live());
    if (p === '/api/results') return json(res, db.results);
    if (p === '/api/roster') return json(res, db.roster || { students: [] });
    return json(res, { error: 'not found' }, 404);
  }
  const b = await body(req);
  if (p === '/api/hb') {
    const pl = players.get(b.id) || { id: b.id }; pl.name = b.name || pl.name || b.id; pl.info = b.info || {}; pl.seen = Date.now(); players.set(b.id, pl);
    return json(res, { ok: true });
  }
  if (p === '/api/results') { db.results[b.id] = b.payload; save(); return json(res, { ok: true }); }
  if (p === '/api/roster') { db.roster = { students: b.students || [], settings: b.settings || {} }; save(); return json(res, { ok: true }); }
  if (p === '/api/duel/challenge') {
    const f = players.get(b.from), t = players.get(b.to);
    if (!f || !t || !t.res || t.duel || f.duel) return json(res, { ok: false });
    t.pending = b.from; send(t.res, 'challenge', { from: { id: f.id, name: f.name } }); return json(res, { ok: true });
  }
  if (p === '/api/duel/respond') {
    const t = players.get(b.id), f = t && players.get(t.pending); if (t) t.pending = null;
    if (!f || !f.res) return json(res, { ok: false });
    if (b.accept) startDuel(f.id, t.id); else send(f.res, 'declined', { name: t.name });
    return json(res, { ok: true });
  }
  if (p === '/api/duel/pair') return json(res, { ok: startDuel(b.a, b.b) });
  if (p === '/api/duel/answer') {
    const d = duels.get(b.duel);
    if (d && d.cur && b.correct && !d.cur.got[b.id] && (b.id === d.a || b.id === d.b)) {
      const rank = Object.keys(d.cur.got).length + 1; d.cur.got[b.id] = rank;
      if (rank === 1) d.cur.g = setTimeout(() => endRound(d), 8000); else endRound(d);
    }
    return json(res, { ok: true });
  }
  if (p === '/api/duel/leave') { leave(b.id); return json(res, { ok: true }); }
  json(res, { error: 'not found' }, 404);
}).listen(PORT, '0.0.0.0', () => {
  console.log("\n🐰 Rabbit's Math Quest classroom server is running.\n   Students open one of these addresses in their browser:");
  Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).forEach(i => console.log(`   http://${i.address}:${PORT}`));
  console.log('   (Teacher dashboard: log in is not required; open the Teacher button on the same page.)\n');
});
