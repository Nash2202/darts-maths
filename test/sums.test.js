'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), S = require('../sums.js');
const dart = t => S.place(/^T/.test(t) ? { m:3, n:+t.slice(1) } : /^D/.test(t) ? { m:2, n:+t.slice(1) } : { m:1, n:+t }), darts = (...a) => a.map(dart);

test('the method gets every subtraction from 501 down right, and never borrows', () => {
  for (let r = 2; r <= 501; r++) for (let s = 1; s <= 180 && s <= r; s++) {
    let at = r;
    for (const x of S.takeWay(r, s).steps) {
      assert.equal(x.from, at); at += x.op === '+' ? x.by : -x.by; assert.equal(at, x.to); assert.ok(at >= 0);
      if (x.op !== '+' && x.by < 10) assert.ok(x.from % 10 >= x.by, `${r} − ${s} borrows`);
    }
    assert.equal(at, r - s);
  }
});
test('a dart placed in a bed is read back as that bed', () => {
  for (const n of S.ORDER) for (const m of [1, 2, 3]) { const p = S.place({ m, n }); assert.deepEqual(S.bedAt(p.x, p.y), { m, n }); }
});
test('slips are put down to the right cause', () => {
  assert.equal(S.slipTake(501, 66, 440, darts('T20', '5', '1')).id, 'missed');
  assert.equal(S.slipTake(390, 79, 310).id, 'back');
  assert.equal(S.slipTake(230, 76, 254).id, 'hundred');
  assert.equal(S.slipTake(390, 79, 309).id, 'way');
  assert.equal(S.slipTake(501, 45, 544).id, 'column');
  assert.equal(S.slipAdd(darts('T19', '19', '3'), 41).id, 'bed');
  assert.equal(S.slipAdd(darts('T19', '19', '3'), 76).id, 'missed');
});
test('every question has the right answer, and its darts are where it says', () => {
  for (const skill of ['bed', 'add', 'take', 'turn']) for (const level of [1, 2, 3]) for (let i = 0; i < 150; i++) {
    const q = S.setQ(skill, level, { f: {}, aim: 0 }, []), t = S.total(q.darts);
    assert.equal(q.ans, skill === 'bed' || skill === 'add' ? t : q.from - t); assert.ok(q.ans > 0);
    for (const d of q.darts) assert.equal(S.name(S.bedAt(d.x, d.y)), S.name(d));
  }
});
test('a leg always finishes on a double and never busts', () => {
  for (let i = 0; i < 300; i++) for (let left = 501, last; left; left = last) {
    const ds = S.nextTurn(left, 1 + i % 3, 20); last = left - S.total(ds);
    assert.ok(last === 0 || last >= 2); if (!last) assert.equal(ds.at(-1).m, 2);
  }
});
test('things you know come back later, and wrong ones straight away', () => {
  let f; for (let i = 0; i < 5; i++) f = S.mark(f, true, 1000, 'bed', 0);
  assert.equal(f[0], 5); assert.ok(f[1] > 14 * 864e5);
  assert.deepEqual(S.mark(f, false, 1000, 'bed', 50).slice(0, 2), [0, 50]);
  assert.equal(S.nextLevel(1, [1, 1, 1, 1, 1, 1]), 2); assert.equal(S.nextLevel(2, [1, 0, 0, 1, 0, 0, 1, 0]), 1);
});
