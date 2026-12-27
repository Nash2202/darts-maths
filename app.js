// Darts Maths: screens, sessions and saving. The maths is in sums.js.
{
const S = Sums, app = document.getElementById('app');
const KEY = 'darts-maths', NOW = 'darts-maths-now', SKILLS = {
  bed:  ['Beds', 'What each double and treble is worth', ['The big trebles', 'Doubles and trebles from 10 up', 'The whole board']],
  add:  ['Adding', 'Three darts into one score', ['Singles', 'Real visits, darts named', 'Anything, read it off the board']],
  take: ['Taking off', 'A score off what’s left', ['Straight off', 'Round up and give back', 'Through the hundreds']],
  turn: ['Whole turn', 'Read it, add it, take it off', ['Both steps, darts named', 'Both steps, read the board', 'Just say what’s left']]
};
const ASK = { bed: 'Worth', add: 'Scored', take: 'Left', turn: 'Left' };
const svg = (d, c = 'arrow') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ON = svg('M9 5l7 7-7 7'), X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';

/* ---------- saving ---------- */
const fresh = () => ({ v:1, n:0, at:0, aim:0, lv:{ bed:1, add:1, take:1, turn:1 }, fix:{}, run:{ bed:[], add:[], take:[], turn:[] }, f:{}, slips:{}, days:{}, tests:[], legs:[] });
const num = (x, lo, hi, or) => Number.isFinite(+x) ? Math.min(hi, Math.max(lo, +x)) : or;
function clean(o) {                       // whatever comes back from storage is only trusted once it has been checked
  const s = fresh(); if (!o || typeof o !== 'object') return s;
  s.n = num(o.n, 0, 1e9, 0); s.at = num(o.at, 0, 1e15, 0); s.aim = [0, 19, 20].includes(o.aim) ? o.aim : 0;
  for (const k in SKILLS) { s.lv[k] = Math.round(num(o.lv?.[k], 1, 3, 1)); if (o.fix?.[k]) s.fix[k] = 1; s.run[k] = Array.isArray(o.run?.[k]) ? o.run[k].slice(-20).map(x => x ? 1 : 0) : []; }
  for (const [k, v] of Object.entries(o.f || {})) if (/^[bas][A-Za-z0-9]{1,4}$/.test(k) && Array.isArray(v)) s.f[k] = [0, 1, 2, 3, 4].map(i => num(v[i], 0, 1e15, 0));
  for (const k in S.SLIPS) if (o.slips?.[k]) s.slips[k] = num(o.slips[k], 0, 1e6, 0);
  for (const [k, v] of Object.entries(o.days || {})) if (/^\d{4}-\d\d-\d\d$/.test(k) && Array.isArray(v)) s.days[k] = [num(v[0], 0, 1e5, 0), num(v[1], 0, 1e5, 0)];
  for (const k of ['tests', 'legs']) if (Array.isArray(o[k])) s[k] = o[k].slice(-60).filter(Array.isArray).map(r => [0, 1, 2].map(i => num(r[i], 0, 1e15, 0)));
  return s;
}
let st = fresh(), newVersion = false;
try { st = clean(JSON.parse(localStorage.getItem(KEY))); } catch {}
const save = () => { st.at = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
navigator.storage?.persist?.().catch(() => {});
// Phones close apps in the background. A half-finished set is put by, and picked up if you're back within the hour.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) { if (ses?.q) began = performance.now(); return; }
  try { ses?.q && ses.kind !== 'test' ? localStorage.setItem(NOW, JSON.stringify({ at: Date.now(), ses })) : localStorage.removeItem(NOW); } catch {}
});

/* ---------- the board ---------- */
const pt = (r, a) => (Math.sin(a) * r).toFixed(1) + ' ' + (-Math.cos(a) * r).toFixed(1);
function bedPath(d) {
  if (d.n === 25) return d.m === 2 ? 'M-13 0a13 13 0 1 0 26 0a13 13 0 1 0-26 0Z' : 'M-28 0a28 28 0 1 0 56 0a28 28 0 1 0-56 0ZM-13 0a13 13 0 1 1 26 0a13 13 0 1 1-26 0Z';
  const arc = (r0, r1) => { const a = S.ORDER.indexOf(d.n) * Math.PI / 10, l = a - Math.PI / 20, h = a + Math.PI / 20; return `M${pt(r0, l)}L${pt(r1, l)}A${r1} ${r1} 0 0 1 ${pt(r1, h)}L${pt(r0, h)}A${r0} ${r0} 0 0 0 ${pt(r0, l)}Z`; };
  return d.m === 3 ? arc(90, 111) : d.m === 2 ? arc(150, 170) : arc(28, 90) + arc(111, 150);
}
function board(darts = [], o = {}) {
  let s = '<circle r="200" fill="#101312"/>';
  S.ORDER.forEach((n, i) => {
    const dark = i % 2 === 0, one = dark ? '#1c1f1e' : '#ecd6a4', ring = dark ? '#cf2e22' : '#1d8552';
    for (const m of [1, 2, 3]) s += `<path d="${bedPath({ m, n })}" fill="${o.fill ? o.fill({ m, n }) : m === 1 ? one : ring}" stroke="#aeb4b2" stroke-width=".8"/>`;
    const [x, y] = [Math.sin(i * Math.PI / 10) * 185, -Math.cos(i * Math.PI / 10) * 185];
    s += `<text x="${x.toFixed(1)}" y="${(y + 8).toFixed(1)}" text-anchor="middle" font-family="Barlow Condensed,Arial Narrow,sans-serif" font-weight="700" font-size="24" fill="#f6f3ea">${n}</text>`;
  });
  s += `<path fill-rule="evenodd" d="${bedPath({ m:1, n:25 })}" fill="${o.fill ? o.fill({ m:1, n:25 }) : '#1d8552'}" stroke="#aeb4b2" stroke-width=".8"/><path d="${bedPath({ m:2, n:25 })}" fill="${o.fill ? o.fill({ m:2, n:25 }) : '#cf2e22'}" stroke="#aeb4b2" stroke-width=".8"/>`;
  if (o.lit) for (const d of darts) if (S.val(d)) s += `<path fill-rule="evenodd" d="${bedPath(d)}" fill="#fff" fill-opacity=".28" stroke="#fff" stroke-width="3.5" stroke-linejoin="round"/>`;
  if (!o.bare) for (const d of darts.slice().sort((a, b) => a.y - b.y)) {
    const [x, y] = S.drawn(d.x, d.y);      // seen from the oche: the point is in the bed, the flight hangs below it
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0L16 30" stroke="#000" stroke-opacity=".4" stroke-width="6" stroke-linecap="round"/><path d="M0 0L3 9" stroke="#e8ecec" stroke-width="2.4"/><path d="M3 9L8 25" stroke="#8c979b" stroke-width="6" stroke-linecap="round"/><path d="M4 12L6.500 20" stroke="#d8dfe1" stroke-width="2"/><path d="M8 25L10 31" stroke="#22282b" stroke-width="3"/><path d="M10 29L1 36L4 48L12 42L22 45L22 32Z" fill="#2f7fd6" stroke="#0d2747" stroke-width="1.200"/><path d="M10 29L12 42" stroke="#0d2747" stroke-width="1.200"/><circle r="3.200" fill="#fff" stroke="#000" stroke-width="1"/></g>`;
  }
  return `<svg class="board ${o.cls || ''}" viewBox="${o.box || '-200 -200 400 400'}" role="img" aria-label="${o.alt || 'Dartboard'}">${s}</svg>`;
}
// On a short screen the board is cut down to the part with the darts in, as long as that's in one place.
function zoom(ds) {
  const xs = [], ys = [];
  for (const d of ds) { if (!S.val(d)) return ''; const [x, y] = S.drawn(d.x, d.y), a = S.ORDER.indexOf(d.n) * Math.PI / 10; xs.push(x, x + 24); ys.push(y, y + 48); if (d.n < 25) { xs.push(Math.sin(a) * 185); ys.push(-Math.cos(a) * 185); } }
  const x0 = Math.min(...xs) - 26, x1 = Math.max(...xs) + 26, y0 = Math.min(...ys) - 18, y1 = Math.max(...ys) + 18, size = Math.max(230, x1 - x0, y1 - y0);
  return size > 330 ? '' : `${((x0 + x1 - size) / 2).toFixed(0)} ${((y0 + y1 - size) / 2).toFixed(0)} ${size.toFixed(0)} ${size.toFixed(0)}`;
}
const steps = (list) => `<ol class="steps">${list.map(s => s.bed ? `<li>${s.bed}${/^\d+$/.test(s.bed) ? '' : ` = ${s.to}`}</li>` : `<li>${s.from} ${s.op} <em>${s.by}</em> = ${s.to}${s.op === '+' && s.back ? ' <small>give back</small>' : ''}</li>`).join('')}</ol>`;
const takeList = (r, s) => S.takeWay(r, s).steps.map(x => x.op === '+' ? { ...x, back: 1 } : x);

/* ---------- pages ---------- */
let view = 'home', ses = null, began = 0, timer = null;
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const top = t => `<div class="top"><button class="icon" data-do="go home" aria-label="Back">${BACK}</button><h2>${t}</h2></div>`;
const per = k => { const r = st.run[k]; return r.length ? `${r.filter(Boolean).length} of the last ${r.length} right` : 'Not tried yet'; };
const secs = ms => (ms / 1000).toFixed(ms < 9950 ? 1 : 0) + 's';
const hero = [[0, -103], [-26, -112], [9, -128]].map(([x, y]) => ({ ...S.bedAt(x, y), x, y }));

const pages = {
  home() {
    const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d; }), t = st.days[today()];
    return `<header class="hero pad"><div class="wrap">${board(hero, { alt: 'Dartboard with three darts in it' })}
      <h1>Darts Maths</h1><p>Get quick at the sums, one short set a day.</p>
      <button class="big" data-do="start set"><span><b>${t ? 'Another set' : 'Today’s set'}</b>20 sums, about 5 minutes</span>${ON}</button></div></header>
    ${newVersion ? '<div class="pad"><div class="wrap"><button class="big dark" style="margin-top:20px" data-do="update"><span><b>There’s a new version</b>Tap to switch to it. Your progress stays.</span></button></div></div>' : ''}
    <div class="pad"><div class="wrap sect cols"><section><h2>Pick one to work on</h2><ul class="skills">${Object.entries(SKILLS).map(([k, [n]]) =>
      `<li><button data-do="go skill ${k}"><span><b>${n}</b><span class="quiet">${SKILLS[k][2][st.lv[k] - 1]}</span></span><span class="pips" role="img" aria-label="Level ${st.lv[k]} of 3">${[1, 2, 3].map(i => `<i class="${i <= st.lv[k] ? 'on' : ''}"></i>`).join('')}</span>${ON.replace('arrow', 'arrow quiet')}</button></li>`).join('')}</ul></section>
    <section><h2>Put it together</h2><div class="two">
      <button class="big dark" data-do="start leg"><span><b>Chalk a leg</b>Someone else throws. You keep the score from 501.</span>${ON}</button>
      <button class="big dark" data-do="start test"><span><b>Ten against the clock</b>Ten to take off, timed. Once a week is plenty.</span>${ON}</button></div>
      <h3 style="margin-top:32px">Last seven days</h3><div class="week">${days.map(d => { const v = st.days[today(d)]; return `<div class="${v ? 'did' : ''}"><i>${v ? v[0] : 0}</i>${d.toLocaleDateString('en-GB', { weekday: 'short' })}</div>`; }).join('')}</div>
      <div class="links"><button class="big dark" data-do="go how"><span><b>How to do the sums</b>Four methods and the reasons for them</span>${ON}</button>
      <button class="big dark" data-do="go stats"><span><b>How you’re doing</b>Beds you know, usual slips, times</span>${ON}</button></div></section></div></div>`;
  },
  skill(k) {
    const [n, what, lv] = SKILLS[k];
    return `<div class="pad"><div class="wrap page">${top(n)}<p class="quiet">${what}. ${per(k)}.</p>
      <section><h3>Level</h3><div class="seg" style="grid-auto-flow:row">${lv.map((t, i) => `<button data-do="level ${k} ${i + 1}" aria-pressed="${st.lv[k] === i + 1}">${i + 1}. ${t}</button>`).join('')}</div>
      <p class="quiet">${st.fix[k] ? 'Staying on the level you picked.' : 'Moves up by itself after six right in a row.'}</p>
      ${st.fix[k] ? `<button class="warn" data-do="free ${k}">Let it move by itself again</button>` : ''}</section>
      <section><h3>The method</h3>${how[k]()}</section>
      <button class="next" style="max-width:480px" data-do="start ${k}">Start, 12 sums</button></div></div>`;
  },
  how() {
    return `<div class="pad"><div class="wrap page">${top('How to do the sums')}
      <section><h3>Know the big trebles cold</h3>${how.bed()}</section>
      <section><h3>Add biggest first, out loud</h3>${how.add()}</section>
      <section><h3>Learn the regulars by sight</h3><p>These turn up again and again when you aim at 20. Read them as one score, not three sums.</p>
        <div class="sight">${[['20 5 1', 26], ['20 20 1', 41], ['20 20 5', 45], ['20 20 20', 60], ['T20 5 1', 66], ['T20 20 1', 81], ['T20 20 5', 85], ['T20 20 20', 100], ['T20 T20 20', 140], ['19 19 19', 57], ['T19 19 3', 79], ['T19 19 19', 95]].map(([a, b]) => `<div>${a}<b>${b}</b></div>`).join('')}</div></section>
      <section><h3>Take off without borrowing</h3>${how.take()}</section>
      <section><h3>Check the hundreds</h3><p>Before you say it, look at the first digit. Taking off less than 100 moves you down by one hundred at most. So 230 take away 76 can’t be 254.</p></section>
      <section><h3>Why the app works like this</h3>
        <p><b>Method first, clock later.</b> A <a href="https://www.psychologicalscience.org/news/2025-april-pspi-math.html" target="_blank" rel="noopener">2025 review of how children get fluent at arithmetic</a> puts timing after accuracy. So sums here are timed quietly and you never see a clock outside the weekly ten.</p>
        <p><b>Little and often.</b> <a href="https://eric.ed.gov/?id=EJ1478558" target="_blank" rel="noopener">Pooled studies of maths practice</a> favour spreading it out over cramming, though the gain is modest. Things you know come back in days, things you don’t come back in minutes.</p>
        <p><b>Real scores.</b> The darts are thrown by a pretend club player, so 26 and 45 come up far more than 177, as they do in the pub.</p>
        <p><b>What isn’t proven.</b> Most of this research is on children. <a href="https://www.yorku.ca/ncepeda/publications/JWRM2023.pdf" target="_blank" rel="noopener">One study of 211 adults</a> learning times tables found spacing made no overall difference, and that a clock made people more anxious. There was nothing to be found on darts scoring itself.</p></section></div></div>`;
  },
  stats() {
    const worst = Object.entries(st.f).filter(([k, v]) => k[0] !== 'b' && v[2] >= 2).map(([k, v]) => [k, v[3] / v[2], v[4], v[2]]).filter(x => x[1] < .8 || x[2] > S.QUICK.take).sort((a, b) => a[1] - b[1] || b[2] - a[2]).slice(0, 6);
    const slips = Object.entries(st.slips).filter(x => x[0] !== 'other').sort((a, b) => b[1] - a[1]).slice(0, 4), best = Math.max(1, ...st.tests.map(t => t[2]));
    const shade = d => { if (d.m === 1 && d.n !== 25) return '#2a3134'; const f = st.f['b' + S.name(d)]; return !f ? '#59656a' : f[0] >= 3 ? '#23995f' : f[0] >= 1 ? '#e3b23c' : '#d8372b'; };
    return `<div class="pad"><div class="wrap page">${top('How you’re doing')}
      ${st.n ? '' : '<p class="quiet">Nothing here yet. Do a set and it starts to fill in.</p>'}
      <div class="cols"><div><section><h3>Beds you know</h3>${board([], { fill: shade, cls: 'known', alt: 'Dartboard shaded by how well you know each double and treble' })}
        <div class="key"><span><i style="background:#23995f"></i>Know it</span><span><i style="background:#e3b23c"></i>Getting there</span><span><i style="background:#d8372b"></i>Missed last time</span><span><i style="background:#59656a"></i>Not asked</span></div></section></div>
      <div><section><h3>The four skills</h3>${Object.keys(SKILLS).map(k => `<div class="row"><b>${SKILLS[k][0]}</b><span class="n">Level ${st.lv[k]}</span><p class="quiet">${per(k)}</p></div>`).join('')}</section>
      ${slips.length ? `<section><h3>Your usual slips</h3>${slips.map(([k, n]) => `<div class="row"><b>${S.SLIPS[k][0]}</b><span class="n">${n}</span><p class="quiet">${S.SLIPS[k][1]}</p></div>`).join('')}</section>` : ''}
      ${worst.length ? `<section><h3>Scores to work on</h3>${worst.map(([k, r, ms, n]) => `<div class="row"><b>${k[0] === 'a' ? 'Adding up to' : 'Taking off'} ${k.slice(1)}</b><span class="n">${Math.round(r * n)} of ${n}</span></div>`).join('')}</section>` : ''}</div></div>
      ${st.tests.length ? `<section><h3>Ten against the clock</h3><div class="times">${st.tests.slice(-8).map(t => `<div><span>${new Date(t[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</span><i style="width:${(t[2] / best * 100).toFixed(1)}%${t[1] < 8 ? ';background:var(--red)' : ''}"><span>${t[1]}/10</span><span>${secs(t[2])}</span></i></div>`).join('')}</div><p class="quiet">Shorter is quicker. Red means fewer than 8 right, so the time doesn’t mean much.</p></section>` : ''}
      ${st.legs.length ? `<section><h3>Legs chalked</h3>${st.legs.slice(-5).reverse().map(l => `<div class="row"><b>${new Date(l[0]).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</b><span class="n">${l[2] ? `${l[2]} wrong in ${l[1]} turns` : `${l[1]} turns, all right`}</span></div>`).join('')}</section>` : ''}
      <section><h3>Which treble do you aim at?</h3><p class="quiet">It changes which scores come up most.</p><div class="seg">${[[20, 'Treble 20'], [19, 'Treble 19'], [0, 'A mix']].map(([v, t]) => `<button data-do="aim ${v}" aria-pressed="${st.aim === v}">${t}</button>`).join('')}</div></section>
      <section><h3>Backup</h3><p class="quiet">Progress lives on this phone only. Deleting the app can delete it.</p><div class="seg"><button data-do="copy">Copy a backup</button></div>
        <label class="quiet" for="code" style="display:block;margin-top:14px">Paste a backup here to restore it</label><textarea id="code" rows="2" spellcheck="false" autocapitalize="off"></textarea><div class="seg"><button data-do="restore">Restore</button></div><p id="told" role="status"></p></section>
      ${st.n ? '<section><button class="warn" data-do="wipe">Start again from nothing</button></section>' : ''}</div></div>`;
  }
};
const how = {
  bed: () => `<p>Treble 20 is 60. Each number down is 3 less, so you only need to count back in 3s.</p><ol class="steps">${[20, 19, 18, 17, 16, 15].map(n => `<li>T${n} = <em>${n * 3}</em></li>`).join('')}</ol>`,
  add: () => `<p>Start with the biggest dart and say the running total as you go. Nothing to hold in your head but one number. T19, 19 and 3:</p>${steps([{ bed: 'T19', to: 57 }, { from: 57, op: '+', by: 19, to: 76 }, { from: 76, op: '+', by: 3, to: 79 }])}`,
  take: () => `<p>Compare the last digits. If the one you’re taking is <b>no bigger</b>, take it straight off. 156 take away 45:</p>${steps(takeList(156, 45))}<p style="margin-top:14px">If it’s <b>bigger</b>, round up to the next ten and give back what you over-took. 390 take away 79:</p>${steps(takeList(390, 79))}<p style="margin-top:14px">For anything from 91 to 99, take 100 and give back the change. 336 take away 93:</p>${steps(takeList(336, 93))}`,
  turn: () => `<p>Finish the adding before you touch the subtracting. Say the score, then say what’s left, the way a caller does. 230 left, and T18, 18, 4 thrown:</p>${steps([{ bed: 'T18', to: 54 }, { from: 54, op: '+', by: 18, to: 72 }, { from: 72, op: '+', by: 4, to: 76 }, ...takeList(230, 76)])}`
};
let arg = '', sure = false;
const tell = t => { const p = document.getElementById('told'); if (p) p.textContent = t; };
function go(v, a) { clearInterval(timer); ses = null; sure = false; view = v; if (a !== undefined) arg = a; app.innerHTML = pages[v](arg); scrollTo(0, 0); }

/* ---------- sessions ---------- */
function start(kind) {
  ses = { kind, i: 0, asked: 0, right: 0, slips: {}, recent: [], again: [], typed: '', part: 0, helped: false, log: [], ms: 0 };
  ses.hard = (kind === 'set' ? Object.keys(SKILLS) : [kind === 'leg' ? 'turn' : kind]).every(k => st.lv[k] === 3);
  if (kind === 'set') ses.plan = S.plan(st);
  else if (kind === 'test') ses.plan = Array(10).fill('take');
  else if (kind === 'leg') { ses.left = 501; ses.log = [501]; ses.wrong = 0; }
  else ses.plan = Array(12).fill(kind);
  if (kind === 'test') ses.lv = S.shuffle([1, 1, 1, 2, 2, 2, 2, 3, 3, 3]);
  nextQ();
}
function nextQ() {
  const s = ses; s.typed = ''; s.part = 0; s.helped = false; s.bad = null; s.done = false; s.miss = false;
  if (s.kind === 'leg') {
    if (!s.left) return finish();
    const lv = st.lv.turn, ds = S.nextTurn(s.left, lv, st.aim), t = S.total(ds);
    s.q = { skill: 'turn', level: lv, key: 's' + t, darts: ds, from: s.left, score: t, ans: s.left - t };
  } else {
    const back = s.again.findIndex(a => a.at <= s.i || s.i >= s.plan.length);
    if (back >= 0) s.q = { ...s.again.splice(back, 1)[0].q, second: true };
    else if (s.i >= s.plan.length) return finish();
    else { const k = s.plan[s.i], lv = s.lv ? s.lv[s.i] : st.lv[k]; s.q = S.setQ(k, lv, st, s.recent); s.recent = [...s.recent, s.q.key].slice(-6); s.i++; }
  }
  draw(); began = performance.now();
}
const twoPart = q => q.skill === 'turn' && q.level < 3;
const want = () => twoPart(ses.q) && ses.part === 0 ? ses.q.score : ses.q.ans;
const adding = () => ses.q.skill === 'add' || (twoPart(ses.q) && ses.part === 0);
function draw() {
  const s = ses, q = s.q, leg = s.kind === 'leg', named = q.skill === 'bed' || q.level < (q.skill === 'turn' ? 2 : 3), n = s.plan?.length;
  const ask = twoPart(q) && s.part === 0 ? 'Scored' : ASK[q.skill];
  const label = q.skill === 'bed' ? S.say(q.darts[0]) : q.darts.map(S.name).join(', ');
  const pic = q.skill === 'take'
    ? `<div class="chalks"><span>Left</span><b>${q.from}</b><span>Scored</span><b class="s">${q.score}</b></div>`
    : board(q.darts, { lit: true, box: innerHeight < 700 && innerWidth < 700 ? zoom(q.darts) : '', bare: q.skill === 'bed', alt: named || s.bad ? label : 'Three darts in the board: ' + label });
  app.innerHTML = `<div class="play"><div class="top pad"><button class="icon" data-do="quit" aria-label="Stop">${X}</button>
    ${leg ? `<div style="flex:1" class="tally">${s.log.slice(-4, -1).map(x => `<span>${x}</span>`).join('')}</div>` : `<div class="bar"><i style="width:${(s.i - 1) / n * 100}%"></i></div>`}
    <span class="count" id="count">${leg ? 'Turn ' + s.log.length : s.kind === 'test' ? secs(s.ms) : s.i + '/' + n}</span></div>
    <div class="ask pad"><div class="pic">${pic}</div><div>
      ${named && q.skill !== 'take' ? `<div class="chips">${q.skill === 'bed' ? `<span>${label[0].toUpperCase() + label.slice(1)}</span>` : q.darts.map(d => `<span>${S.name(d)}</span>`).join('')}</div>` : ''}
      ${q.skill === 'turn' && !s.bad ? `<div class="left">${s.part ? `Scored <b style="color:var(--sisal)">${q.score}</b> from <b>${q.from}</b>` : `On <b>${q.from}</b>`}</div>` : ''}
      ${s.bad ? '' : `<div class="said ${s.done ? 'ok' : ''}" id="said"><span>${ask}</span><b aria-live="polite">${s.typed || '&nbsp;'}</b></div>`}</div></div>
    <div class="pads pad">${s.bad ? badPanel() : keypad()}</div></div>`;
  clearInterval(timer);
  if (s.kind === 'test' && !s.done) timer = setInterval(() => { const c = document.getElementById('count'); if (c && ses) c.textContent = secs(ses.ms + performance.now() - began); }, 100);
}
const keypad = () => `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button data-do="key ${n}">${n}</button>`).join('')}<button class="rub" data-do="rub" aria-label="Rub out">${svg('M9 6h11v12H9l-6-6 6-6ZM12 9.500l5 5M17 9.500l-5 5')}</button><button data-do="key 0">0</button><button class="go" data-do="enter">OK</button></div>
  ${ses.kind === 'test' ? '' : '<button class="help" data-do="help">Show me how</button>'}`;
function badPanel() {
  const q = ses.q, b = ses.bad, w = want();
  const body = q.skill === 'bed' ? `<p>${S.bedTip(q.darts[0])}</p>` : steps(adding() ? S.addSteps(q.darts) : twoPart(q) || q.skill === 'take' ? takeList(q.from, q.score) : [...S.addSteps(q.darts), ...takeList(q.from, q.score)]);
  return `<div class="wrong"><h2>It’s ${w}${b.ans !== undefined ? `<small>You said ${b.ans}</small>` : ''}</h2>${b.text ? `<p>${b.text}</p>` : ''}${body}<button class="next" data-do="on">Got it</button></div>`;
}
function record(right) {               // the first answer to a sum is the one that counts
  const s = ses, q = s.q, ms = performance.now() - began, now = Date.now(), d = today();
  const parts = twoPart(q) ? (s.part === 0 ? ['a' + q.score, 'add'] : ['s' + q.score, 'take']) : [q.key, q.skill];
  st.f[parts[0]] = S.mark(st.f[parts[0]], right, ms, parts[1], now);
  if (!right) s.miss = true;
  const over = right ? !(twoPart(q) && s.part === 0) : true;
  if (!over) { save(); return; }
  if (!q.second) {
    s.asked++; if (!s.miss) s.right++; st.n++;
    const day = st.days[d] = st.days[d] || [0, 0]; day[0]++; if (!s.miss) day[1]++;
    const old = Object.keys(st.days).sort(); while (old.length > 60) delete st.days[old.shift()];
    if (s.kind !== 'test') {
      const run = st.run[q.skill] = [...st.run[q.skill], s.miss ? 0 : 1].slice(-20);
      if (!st.fix[q.skill]) { const lv = S.nextLevel(st.lv[q.skill], run); if (lv !== st.lv[q.skill]) { s.up = { ...(s.up || {}), [q.skill]: lv - st.lv[q.skill] }; st.lv[q.skill] = lv; st.run[q.skill] = []; } }
    }
    if (s.miss && s.plan && s.kind !== 'test') s.again.push({ at: s.i + 3, q });
  }
  save();
}
function enter() {
  const s = ses, q = s.q; if (!s.typed || s.done || s.bad) return;
  const ans = +s.typed, w = want();
  if (s.kind === 'test') s.ms += performance.now() - began;
  if (ans === w) {
    record(true); s.done = true;
    const split = twoPart(q) && s.part === 0;
    const el = document.getElementById('said'); el.classList.add('ok'); clearInterval(timer);
    const mine = s, qq = q;
    setTimeout(() => {
      if (ses !== mine || s.q !== qq) return;
      if (split) { s.part = 1; s.typed = ''; s.done = false; draw(); began = performance.now(); }
      else { if (s.kind === 'leg') { s.left = q.ans; s.log.push(q.ans); } nextQ(); }
    }, s.kind === 'test' ? 180 : 420);
    return;
  }
  const slip = q.skill === 'bed' ? { id: 'bed', text: '' } : adding() ? S.slipAdd(q.darts, ans) : S.slipTake(q.from, q.score, ans, q.skill === 'turn' && !twoPart(q) ? q.darts : null);
  record(false); st.slips[slip.id] = (st.slips[slip.id] || 0) + 1; s.slips[slip.id] = (s.slips[slip.id] || 0) + 1; save();
  if (s.kind === 'test') { (s.fluffed = s.fluffed || []).push({ from: q.from, score: q.score, ans, text: slip.text }); s.done = true; return nextQ(); }
  s.bad = { ...slip, ans }; draw();
}
function help() { const s = ses; if (s.bad || s.done) return; record(false); s.bad = { text: '' }; draw(); }
function onward() {                    // after a wrong one: finish the second half of a turn, or move on
  const s = ses, q = s.q;
  if (twoPart(q) && s.part === 0) { s.part = 1; s.typed = ''; s.bad = null; q.second = q.second || 'half'; draw(); began = performance.now(); return; }
  if (s.kind === 'leg') { s.left = q.ans; s.log.push(q.ans); }
  nextQ();
}
function finish() {
  const s = ses; clearInterval(timer); s.over = true; s.q = null;
  const worst = Object.entries(s.slips).filter(x => x[0] !== 'other').sort((a, b) => b[1] - a[1])[0];
  let head, note = '', extra = '';
  if (s.kind === 'test') {
    const prev = st.tests[st.tests.length - 1]; st.tests.push([Date.now(), s.right, Math.round(s.ms)]); st.tests = st.tests.slice(-60);
    head = `<div class="score">${secs(s.ms)}<small>${s.right} of 10 right</small></div>`;
    note = s.right < 8 ? 'That’s too many wrong for the time to mean anything. Slow down and get them right first.' : prev ? (prev[1] < 8 ? 'Accurate this time, so this is the time to beat.' : s.ms < prev[2] ? `${secs(prev[2] - s.ms)} quicker than last time.` : `${secs(s.ms - prev[2])} slower than last time. One slow go means little, look at the run of them.`) : 'That’s your starting point. Do it again in a week.';
    extra = (s.fluffed || []).map(f => `<div class="row"><b>${f.from} − ${f.score} = ${f.from - f.score}</b><span class="n">You: ${f.ans}</span><p class="quiet">${f.text}</p></div>`).join('');
  } else {
    if (s.kind === 'leg') { const bad = s.asked - s.right; st.legs.push([Date.now(), s.asked, bad]); st.legs = st.legs.slice(-60); }
    head = `<div class="score">${s.right}<small>of ${s.asked} right first time</small></div>`;
    const r = s.right / Math.max(1, s.asked), hard = s.hard;
    note = r === 1 && hard ? 'All right first time, at full difficulty. You could score a match.' : r >= .85 ? (hard ? 'You could do this in a real match.' : 'Solid at this level. Real scoring is level 3, so there’s more to come.') : r >= .6 ? 'Not match-ready yet. You know the method, it needs repeating.' : 'That was hard going. Use “Show me how” as often as you like, it’s quicker than guessing.';
  }
  save();
  const ups = Object.entries(s.up || {}).map(([k, d]) => `<p><b>${SKILLS[k][0]}</b> ${d > 0 ? 'moved up' : 'dropped back'} to level ${st.lv[k]}: ${SKILLS[k][2][st.lv[k] - 1].toLowerCase()}.</p>`).join('');
  app.innerHTML = `<div class="pad" style="height:100%"><div class="top"><button class="icon" data-do="go home" aria-label="Close">${X}</button></div><div class="end">
    <h2>${{ set: 'Set done', test: 'Ten done', leg: 'Leg chalked' }[s.kind] || SKILLS[s.kind][0] + ' done'}</h2>${head}<p>${note}</p>${ups}
    ${worst && s.kind !== 'test' ? `<div class="row"><b>Main slip: ${S.SLIPS[worst[0]][0][0].toLowerCase() + S.SLIPS[worst[0]][0].slice(1)}</b><span class="n">${worst[1]}</span><p class="quiet">${S.SLIPS[worst[0]][1]}</p></div>` : ''}${extra}
    <button class="next" data-do="go home">Done</button><button class="warn" data-do="start ${s.kind}">Go again</button></div></div>`;
  scrollTo(0, 0);
}

/* ---------- buttons and keys ---------- */
function type(k) { const s = ses; if (!s?.q || s.bad || s.done || s.typed.length > 2) return; s.typed = s.typed === '0' ? k : s.typed + k; show(); }
function rub() { const s = ses; if (!s?.q || s.bad || s.done) return; s.typed = s.typed.slice(0, -1); show(); }
const show = () => { document.querySelector('#said b').innerHTML = ses.typed || '&nbsp;'; };
const acts = {
  go: (v, a) => go(v, a), start, key: type, rub, enter, help, on: onward, quit: () => { save(); go('home'); }, update: () => location.reload(),
  copy: () => navigator.clipboard.writeText(JSON.stringify(st)).then(() => tell('Copied. Paste it into Notes to keep it.'), () => tell('Couldn’t copy it.')),
  restore: () => { const t = document.getElementById('code').value; try { const o = JSON.parse(t); if (o.v !== 1 || !o.f) throw 0; st = clean(o); save(); redo(); tell('Your progress is back.'); } catch { tell('That isn’t a backup from this app.'); } },
  level: (k, n) => { st.lv[k] = +n; st.fix[k] = 1; st.run[k] = []; save(); redo(); }, free: k => { delete st.fix[k]; save(); redo(); },
  aim: v => { st.aim = +v; save(); redo(); },
  wipe: () => { const b = app.querySelector('[data-do=wipe]'); if (!sure) { sure = true; b.textContent = 'This wipes all your progress. Tap again to do it.'; return; } const a = st.aim; st = fresh(); st.aim = a; save(); go('stats'); }
};
function redo() { const y = scrollY; go(view); scrollTo(0, y); }
app.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b) return; const [a, ...x] = b.dataset.do.split(' '); acts[a](...x); });
addEventListener('keydown', e => {
  if (e.target.closest?.('textarea') || !ses?.q || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^\d$/.test(e.key)) type(e.key); else if (e.key === 'Backspace') rub();
  else if (e.key === 'Enter') { e.preventDefault(); if (ses.bad) onward(); else enter(); }
  else if (e.key === 'Escape') acts.quit();
});
let left = null;
try { left = JSON.parse(localStorage.getItem(NOW)); localStorage.removeItem(NOW); } catch {}
if (left?.ses?.q && Date.now() - left.at < 36e5) { ses = left.ses; if (ses.done) { ses.done = false; ses.typed = ''; } draw(); began = performance.now(); } else go('home');

/* ---------- keeping up to date ---------- */
// sw.js keeps the app on the phone and says when a newer one is ready.
if (!window.preview && navigator.serviceWorker && isSecureContext) {
  const sw = navigator.serviceWorker; let used = !!ses;
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { used = true; }, { once: true, capture: true });
  sw.addEventListener('message', e => {
    if (e.data !== 'new version') return;
    let last = Date.now();
    try { last = +sessionStorage.getItem('switched') || 0; sessionStorage.setItem('switched', Date.now()); } catch {}
    if (!used && Date.now() - last > 60000) { location.reload(); return; }
    newVersion = true; if (!ses && view === 'home') redo();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) sw.controller?.postMessage('check'); });
  sw.register('sw.js').catch(() => {});
}
}
