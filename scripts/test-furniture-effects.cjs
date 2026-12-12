/* =========================================================
   test-furniture-effects.cjs — ✨ 가구 효과 시스템 V1.1 (1차) 단위 검증
   실행: node scripts/test-furniture-effects.cjs
   · 92종 전체 가구 매핑 누락 0건 · ID 실존 · 기획서 수치 그대로인지
   · 슬롯 장착/해제 · 중복 장착 차단 · 할인 50% · 확률 100% 상한
   · 소수점(0.8%) 합산 · 일일 생산 합산 · room_fx 아이템 독립 동작
   ========================================================= */
const assert = require('node:assert/strict');

/* 브라우저 없이 데이터 모듈만 읽는다 (window = global) */
global.window = global;
global.CLAW_DATA = { DOLLS: [], GRADE: {} };
require('../js/wish-data.js');
require('../js/myroom-data.js');
require('../js/furniture-effects.js');

const D = window.MyRoomData;
const FX = window.FurnitureFX;

let checks = 0;
function ok(name, fn) {
  fn();
  checks++;
  console.log('  ✓ ' + name);
}

console.log('✨ 가구 효과 시스템 V1.1 — 단위 검증');

/* ---------- 1. 매핑 완전성 ---------- */
ok('가구 92종 · 효과 배정 92행', () => {
  assert.equal(D.ROOM_ITEMS.length, 92);
  assert.equal(FX.ITEM_ROWS.length, 92);
  assert.equal(new Set(FX.ITEM_ROWS.map((r) => r[0])).size, 92, '중복 배정');
});

ok('모든 가구 ID가 실존하고 빠짐없이 배정됨', () => {
  const ids = new Set(D.ROOM_ITEMS.map((it) => it.id));
  D.ROOM_ITEMS.forEach((it) => {
    assert.ok(FX.of(it.id), '배정 누락: ' + it.id);
  });
  FX.ITEM_ROWS.forEach(([id]) => {
    assert.ok(ids.has(id), '없는 가구 ID: ' + id);
    assert.ok(D.itemById(id), '마이룸 데이터에 없는 ID: ' + id);
  });
});

ok('효과 없는 기본 자취방 12종 / 효과 가구 80종', () => {
  const none = FX.ITEM_ROWS.filter((r) => !r[1]).map((r) => r[0]);
  assert.equal(none.length, 12);
  none.forEach((id) => assert.equal(D.itemById(id).theme, 'starter_room'));
  assert.equal(FX.ITEM_ROWS.filter((r) => !!r[1]).length, 80);
  assert.equal(FX.hasEffect('starter_clock'), false);
  assert.equal(FX.label('starter_clock'), '');
});

ok('효과 번호 30종이 모두 정의에 있음', () => {
  const used = new Set(FX.ITEM_ROWS.map((r) => r[1]).filter(Boolean));
  assert.equal(used.size, 30);
  for (let i = 1; i <= 30; i++) {
    const no = String(i).padStart(2, '0');
    assert.ok(FX.EFFECTS[no], '효과 정의 없음: ' + no);
    assert.ok(used.has(no), '어떤 가구에도 없는 효과: ' + no);
  }
});

/* ---------- 2. 기획서 수치 그대로 ---------- */
ok('성탄의 종탑 = 알바 보상 2배 확률 +5%', () => {
  const f = FX.of('xmas_bell_tower');
  assert.equal(f.e, '02');
  assert.equal(f.v, 5);
  assert.equal(FX.label('xmas_bell_tower'), '알바 2배 확률 +5%');
  assert.match(FX.EFFECTS['02'].full, /2배/);
});

ok('테마별 대표 배정 확인', () => {
  const cases = [
    ['strawberry_clock', '01', 5],
    ['strawberry_shelf', '25', 1],
    ['strawberry_bed', '20', 5],
    ['strawberry_background', '05', 3],
    ['strawberry_rug', '06', 1],
    ['acorn_table', '14', -3],
    ['acorn_rug', '10', 1],
    ['pearl_accessory', '09', 3],
    ['pearl_box', '20', 5],
    ['atelier_shelf', '17', 5],
    ['atelier_rug', '26', 1],
    ['wish_star_lamp', '20', 10],
    ['wish_star_dome', '07', 2],
    ['citizen_certificate', '01', 5],
    ['cozy_first_bed', '20', 5],
    ['starlit_clock', '01', 8],
    ['starlit_lamp', '22', 4],
    ['starlit_slippers', '08', 16],
    ['starlit_chest', '11', 0.8],
    ['starlit_bed', '20', 40],
    ['starlit_background', '19', 8],
    ['starlit_secret', '30', 1],
    ['xmas_wreath', '05', 10],
    ['xmas_gifts', '06', 3],
    ['xmas_snowman', '21', 10],
    ['xmas_rug', '01', 10],
    ['xmas_floor', '20', 15],
    ['xmas_cocoa_stall', '01', 20],
    ['xmas_sleigh', '15', 20],
    ['xmas_snowglobe', '13', 5],
    ['xmas_shelf', '16', -15],
    ['xmas_background', '18', -15],
    ['xmas_tree', '29', 1],
    ['xmas_snow_fx', '29', 2],
  ];
  cases.forEach(([id, e, v]) => {
    const f = FX.of(id);
    assert.ok(f, id + ' 배정 없음');
    assert.equal(f.e, e, id + ' 효과 번호');
    assert.equal(f.v, v, id + ' 수치');
  });
});

ok('등급 표기 — B · ★ · ★★ · ★★★ · SECRET · 한정', () => {
  assert.equal(FX.grade('strawberry_clock'), 'B');
  assert.equal(FX.grade('atelier_display'), 'B');
  assert.equal(FX.grade('starlit_clock'), '★');
  assert.equal(FX.grade('starlit_window'), '★★');
  assert.equal(FX.grade('starlit_bed'), '★★★');
  assert.equal(FX.grade('starlit_secret'), 'SECRET');
  assert.equal(FX.grade('xmas_bell_tower'), '★★');
  assert.equal(FX.grade('xmas_snow_fx'), 'SECRET');
  assert.equal(FX.grade('wish_star_lamp'), '한정');
  assert.equal(FX.grade('cozy_first_bed'), '한정');
  assert.equal(FX.grade('starter_clock'), '기본');
});

ok('라벨 표기 (증가 + / 할인 - / 일일 생산)', () => {
  assert.equal(FX.label('strawberry_clock'), '알바 보상 +5%');
  assert.equal(FX.label('acorn_table'), '재료 교환 비용 -3%');
  assert.equal(FX.label('starlit_chest'), '별빛 단추 추가 +0.8%');
  assert.equal(FX.label('starlit_bed'), '매일 코인 40개');
  assert.equal(FX.label('xmas_bell_tower'), '알바 2배 확률 +5%');
});

/* ---------- 3. 슬롯 저장 형태 ---------- */
ok('슬롯 기본 3칸 · 최대 5칸', () => {
  assert.deepEqual(FX.ensure(undefined), [null, null, null]);
  assert.deepEqual(FX.ensure(null), [null, null, null]);
  assert.deepEqual(FX.ensure([], 3), [null, null, null]);
  assert.equal(FX.ensure(['strawberry_clock', null, null, null, null]).length, 5);
  assert.equal(FX.ensure(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']).length, 5);
  assert.equal(FX.ensure([null], 2).length, 3); /* 3칸 아래로는 줄지 않는다 */
  assert.equal(FX.ensure(['strawberry_clock', null], 4).length, 4);
});

ok('장착 · 해제 · 칸 범위', () => {
  let s = FX.ensure(undefined);
  s = FX.equip(s, 0, 'strawberry_clock');
  assert.deepEqual(s, ['strawberry_clock', null, null]);
  s = FX.equip(s, 2, 'starlit_bed');
  assert.deepEqual(s, ['strawberry_clock', null, 'starlit_bed']);
  s = FX.unequip(s, 0);
  assert.deepEqual(s, [null, null, 'starlit_bed']);
  assert.equal(FX.equip(s, 3, 'starlit_bed'), null, '열리지 않은 칸');
  assert.equal(FX.equip(s, -1, 'starlit_bed'), null, '범위 밖');
  assert.equal(FX.equip(s, 0, 'starter_clock'), null, '효과 없는 가구');
  assert.equal(FX.equip(s, 0, 'no_such_item'), null, '없는 가구');
  assert.equal(FX.unequip(s, 4), null, '범위 밖 해제');
});

ok('같은 가구 중복 장착 차단 (다른 칸으로 옮겨짐)', () => {
  let s = FX.equip(FX.ensure(undefined), 0, 'strawberry_clock');
  s = FX.equip(s, 1, 'strawberry_clock');
  assert.deepEqual(s, [null, 'strawberry_clock', null]);
  assert.equal(FX.indexOf(s, 'strawberry_clock'), 1);
  assert.equal(FX.firstEmpty(s), 0);
});

ok('보유하지 않은 가구는 장착 불가 · sanitize 가 걸러냄', () => {
  const owns = (id) => id === 'starlit_bed';
  const dirty = ['strawberry_clock', 'starlit_bed', 'starlit_bed'];
  assert.deepEqual(FX.sanitize(dirty, owns), [null, 'starlit_bed', null]);
  assert.equal(FX.equip(['strawberry_clock', null, null], 1, 'strawberry_clock', owns), null);
  assert.deepEqual(FX.sanitize(['starter_clock', null, null], () => true), [null, null, null]);
});

/* ---------- 4. 합산 규칙 ---------- */
function sumOf(ids){ return FX.totals(ids); }
function val(t, e){ const x = t.list.find((v) => v.e === e); return x ? x.value : 0; }

ok('서로 다른 가구의 같은 효과 합산', () => {
  const t = sumOf(['strawberry_clock', 'strawberry_table', 'acorn_clock']);
  assert.equal(val(t, '01'), 15);
  assert.equal(t.list.length, 1);
  assert.equal(t.list[0].text, '알바 보상 +15%');
  assert.deepEqual(t.list[0].items.sort(), ['acorn_clock', 'strawberry_clock', 'strawberry_table']);
});

ok('할인 계열은 음수 합산 (재료 교환·가구 제작·도안 교환)', () => {
  const t = sumOf(['acorn_table', 'atelier_table', 'starlit_table']);
  assert.equal(val(t, '14'), -14);
  assert.equal(t.list.find((v) => v.e === '14').text, '재료 교환 비용 -14%');
  assert.equal(val(sumOf(['xmas_shelf']), '16'), -15);
  assert.equal(val(sumOf(['xmas_background']), '18'), -15);
});

ok('할인 상한 50% (상점·재료·제작·도안)', () => {
  const over = sumOf(['xmas_shelf', 'xmas_shelf', 'xmas_shelf', 'xmas_shelf']);
  const craft = over.list.find((v) => v.e === '16');
  assert.equal(craft.value, -50);
  assert.equal(craft.capped, true);
  assert.equal(craft.cap, 50);
  const shop = sumOf(['xmas_wreath', 'xmas_wreath', 'xmas_wreath', 'xmas_wreath', 'xmas_wreath', 'xmas_wreath']).list.find((v) => v.e === '05');
  assert.equal(shop.value, 50);
  assert.equal(shop.capped, true);
});

ok('확률 상한 100%', () => {
  const t = sumOf(Array(9).fill('starlit_slippers')); /* 16 × 9 = 144 → 100 */
  const p = t.list.find((v) => v.e === '08');
  assert.equal(p.value, 100);
  assert.equal(p.capped, true);
});

ok('소수점(0.8%) 합산이 반올림되지 않음', () => {
  const t = sumOf(['starlit_chest']);
  assert.equal(val(t, '11'), 0.8);
  assert.equal(t.list.find((v) => v.e === '11').text, '별빛 단추 추가 +0.8%');
  assert.equal(val(sumOf(['starlit_chest', 'starlit_chest']), '11'), 1.6);
  assert.equal(val(sumOf(['starlit_chest', 'starlit_chest', 'starlit_chest']), '11'), 2.4);
});

ok('일일 생산 합산 · 요약 문장', () => {
  const t = sumOf(['starlit_bed', 'starlit_lamp', 'xmas_floor']);
  assert.equal(t.daily['코인'], 55);
  assert.equal(t.daily['실타래'], 4);
  assert.equal(t.daily['별빛 단추'], undefined);
  assert.equal(FX.dailyText(['starlit_bed', 'starlit_lamp', 'xmas_floor']), '코인 55개 · 실타래 4개');
  assert.equal(FX.dailyText([]), '');
  /* 일일 생산은 확률·할인 상한과 무관하게 그대로 더한다 */
  assert.equal(sumOf(['starlit_bed', 'starlit_bed']).daily['코인'], 80);
});

ok('빈 슬롯 · 효과 없는 가구는 합산에 영향 없음', () => {
  const t = sumOf([null, null, null]);
  assert.equal(t.list.length, 0);
  assert.deepEqual(t.daily, {});
  assert.equal(FX.totals(['starter_clock', 'strawberry_clock']).list.length, 1);
});

/* ---------- 5. room_fx 아이템 독립 동작 ---------- */
ok('room_fx 가구(유성우·눈송이)도 슬롯에서 따로 작동', () => {
  const secret = FX.of('starlit_secret');
  const snow = FX.of('xmas_snow_fx');
  assert.equal(secret.e, '30');
  assert.equal(snow.e, '29');
  /* 방 효과(kind:'fx')는 방 배치와 무관 — 슬롯만으로 일일 생산이 잡힌다 */
  let s = FX.equip(FX.ensure(undefined), 0, 'starlit_secret');
  s = FX.equip(s, 1, 'xmas_snow_fx');
  const t = FX.totals(s);
  assert.equal(t.daily['별빛 보석'], 1);
  assert.equal(t.daily['별빛 단추'], 2);
  assert.equal(D.itemById('starlit_secret').kind, 'fx');
  assert.equal(D.itemById('xmas_snow_fx').kind, 'fx');
  assert.equal(D.itemById('starlit_secret').effect, 'meteor');
  assert.equal(D.itemById('xmas_snow_fx').effect, 'snow');
});

ok('5칸 확장 슬롯에서도 합산', () => {
  let s = FX.ensure(['starlit_bed', 'starlit_lamp', 'xmas_floor', null, null], 5);
  s = FX.equip(s, 3, 'starlit_clock');
  s = FX.equip(s, 4, 'acorn_clock');
  const t = FX.totals(s);
  assert.equal(t.daily['코인'], 55);
  assert.equal(val(t, '01'), 13);
  assert.equal(s.length, 5);
});

console.log('\n✨ ' + checks + '개 검사 통과');
