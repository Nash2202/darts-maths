// Darts Maths: all the darts and all the maths. No screens in here, so it can be tested on its own.
(function (root) {
const ORDER = [20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const NIL = { m:0, n:0 };
const val = d => d.m * d.n;
const name = d => !val(d) ? 'Miss' : d.n === 25 ? (d.m === 2 ? 'Bull' : '25') : ['', '', 'D', 'T'][d.m] + d.n;
const say = d => !val(d) ? 'a miss' : d.n === 25 ? (d.m === 2 ? 'the bull' : 'the 25') : ['', 'single ', 'double ', 'treble '][d.m] + d.n;
const total = ds => ds.reduce((a, d) => a + val(d), 0);
const pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- throwing ---------- */
// Real board sizes in mm. Darts are thrown at these, so the scores come up as often as they would for a club player.
const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
function bedAt(x, y) {
  const r = Math.hypot(x, y);
  if (r <= 6.35) return { m:2, n:25 };
  if (r <= 15.9) return { m:1, n:25 };
  if (r > 170) return { ...NIL };
  const a = (Math.atan2(x, -y) * 180 / Math.PI + 369) % 360;
  const n = ORDER[Math.floor(a / 18)];
  return { m: r >= 99 && r <= 107 ? 3 : r >= 162 ? 2 : 1, n };
}
const spot = (n, r) => { const a = ORDER.indexOf(n) * Math.PI / 10; return [Math.sin(a) * r, -Math.cos(a) * r]; };
function throwAt(n, sd) {
  const [ax, ay] = n === 25 ? [0, 0] : spot(n, 103);
  const x = Math.round((ax + gauss() * sd) * 10) / 10, y = Math.round((ay + gauss() * sd) * 10) / 10;
  return { ...bedAt(x, y), x, y };
}
// The rings are drawn fatter than life so a treble can be read on a phone. This moves a dart to match.
const REAL = [0, 6.35, 15.9, 99, 107, 162, 170, 230], DRAWN = [0, 13, 28, 90, 111, 150, 170, 200];
function drawn(x, y) {
  const r = Math.hypot(x, y) || 1e-6; let i = 1;
  while (i < REAL.length - 1 && r > REAL[i]) i++;
  const q = Math.min(196, DRAWN[i-1] + (r - REAL[i-1]) / (REAL[i] - REAL[i-1]) * (DRAWN[i] - DRAWN[i-1]));
  return [x / r * q, y / r * q];
}
const apart = ds => ds.every((d, i) => ds.every((e, j) => { if (j <= i) return true; const a = drawn(d.x, d.y), b = drawn(e.x, e.y); return Math.hypot(a[0]-b[0], a[1]-b[1]) > 13; }));
// Put a dart in the middle of a bed, for finishes and single-bed questions.
function place(d) {
  if (d.n === 25) return { ...d, x: d.m === 2 ? 0 : 11, y: 0 };
  const [x, y] = spot(d.n, d.m === 3 ? 103 : d.m === 2 ? 166 : 132);
  return { ...d, x, y };
}
function visit(level, aim) {
  for (let t = 0; t < 400; t++) {
    const at = level === 3 && Math.random() < .35 ? pick([18, 17, 16, 25, 15]) : aim === 19 || aim === 20 ? aim : Math.random() < .75 ? 20 : 19;
    const sd = level === 3 ? 34 : 25;
    const ds = [0, 1, 2].map(() => throwAt(at, sd));
    if (level < 3 && ds.some(d => !val(d))) continue;
    if (level === 1 && ds.some(d => d.m !== 1)) continue;
    if (!apart(ds)) continue;
    return ds;
  }
  return [20, 5, 1].map(n => place({ m:1, n }));
}

/* ---------- the methods ---------- */
// Adding: biggest first, keep a running total.
function addSteps(ds) {
  const s = ds.filter(val).sort((a, b) => val(b) - val(a)); let run = 0;
  return s.map((d, i) => { const from = run; run += val(d); return i ? { from, op: '+', by: val(d), to: run } : { bed: name(d), to: run }; });
}
// Take a round number off. If it goes through a hundred, stop at the hundred on the way.
function takeTens(r, k) {
  const part = Math.floor(r % 100 / 10) * 10;
  if (k < 100 && r > 100 && k > r % 100 && part) return [{ from: r, op: '−', by: part, to: r - part }, { from: r - part, op: '−', by: k - part, to: r - k }];
  return [{ from: r, op: '−', by: k, to: r - k }];
}
// How to take s off r without ever borrowing. Returns the kind of sum and its steps.
function takeWay(r, s) {
  const out = []; let rest = s, at = r, kind = 'straight';
  if (rest >= 100) { out.push({ from: at, op: '−', by: 100, to: at - 100 }); at -= 100; rest -= 100; }
  if (!rest) return { kind, steps: out };
  const o = rest % 10, up = rest >= 90 ? 100 : rest + (10 - o) % 10;
  if (o && (o > at % 10 || rest >= 90) && at >= up) {
    kind = 'back';
    out.push(...takeTens(at, up), { from: at - up, op: '+', by: up - rest, to: at - rest });
  } else {
    if (rest - o) out.push(...takeTens(at, rest - o));
    if (o) out.push({ from: at - rest + o, op: '−', by: o, to: at - rest });
  }
  return { kind, steps: out, up, back: up - rest };
}
const crosses = (r, s) => { const k = s % 100, t = k % 10 ? k + 10 - k % 10 : k; return t < 100 && t > r % 100; };
const bedTip = d => {
  if (d.m === 3 && d.n >= 15 && d.n < 20) return `Treble 20 is 60. Each number down is 3 less, so treble ${d.n} is 60 − ${(20 - d.n) * 3} = ${d.n * 3}.`;
  if (d.m === 3 && d.n > 10) return `Three 10s are 30, three ${d.n - 10}s are ${(d.n - 10) * 3}. That makes ${d.n * 3}.`;
  if (d.m === 3) return `Double ${d.n} is ${d.n * 2}, then one more ${d.n} makes ${d.n * 3}.`;
  if (d.n === 25) return d.m === 2 ? 'The bull is worth 50.' : 'The green ring round the bull is worth 25.';
  if (d.n > 10) return `Two 10s are 20, two ${d.n - 10}s are ${(d.n - 10) * 2}. That makes ${d.n * 2}.`;
  return `${d.n} and ${d.n} make ${d.n * 2}.`;
};

/* ---------- working out what went wrong ---------- */
const SLIPS = {
  missed: ['Leaving a dart out', 'Say the running total as you go: “60, 65, 66”.'],
  bed:    ['Getting a treble or double wrong', 'A few days on Beds will fix this faster than anything else.'],
  back:   ['Forgetting to give back', 'When you round up, you have taken too much. The last step is always to add the difference on.'],
  way:    ['Giving back the wrong way', 'You took too much off, so what you give back makes the number bigger.'],
  units:  ['Stopping before the last bit', 'Tens first, then the units. There are two steps.'],
  hundred:['Being exactly 100 out', 'Look at the hundreds before you say it. Taking less than 100 moves you down by one hundred at most.'],
  ten:    ['Being exactly 10 out', 'Usually a ten lost on the way. Rounding up and giving back avoids it.'],
  column: ['Taking the small digit from the big one', 'That is the school column method going wrong. Don’t work in columns, round up and give back.'],
  swap:   ['Swapping the digits', 'You had the right digits in the wrong order.'],
  near:   ['Being 1 or 2 out', 'The method is right. Slow down on the last step.'],
  other:  ['Something else', '']
};
const flip = n => +String(n).split('').reverse().join('');
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
function badDart(ds, off) {        // which dart, left out or misread, explains being this far under or over?
  for (const d of ds) if (val(d) && off === -val(d)) return { id: 'missed', text: `That’s the total without the ${name(d)}${d.m > 1 ? `, worth ${val(d)}` : ''}.` };
  for (const d of ds) if (d.m > 1 || d.n > 0) for (const k of [1, 2, 3]) if (d.m > 1 && d.n !== 25 && k !== d.m && off === d.n * (k - d.m))
    return { id: 'bed', text: `You counted ${say(d)} as ${d.n * k}. It’s worth ${val(d)}.` };
  return null;
}
function slipAdd(ds, ans) {
  const t = total(ds), off = ans - t, b = badDart(ds, off);
  if (b) return b;
  if (Math.abs(off) === 10) return { id: 'ten', text: `Exactly 10 too ${off > 0 ? 'many' : 'few'}. A ten got ${off > 0 ? 'added twice' : 'lost'} on the way.` };
  if (Math.abs(off) <= 2) return { id: 'near', text: `Only ${Math.abs(off)} out.` };
  if (t > 9 && flip(t) === ans) return { id: 'swap', text: 'Right digits, wrong way round.' };
  return { id: 'other', text: Math.abs(off) > 30 ? '' : `${Math.abs(off)} too ${off > 0 ? 'many' : 'few'}.` };
}
function slipTake(r, s, ans, ds) {
  const c = r - s, off = ans - c, o = s % 10, up = s + (10 - o) % 10, back = up - s, hun = s > 80 && s < 100 ? 100 : 0;
  if (o) for (const u of [up, hun]) if (u) {
    const b = u - s;
    if (ans === r - u) return { id: 'back', text: `You took off ${u} and stopped. Only ${s} was scored, so ${b} comes back on.` };
    if (ans === r - u - b) return { id: 'way', text: `You took off ${u}, which is ${b} too much, then took off ${b} more. That ${b} should go back on.` };
  }
  if (ds) { const b = badDart(ds, -off); if (b) return { ...b, text: b.id === 'missed' ? b.text.replace('That’s the total', 'That’s what you’d have left') : b.text }; }
  if (Math.abs(off) === 100) return { id: 'hundred', text: `Exactly 100 out. The last two digits are right, so check the hundreds.` };
  if (o && s > 10 && ans === r - (s - o)) return { id: 'units', text: `You took off ${s - o}, but not the last ${o}.` };
  const R = String(r).padStart(3, '0'), S = String(s).padStart(3, '0');
  if (+[0, 1, 2].map(i => Math.abs(R[i] - S[i])).join('') === ans) return { id: 'column', text: 'In each column you took the smaller digit from the bigger one.' };
  if (Math.abs(off) === 10) return { id: 'ten', text: `Exactly 10 too ${off > 0 ? 'many' : 'few'}. A ten got lost on the way.` };
  if (Math.abs(off) <= 2) return { id: 'near', text: `Only ${Math.abs(off)} out.` };
  if (c > 9 && flip(c) === ans) return { id: 'swap', text: 'Right digits, wrong way round.' };
  return { id: 'other', text: Math.abs(off) > 30 ? '' : `${Math.abs(off)} too ${off > 0 ? 'many' : 'few'}.` };
}

/* ---------- remembering what you know ---------- */
// Each thing to learn has a box from 0 to 5. Right and quick moves it up and it comes back later. Wrong sends it to the bottom.
const GAP = [0, 0, 1, 3, 7, 16], QUICK = { bed: 3500, add: 7000, take: 7000, turn: 13000 };
const DAY = 864e5;
function mark(f, right, ms, skill, now) {
  f = f || [0, 0, 0, 0, 0];                               // box, due, asked, right, usual time
  let b = f[0];
  if (!right) b = 0; else if (ms <= QUICK[skill]) b = Math.min(5, b + 1); else b = Math.min(Math.max(b, 2), b + 1);
  return [b, now + GAP[b] * DAY - (GAP[b] ? DAY / 3 : 0), f[2] + 1, f[3] + (right ? 1 : 0), right ? Math.round(f[4] ? f[4] * .7 + ms * .3 : ms) : f[4]];
}
const need = (f, now) => !f ? 2 : f[1] <= now ? 7 - f[0] : .25;
function choose(cands, facts, now, recent) {
  const w = cands.map(c => need(facts[c.key], now) * (recent && recent.includes(c.key) ? .02 : 1));
  let x = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < w.length; i++) if ((x -= w[i]) <= 0) return cands[i];
  return cands[cands.length - 1];
}
// Up a level on six right in a row or nine out of ten. Down when half or more are going wrong.
function nextLevel(level, runs) {
  const last = runs.slice(-10), ok = last.filter(Boolean).length;
  if (level < 3 && ((last.length >= 6 && last.slice(-6).every(Boolean)) || (last.length === 10 && ok >= 9))) return level + 1;
  if (level > 1 && last.length >= 8 && ok <= last.length / 2) return level - 1;
  return level;
}

/* ---------- setting questions ---------- */
function beds(level) {
  const out = [];
  for (let n = 1; n <= 20; n++) for (const m of [2, 3]) {
    if (level === 1 && !(m === 3 && n >= 15) && !(m === 2 && [20, 19, 18, 16, 12].includes(n))) continue;
    if (level === 2 && n < 10) continue;
    out.push({ m, n });
  }
  if (level > 1) out.push({ m:2, n:25 }, { m:1, n:25 });
  return out;
}
function fits(level, r, s) {
  const back = s % 10 > r % 10, x = crosses(r, s);
  if (level === 1) return !back && !x && s < 90;
  if (level === 2) return !x && s < 100 && (back || Math.random() < .12);
  return true;
}
function setQ(skill, level, st, recent) {
  const now = Date.now(), facts = st.f || {}, c = [];
  if (skill === 'bed') {
    for (const d of beds(level)) c.push({ skill, level, key: 'b' + name(d), darts: [place(d)], ans: val(d) });
  } else if (skill === 'add') {
    for (let i = 0; i < 14; i++) { const ds = visit(level, st.aim), t = total(ds); if (t) c.push({ skill, level, key: 'a' + t, darts: ds, ans: t }); }
  } else for (let i = 0; i < 4000 && c.length < 14; i++) {
    const ds = visit(skill === 'take' ? 2 + (level === 3) : level, st.aim), s = total(ds), r = Math.random() < .12 ? 501 : 41 + Math.floor(Math.random() * 460);
    if (!s || r - s < 2 || s < 5) continue;
    if (skill === 'take' && !fits(level, r, s)) continue;
    if (skill === 'turn' && level === 1 && crosses(r, s)) continue;
    c.push({ skill, level, key: 's' + s, darts: ds, from: r, score: s, ans: r - s });
  }
  return choose(c, facts, now, recent);
}
// A whole leg, thrown for you. Ends on a double, as it should.
function nextTurn(left, level, aim) {
  if (left <= 60) {
    const ds = []; let r = left;
    if (r > 40) { ds.push({ m:1, n: r - 40 }); r = 40; } else if (r % 2) { ds.push({ m:1, n: r > 32 ? r - 32 : 1 }); r -= val(ds[0]); }
    ds.push({ m:2, n: r / 2 });
    return ds.map(place);
  }
  for (let i = 0; i < 300; i++) { const ds = visit(level, aim); if (left - total(ds) >= 2) return ds; }
  return [place({ m:1, n:20 }), place({ m:1, n:5 }), place({ m:1, n:1 })];
}
function plan(st) {
  const now = Date.now(), due = beds((st.lv || {}).bed || 1).filter(d => { const f = (st.f || {})['b' + name(d)]; return !f || f[1] <= now; }).length;
  const b = Math.max(2, Math.min(5, due)), want = [...Array(b).fill('bed'), ...Array(5).fill('add'), ...Array(11 - b).fill('take'), ...Array(4).fill('turn')];
  let best = want;
  for (let i = 0; i < 60; i++) { best = shuffle(want); if (best[0] === 'bed' && !best.some((s, j) => j > 1 && s === best[j-1] && s === best[j-2])) break; }
  return best;
}
const api = { ORDER, val, name, say, total, bedAt, drawn, place, visit, addSteps, takeWay, crosses, bedTip, SLIPS, slipAdd, slipTake, mark, nextLevel, beds, setQ, nextTurn, plan, QUICK, shuffle, list };
if (typeof module !== 'undefined') module.exports = api; else root.Sums = api;
})(this);
