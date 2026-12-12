// 입력 세이브를 수정하지 않는다. 검증과 추첨이 모두 끝난 사본만 호출자가 저장한다.
(function (root) {
  const C = root.WorkshopData;
  const plans = new Map();
  for (const group of Object.values(C.sets))
    for (const item of group) {
      if (plans.has(item.id)) throw Error('중복 도안 ' + item.id);
      plans.set(item.id, { ...item, limited: true });
    }
  const requireOk = (ok, msg) => {
    if (!ok) throw Error(msg);
  };
  const positive = (n) => Number.isSafeInteger(n) && n > 0;
  /* 시즌 뽑기 — 기간이 열린 시즌(상시 뽑기는 제외) */
  const active = (now) =>
    C.seasons.find((s) => s.kind !== 'always' && Date.parse(s.start) <= now && now < Date.parse(s.end));
  /* 상시 뽑기 — 기간 없이 늘 열려 있는 도안 세트 */
  const always = () => C.seasons.find((s) => s.kind === 'always') || null;
  const byId = (id) => C.seasons.find((s) => s.id === id) || null;
  const period = (now) => Math.floor((now / 3600000 + C.gift.offset) / C.gift.hours);
  const inventory = (state) =>
    state.workshop || { revision: 0, stock: {}, plans: {}, locked: {}, crafted: {}, gift: -1 };
  const recipe = (p) => C.overrides[p.id] ?? p.cost ?? C.recipes[p.rank];
  const entries = (s) => [
    ...Object.entries(s.weights.materials),
    ...Object.entries(s.weights.coins).map(([n, w]) => ['coins', w, +n]),
    ...Object.entries(s.weights.pieces).map(([n, w]) => ['piece', w, +n]),
    ...Object.entries(s.weights.limited).map(([n, w]) => ['limited', w, +n]),
  ];
  function pick(rows, total, rng) {
    requireOk(
      rows.every((r) => positive(r[1])) && rows.reduce((a, r) => a + r[1], 0) === total,
      '확률 설정 오류',
    );
    let roll = Math.floor(rng() * total);
    const row = rows.find((r) => (roll -= r[1]) < 0);
    requireOk(row, '추첨 오류');
    return row;
  }
  const choose = (list, rng) => list[Math.floor(rng() * list.length)];
  const amount = ([lo, hi], rng) => lo + Math.floor(rng() * (hi - lo + 1));
  function draw(s, rng) {
    const [kind, , n] = pick(entries(s), 1000, rng);
    requireOk(
      s.amountWeights.every(positive) && s.amountWeights.reduce((a, b) => a + b, 0) === 100,
      '수량 확률 오류',
    );
    for (const key of Object.keys(s.weights.materials)) {
      const amounts = s.materials[key];
      requireOk(
        ['wood', 'fabric', 'paint', 'parts'].includes(key) &&
          amounts.length === s.amountWeights.length &&
          amounts.every(positive),
        '재료 설정 오류',
      );
    }
    if (kind === 'piece' || kind === 'coins') return { [kind]: n };
    if (kind === 'limited') {
      const p = choose(
        C.sets[s.set].filter((x) => x.rank === n),
        rng,
      );
      requireOk(p && plans.has(p.id), '도안 설정 오류');
      return { plan: p.id };
    }
    const rows = s.amountWeights.map((weight, i) => [s.materials[kind][i], weight]);
    return { [kind]: pick(rows, 100, rng)[0] };
  }
  function displayed(room, id) {
    return Object.values(room.plush || {})
      .flat()
      .filter((x) => x === id).length;
  }
  function protection(id, w, room, doll) {
    if (!doll || doll.source === 'wish') return '보상 인형';
    if (room.partner === id) return '단짝';
    if (w.locked[id]) return '잠금';
    return '';
  }
  /* 분해 재료 ↔ 가구 효과 번호 (08 몽글솜 · 09 실타래 · 10 자투리 원단 · 11 별빛 단추) */
  const RECYCLE_FX = { cotton: '08', thread: '09', cloth: '10', button: '11' };
  function transact(state, room, cmd, env) {
    const { now, rng = Math.random, doll, item } = env;
    /* ✨ 가구 효과 — 호출자가 env.fx 로 넘긴 ctx 만 본다(fx 가 없으면 기존과 100% 같다) */
    const fx = env.fx || null;
    const fxUp = (e) => (fx ? fx.up(e) : 0);
    const fxChance = (e) => (fx ? fx.chance(e, rng) : false);
    const fxNotes = [];
    const w = structuredClone(inventory(state));
    requireOk(cmd.revision === w.revision, '보유량이 바뀌었어요. 다시 확인해 주세요.');
    const next = { ...state, workshop: w };
    const { action, id } = cmd,
      season = active(now),
      p = plans.get(id);
    const gains = {};
    function add(key, n) {
      requireOk(positive(n) && (C.names[key] || key === 'coins'), '수량 오류');
      if (key === 'coins') {
        next.coins += n;
        next.coinsEarned = (next.coinsEarned || 0) + n;
        next.peakCoins = Math.max(next.peakCoins || 0, next.coins);
        requireOk(positive(next.coins), '코인 범위 오류');
      } else {
        w.stock[key] = (w.stock[key] || 0) + n;
        requireOk(positive(w.stock[key]), '재료 범위 오류');
      }
      gains[key] = (gains[key] || 0) + n;
    }
    function spend(bag, key, n) {
      requireOk(positive(n) && positive(bag[key]) && bag[key] >= n, '보유 수량이 부족해요.');
      bag[key] -= n;
    }
    function receive(plan) {
      requireOk(plans.has(plan) && item(plan), '없는 도안이에요.');
      w.plans[plan] = (w.plans[plan] || 0) + 1;
      requireOk(positive(w.plans[plan]), '도안 수량 오류');
      gains.plan = plan;
    }
    if (action === 'gift') {
      const slot = period(now);
      requireOk(w.gift < slot, '이번 선물은 이미 받았어요.');
      w.gift = slot;
      add('button', C.gift.amount);
    } else if (action === 'lock') {
      requireOk(doll(id) && state.got[id] > 0, '보유하지 않은 인형이에요.');
      w.locked[id] = !w.locked[id];
    } else if (action === 'recycle') {
      next.got = { ...state.got };
      next.found = { ...state.found };
      const rows = Object.entries(cmd.selection);
      requireOk(rows.length, '인형을 골라 주세요.');
      if (fxUp('12')) fxNotes.push('분해 재료 +' + fxUp('12') + '%');
      for (const [key, count] of rows) {
        const d = doll(key);
        requireOk(!protection(key, w, room, d), '보호된 인형이에요.');
        spend(next.got, key, count);
        requireOk(next.got[key] >= displayed(room, key), '진열 중인 인형은 먼저 회수해 주세요.');
        requireOk(next.got[key] > 0 || cmd.last?.includes(key), '마지막 인형을 확인해 주세요.');
        next.found[key] = true;
        for (let i = 0; i < count; i++) {
          /* 한 마리 분의 재료를 먼저 모은 뒤 12(증가)·08~11(추가)·13(2배)를 적용한다 */
          const got = {};
          const bump = (k, n) => (got[k] = (got[k] || 0) + n);
          for (const [mat, range] of Object.entries(C.recycle[d.stars])) {
            let n =
              mat === 'button'
                ? pick(
                    range.map((weight, j) => [j, weight]),
                    100,
                    rng,
                  )[0]
                : amount(range, rng);
            if (!n) continue;
            const up = fxUp('12');
            if (up) n = Math.max(1, Math.round(n * (1 + up / 100)));
            if (RECYCLE_FX[mat] && fxChance(RECYCLE_FX[mat])) n += 1;
            bump(mat, n);
          }
          const double = fxChance('13');
          for (const [k, n] of Object.entries(got)) add(k, double ? n * 2 : n);
          if (double) fxNotes.push('분해 대성공 · 결과 2배');
        }
      }
    } else if (action === 'cash') {
      spend(w.stock, 'piece', cmd.count);
      add('coins', cmd.count * C.pieceCoins);
    } else if (action === 'trade') {
      const [cost, reward] = C.trades[id];
      requireOk(positive(cmd.count), '교환 수량 오류');
      /* 14 재료 교환 비용 감소 — 횟수만큼 늘린 비용에 한 번에 적용 */
      const need = Object.fromEntries(Object.entries(cost).map(([k, n]) => [k, n * cmd.count]));
      const pay = fx ? fx.reduced(need, '14') : null;
      for (const [k, n] of Object.entries(pay ? pay.cost : need)) spend(w.stock, k, n);
      for (const [k, n] of Object.entries(reward)) add(k, n * cmd.count);
      if (pay && pay.pct) fxNotes.push('교환 비용 -' + pay.pct + '%');
      /* 15 교환 재료 1개 추가 획득 */
      const keys = Object.keys(reward);
      if (keys.length && fxChance('15')) {
        const k = keys[Math.floor(rng() * keys.length)];
        add(k, 1);
        fxNotes.push(C.names[k] + ' 1개 추가');
      }
    } else if (action === 'draw' || action === 'exchange') {
      /* 지금 화면이 보고 있는 뽑기(시즌 또는 상시)만 허용한다 */
      const pick = byId(cmd.season);
      requireOk(
        pick && (pick.kind === 'always' || pick === season),
        '뽑기 종류가 바뀌었어요. 다시 확인해 주세요.',
      );
      if (action === 'draw') {
        const count = cmd.count ?? 1;
        requireOk(count === 1 || count === 10, '뽑기 횟수 오류');
        spend(w.stock, 'gem', pick.cost * count);
        gains.results = [];
        for (let i = 0; i < count; i++) {
          const result = draw(pick, rng);
          gains.results.push(result);
          if (result.plan) receive(result.plan);
          else for (const [k, n] of Object.entries(result)) add(k, n);
          /* 19 별빛 보석 1개 반환 — 뽑기 한 번마다 판정 */
          if (fxChance('19')) {
            add('gem', 1);
            fxNotes.push('별빛 보석 1개 반환');
          }
        }
      } else {
        requireOk(
          C.sets[pick.set].some((x) => x.id === id),
          '이번 뽑기의 도안이 아니에요.',
        );
        /* 18 도안 교환 비용(조각) 감소 */
        const ex = fx ? fx.reduced({ piece: C.exchange[p.rank] }, '18') : null;
        spend(w.stock, 'piece', ex ? ex.cost.piece : C.exchange[p.rank]);
        if (ex && ex.pct) fxNotes.push('도안 교환 비용 -' + ex.pct + '%');
        receive(id);
      }
    } else {
      requireOk(p && item(id), '없는 도안이에요.');
      spend(w.plans, id, 1);
      if (action === 'break') {
        /* 17 도안 분해 보상(도안 조각) 증가 — 1성은 원래 0개라 그대로 둔다 */
        const base = C.pieces[p.rank];
        add('piece', base > 0 && fxUp('17') ? Math.max(1, Math.round(base * (1 + fxUp('17') / 100))) : base);
        if (base > 0 && fxUp('17')) fxNotes.push('도안 분해 보상 +' + fxUp('17') + '%');
      } else if (action === 'craft') {
        requireOk(!room.owned[id] && !w.crafted[id], '이미 보유한 가구예요.');
        /* 16 가구 제작 비용 감소 — 재료별 최소 1개 */
        const cost = fx ? fx.reduced(recipe(p), '16') : null;
        for (const [k, n] of Object.entries(cost ? cost.cost : recipe(p))) spend(w.stock, k, n);
        if (cost && cost.pct) fxNotes.push('제작 비용 -' + cost.pct + '%');
        w.crafted[id] = true;
        gains.furniture = id;
      } else throw Error('잘못된 작업');
    }
    w.revision++;
    /* ✨ 가구 효과 발동 내역 — Object.entries·JSON 에는 보이지 않게(결과 카드 그림 보호) */
    if (fxNotes.length) Object.defineProperty(gains, 'fx', { value: fxNotes, enumerable: false });
    return { next, gains };
  }
  root.WorkshopCore = {
    transact,
    active,
    always,
    byId,
    period,
    inventory,
    recipe,
    entries,
    plans,
    protection,
    displayed,
    draw,
  };
})(globalThis);
