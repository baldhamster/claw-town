(function () {
  'use strict';
  const C = WorkshopData,
    K = WorkshopCore,
    D = MyRoomData,
    { game, storage } = ClawTown;
  const $ = (id) => document.getElementById(id);
  const bag = () => K.inventory(game.state);
  const item = D.itemById;
  for (const p of K.plans.values()) {
    if (!p.limited) continue;
    const base = item(p.base);
    D.registerItem({
      ...base,
      ...p,
      theme: null,
      price: null,
      limited: true,
      craftOnly: true,
      desc: '공방에서 만든 시즌 가구 · ' + p.name,
    });
  }
  $('pushPrice').textContent = C.prices.theme + '코인';

  // The profile holds both consumed resources and permanent craft receipts.
  // Replay missing room grants after interruption, without charging again.
  function reconcile() {
    const ids = Object.keys(bag().crafted);
    if (ids.length) MyRoom.absorbOwned(ids);
  }
  function commit(cmd) {
    const account = ClawCloud.account;
    const saved = storage.get('profile', null);
    const room = storage.get('myroom', MyRoom.state);
    if (
      cmd.owner !== account?.id ||
      (storage.get('account', null)?.id || null) !== (account?.id || null) ||
      (account && String(account.id) !== storage.get('saveOwner', null)) ||
      (saved &&
        (K.inventory(saved).revision !== bag().revision ||
          saved.coins !== game.state.coins ||
          JSON.stringify(saved.got) !== JSON.stringify(game.state.got)))
    ) {
      throw Error('저장 기록이 바뀌었어요. 새로고침해 주세요.');
    }
    const { next, gains } = K.transact(game.state, room, cmd, {
      now: Date.now(),
      item,
      doll: game.dollById,
    });
    if (!storage.set('profile', next)) throw Error('저장 실패 · 저장 공간을 확인해 주세요.');
    Object.assign(game.state, next);
    if (gains.furniture) reconcile();
    game.refreshWallet();
    return gains;
  }
  const labels = { ...C.names, coins: '코인' };
  const amounts = (obj) =>
    Object.entries(obj)
      .map(([key, n]) => labels[key] + ' ' + n)
      .join(' · ');
  const tabs = ['인형 분해', '재료 교환', '도안 뽑기', '가구 제작', '도안 교환'];
  let tab = 0,
    lastAction = -Infinity,
    period,
    current;
  const button = (action, id, label, disabled = false) =>
    '<button type="button" data-ws="' +
    action +
    '" data-id="' +
    id +
    '" ' +
    (disabled ? 'disabled' : '') +
    '>' +
    label +
    '</button>';
  const row = (title, sub, actions, art = '') =>
    '<article>' +
    art +
    '<div><b>' +
    title +
    '</b><small>' +
    sub +
    '</small></div><footer>' +
    actions +
    '</footer></article>';
  const canPay = (cost) => Object.entries(cost).every(([k, n]) => bag().stock[k] >= n);
  const grade = (n) => (n === 4 ? 'SECRET' : '★'.repeat(n));
  function gift() {
    const host = $('buttonGift');
    if (!host) return;
    const hours = Array.from({ length: 24 / C.gift.hours }, (_, i) => i * C.gift.hours + '시').join(
      ' · ',
    );
    const taken = bag().gift >= K.period(Date.now());
    host.innerHTML =
      '<article class="shop-good featured"><div class="shop-good-body"><b>무료 별빛 단추 ×' +
      C.gift.amount +
      '</b><p class="shop-good-desc">매일 ' +
      hours +
      ' 갱신 (한국 시간)</p></div>' +
      '<button class="shop-good-buy" data-ws="gift" ' +
      (taken ? 'disabled>수령 완료' : '>무료 받기') +
      '</button></article>';
  }
  function seasonCard(s) {
    if (!s) return '<h3>다음 시즌 준비 중</h3><p>보유한 도안은 공방에서 계속 제작할 수 있어요.</p>';
    const group = C.sets[s.set];
    const total = group.filter((x) => MyRoom.state.owned[x.id]).length;
    return (
      '<h3>' +
      s.name +
      '</h3><p>' +
      s.start.slice(0, 10) +
      ' ~ ' +
      s.end.slice(0, 10) +
      ' 0시 전까지 · 한국 시간</p>' +
      '<b>한정 가구 ' +
      total +
      ' / ' +
      group.length +
      '</b>'
    );
  }
  function season() {
    const s = K.active(Date.now());
    const host = $('seasonPanel').querySelector('.season-notice');
    host.innerHTML =
      seasonCard(s) + '<p><button class="btn primary" data-go="workshop">공방으로 가기</button></p>';
  }
  function recycle() {
    const rows = game.dolls
      .filter((d) => game.state.got[d.id] > 0)
      .map((d) => {
        const w = bag(),
          id = d.id,
          qty = game.state.got[id];
        const shown = K.displayed(MyRoom.state, id);
        const reason = K.protection(id, w, MyRoom.state, d) || (shown >= qty ? '진열 중' : '');
        const select = reason
          ? ''
          : '<input type="number" aria-label="' +
            d.name +
            ' 분해 수량" data-qty="' +
            id +
            '" min="0" max="' +
            (qty - shown) +
            '" value="0">';
        return row(
          d.name,
          grade(d.stars) + ' · 보유 ' + qty + ' ' + (shown ? '진열 ' + shown + ' ' : '') + reason,
          select + (d.source === 'wish' ? '' : button('lock', id, w.locked[id] ? '잠금 해제' : '잠금')),
          '<span data-doll="' + id + '"></span>',
        );
      });
    return (
      '<p>수량을 입력해 한 번에 분해하세요. 단짝과 잠긴 인형, 분수 보상은 제외돼요.</p>' +
      '<details><summary>등급별 분해 보상</summary>' +
      Object.entries(C.recycle)
        .map(
          ([rank, r]) =>
            '<p>' +
            grade(+rank) +
            ' · ' +
            Object.entries(r)
              .map(
                ([key, v]) =>
                  labels[key] +
                  ' ' +
                  (key === 'button' ? v.map((n, i) => i + '개 ' + n + '%').join(', ') : v.join('~')),
              )
              .join(' / ') +
            '</p>',
        )
        .join('') +
      '</details>' +
      (rows.length
        ? rows.join('') + '<div class="ws-bar">' + button('recycle', '', '선택 인형 분해') + '</div>'
        : '<p>아직 보유한 인형이 없어요.</p>')
    );
  }
  function updateCash() {
    const input = $('wsCount'),
      n = input.valueAsNumber;
    const valid = Number.isSafeInteger(n) && n > 0 && n <= bag().stock.piece;
    $('wsPreview').textContent = valid
      ? '조각 ' + n + '개 소모 → ' + n * C.pieceCoins + '코인 획득'
      : '보유 수량 안에서 입력해 주세요.';
    $('bench').querySelector('[data-ws=cash]').disabled = !valid;
    return valid;
  }
  function trades() {
    const max = bag().stock.piece || 0;
    return (
      C.trades
        .map(([cost, out], id) =>
          row(
            amounts(out),
            amounts(cost) + ' 필요',
            '<input type="number" aria-label="교환 횟수" min="1" value="1">' +
              button('trade', id, '교환', !canPay(cost)),
          ),
        )
        .join('') +
      row(
        '조각 1개당 ' + C.pieceCoins + '코인',
        '<output id="wsPreview" aria-live="polite"></output>',
        '<input id="wsCount" type="number" aria-label="교환할 도안 조각" min="1" max="' +
          max +
          '" value="' +
          Math.min(1, max) +
          '"><button type="button" id="wsMax">최대</button>' +
          button('cash', '', '코인 교환', true),
      )
    );
  }
  function draw(s) {
    if (!s) return seasonCard(s);
    const rates = K.entries(s).map(([kind, weight, n]) => {
      const rate = weight / 10;
      if (kind === 'limited') {
        const list = C.sets[s.set].filter((x) => x.rank === n);
        return (
          '<p><b>' +
          grade(n) +
          ' 도안 · ' +
          rate +
          '%</b><br>각 ' +
          Number((rate / list.length).toFixed(4)) +
          '% · ' +
          list.map((x) => item(x.id).name).join(', ') +
          '</p>'
        );
      }
      if (n) return '<p>' + labels[kind] + ' ' + n + ' · ' + rate + '%</p>';
      return (
        '<p><b>' +
        labels[kind] +
        ' · ' +
        rate +
        '%</b><br>당첨 후 수량 확률 · ' +
        s.materials[kind].map((qty, i) => qty + '개 ' + s.amountWeights[i] + '%').join(' / ') +
        '</p>'
      );
    });
    return (
      '<div class="ws-season">' +
      seasonCard(s) +
      '<p>보석으로 도안, 제작 재료, 코인 또는 조각을 얻어요.</p>' +
      button('draw', '', '별빛 보석 ' + s.cost + '개로 뽑기', !canPay({ gem: s.cost })) +
      '</div>' +
      '<details open><summary>전체 당첨 확률</summary>' +
      rates.join('') +
      '</details>'
    );
  }
  function catalog(s, exchange) {
    if (exchange && !s) return seasonCard(s);
    const w = bag();
    const ids = exchange
      ? C.sets[s.set].map((p) => p.id)
      : Object.keys(w.plans).filter((id) => w.plans[id] > 0 && K.plans.has(id));
    return (
      ids
        .map((id) => {
          const p = K.plans.get(id),
            it = item(id),
            cost = K.recipe(p),
            owned = MyRoom.state.owned[id] || w.crafted[id];
          const pieces = C.exchange[p.rank];
          const title = grade(p.rank) + ' ' + it.name;
          const sub =
            '도안 ' +
            (w.plans[id] || 0) +
            '장' +
            (owned ? ' · 가구 보유' : '') +
            '<br>' +
            (exchange
              ? '한정 조각 ' + pieces + '개'
              : '보유 / 필요<br>' +
                Object.entries(cost)
                  .map(([k, n]) => labels[k] + ' ' + (w.stock[k] || 0) + ' / ' + n)
                  .join(' · '));
          const actions = exchange
            ? button('exchange', id, '도안 교환', !canPay({ piece: pieces }))
            : button(
                'craft',
                id,
                owned ? '보유 중' : canPay(cost) ? '제작' : '재료 부족',
                !!owned || !canPay(cost),
              ) + button('break', id, '조각 ' + C.pieces[p.rank] + '개로 분해');
          return row(title, sub, actions, '<img src="' + it.img + '" alt="">');
        })
        .join('') || '<p>보유한 도안이 없어요. 재료 교환에서 별빛 보석을 모아 도안을 뽑아 보세요.</p>'
    );
  }
  function render() {
    const s = K.active(Date.now()),
      w = bag(),
      host = $('bench');
    host.dataset.season = s?.id || '';
    host.dataset.revision = w.revision;
    host.innerHTML =
      '<div class="ws-stock">' +
      Object.entries(C.names)
        .map(([key, name]) => '<span>' + name + ' <b>' + (w.stock[key] || 0) + '</b></span>')
        .join('') +
      '</div>' +
      '<nav>' +
      tabs.map((name, i) => button('tab', i, name)).join('') +
      '</nav>' +
      [recycle, trades, draw, catalog, (season) => catalog(season, true)][tab](s);
    if ($('wsCount')) {
      $('wsCount').oninput = updateCash;
      $('wsMax').onclick = () => {
        $('wsCount').value = bag().stock.piece || 0;
        updateCash();
      };
      updateCash();
    }
    host.querySelectorAll('nav button')[tab].setAttribute('aria-pressed', 'true');
    host.querySelectorAll('[data-doll]').forEach((el) => el.append(game.makeThumb(el.dataset.doll, 80)));
  }
  function command(btn) {
    const { ws: action, id } = btn.dataset;
    const cmd = {
      action,
      id,
      owner: ClawCloud.account?.id,
      revision: action === 'gift' ? bag().revision : +$('bench').dataset.revision,
      season: $('bench').dataset.season,
    };
    if (action === 'cash') {
      if (!updateCash() || !confirm($('wsPreview').textContent + ' · 교환할까요?')) return;
      cmd.count = $('wsCount').valueAsNumber;
    }
    if (action === 'trade') cmd.count = btn.parentNode.querySelector('input').valueAsNumber;
    if (action === 'recycle') {
      cmd.selection = {};
      cmd.last = [];
      $('bench')
        .querySelectorAll('[data-qty]')
        .forEach((el) => {
          const n = el.valueAsNumber,
            key = el.dataset.qty;
          if (!el.checkValidity() || !Number.isInteger(n)) throw Error('분해 수량을 확인해 주세요.');
          if (n) cmd.selection[key] = n;
          if (n === game.state.got[key]) cmd.last.push(key);
        });
      const count = Object.values(cmd.selection).reduce((a, b) => a + b, 0);
      if (!count) throw Error('분해할 수량을 입력해 주세요.');
      const last = cmd.last.map((key) => game.dollById(key).name);
      if (
        !confirm(
          (last.length ? '마지막 인형 포함 · ' + last.join(', ') + '\n' : '') +
            count +
            '개를 분해할까요? 복구할 수 없어요.',
        )
      )
        return;
    }
    if (
      ['break', 'exchange', 'craft'].includes(action) &&
      !confirm(item(id).name + ' 도안 · ' + btn.textContent + ' 진행할까요?')
    )
      return;
    return cmd;
  }
  document.addEventListener('click', async (e) => {
    const btn = e.target.closest('[data-ws]');
    if (!btn || btn.disabled || !btn.isConnected) return;
    if (btn.dataset.ws === 'tab') {
      tab = +btn.dataset.id;
      render();
      return;
    }
    if (performance.now() - lastAction < 400) return;
    try {
      const cmd = command(btn);
      if (!cmd) return;
      lastAction = performance.now();
      btn.disabled = true;
      const run = () => commit(cmd);
      const gains = navigator.locks ? await navigator.locks.request('claw-workshop', run) : run();
      const name = gains.plan || gains.furniture;
      const message = name
        ? item(name).name + (gains.plan ? ' 도안 획득!' : ' 제작 완료!')
        : amounts(gains) || '잠금을 변경했어요.';
      if (cmd.action === 'recycle' || cmd.action === 'craft' || cmd.action === 'draw') {
        game.openModal(
          '<h2>파코의 공방</h2><p>' +
            message +
            '</p><button class="btn primary" id="wsDone">확인</button>',
        );
        $('wsDone').onclick = game.closeModal;
      } else game.toast(message);
      if (cmd.action === 'gift') gift();
      else render();
      season();
    } catch (err) {
      btn.disabled = false;
      game.toast(err.message);
    }
  });
  document.addEventListener('claw:screen', (e) => {
    if (e.detail.name === 'workshop') render();
    if (e.detail.name === 'events') season();
  });
  function tick() {
    const now = Date.now(),
      s = K.active(now);
    if (period !== K.period(now)) {
      period = K.period(now);
      gift();
    }
    if (current !== s) {
      current = s;
      season();
      if ($('screen-workshop').classList.contains('active')) render();
    }
  }
  window.Workshop = { gift };
  ClawCloud.onChange(() => {
    reconcile();
    gift();
    season();
    if ($('screen-workshop').classList.contains('active')) render();
  });
  document.addEventListener('DOMContentLoaded', () => {
    reconcile();
    tick();
    setInterval(tick, 10000);
  });
})();
