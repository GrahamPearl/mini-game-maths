/* =========================================================
   15b. ROCK STAR LAYER: crowd meter, combo bonus, fame ranks
========================================================= */
const CROWD = ['Garage Band', 'Local Gig', 'Festival', 'Stadium', 'Rock Star ⭐'];
const RANKS = [[0, 'Roadie', '🎒'], [300, 'Garage Band', '🎸'], [800, 'Local Hero', '🎤'], [1800, 'Festival Act', '🥁'], [3500, 'Headliner', '🎹'], [6000, 'Maths Rock Star', '🌟']];
const rankOf = f => RANKS.filter(x => f >= x[0]).pop();
const crowdLv = () => Math.min(4, Math.floor(state.crowd / 25));
const crowdMult = () => 1 + crowdLv() * 0.25;
function paintCrowd() {
  const n = Math.round(state.crowd / 10);
  $('chipCrowd').textContent = `🎤 ${CROWD[crowdLv()]} ${'▮'.repeat(n)}${'▯'.repeat(10 - n)} ×${crowdMult().toFixed(2)}`;
  const st = state.student, rk = rankOf(st ? st.fame || 0 : 0);
  $('chipRank').style.display = st ? '' : 'none';
  if (st) $('chipRank').textContent = `${rk[2]} ${rk[1]} · ${st.fame || 0} fame`;
}
function rockHit(ok, pts) {
  if (state.isAssessment || state.duel) return;
  if (!ok) { state.crowd = Math.max(0, state.crowd - 15); sfx('bad'); paintCrowd(); return; }
  const before = crowdLv(); state.crowd = Math.min(100, state.crowd + (state.attempts === 0 ? 10 : 4));
  const bonus = Math.round(pts * (crowdMult() - 1)); state.score += bonus;
  const st = state.student; let ranked = false;
  if (st) { const r0 = rankOf(st.fame || 0)[1]; st.fame = (st.fame || 0) + pts + bonus; if (rankOf(st.fame)[1] !== r0) { ranked = true; setMascot('happy', `New rank: ${rankOf(st.fame)[1]}! 🤘`); } }
  sfx(ranked || crowdLv() > before ? 'up' : 'ok'); paintCrowd();
}
