/* =========================================================
   16a. CODE-ONLY DUEL (WebRTC, no server needed)
========================================================= */
const ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
const P2P = { pc: null, ch: null, role: null, ref: null };
const myName = () => state.student ? state.student.first + ' ' + (state.student.last || '').charAt(0) : 'Guest';
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const ub64 = x => Uint8Array.from(atob(x), c => c.charCodeAt(0));
async function pack(desc) {
  const str = JSON.stringify(desc);
  if (window.CompressionStream) {
    const cs = new CompressionStream('deflate-raw'), w = cs.writable.getWriter(); w.write(new TextEncoder().encode(str)); w.close();
    return 'Z' + b64(await new Response(cs.readable).arrayBuffer());
  }
  return 'P' + btoa(unescape(encodeURIComponent(str)));
}
async function unpack(code) {
  code = code.replace(/\s+/g, '');
  if (code[0] === 'Z') {
    const ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(ub64(code.slice(1))); w.close();
    return JSON.parse(await new Response(ds.readable).text());
  }
  return JSON.parse(decodeURIComponent(escape(atob(code.slice(1)))));
}
const gathered = pc => new Promise(res => {
  if (pc.iceGatheringState === 'complete') return res();
  const f = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', f); res(); } };
  pc.addEventListener('icegatheringstatechange', f); setTimeout(res, 4000);
});
const evLocal = (ev, d) => { ({ start: onStart, round: onRound, roundEnd: onRoundEnd, end: onEnd })[ev](d); if (ev === 'end' && d.p2p) setTimeout(p2pClose, 500); };
function p2pClose() { const c = P2P.ch, pc = P2P.pc; P2P.ch = P2P.pc = P2P.ref = null; try { c && c.close(); pc && pc.close(); } catch (e) {} }
function setupCh(ch) {
  P2P.ch = ch;
  ch.onopen = () => { if (P2P.role === 'guest') ch.send(JSON.stringify({ t: 'hello', id: state.student ? state.student.id : 'guest', name: myName(), lvl: myLvl(), cfg: myCfg() })); if ($('p2Msg')) $('p2Msg').textContent = 'Connected! Starting…'; };
  ch.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.t === 'hello' && P2P.role === 'host') refStart(m);
    else if (m.t === 'answer' && P2P.role === 'host' && P2P.ref) refAnswer(P2P.ref.b);
    else if (m.t === 'leave' && P2P.role === 'host' && P2P.ref) refLeave(P2P.ref.b);
    else if (m.t === 'ev') evLocal(m.ev, m.data);
  };
  ch.onclose = () => {
    const du = state.duel;
    if (du && du.p2p) { P2P.ref && (clearTimeout(P2P.ref.next), P2P.ref.cur && clearTimeout(P2P.ref.cur.t)); evLocal('end', { scores: { [du.myId]: du.me, [du.oppId]: du.opp }, forfeit: du.oppId, p2p: true }); }
  };
}
// The host's browser acts as the referee (same rules as the classroom server)
function refEmit(ev, data) {
  const R = P2P.ref; if (!R) return;
  if (P2P.ch && P2P.ch.readyState === 'open') P2P.ch.send(JSON.stringify({ t: 'ev', ev, data: { ...data, myId: R.b, p2p: true } }));
  evLocal(ev, { ...data, myId: R.a, p2p: true });
}
function refStart(g) {
  const hid = state.student ? state.student.id : 'host', gid = g.id === hid ? g.id + '_2' : g.id;
  const R = P2P.ref = { id: 'p' + Date.now(), a: hid, b: gid, rounds: 5, round: 0, scores: { [hid]: 0, [gid]: 0 }, cur: null, next: null };
  refEmit('start', { duel: R.id, names: { [hid]: myName(), [gid]: g.name }, cfg: myLvl() <= g.lvl ? myCfg() : g.cfg, rounds: R.rounds });
  R.next = setTimeout(refRound, 4000);
}
function refRound() {
  const R = P2P.ref; if (!R) return; R.round++;
  R.cur = { seed: (Math.random() * 2147483647) | 0, got: {}, t: setTimeout(refEnd, 25000), g: null };
  refEmit('round', { n: R.round, of: R.rounds, seed: R.cur.seed });
}
function refEnd() {
  const R = P2P.ref, c = R && R.cur; if (!c) return; R.cur = null; clearTimeout(c.t); clearTimeout(c.g);
  const pts = {}; let winner = null;
  Object.keys(c.got).forEach(id => { pts[id] = c.got[id] === 1 ? 100 : 50; R.scores[id] += pts[id]; if (c.got[id] === 1) winner = id; });
  refEmit('roundEnd', { n: R.round, pts, scores: R.scores, winner });
  R.next = setTimeout(() => { if (R.round >= R.rounds) refEmit('end', { scores: R.scores }); else refRound(); }, R.round >= R.rounds ? 3000 : 3500);
}
function refAnswer(id) {
  const R = P2P.ref, c = R && R.cur; if (!c || c.got[id]) return;
  const rank = Object.keys(c.got).length + 1; c.got[id] = rank;
  if (rank === 1) c.g = setTimeout(refEnd, 8000); else refEnd();
}
function refLeave(id) {
  const R = P2P.ref; if (!R) return; clearTimeout(R.next); if (R.cur) { clearTimeout(R.cur.t); clearTimeout(R.cur.g); R.cur = null; }
  refEmit('end', { scores: R.scores, forfeit: id });
}
function duelAnswer() {
  const du = state.duel;
  if (!du.p2p) post('/api/duel/answer', { duel: du.id, id: du.myId, correct: true });
  else if (P2P.role === 'host') refAnswer(du.myId); else P2P.ch && P2P.ch.send(JSON.stringify({ t: 'answer' }));
}
function duelLeave() {
  const du = state.duel;
  if (!du.p2p) post('/api/duel/leave', { id: du.myId });
  else if (P2P.role === 'host') refLeave(du.myId); else P2P.ch && P2P.ch.send(JSON.stringify({ t: 'leave' }));
}
const box = (id, v, ro) => `<textarea id="${id}" rows="4" ${ro ? 'readonly' : ''} style="width:100%;border:2px solid #cbd5e1;border-radius:10px;padding:8px;font-size:.78rem;word-break:break-all">${esc(v)}</textarea>`;
function showDuelHome() {
  duelPhase = 'home';
  $('duelBody').innerHTML = `<p style="margin-top:0">How do you want to play?</p><div style="display:flex;flex-direction:column;gap:8px">
    ${NET && state.student ? '<button class="btn btn-primary" id="dHomeLobby">🏫 Class lobby (teacher server)</button>' : ''}
    <button class="btn btn-purple" id="dHomeHost">🔗 Start a game — get a code</button>
    <button class="btn btn-secondary" id="dHomeJoin">🔑 Join a friend's game — enter a code</button></div>
    <p style="color:#64748b;font-size:.82rem">Code duels need no server or teacher. You and a friend swap two short codes (chat, message, or read them out). Both devices should be on the same Wi-Fi or have internet.</p>`;
}
async function hostNew() {
  p2pClose(); P2P.role = 'host'; const pc = P2P.pc = new RTCPeerConnection(ICE); setupCh(pc.createDataChannel('duel'));
  $('duelBody').innerHTML = '<p>Creating your code…</p>';
  await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
  const code = await pack(pc.localDescription);
  $('duelBody').innerHTML = `<p style="margin-top:0"><b>1.</b> Send this code to your friend:</p>${box('p2Out', code, true)}<button class="btn btn-secondary" id="p2Copy">📋 Copy</button>
    <p><b>2.</b> Paste their reply code here:</p>${box('p2In', '')}<button class="btn btn-success" id="p2Connect">Connect</button><p id="p2Msg"></p>`;
}
async function hostFinish() {
  try { await P2P.pc.setRemoteDescription(await unpack($('p2In').value)); $('p2Msg').textContent = 'Connecting…'; }
  catch (e) { $('p2Msg').textContent = 'That code did not work. Check you pasted the whole reply code.'; }
}
async function guestJoin() {
  try {
    const offer = await unpack($('p2In').value); p2pClose(); P2P.role = 'guest';
    const pc = P2P.pc = new RTCPeerConnection(ICE); pc.ondatachannel = e => setupCh(e.channel);
    await pc.setRemoteDescription(offer); await pc.setLocalDescription(await pc.createAnswer());
    $('p2Msg').textContent = 'Creating reply code…'; await gathered(pc);
    const code = await pack(pc.localDescription);
    $('duelBody').innerHTML = `<p style="margin-top:0">Send this reply code back to your friend, then wait:</p>${box('p2Out', code, true)}<button class="btn btn-secondary" id="p2Copy">📋 Copy</button><p id="p2Msg">Waiting for your friend to connect…</p>`;
  } catch (e) { if ($('p2Msg')) $('p2Msg').textContent = 'That code did not work.'; }
}
$('duelBody').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.id === 'dHomeLobby') { hb(); showLobby(); }
  else if (b.id === 'dHomeHost') hostNew();
  else if (b.id === 'dHomeJoin') { duelPhase = 'join'; $('duelBody').innerHTML = `<p style="margin-top:0">Paste your friend's code:</p>${box('p2In', '')}<button class="btn btn-success" id="p2Join">Create my reply code</button><p id="p2Msg"></p>`; }
  else if (b.id === 'p2Join') guestJoin();
  else if (b.id === 'p2Connect') hostFinish();
  else if (b.id === 'p2Copy') { const t = $('p2Out'); t.select(); if (navigator.clipboard) navigator.clipboard.writeText(t.value).catch(() => {}); }
});
