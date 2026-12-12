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
const secret = 'winter_star_lamp';
assert.equal(w().plans[secret], 1);
apply(cmd('break', { id: secret }));
assert.equal(w().stock.piece, 100);
const id = 'xmas_wreath';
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
Object.assign(w().stock, { wood: 10, fabric: 5, paint: 5, parts: 1 });
reject(cmd('craft', { id }));
w().stock.parts++;
apply(cmd('craft', { id }));
for (const k of Object.keys(C.recipes[1])) assert.equal(w().stock[k], 0);
C.overrides[id] = { fabric: 4 };
assert.deepEqual(K.recipe(K.plans.get(id)), { fabric: 4 });
delete C.overrides[id];
reject(cmd('craft', { id }));
assert(w().crafted[id]);
assert.equal(w().plans[id], 1);

reject(cmd('sell', { id }));
const normal = 'strawberry_clock';
w().plans[normal] = 1;
reject(cmd('break', { id: normal }));
room.owned[normal] = true;
reject(cmd('craft', { id: normal }));
const revival = { ...s, id: 'revival', start: s.end, end: '2027-04-01T00:00:00+09:00' };
C.seasons.push(revival);
reject(cmd('exchange', { id }));
apply(cmd('exchange', { id, season: revival.id }));
assert.equal(w().stock.piece, 10);
for (const count of [-1, 0, 1.2, 11, NaN, Infinity, '2']) reject(cmd('cash', { count }));
const cash = cmd('cash', { count: 5 });
apply(cash);
reject(cash);
apply(cmd('cash', { count: 5 }));
assert.equal(state.coins, 120);
assert.equal(w().stock.piece, 0);
assert.equal(w().plans[normal], 1);
let direct = 0,
  salvage = 0,
  coins = 0;
const hits = {},
  ranks = [0, 0, 0, 0, 0];
for (let i = 0; i < 1000; i++) {
  const x = K.draw(s, () => (i + 0.5) / 1000);
  const k = Object.keys(x)[0];
  hits[k] = (hits[k] || 0) + 1;
  direct += x.piece || 0;
  coins += x.coins || 0;
  if (x.plan) {
    const p = K.plans.get(x.plan);
    ranks[p.rank]++;
    salvage += C.pieces[p.rank];
  }
}
assert.deepEqual(hits, {
  wood: 210,
  fabric: 150,
  paint: 130,
  parts: 60,
  coins: 100,
  piece: 150,
  plan: 200,
});
assert.deepEqual(ranks, [0, 120, 50, 27, 3]);
assert.equal(direct, 730);
assert.equal(coins, 7000);
assert.equal(salvage, 2075);
let offset = 0;
for (const [k, weight, n] of K.entries(s)) {
  const counts = {};
  for (let i = 0; i < 100; i++) {
    const rolls = [(offset + 0.5) / 1000, (i + 0.5) / 100];
    const x = K.draw(s, () => rolls.shift());
    const value = Object.values(x)[0];
    counts[value] = (counts[value] || 0) + 1;
  }
  if (!n)
    assert.deepEqual(
      s.materials[k].map((q) => counts[q]),
      [50, 30, 15, 5],
    );
  else if (k === 'limited') {
    const list = C.sets[s.set].filter((p) => p.rank === n);
    for (const p of list) assert(Math.abs(counts[p.id] - 100 / list.length) < 1);
  } else assert.equal(counts[n], 100);
  offset += weight;
}
assert.equal(offset, 1000);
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
s.weights.materials.wood--;
reject(cmd('draw'));
s.weights.materials.wood++;
s.amountWeights[0]--;
reject(cmd('draw'));
s.amountWeights[0]++;
env.rng = () => 0.55;
apply(cmd('draw'));
assert.equal(state.coins, 150);
assert.equal(w().stock.gem, 0);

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
w().stock.gem = 29;
reject(cmd('draw', { count: 10 }));
w().stock.gem = 30;
reject(cmd('draw', { count: 2 }));
const batch = cmd('draw', { count: 10 });
env.rng = () => 0.9999;
const prev = w().plans[secret] || 0;
assert.equal(apply(batch).results.length, 10);
assert.equal(w().plans[secret], prev + 10);
assert.equal(w().stock.gem, 0);
reject(batch);
console.log('PASS batch');
