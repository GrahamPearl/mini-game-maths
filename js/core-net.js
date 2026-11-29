/* =========================================================
   15a. NETWORK CORE: classroom-server detection + tiny fetch helpers
   (NET is true when the page is served over http(s) by server.js)
========================================================= */
const NET = location.protocol.startsWith('http');
Object.assign(state, { crowd: 0, duel: null });
const post = (u, b) => fetch(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.json()).catch(() => ({}));
const getJ = u => fetch(u).then(r => r.json());
