/* =========================================================
   workshop-mine.js — 파코의 공방 「💍 장신구」 탭
   · 제작 | 장착·강화  (네이티브 <select> 없이 알약 탭 + 인형 얼굴 고르기)
   · 저장은 MineGear/MineLink (광산 화면과 같은 곳)
   ========================================================= */
(function(){
  'use strict';

  var D = window.MineData;
  var $ = function(id){ return document.getElementById(id); };
  function game(){ return window.ClawTown && window.ClawTown.game; }
  function Link(){ return window.MineLink; }
  function Gear(){ return window.MineGear; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]; }); }
  function toast(m){ try{ game().toast(m); }catch(e){} }
  function sfx(n){ try{ game().sfx(n); }catch(e){} }
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function dollName(id){
    var d = game() && game().dollById ? game().dollById(id) : null;
    return d ? d.name : id;
  }

  var U = { tab:'make', doll:'' };

  /* ---------- 재료 줄 ---------- */
  function stockHTML(){
    var st = Link() ? Link().stockOf() : [0, 0, 0, 0, 0, 0];
    var icons = ['☁️', '🧵', '🧶', '⛏️', '🌈', '🪙'];
    return '<div class="ws-acc-stock">' + st.map(function(n, i){
      return '<span class="ws-acc-mat" data-i="' + i + '"><i aria-hidden="true">' + icons[i] + '</i>' +
        '<b>' + fmt(n) + '</b><small>' + D.MAT_NAMES[i] + '</small></span>';
    }).join('') + '</div>';
  }

  /* ---------- 제작 탭 ---------- */
  function craftHTML(){
    var gear = Gear();
    var cards = D.ACC.map(function(def, t){
      var v = D.cost(t, -1);
      var can = gear.canPay(v);
      var costText = v.map(function(n, i){ return n ? D.MAT_NAMES[i] + ' ' + n : ''; })
        .filter(Boolean).join(' · ');
      var top = def.scales[5];
      return '<article class="acc-card' + (can ? '' : ' poor') + '">' +
        '<span class="acc-art"><img src="' + def.art + '" alt="" draggable="false" decoding="async"></span>' +
        '<div class="acc-body">' +
          '<b class="acc-name">' + esc(def.name) + '</b>' +
          '<span class="acc-kind ' + (def.kind === 'life' ? 'life' : 'mine') + '">' +
            (def.kind === 'life' ? '생활 효과' : '탐험 효과') + '</span>' +
          '<p class="acc-fx">' + esc(Gear().describe(t, 0)) + ' <em>→</em> ' + esc(Gear().describe(t, 5)) + '</p>' +
          '<p class="acc-cost">' + esc(costText) + '</p>' +
        '</div>' +
        '<button type="button" class="acc-btn" data-acc-craft="' + t + '"' + (can ? '' : ' disabled') + '>제작</button>' +
        '</article>';
    }).join('');
    return '<div class="acc-grid">' + cards + '</div>' +
      '<p class="acc-note">생활 효과는 <b>마이룸 진열대에 놓인 인형</b>이 끼면 켜져요 · 탐험 효과는 탐험대가 끼면 광산 안에서만 적용돼요</p>';
  }

  /* ---------- 장착·강화 탭 ---------- */
  function dollStrip(){
    var shelf = Link().shelf();
    var owned = Link().ownedDolls();
    var ids = shelf.slice();
    owned.forEach(function(d){ if(ids.indexOf(d.id) < 0 && ids.length < 24) ids.push(d.id); });
    if(!ids.length) return '<p class="acc-note">아직 보유한 인형이 없어요 · 인형을 뽑으면 여기에 보여요</p>';
    var active = U.doll && ids.indexOf(U.doll) >= 0 ? U.doll : ids[0];
    U.doll = active;
    return '<div class="acc-dolls" role="listbox" aria-label="장신구를 낄 인형">' + ids.map(function(id){
      var on = id === active;
      var wearing = Gear().itemOfDoll(id);
      var inRoom = shelf.indexOf(id) >= 0;
      return '<button type="button" role="option" aria-selected="' + (on ? 'true' : 'false') + '"' +
        ' class="acc-doll' + (on ? ' on' : '') + (inRoom ? ' inroom' : '') + '" data-acc-doll="' + esc(id) + '">' +
        '<img src="assets/dolls/' + esc(id) + '.png" alt="" draggable="false" decoding="async">' +
        '<span>' + esc(dollName(id)) + '</span>' +
        (wearing ? '<i class="acc-worn" aria-hidden="true">💍</i>' : '') +
        (inRoom ? '<i class="acc-inroom" aria-hidden="true">방</i>' : '') +
        '</button>';
    }).join('') + '</div>';
  }

  function equipHTML(){
    /* 인형 줄을 먼저 그려 U.doll 을 확정한 뒤 장착 버튼을 만든다 */
    var strip = dollStrip();
    var items = Gear().list();
    if(!items.length){
      return strip +
        '<div class="acc-empty"><b>아직 만든 장신구가 없어요</b><small>제작 탭에서 첫 장신구를 만들어 보세요</small></div>';
    }
    var rows = items.slice().sort(function(a, b){ return (b.owner ? 1 : 0) - (a.owner ? 1 : 0) || b.uid - a.uid; })
      .map(function(it){
        var def = D.ACC[it.t];
        var mine = it.owner === U.doll;
        var nextCost = it.lv < 5 ? D.cost(it.t, it.lv) : null;
        var canUp = nextCost ? Gear().canPay(nextCost) : false;
        return '<article class="acc-row' + (mine ? ' on' : '') + '">' +
          '<span class="acc-row-art"><img src="' + def.art + '" alt="" draggable="false" decoding="async"></span>' +
          '<div class="acc-row-body">' +
            '<b>' + esc(def.name) + ' <em>+' + it.lv + '</em>' +
              '<span class="acc-kind ' + (def.kind === 'life' ? 'life' : 'mine') + '">' +
                (def.kind === 'life' ? '생활' : '탐험') + '</span></b>' +
            '<small>' + esc(Gear().describe(it.t, it.lv)) +
              (it.lv < 5 ? ' → ' + esc(Gear().describe(it.t, it.lv + 1)) : ' · 최고 단계') + '</small>' +
            '<small class="acc-owner">' + (it.owner ? esc(dollName(it.owner)) + ' 착용 중' : '미장착') + '</small>' +
            (nextCost ? '<small class="acc-cost">' + esc(nextCost.map(function(n, i){ return n ? D.MAT_NAMES[i] + ' ' + n : ''; }).filter(Boolean).join(' · ')) + '</small>' : '') +
          '</div>' +
          '<div class="acc-row-acts">' +
            (it.lv < 5 ? '<button type="button" class="acc-btn" data-acc-up="' + it.uid + '"' + (canUp ? '' : ' disabled') + '>강화</button>' : '') +
            (it.owner
              ? '<button type="button" class="acc-btn ghost" data-acc-off="' + it.uid + '">해제</button>'
              : '<button type="button" class="acc-btn" data-acc-on="' + it.uid + '"' + (U.doll ? '' : ' disabled') + '>장착</button>') +
            '<button type="button" class="acc-btn ghost" data-acc-break="' + it.uid + '">분해</button>' +
          '</div>' +
        '</article>';
      }).join('');
    return strip + '<div class="acc-rows">' + rows + '</div>';
  }

  /* ---------- 생활 효과 요약 ---------- */
  function lifeHTML(){
    var acc = window.MineAccessories ? window.MineAccessories.totals() : { list: [] };
    if(!acc.list.length) return '';
    return '<div class="acc-life"><b>💍 진열대 생활 효과</b>' +
      acc.list.map(function(x){ return '<span>' + esc(x.text) + '</span>'; }).join('') + '</div>';
  }

  /* ---------- 탭 본문 ---------- */
  function render(){
    var host = $('accPanel');
    if(!host) return;
    host.innerHTML =
      '<div class="ws-acc-top">' + stockHTML() +
        '<button type="button" class="ws-acc-mine" data-go="mine">⛏️ 새싹 광산</button>' +
      '</div>' +
      '<div class="acc-tabs" role="tablist" aria-label="장신구 작업">' +
        '<button type="button" role="tab" aria-selected="' + (U.tab === 'make') + '"' +
          ' class="acc-tab' + (U.tab === 'make' ? ' on' : '') + '" data-acc-tab="make">제작</button>' +
        '<button type="button" role="tab" aria-selected="' + (U.tab === 'equip') + '"' +
          ' class="acc-tab' + (U.tab === 'equip' ? ' on' : '') + '" data-acc-tab="equip">장착 · 강화</button>' +
      '</div>' +
      lifeHTML() +
      '<div class="acc-pane">' + (U.tab === 'make' ? craftHTML() : equipHTML()) + '</div>';
  }

  /* ---------- 이벤트 ---------- */
  document.addEventListener('click', function(e){
    var t = e.target.closest('[data-acc-tab],[data-acc-craft],[data-acc-up],[data-acc-on],[data-acc-off],[data-acc-break],[data-acc-doll]');
    if(!t) return;
    var d = t.dataset;
    if(d.accTab){ U.tab = d.accTab === 'equip' ? 'equip' : 'make'; render(); return; }
    if(d.accDoll){
      U.doll = d.accDoll;
      render();
      return;
    }
    if(d.accCraft != null){
      var tIndex = Number(d.accCraft);
      var res = Gear().craft(tIndex);
      if(res.error){ toast(res.error); return; }
      sfx('gotCommon');
      toast(res.name + ' 제작 완료! 장착·강화 탭에서 인형에게 끼워 주세요');
      U.tab = 'equip';
      render();
      return;
    }
    if(d.accUp){
      var up = Gear().upgrade(Number(d.accUp));
      if(up.error){ toast(up.error); return; }
      sfx('gotCommon');
      toast('강화 완료 · +' + up.lv);
      render();
      return;
    }
    if(d.accOn){
      if(!U.doll){ toast('먼저 인형을 골라 주세요'); return; }
      var on = Gear().equip(Number(d.accOn), U.doll);
      if(on.error){ toast(on.error); return; }
      sfx('ticket');
      toast(dollName(U.doll) + '에게 장신구를 끼웠어요');
      render();
      return;
    }
    if(d.accOff){
      Gear().unequip(Number(d.accOff));
      render();
      return;
    }
    if(d.accBreak){
      var it = Gear().find(Number(d.accBreak));
      if(!it) return;
      if(!window.confirm(D.ACC[it.t].name + ' +' + it.lv + '을 분해할까요?\n재료를 절반 돌려받아요 · 되돌릴 수 없어요')) return;
      var br = Gear().dismantle(it.uid);
      if(br.error){ toast(br.error); return; }
      toast('분해 완료 · ' + br.back);
      render();
      return;
    }
  });

  window.WorkshopMine = {
    render: render,
    open: function(){
      window.__wsStartTab = 'acc';
      if(game() && game().showScreen) game().showScreen('workshop');
    },
    reset: function(){ U.tab = 'make'; U.doll = ''; }
  };
})();
