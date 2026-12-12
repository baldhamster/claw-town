const assert = require('node:assert/strict');
require('../js/workshop-data.js');
require('../js/workshop-core.js');
const C = WorkshopData,
  K = WorkshopCore,
  s = C.seasons[0];
const start = Date.parse(s.start),
  end = Date.parse(s.end);
const room = { owned: {}, partner: 'buddy' };
const env = {
  now: start,
  rng: () => 0.99999,
  doll: (id) => ({ stars: +id || 2, source: id === 'wish' ? 'wish' : '' }),
  item: () => ({ slot: 'wall_left' }),
};
let state = {
  coins: 20,
  coinsEarned: 0,
  peakCoins: 20,
  got: { 1: 3, 2: 3, 3: 3, 4: 3, buddy: 2, wish: 1 },
  found: {},
};
const w = () => K.inventory(state);
const cmd = (action, extra = {}) => ({ action, revision: w().revision, season: s.id, ...extra });
function apply(c) {
  const before = JSON.stringify(state);
  const result = K.transact(state, room, c, env);
  assert.equal(JSON.stringify(state), before);
  state = result.next;
  return result.gains;
}
function reject(c) {
  const before = JSON.stringify(state);
  assert.throws(() => apply(c));
  assert.equal(JSON.stringify(state), before);
}
assert(!K.active(start - 1) && K.active(start) === s && !K.active(end));
const gift = cmd('gift');
apply(gift);
reject(gift);
reject(cmd('gift'));
env.now = start + 43200000;
apply(cmd('gift'));
assert.equal(w().stock.button, 6);
env.now += 86400000 * 3;
apply(cmd('gift'));
assert.equal(w().stock.button, 9);
reject(cmd('recycle', { selection: { 1: 2, buddy: 1 } }));
reject(cmd('recycle', { selection: { wish: 1 }, last: ['wish'] }));
apply(cmd('lock', { id: '1' }));
reject(cmd('recycle', { selection: { 1: 1 } }));
apply(cmd('lock', { id: '1' }));
reject(cmd('recycle', { selection: { 1: 3 } }));
apply(cmd('recycle', { selection: { 1: 3, 2: 1, 3: 1, 4: 1 }, last: ['1'] }));
assert.equal(state.got[1], 0);
assert(state.found[1]);
assert.equal(w().stock.button, 12);
reject(cmd('trade', { id: 4, count: -1 }));
reject(cmd('trade', { id: 4, count: 13 }));
apply(cmd('trade', { id: 4, count: 3 }));
apply(cmd('draw'));
reject(cmd('draw'));
const secret = 'starlit_secret';
assert.equal(w().plans[secret], 1);
apply(cmd('break', { id: secret }));
assert.equal(w().stock.piece, 100);
const id = 'starlit_clock';
apply(cmd('exchange', { id }));
apply(cmd('exchange', { id }));
reject(cmd('craft', { id }));
apply(cmd('trade', { id: 0, count: 2 }));
apply(cmd('trade', { id: 2, count: 1 }));
apply(cmd('trade', { id: 5, count: 1 }));
assert.equal(state.coins, 70);
env.now = end;
reject(cmd('exchange', { id }));
reject(cmd('draw'));
apply(cmd('craft', { id }));
reject(cmd('craft', { id }));
assert(w().crafted[id]);
assert.equal(w().plans[id], 1);
apply(cmd('sell', { id }));
reject(cmd('sell', { id }));
const normal = s.pool[0];
w().plans[normal] = 1;
reject(cmd('break', { id: normal }));
room.owned[normal] = true;
reject(cmd('craft', { id: normal }));
const revival = { ...s, id: 'revival', start: s.end, end: '2027-04-01T00:00:00+09:00' };
C.seasons.push(revival);
reject(cmd('exchange', { id }));
apply(cmd('exchange', { id, season: revival.id }));
assert.equal(w().stock.piece, 10);
let direct = 0,
  salvage = 0,
  normalHits = 0,
  materials = 0;
const ranks = [0, 0, 0, 0, 0];
for (let i = 0; i < 1000; i++) {
  const x = K.draw(s, () => (i + 0.5) / 1000);
  if (x.piece) direct += x.piece;
  else if (x.plan) {
    const p = K.plans.get(x.plan);
    if (p.limited) {
      ranks[p.rank]++;
      salvage += C.pieces[p.rank];
    } else normalHits++;
  } else materials++;
}
assert.deepEqual(ranks, [0, 90, 40, 17, 3]);
assert.equal(normalHits, 250);
assert.equal(materials, 500);
assert.equal(direct, 455);
assert.equal(salvage, 1575);
for (const [rank, r] of Object.entries(C.recycle)) {
  const expected = r.button.reduce((a, n, i) => a + i * n, 0) / 100;
  assert.equal(expected, [0, 0, 0, 0.03, 0.5][rank]);
  console.log(
    rank,
    'mean drops',
    Object.values(r)
      .slice(0, -1)
      .map(([a, b]) => (a + b) / 2),
    expected,
  );
}
const daily = (C.gift.amount * 24) / C.gift.hours;
const pulls = (60 * daily) / s.cost;
console.log('60d', {
  pulls,
  secretChance: 1 - 0.997 ** pulls,
  pieces: (pulls * (direct + salvage)) / 1000,
  coins: daily * 60 * C.trades[5][1].coins,
});
console.log('PASS workshop');
// Additional fixtures: no changing the inventory of a displayed plush,
// and no deduction if a season contains broken probability data.
room.plush = { shelf: ['2', '2'] };
reject(cmd('recycle', { selection: { 2: 1 } }));
env.now = start;
w().stock.gem = 3;
s.weights.material--;
reject(cmd('draw'));
s.weights.material++;
for (const id of [1, 2, 3, 4]) {
  const qty = 100;
  let total = 0;
  for (let i = 0; i < qty; i++) {
    const example = { got: { [id]: 2 }, found: {} };
    const { gains } = K.transact(
      example,
      { partner: null },
      { action: 'recycle', revision: 0, selection: { [id]: 1 } },
      { ...env, rng: () => (i + 0.5) / qty },
    );
    total += gains.button || 0;
  }
  assert.equal(total, [0, 0, 0, 3, 50][id]);
}
const salvageCoins = C.trades[5][1].coins;
for (const [i, price] of [3, 5, 8, 15].entries()) {
  const buttonReturn = [0, 0, 0.03, 0.5][i] * salvageCoins;
  const best = Math.max(price, buttonReturn);
  console.log(
    'break-even wins per attempt, rank',
    i + 1,
    Object.values(C.prices).map((cost) => +(cost / best).toFixed(3)),
  );
}
console.log('PASS protection and economy');
