/* =========================================================
   mine.js — ⛏️ 새싹 광산 화면 (지하 6지역 · 7×8 블록 보드)
   · 재화: 몽글솜·실타래·자투리 원단·일반 원석·무지개 원석·코인 (MineLink)
   · 장신구: MineGear (공방 장신구 탭과 같은 저장소)
   · 진행 중 탐험은 이 기기(localStorage)에만 체크포인트한다.
   ========================================================= */
(function(){
  'use strict';

  var D = window.MineData;
  var $ = function(id){ return document.getElementById(id); };
  /* 시작 에너지 — 첫 판은 장신구 없이 15~20m에서 아쉽게 끝나고, 사파이어 목걸이로 기록을 넓혀 간다 */
  var START_ENERGY = 30;
  function game(){ return window.ClawTown && window.ClawTown.game; }
  function Link(){ return window.MineLink; }
  function Gear(){ return window.MineGear; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){
    return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' })[c]; }); }
  function sfx(n){ try{ if(game() && game().sfx) game().sfx(n); }catch(e){} }
  function toast(m){ try{ if(game() && game().toast) game().toast(m); }catch(e){} }
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  /* ---------------- 손맛 — 타격음·진동·흔들림·파편·플로팅 텍스트 ---------------- */
  var FX = { reduce:false };
  try{ FX.reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){}
  /* 칸 종류(0~16)별 타격음과 진동 길이(ms) */
  var DIG_SFX = { 0:'digDirt', 1:'digStone', 2:'digRock', 3:'digGem', 4:'digHeal', 5:'digBomb',
    7:'digChest', 8:'digHeal', 9:'digRainbow', 10:'digDirt', 11:'digStone', 12:'digRock',
    13:'digBoost', 14:'digRelic', 15:'digHeal', 16:'digBoost' };
  var DIG_BUZZ = { 0:10, 1:18, 2:19, 3:28, 4:12, 5:32, 7:22, 8:14, 9:34, 10:10, 11:16, 12:26, 13:20, 14:32, 15:16, 16:20 };
  function buzz(p){ try{ if(!FX.reduce && typeof navigator.vibrate === 'function') navigator.vibrate(p); }catch(e){} }
  function shake(kind){
    if(FX.reduce) return;
    var wrap = document.querySelector('#screen-mine .mn-board-wrap');
    if(!wrap) return;
    var cls = kind === 'strong' ? 'mn-shake-strong' : kind === 'mid' ? 'mn-shake-mid' : 'mn-shake-soft';
    wrap.classList.remove('mn-shake-soft', 'mn-shake-mid', 'mn-shake-strong');
    void wrap.offsetWidth;
    wrap.classList.add(cls);
    setTimeout(function(){ wrap.classList.remove(cls); }, 320);
  }
  function cellAt(i, j){
    var b = $('mnBoard');
    return b ? b.querySelector('.mn-cell[data-i="' + i + '"][data-j="' + j + '"]') : null;
  }
  /* 오버레이(#mnFx)는 보드 바깥에 있어 draw()가 판을 갈아도 끊기지 않는다 */
  function fxPoint(cell){
    var fx = $('mnFx');
    if(!fx || !cell) return null;
    var f = fx.getBoundingClientRect(), r = cell.getBoundingClientRect();
    if(!r.width && !r.height) return null;
    return { fx:fx, x:r.left - f.left + r.width / 2, y:r.top - f.top + r.height / 2, size:r.width };
  }
  function floatText(pt, text, cls, lane){
    if(!pt || !text) return;
    var el = document.createElement('span');
    el.className = 'mn-float' + (cls ? ' ' + cls : '');
    el.textContent = text;
    el.style.left = pt.x + 'px';
    el.style.top = (pt.y - 12 - (lane || 0) * 24) + 'px';
    el.style.animationDelay = ((lane || 0) * 70) + 'ms';
    pt.fx.appendChild(el);
    setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 1400);
  }
  function sparks(pt, color, n){
    if(!pt || FX.reduce) return;
    var fx = pt.fx;
    if(fx.childElementCount > 44) return;   /* 연타해도 DOM이 쌓이지 않게 */
    for(var i = 0; i < n; i++){
      var s = document.createElement('i');
      var ang = (Math.PI * 2 * i) / n + Math.random() * 0.7;
      var dist = pt.size * (0.34 + Math.random() * 0.6);
      var size = 3 + Math.random() * 3.4;
      s.className = 'mn-spark';
      s.style.left = pt.x + 'px';
      s.style.top = pt.y + 'px';
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.background = color || '#fff3cf';
      s.style.setProperty('--dx', (Math.cos(ang) * dist).toFixed(1) + 'px');
      s.style.setProperty('--dy', (Math.sin(ang) * dist - pt.size * 0.18).toFixed(1) + 'px');
      fx.appendChild(s);
      (function(node){ setTimeout(function(){ if(node.parentNode) node.parentNode.removeChild(node); }, 780); })(s);
    }
  }
  function hitCell(i, j){
    var c = cellAt(i, j);
    if(!c || FX.reduce) return;
    c.classList.remove('hit');
    void c.offsetWidth;
    c.classList.add('hit');
    setTimeout(function(){ c.classList.remove('hit'); }, 340);
  }
  /* 한 칸 캔 직후의 피드백 — 소리는 항상, 그림은 info.silent 일 때 생략 */
  function hitFx(info){
    if(!info) return;
    var t = info.t;
    if(t === 6 && !info.blast){                 /* 이미 캔 빈칸으로 이동 */
      sfx('tap');
      return;
    }
    var kind = info.blast ? 'strong'
      : (t === 2 || t === 5 || t === 9 || t === 12 || t === 14) ? 'strong'
        : (t === 1 || t === 3 || t === 7 || t === 11) ? 'mid' : 'soft';
    sfx(info.blast ? 'digBomb' : (DIG_SFX[t] || 'digDirt'));
    buzz(info.blast ? 32 : (DIG_BUZZ[t] || 12));
    if(info.silent) return;                     /* 정산 팝업이 덮는 순간엔 소리만 */
    shake(kind);
    hitCell(info.i, info.j);
    var pt = fxPoint(cellAt(info.i, info.j));
    if(!pt) return;
    sparks(pt, (D.TILES[t] && D.TILES[t].color) || '#c68660', kind === 'strong' ? 9 : kind === 'mid' ? 7 : 5);
    var lane = 0;
    if(info.gain > 0) floatText(pt, '+' + '⚡' + info.gain, 'gain', lane++);
    if(info.cost > 0) floatText(pt, '-' + '⚡' + info.cost, 'cost', lane++);
    if(info.loot > 0) floatText(pt, '+' + '💎' + info.loot, 'gem', lane++);
    if(info.rare > 0) floatText(pt, '+' + '🌈' + info.rare, 'rare', lane++);
    if(info.relic > 0) floatText(pt, '+' + '🏺' + info.relic, 'relic', lane++);
  }

  /* ---------------- 상태 ---------------- */
  var S = {
    seed:0, x:3, y:0, energy: START_ENERGY, cap: START_ENERGY, deep:0, loot:0, steps:0,
    grid:new Map(), trail:{}, discount:new Set(), perks:new Array(9).fill(0), gate:25, limit:12,
    charge:new Array(12).fill(0), rare:0, relic:0, shield:0, lives:0, used:false, armed:false,
    over:true, settling:false, waiting:false, practice:false,
    active:[], team:[], bonus:[], historyList:[], currentRun:'', record:0,
    milestonePaid:false, fresh:true, summary:null,
    pCut:{}
  };
  var U = { party:[], filter:'all', search:'', ready:false };
  var BAG = null;
  function bag(){ if(!BAG) BAG = Link().read(); return BAG; }
  function refreshBag(){ BAG = null; }

  function runKey(){
    var acc = window.ClawCloud && window.ClawCloud.account;
    return 'claw.mine.run.v7:' + (acc ? acc.id : 'guest');
  }

  /* ---------------- 인형 · 재능 ---------------- */
  function talentOf(id){ return D.talentOf(id); }
  function dollName(id){
    var d = game() && game().dollById ? game().dollById(id) : null;
    return d ? d.name : id;
  }
  function dollStars(id){
    var d = game() && game().dollById ? game().dollById(id) : null;
    return d ? (d.stars || 0) : 0;
  }
  function ownedMap(){
    var got = (game() && game().state && game().state.got) || {};
    return got;
  }
  /* 고를 수 있는 인형 — 보유 인형 먼저, 재능 3종이 안 되면 체험 인형으로 채운다 */
  function available(){
    var got = ownedMap();
    var list = [], seen = {};
    Object.keys(got).forEach(function(id){
      if(got[id] > 0 && !seen[id]){
        seen[id] = true;
        list.push({ id:id, name:dollName(id), stars:dollStars(id), talent:talentOf(id), owned:true });
      }
    });
    list.sort(function(a, b){ return (b.stars - a.stars) || a.name.localeCompare(b.name, 'ko'); });
    var talents = {};
    list.forEach(function(d){ talents[d.talent] = true; });
    if(Object.keys(talents).length < 3){
      var ids = Object.keys(D.TALENT_OF);
      ids.forEach(function(id){
        if(Object.keys(talents).length >= 3 || seen[id]) return;
        var t = talentOf(id);
        if(talents[t]) return;
        talents[t] = true;
        seen[id] = true;
        list.push({ id:id, name:dollName(id), stars:dollStars(id), talent:t, owned:false });
      });
    }
    return list;
  }
  function autoParty(){
    var list = available(), picked = [], used = {};
    var got = ownedMap();
    for(var i = 0; i < list.length && picked.length < 3; i++){
      var d = list[i];
      if(used[d.talent]) continue;
      /* 체험 인형보다 실제 보유 인형을 먼저 */
      if(!d.owned && picked.length + (list.length - i) > 3 && !got[d.id]) {
        /* 뒤에 보유 인형이 남아 있으면 건너뛴다 */
        var later = list.slice(i + 1).some(function(x){ return x.owned && !used[x.talent]; });
        if(later) continue;
      }
      used[d.talent] = true;
      picked.push(d.id);
    }
    /* 재능이 모자라면 남은 인형으로 채운다 */
    for(var j = 0; j < list.length && picked.length < 3; j++){
      if(picked.indexOf(list[j].id) < 0) picked.push(list[j].id);
    }
    return picked;
  }
  function equipped(dollId){
    var items = bag().items || [];
    for(var i = 0; i < items.length; i++) if(items[i].owner === dollId) return items[i];
    return null;
  }
  function sum(ids){
    var totals = new Array(10).fill(0), seen = {};
    ids.forEach(function(id){
      if(seen[id]) return;
      seen[id] = true;
      var a = equipped(id);
      if(a && D.ACC[a.t]) totals[a.t] += D.ACC[a.t].scales[a.lv] || 0;
    });
    return totals;
  }
  function talentIcon(k){ return D.TALENTS[k] ? D.TALENTS[k].icon : ''; }
  /* ---------------- 장신구 표시 ----------------
     탐험대 인형이 낀 장신구를 이름·강화·효과까지 짧게 보여 준다.
     · 탐험용(kind 'mine')은 초록, 생활용(kind 'life')은 분홍으로 구분.
     · 긴 목록용으로 🔍 태그(짧은 효과)도 같이 제공한다. */
  var ACC_BADGE = ['알바', '정원', '판매', '2배', '교환', '환급', '시작', '충전', '원석', '버섯'];
  /* 좁은 카드·슬롯용 짧은 이름 (긴 목록인 안내 모달에서는 전체 이름) */
  var ACC_SHORT = ['루비', '에메랄드', '황수정', '진주', '오팔', '분홍수정', '사파이어', '자수정', '다이아몬드', '월장석'];
  function accOf(id){
    var a = equipped(id);
    if(!a || !D.ACC[a.t]) return null;
    var def = D.ACC[a.t];
    var lv = Math.max(0, Math.min(5, a.lv | 0));
    var minus = /[−-]\s*$/.test(def.label);            /* '본인 충전 −' 처럼 부호가 붙은 라벨 */
    return {
      t:a.t, def:def, lv:lv, mine:def.kind === 'mine', unit:def.unit || '', value:def.scales[lv],
      label:minus ? def.label.replace(/\s*[−-]\s*$/, '') : def.label,
      sign:minus ? '−' : '+',
      badge:ACC_BADGE[a.t] || def.label
    };
  }
  /* 카드·슬롯·안내 — 💍 이름+강화 · 효과 (short 면 좁은 카드용 짧은 이름·효과) */
  function accTag(id, cls, short, noDot){
    var a = accOf(id);
    if(!a) return '';
    var name = short ? (ACC_SHORT[a.t] || a.def.name) : a.def.name;
    var label = short ? a.badge : a.label;
    return '<span class="mn-acc ' + (a.mine ? 'mine' : 'life') + (cls ? ' ' + cls : '') + '">' +
      '<i aria-hidden="true">💍</i><b>' + esc(name) + '</b><u>+' + a.lv + '</u>' +
      (noDot ? '' : '<span class="mn-acc-dot" aria-hidden="true">·</span>') +
      '<span class="mn-acc-fx"><em>' + esc(label) + '</em><i>' + a.sign + a.value + esc(a.unit) + '</i></span></span>';
  }
  /* 재능 버튼용 짧은 배지 — 💍 시작+5 */
  function accBadge(id){
    var a = accOf(id);
    if(!a) return '';
    return '<span class="mn-acc-badge ' + (a.mine ? 'mine' : 'life') + '" title="' +
      esc(a.def.name) + ' +' + a.lv + ' · ' + esc(a.label) + ' ' + a.sign + a.value + esc(a.unit) + '">' +
      '<i aria-hidden="true">💍</i><em>' + esc(a.badge) + '</em><b>' + a.sign + a.value + esc(a.unit) + '</b></span>';
  }
  function portrait(id, cls){
    return '<img class="' + (cls || 'mn-face') + '" src="assets/dolls/' + esc(id) + '.png" alt="" draggable="false" decoding="async">';
  }

  /* ---------------- 재능 컷인 (스킬 컷인 연출) ----------------
     재능이 발동할 때 화면을 가로지르는 컷인을 띄운다.
     · 액티브: 0.7초 뒤 자동으로 걷히고, 그 순간(또는 탭해서 스킵한 순간)에 효과(apply)가 적용된다.
     · 패시브: 매 칸마다 뜨면 연타를 막으니 한 판에 재능별 처음 발동 1회만, 짧게(0.52초) 띄운다(passiveCut).
     · 겹쳐 눌러도 하나만 뜨고, 화면을 떠나면 조용히 걷힌다(효과는 적용하지 않음). */
  var CUT = { el:null, timer:0, apply:null };
  var CUT_MS = 700;
  var CUT_PASSIVE_MS = 520;
  var CUT_COL = [
    [255, 106, 61], [61, 218, 151], [247, 201, 72], [255, 119, 169], [51, 214, 230], [143, 124, 245],
    [240, 145, 58], [90, 169, 247], [107, 139, 255], [255, 176, 58], [47, 201, 166], [185, 140, 255]
  ];
  var CUT_COL2 = [
    [255, 209, 102], [216, 255, 233], [255, 243, 196], [255, 214, 230], [214, 251, 255], [228, 220, 255],
    [255, 226, 194], [219, 234, 255], [224, 232, 255], [255, 240, 207], [214, 255, 246], [240, 228, 255]
  ];
  /* 재능별 짧은 한마디 — 컷인 배너에 이름과 함께 뜬다 */
  var CUT_LINE = ['전부 부숴 버려!', '기운을 채워 줄게', '오늘은 운이 좋아', '아직 끝이 아니야!',
    '어디든 한 걸음에', '잠깐, 돌아가자', '아직 쓰러지지 않아', '내가 지켜 줄게',
    '길은 이미 보인다', '냄새가 나는데?', '다 보석이 된다!', '별이 말해 줬어'];
  /* 편성 3칸·인형 카드에 재능 이름 밑으로 붙는 한 줄 핵심 태그 (자세한 설명은 D.TALENTS[k].desc) */
  var TALENT_TAG = ['주변 8칸 무료', '에너지 +8', '보석 2배', '부활 1회', '5칸 이동', '3층 복귀',
    '저에너지 −1', '무료 3회', '한 열 −2', '상자 발견', '주변 변환', '무지개 23%'];

  function cutinClear(){
    if(CUT.timer){ clearTimeout(CUT.timer); CUT.timer = 0; }
    var el = CUT.el;
    CUT.el = null; CUT.apply = null;
    if(el && el.parentNode) el.parentNode.removeChild(el);
  }
  /* 화면을 떠날 때 — 컷인만 걷고 효과는 적용하지 않는다 */
  function cutinDrop(){ cutinClear(); }
  /* 컷인을 걷고(자동 종료·탭 스킵) 그 순간 효과를 적용한다 */
  function cutinEnd(){
    if(CUT.timer){ clearTimeout(CUT.timer); CUT.timer = 0; }
    var el = CUT.el, apply = CUT.apply;
    CUT.el = null; CUT.apply = null;
    if(el && el.parentNode){
      el.classList.add('out');
      setTimeout(function(){ if(el.parentNode) el.parentNode.removeChild(el); }, 200);
    }
    if(apply){ try{ apply(); }catch(e){} }
  }
  function cutin(k, dollId, apply, opts){
    opts = opts || {};
    var passive = !!opts.passive;
    if(!dollId && S.active.length) dollId = S.active[0];
    var frame = document.querySelector('#screen-mine .mn-frame');
    if(!frame){ if(apply) apply(); return; }
    cutinClear();                              /* 겹쳐 눌러도 컷인은 하나만 */
    k = (k >= 0 && k < D.TALENTS.length) ? k : 0;
    var tal = D.TALENTS[k];
    var el = document.createElement('div');
    el.className = 'mn-cutin' + (passive ? ' passive' : '');
    el.setAttribute('aria-hidden', 'true');
    el.style.setProperty('--c1', CUT_COL[k].join(','));
    el.style.setProperty('--c2', CUT_COL2[k].join(','));
    el.innerHTML =
      '<span class="mn-cutin-lines"></span><span class="mn-cutin-flash"></span>' +
      '<span class="mn-cutin-burst"></span><span class="mn-cutin-ring"></span>' +
      '<div class="mn-cutin-band">' +
        '<figure class="mn-cutin-art"><img src="assets/dolls/' + esc(dollId) + '.png" alt="" draggable="false" decoding="async"></figure>' +
        '<div class="mn-cutin-txt"><small>' + (passive ? '패시브 발동' : '재능 발동') + '</small>' +
          '<span class="mn-cutin-name"><b>' + esc(tal.name) + '</b><i>!</i></span>' +
          '<u>' + esc(CUT_LINE[k]) + '</u>' +
          '<em>' + esc(tal.desc) + '</em>' +
        '</div>' +
      '</div>' +
      '<span class="mn-cutin-skip">탭해서 건너뛰기</span>';
    frame.appendChild(el);
    el.addEventListener('click', function(e){ e.preventDefault(); e.stopPropagation(); cutinEnd(); });
    CUT.el = el; CUT.apply = apply || null;
    sfx('skillCut', { k:k });
    buzz(passive ? 14 : [10, 22, 8]);
    CUT.timer = setTimeout(cutinEnd, passive ? CUT_PASSIVE_MS : CUT_MS);
    return true;
  }

  /* 패시브 재능 — 한 판에 재능별 처음 실제로 터진 순간에만 컷인 한 번.
     효과는 이미 적용된 뒤라 apply 없이 연출만 얹고, 다른 컷인이 떠 있으면 다음 발동에 양보한다. */
  function passiveCut(k){
    if(!S.active.length || S.over || S.settling || S.waiting) return false;
    if(S.team.indexOf(k) < 0 || S.pCut[k]) return false;
    if(CUT.el) return false;
    if(!document.querySelector('#screen-mine .mn-frame')) return false;   /* 광산 화면 밖이면 건너뛴다 */
    S.pCut[k] = 1;
    return cutin(k, S.active[S.team.indexOf(k)], null, { passive:true });
  }

  /* ---------------- 지형 생성 (시드 고정) ---------------- */
  function zone(j){ return Math.min(5, Math.floor(j / 50)); }
  function roll(i, j, salt){
    salt = salt || 0;
    var n = S.seed ^ Math.imul(i + 11, 73856093) ^ Math.imul(j + 37, 19349663) ^ Math.imul(salt + 17, 83492791);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    n = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }
  function depthCost(j){ return Math.min(4, Math.max(0, Math.floor((j - 50) / 100))); }
  var POOLS = [
    [8, 7, 10, 13, 14, 15, 16],
    [4, 8, 8, 10, 13, 16],
    [11, 11, 3, 9, 8, 13],
    [7, 7, 14, 14, 16, 10],
    [12, 12, 12, 9, 13, 16],
    [9, 9, 15, 14, 16, 10]
  ];
  function row(j){
    if(!S.grid.has(j)){
      var n = S.seed ^ Math.imul(j + 1, 2654435761);
      var r = function(){ n = (Math.imul(1664525, n) + 1013904223) >>> 0; return n / 4294967296; };
      var a = [];
      for(var c = 0; c < 7; c++){
        var q = r();
        a.push(q < 0.38 ? 0 : q < 0.58 ? 1 : q < 0.71 ? 2 : q < 0.84 ? 3 : q < 0.87 ? 4 : q < 0.90 ? 5 : 6);
      }
      if(j === 0) a = [6, 6, 6, 6, 6, 6, 6];
      if(j === 1) a = [0, 1, 3, 0, 1, 4, 2];
      if(j === 3) a[3] = 5;
      if(j >= 4){
        a = a.map(function(t, i){
          var z = zone(j), q2 = roll(i, j, 1), pool = POOLS[z];
          if(q2 < 0.065) return pool[Math.floor(roll(i, j, 2) * pool.length)];
          if(z >= 2 && q2 < 0.09) return 2;
          if((t === 1 && S.team.indexOf(9) >= 0 && roll(i, j, 3) < 0.24) || (S.perks[7] && q2 > 0.97)) return 7;
          if(t === 3 && roll(i, j, 4) < (S.team.indexOf(11) >= 0 ? 0.23 : 0.12)) return 9;
          return t;
        });
      }
      S.grid.set(j, a);
    }
    return S.grid.get(j);
  }
  function price(i, j, from){
    if(from === undefined) from = S.y;
    if((S.armed !== 4 || i === S.x) && j === from + 1 && j <= S.deep && S.team.indexOf(5) >= 0) return 0;
    var t = row(j)[i], c = D.TILES[t].cost;
    if(!c || S.shield) return 0;
    if(S.discount.has(j * 7 + i)) c = Math.max(0, c - 2);
    if(!c) return 0;
    var minus = (t === 2 ? S.perks[0] : 0) + ((S.team.indexOf(6) >= 0 && S.energy <= S.cap / 4) ? 1 : 0);
    var depth = (t === 3 && S.discount.has(j * 7 + i)) ? 0 : depthCost(j);
    return Math.max(1, c - minus) + depth;
  }
  function need(k){
    return Math.max(k === 1 || k === 7 ? 8 : 3,
      S.limit + (k === 4 ? 4 : 0) - ((S.bonus[7] && S.bonus[7][k]) || 0));
  }

  /* ---------------- 화면 그리기 ---------------- */
  function paintChrome(){
    var z = zone(S.y), reg = D.REGIONS[z];
    /* css/mine.css 안에서 var() 를 쓰므로 경로는 그 파일 기준(../assets)으로 건넨다 */
    var photo = 'url("../' + reg.bg + '")';
    $('screen-mine').style.setProperty('--mn-photo', photo);
    $('screen-mine').style.setProperty('--mn-board', reg.shade);
    $('mnZone').textContent = reg.name;
    $('mnZoneSub').textContent = z === 5 ? '지하 최심부'
      : '지하 ' + (z + 1) + '지역 · ' + z * 50 + '~' + (z * 50 + 49) + 'm';
    $('mnDepth').textContent = S.y + ' m';
    $('mnPower').textContent = S.energy + ' / ' + S.cap;
    $('mnLoot').textContent = S.loot;
    $('mnRare').textContent = S.rare;
    $('mnBest').textContent = '최고 ' + S.record + ' m';
    var bar = $('mnBar');
    bar.max = S.cap; bar.value = Math.max(0, S.energy);
    $('mnNext').textContent = '쉼터 ' + S.gate + 'm · ' +
      (z < 5 ? '다음 지역 ' + ((z + 1) * 50 - S.y) + 'm' : '최심부') +
      (depthCost(S.y) ? ' · 비용 +' + depthCost(S.y) : '') +
      (S.shield ? ' · 🛡️' + S.shield : '');
  }

  function paintBoard(){
    var board = $('mnBoard');
    if(!board) return;
    var top = Math.max(0, S.y - (S.armed === 5 ? 3 : 2));
    var html = '';
    for(var j = top; j < top + 8; j++){
      for(var i = 0; i < 7; i++){
        var t = row(j)[i], def = D.TILES[t];
        var d = Math.abs(i - S.x) + Math.abs(j - S.y);
        var c = price(i, j);
        if(S.armed === true || S.armed === 5) c = 0;
        var ok = target(i, j);
        var sealed = j < S.y && S.armed !== 5;
        var cls = sealed ? 'sealed' : !d ? 'here' : ok ? 'near' : (t === 6 ? 'open' : 'far');
        var inner;
        if(ok && S.armed === 5) inner = '<span class="mn-face" aria-hidden="true">⏪</span>';
        else if(!d) inner = S.active[0] ? portrait(S.active[0], 'mn-face') : '';
        else if(t === 6) inner = '';
        else inner = '<img class="mn-tile" src="' + def.art + '" alt="" draggable="false" decoding="async">' +
          (c ? '<i>' + c + '</i>' : '');
        var label = sealed ? '지나온 층' : (i + 1) + '열 · ' + def.name + (c ? ' · 에너지 ' + c : '');
        html += '<button type="button" class="mn-cell ' + cls + '" data-i="' + i + '" data-j="' + j + '"' +
          (ok ? '' : ' disabled') + ' aria-label="' + label + '">' + inner + '</button>';
      }
    }
    board.innerHTML = html;
  }

  function partyAction(k){
    return ['폭파', '회복 +8', '', '', '순간이동', '되돌리기', '', '보호막', '열 선택', '', '변환', '별 읽기'][k] || '';
  }
  function paintTeam(){
    var host = $('mnTeam');
    if(!host) return;
    host.innerHTML = S.team.map(function(k, idx){
      var dollId = S.active[idx];
      var passive = [2, 3, 6, 9, 11].indexOf(k) >= 0;
      var selected = k === 0 ? S.armed === true : S.armed === k;
      var disabled = passive || S.charge[k] < need(k) ||
        (k === 1 && S.energy === S.cap) || (k === 5 && !S.y) || (k === 4 && !canJump());
      var sub = passive ? (k === 3 && S.used ? '사용 완료' : '자동')
        : S.charge[k] < need(k) ? S.charge[k] + '/' + need(k)
          : selected ? '취소' : partyAction(k);
      return '<button type="button" class="mn-member' + (selected ? ' armed' : (!disabled ? ' ready' : '')) + (disabled ? ' info' : '') + '"' +
        ' data-k="' + k + '" data-idx="' + idx + '"' + (disabled ? ' aria-disabled="true"' : '') +
        ' aria-label="' + esc(D.TALENTS[k].name + ' · ' + D.TALENTS[k].desc) + '"' +
        ' style="--fill:' + (passive ? 0 : Math.round(100 * Math.min(1, S.charge[k] / need(k)))) + '%">' +
        '<img src="assets/dolls/' + esc(dollId) + '.png" alt="" draggable="false" decoding="async">' +
        '<b>' + esc(D.TALENTS[k].name) + '</b><small>' + esc(sub) + '</small>' + accBadge(dollId) + '</button>';
    }).join('');
  }

  /* 보드는 남은 높이에 맞춰 7:8 비율을 유지한 채 줄인다 (짧은 화면에서 팀 줄을 덮지 않게) */
  function fitBoard(){
    var wrap = document.querySelector('#screen-mine .mn-board-wrap');
    var board = $('mnBoard');
    if(!wrap || !board) return;
    var w = wrap.clientWidth, h = wrap.clientHeight;
    if(!w || !h) return;
    var bw = Math.min(w, Math.floor(h * 7 / 8));
    board.style.width = bw + 'px';
    board.style.height = Math.round(bw * 8 / 7) + 'px';
  }

  function draw(msg){
    paintChrome();
    paintBoard();
    paintTeam();
    fitBoard();   /* 팀 줄까지 그린 뒤 남은 높이로 보드를 맞춘다 */
    var note = $('mnNote');
    if(S.y < S.deep && S.team.indexOf(5) >= 0){
      note.textContent = '↓ ' + S.deep + 'm까지 아래로 무료 · 옆길은 비용 발생';
    } else note.textContent = msg || '';
    checkpoint();
  }

  /* ---------------- 이동 ---------------- */
  function landing(j){ return S.trail[j] === undefined ? S.x : S.trail[j]; }
  function target(i, j, mode){
    if(mode === undefined) mode = S.armed;
    var dx = Math.abs(i - S.x), dy = j - S.y;
    if(i < 0 || i > 6 || j < 0) return false;
    if(mode === 8) return j === S.y + 1;
    if(mode === 5) return dy < 0 && dy >= -3 && i === landing(j);
    if(dy < 0 || dx + dy === 0) return false;
    if(mode === 4) return Math.max(dx, dy) <= 5 && price(i, j) <= S.energy;
    return dx + dy === 1;
  }
  function canJump(){
    for(var j = S.y; j <= S.y + 5; j++){
      for(var i = 0; i < 7; i++) if(target(i, j, 4)) return true;
    }
    return false;
  }
  function stuck(){
    if([7, 8].some(function(k){ return S.team.indexOf(k) >= 0 && S.charge[k] >= need(k); })) return false;
    if((S.team.indexOf(0) >= 0 && S.charge[0] >= need(0)) || (S.team.indexOf(1) >= 0 && S.charge[1] >= need(1))) return false;
    if((S.team.indexOf(5) >= 0 && S.charge[5] >= need(5) && S.y > 0) ||
       (S.team.indexOf(4) >= 0 && S.charge[4] >= need(4) && canJump())) return false;
    var q = [[S.x, S.y]], seen = {};
    for(var qi = 0; qi < q.length; qi++){
      var a = q[qi][0], b = q[qi][1], key = b * 7 + a;
      if(seen[key]) continue;
      seen[key] = true;
      var nb = [[a + 1, b], [a - 1, b], [a, b + 1]];
      for(var ni = 0; ni < nb.length; ni++){
        var i2 = nb[ni][0], j2 = nb[ni][1];
        if(i2 < 0 || i2 > 6 || j2 < 0) continue;
        var t = row(j2)[i2];
        if(t === 6) q.push([i2, j2]);
        else if(price(i2, j2, b) <= S.energy) return false;
      }
    }
    return true;
  }

  function collect(i, j, out){
    var v = row(j)[i];
    var r = row(j).slice();
    r[i] = 6;
    S.grid.set(j, r);
    if(v === 3 || v === 9){
      S.loot += (roll(i, j, 90) * 100 < S.bonus[8] ? 1 : 0) + 1 +
        (S.team.indexOf(2) >= 0 ? 1 : 0) + (S.perks[6] && roll(i, j, 7) < 0.25 ? 1 : 0);
      if(S.team.indexOf(2) >= 0) out.luck = true;   /* 행운의 손 — 추가 보석이 실제로 붙은 순간 */
    }
    if(v === 4) S.energy += 6 + (S.bonus[9] || 0) + 3 * S.perks[2];
    if(v === 7){ S.loot += 2 + Math.floor(roll(i, j, 8) * 5); out.chest = true; }
    if(v === 8) S.energy += 10;
    if(v === 9){ S.rare++; out.rainbow = true; }
    if(v === 13) S.charge = S.charge.map(function(_, k){ return need(k); });
    if(v === 14){
      if(roll(i, j, 9) < 0.3){ S.relic++; out.relic = true; }
      else S.loot += 2;
    }
    if(v === 15){ S.cap += 5; S.energy += 5; }
    S.energy = Math.min(S.cap, S.energy);
  }

  function move(a, b){
    if(S.over || S.settling || !target(a, b)) return;
    if(S.armed === 8){
      for(var j2 = S.y + 1; j2 <= S.y + 5; j2++) S.discount.add(j2 * 7 + a);
      S.charge[8] = 0; S.armed = false;
      return finish((a + 1) + '열 5칸 비용 −2');
    }
    var mode = S.armed, t = row(b)[a];
    var free = mode === true || mode === 5 ||
      ((mode === false || mode === 4) && a === S.x && b === S.y + 1 && b <= S.deep && S.team.indexOf(5) >= 0);
    var cost = free ? 0 : price(a, b);
    if(cost > S.energy) return draw('에너지가 부족해. 다른 길이나 재능을 써 봐!');
    if(!free && S.shield && D.TILES[t].cost) S.shield--;
    /* 불굴의 용사 — 에너지 25% 이하에서 할인이 실제로 적용되는 채굴인가 (지불 전에 판정) */
    var brave = !free && cost > 0 && !!D.TILES[t].cost &&
      S.team.indexOf(6) >= 0 && S.energy <= S.cap / 4;
    var dx = Math.sign(a - S.x), dy = Math.sign(b - S.y);
    var floor = (mode === 4 || mode === 5) ? b : S.y;
    var before = S.loot, old = S.energy, beforeRare = S.rare, beforeRelic = S.relic, extra = '';
    S.energy -= cost; S.steps++; S.trail[S.y] = S.x; S.x = a; S.y = b;
    if(t !== 6 && !mode && !free && !(cost === 0 && D.TILES[t].cost)){
      S.charge = S.charge.map(function(n, k){ return Math.min(need(k), n + 1); });
    }
    if(mode) S.charge[mode === true ? 0 : mode] = 0;
    S.armed = false;
    var out = {};
    var radius = t === 5 ? 1 + S.perks[3] : (mode === true ? 1 : 0);
    for(var jj = Math.max(floor, S.y - radius); jj <= S.y + radius; jj++){
      for(var ii = Math.max(0, S.x - radius); ii <= Math.min(6, S.x + radius); ii++) collect(ii, jj, out);
    }
    if(t === 16){
      for(var j3 = S.y; j3 <= S.y + 2; j3++){
        for(var i3 = Math.max(0, S.x - 2); i3 <= Math.min(6, S.x + 2); i3++){
          if([3, 9].indexOf(row(j3)[i3]) >= 0) collect(i3, j3, out);
        }
      }
    }
    if(t === 10 || (t === 11 && dy >= 0)){
      S.trail[S.y] = S.x;
      if(t === 10) S.y += 3 + Math.floor(roll(S.x, S.y, 11) * 5);
      else { S.x = Math.max(0, Math.min(6, S.x + 2 * dx)); S.y += 2 * dy; }
      collect(S.x, S.y, out);
    }
    S.deep = Math.max(S.deep, S.y);
    if(!S.practice && S.deep > S.record) S.record = S.deep;
    if(out.relic) extra += ' 🏺+1';
    if(S.rare > beforeRare) extra += ' 🌈+' + (S.rare - beforeRare);
    var head = mode === 5 ? '⏪ 복귀' : mode === true ? '💥 폭파' : D.TILES[t].name;
    var msg = head + '　⚡ ' + (S.energy > old ? '+' : '') + (S.energy - old) +
      (S.loot > before ? '　💎 +' + (S.loot - before) : '') + extra;
    var info = { t:t, i:a, j:b, blast:mode === true, cost:cost,
      gain:Math.max(0, S.energy - old + cost), loot:S.loot - before,
      rare:S.rare - beforeRare, relic:S.relic - beforeRelic };
    if(S.deep >= S.gate){ draw(msg); hitFx(info); camp(); passiveFx(out, brave); return; }
    finish(msg);
    info.silent = S.over || !!S.settling;
    hitFx(info);
    passiveFx(out, brave);
  }

  /* 패시브 첫 발동 컷인 — 이번 이동에서 실제로 터진 재능만, 한 판에 한 번 */
  function passiveFx(out, brave){
    if(!out) return;
    if(out.rainbow) passiveCut(11);      /* 별을 읽는 자 — 무지개 원석 */
    if(out.luck) passiveCut(2);          /* 행운의 손 — 보석이 2개 */
    if(out.chest) passiveCut(9);         /* 보물 사냥꾼 — 상자 */
    if(brave) passiveCut(6);             /* 불굴의 용사 — 저에너지 할인 */
  }

  function finish(msg){
    if(!S.over && S.energy < 6 && stuck()){
      if(S.team.indexOf(3) >= 0 && !S.used){
        S.energy = 10; S.used = true; msg = '🐱 기적의 주인공! 에너지 +10';
        /* 한 탐험에 한 번뿐인 부활 — 이때만 패시브도 컷인을 띄우다 */
        cutin(3, S.active[S.team.indexOf(3)], null);
      } else if(S.lives){
        S.lives--; S.energy = 10; msg = '🥪 비상식량! 에너지 +10';
      } else {
        S.over = true;
      }
    }
    if(S.over){
      var prevBest = bag().best || 0;
      S.over = false; S.settling = true; checkpoint();
      U.party = S.active.slice();
      if(settled()){
        S.over = true; S.settling = false;
        sfx(S.relic ? 'gotSecret' : 'gotRare');
        paintPanel();
        openSummary(summaryOf(prevBest));
      } else {
        paintPanel();
        openPanel();
      }
    } else {
      draw(msg);
    }
  }

  /* ---------------- 저장 · 정산 ---------------- */
  function checkpoint(){
    if(!S.currentRun || S.over || S.settling) return;
    try{
      localStorage.setItem(runKey(), JSON.stringify({
        currentRun:S.currentRun, active:S.active, team:S.team, bonus:S.bonus, practice:S.practice,
        seed:S.seed, x:S.x, y:S.y, energy:S.energy, cap:S.cap, deep:S.deep, loot:S.loot,
        steps:S.steps, grid:Array.from(S.grid), trail:S.trail, rare:S.rare, relic:S.relic,
        shield:S.shield, discount:Array.from(S.discount), perks:S.perks, gate:S.gate,
        limit:S.limit, lives:S.lives, used:S.used, historyList:S.historyList,
        waiting:S.waiting, settling:S.settling, pCut:S.pCut
      }));
    }catch(e){}
  }
  function restore(){
    var data;
    try{ data = JSON.parse(localStorage.getItem(runKey())); }catch(e){ return false; }
    if(!data || !data.currentRun || bag().lastRun === data.currentRun) return false;
    if(!Array.isArray(data.active) || data.active.length !== 3) return false;
    if(!Array.isArray(data.grid) || !Array.isArray(data.discount) || !Number.isSafeInteger(data.seed)) return false;
    if(![data.loot, data.rare, data.relic, data.deep].every(function(n){ return Number.isSafeInteger(n) && n >= 0; })) return false;
    var rows = new Map(data.grid);
    if(!rows.has(data.y)) return false;
    var bad = false;
    rows.forEach(function(a){ if(!Array.isArray(a) || a.length !== 7 || a.some(function(t){ return !D.TILES[t]; })) bad = true; });
    if(bad) return false;
    S.currentRun = data.currentRun; S.active = data.active; S.team = data.team; S.bonus = data.bonus || [];
    S.practice = !!data.practice; S.seed = data.seed; S.x = data.x; S.y = data.y;
    S.energy = data.energy; S.cap = data.cap || START_ENERGY; S.deep = data.deep; S.loot = data.loot;
    S.steps = data.steps || 0; S.grid = rows; S.trail = data.trail || {};
    S.rare = data.rare; S.relic = data.relic; S.shield = data.shield || 0;
    S.discount = new Set(data.discount); S.perks = data.perks || new Array(9).fill(0);
    S.gate = data.gate || 25; S.limit = data.limit || 12; S.lives = data.lives || 0;
    S.used = !!data.used; S.historyList = data.historyList || [];
    S.pCut = (data.pCut && typeof data.pCut === 'object') ? data.pCut : {};
    S.waiting = !!data.waiting; S.settling = false; S.armed = false; S.over = false;
    U.party = S.active.slice();
    return true;
  }
  function milestoneDue(){ return !S.practice && S.deep >= 25 && !bag().first25; }
  function settled(){
    if(bag().lastRun === S.currentRun) return true;
    var b = Link().read();
    var baseline = b.stock.slice();
    if(!S.practice){
      S.milestonePaid = milestoneDue();
      if(S.milestonePaid) b.first25 = true;
      b.best = Math.max(S.record, b.best || 0);
      b.stock[3] += S.loot;
      b.stock[4] += S.rare + (S.milestonePaid ? 1 : 0);
      b.relic = (b.relic || 0) + S.relic;
    }
    b.lastRun = S.currentRun;
    var ok = Link().write(b, baseline);
    refreshBag();
    if(!ok){ S.settling = true; return false; }
    try{ localStorage.removeItem(runKey()); }catch(e){}
    return true;
  }

  /* ---------------- 시작 · 쉼터 ---------------- */
  function begin(fresh){
    if(S.settling) return;
    S.currentRun = Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
    S.waiting = false; S.milestonePaid = false;
    if(fresh) S.seed = 1 + Math.floor(Math.random() * 2147483646);
    S.active = U.party.slice();
    S.practice = !fresh;
    S.bonus = sum(S.active);
    S.bonus[7] = {};
    S.active.forEach(function(id){
      var a = equipped(id);
      if(a && a.t === 7) S.bonus[7][talentOf(id)] = D.ACC[7].scales[a.lv];
    });
    S.team = S.active.map(talentOf);
    S.grid = new Map(); S.x = 3; S.y = 0; S.deep = 0; S.loot = 0; S.steps = 0;
    S.energy = S.cap = START_ENERGY + (S.bonus[6] || 0);
    S.used = false; S.armed = false; S.over = false; S.settling = false;
    S.trail = {}; S.limit = 12;
    S.charge = []; for(var k = 0; k < 12; k++) S.charge.push(need(k));
    S.rare = 0; S.relic = 0; S.shield = 0; S.lives = 0;
    S.discount = new Set(); S.gate = 25; S.perks = new Array(9).fill(0); S.historyList = [];
    S.pCut = {};
    closeDlg($('mnPanel'));
    sfx('ticket');
    draw('← ↓ → 노란 칸으로 이동해. 위로는 못 돌아가!');
  }

  function camp(resuming){
    var dlg = $('mnRest');
    var stops = resuming ? S.gate - 25 : S.gate;
    if(!resuming) S.gate += 25;
    S.waiting = true;
    checkpoint();
    $('mnCamp').textContent = '🏕️ ' + stops + ' m 쉼터' +
      (stops === 25 && milestoneDue() ? ' · 귀환 시 🌈 +1' : '');
    var ids = D.BOOSTS.map(function(_, k){ return k; })
      .filter(function(k){ return S.perks[k] < [3, Infinity, 3, 1, Infinity, 3, 1, 1, Infinity][k]; });
    ids.sort(function(a, b){ return roll(a, stops, 17) - roll(b, stops, 17); });
    $('mnCards').innerHTML = ids.slice(0, 3).map(function(k){
      return '<button type="button" class="mn-boost" data-boost="' + k + '">' +
        '<img src="' + D.BOOSTS[k].icon + '" alt="" draggable="false" decoding="async">' +
        '<span><b>' + esc(D.BOOSTS[k].name) + '</b><small>' + esc(D.BOOSTS[k].desc) + '</small></span></button>';
    }).join('');
    if(!dlg.open) dlg.showModal();
  }
  function chooseBoost(k){
    if(!S.waiting) return;
    S.waiting = false;
    S.perks[k]++;
    S.historyList.push(k);
    if(k === 1){ S.cap += 10; S.energy += 10; }
    if(k === 4) S.energy = Math.min(S.cap, S.energy + 15);
    if(k === 5){ S.limit -= 2; S.charge = S.charge.map(function(n, kk){ return Math.min(need(kk), n); }); }
    if(k === 8) S.lives++;
    closeDlg($('mnRest'));
    sfx('drop');
    finish(D.BOOSTS[k].name + ' 적용!');
  }

  /* ---------------- 편성 대화상자 ---------------- */
  function closeDlg(dlg){ if(dlg && dlg.open) dlg.close(); }

  /* 재능 아래 배너 — 고른 재능의 아이콘·이름·효과 설명을 바로 읽게.
     '전체'일 때는 지금 고른 3마리의 재능을 요약해 준다. */
  function paintChipNote(){
    var host = $('mnChipNote');
    if(!host) return;
    if(U.filter !== 'all'){
      var k = Number(U.filter), t = D.TALENTS[k];
      if(!t){ host.hidden = true; host.innerHTML = ''; return; }
      host.hidden = false;
      host.className = 'mn-chip-note on';
      host.innerHTML = '<img src="' + t.icon + '" alt="">' +
        '<span class="mn-chip-note-txt"><b>' + esc(t.name) + '</b><em>' + esc(t.desc) + '</em></span>';
      return;
    }
    if(!U.party.length){ host.hidden = true; host.innerHTML = ''; return; }
    host.hidden = false;
    host.className = 'mn-chip-note team';
    host.innerHTML = '<span class="mn-chip-note-txt"><b>내 탐험대 재능</b>' +
      '<span class="mn-chip-team">' + U.party.map(function(id){
        var k2 = talentOf(id);
        return '<span class="mn-chip-doll"><img src="' + talentIcon(k2) + '" alt="">' +
          esc(D.TALENTS[k2].name) + '</span>';
      }).join('') + '</span></span>';
  }

  function paintPanel(){
    var slots = [0, 1, 2].map(function(i){
      var id = U.party[i];
      if(!id){
        return '<div class="mn-slot"><span>＋</span><span>인형을 골라 주세요</span></div>';
      }
      var k = talentOf(id);
      return '<div class="mn-slot filled">' +
        '<button type="button" class="mn-slot-x" data-remove="' + i + '" aria-label="' + esc(dollName(id)) + ' 빼기">×</button>' +
        '<img src="assets/dolls/' + esc(id) + '.png" alt="" draggable="false">' +
        '<b>' + esc(dollName(id)) + '</b>' +
        '<span class="mn-talent-mini"><img src="' + talentIcon(k) + '" alt="">' + esc(D.TALENTS[k].name) + '</span>' +
        '<span class="mn-slot-tag">' + esc(TALENT_TAG[k]) + '</span>' +
        accTag(id, 'mn-slot-acc', true, true) +
        '</div>';
    }).join('');
    $('mnSlots').innerHTML = slots;

    var chips = [{ id:'all', name:'전체', icon:'' }].concat(D.TALENTS.map(function(t, k){
      return { id:String(k), name:t.name, icon:t.icon };
    })).map(function(c){
      return '<button type="button" class="mn-chipbtn' + (U.filter === c.id ? ' on' : '') + '" data-chip="' + c.id + '">' +
        (c.icon ? '<img src="' + c.icon + '" alt="">' : '') + esc(c.name) + '</button>';
    }).join('');
    $('mnChips').innerHTML = chips;
    paintChipNote();

    var q = U.search.trim();
    var list = available().filter(function(d){
      if(U.filter !== 'all' && String(d.talent) !== U.filter) return false;
      if(q && (d.name + ' ' + D.TALENTS[d.talent].name).indexOf(q) < 0) return false;
      return true;
    });
    /* 고른 인형을 맨 위로 */
    list.sort(function(a, b){
      return (U.party.indexOf(b.id) >= 0 ? 1 : 0) - (U.party.indexOf(a.id) >= 0 ? 1 : 0);
    });
    $('mnPick').innerHTML = list.length ? list.slice(0, 200).map(function(d){
      var k = d.talent, on = U.party.indexOf(d.id) >= 0;
      return '<button type="button" class="mn-card' + (on ? ' on' : '') + '" data-pick="' + esc(d.id) + '">' +
        '<img class="mn-card-face" src="assets/dolls/' + esc(d.id) + '.png" alt="" draggable="false" decoding="async">' +
        '<span class="mn-card-txt"><b>' + esc(d.name) + '</b>' +
        '<small><img src="' + talentIcon(k) + '" alt="">' + esc(D.TALENTS[k].name) + '</small>' +
        '<span class="mn-card-desc">' + esc(D.TALENTS[k].desc) + '</span>' +
        '<small>' + '★'.repeat(Math.min(4, d.stars || 0)) +
          (d.owned ? '' : ' · 체험') + '</small>' + accTag(d.id, 'mn-card-acc', true, true) + '</span></button>';
    }).join('') : '<p class="mn-empty">조건에 맞는 인형이 없어요</p>';

    $('mnStart').disabled = U.party.length !== 3;
    $('mnSame').disabled = U.party.length !== 3 || !S.seed;
    $('mnSame').hidden = !S.seed || S.settling;
    $('mnInfo').textContent = U.party.length
      ? U.party.map(function(id){ return dollName(id); }).join(' · ') + ' (' + U.party.length + '/3) · 같은 재능은 교체'
      : '재능 3종을 골고루 넣으면 탐험에 유리해요';

    /* 정산 내역은 #mnSummary 팝업이 맡고, 이 화면은 새 탐험 준비에만 집중한다 */
    var result = '';
    if(S.settling){
      result = '<span>정산을 저장하지 못했어요. 다시 시도하거나 광산을 다시 열어 주세요.</span>';
    } else if(S.seed){
      var tail = S.deep + ' m · 💎 ' + S.loot + ' · 🌈 ' + S.rare + (S.relic ? ' · 🏺 ' + S.relic : '');
      if(S.practice) tail += ' · 연습 지형 (보상 없음)';
      result = '<span>지난 탐험</span> <b>' + tail + '</b>';
    } else if(!bag().first25){
      result = '<span>첫 25m 도달 후 정산하면 무지개 원석 1개를 더 받아요!</span>';
    }
    $('mnResult').innerHTML = result;
    $('mnPanelTitle').textContent = (S.over && S.seed) ? '새 탐험 준비' : '탐험대 편성';
    $('mnStart').textContent = S.seed ? (S.over ? '새 지형' : '새로 시작') : '탐험 시작';

    $('mnSettle').hidden = S.over;
    $('mnSettle').textContent = S.settling ? '정산 다시 시도' : '정산하고 귀환';
    $('mnResume').hidden = S.over || S.settling;
    $('mnStart').hidden = S.settling;
    $('mnForge').hidden = S.settling;
  }

  function openPanel(){
    paintPanel();
    var dlg = $('mnPanel');
    if(!dlg.open) dlg.showModal();
  }

  /* ---------------- 탐험 정산 팝업 ---------------- */
  function summaryOf(prevBest){
    var best = prevBest || 0;
    return {
      deep:S.deep, best:best, steps:S.steps,
      loot:S.loot, rare:S.rare, relic:S.relic,
      bonus:!!S.milestonePaid, practice:!!S.practice,
      record:!S.practice && S.deep > best,
      zone:D.REGIONS[zone(S.y)],
      team:S.active.slice()
    };
  }
  function countUp(el, to){
    if(!el) return;
    if(FX.reduce || to <= 0){ el.textContent = String(to); return; }
    var n = 0, step = Math.max(1, Math.round(to / 14));
    el.textContent = '0';
    var timer = setInterval(function(){
      n = Math.min(to, n + step);
      el.textContent = String(n);
      if(n >= to) clearInterval(timer);
    }, 34);
  }
  function paintSummary(d){
    var dlg = $('mnSummary');
    if(!dlg || !d) return;
    $('mnSumZone').textContent = d.zone ? d.zone.name : '';
    countUp($('mnSumDepth'), d.deep);
    $('mnSumNew').hidden = !d.record;
    var best = $('mnSumBest');
    if(d.practice){
      best.innerHTML = '';
    } else if(d.record){
      best.innerHTML = d.best
        ? '<span>이전 최고</span> <b>' + d.best + ' m</b>'
        : '<span>첫 기록이에요!</span>';
    } else if(d.best > d.deep){
      best.innerHTML = '<b>최고 ' + d.best + ' m</b>';
    } else {
      best.innerHTML = '';   /* 이번 깊이가 최고 기록과 같으면 두 번 쓰지 않는다 */
    }
    var cards = [];
    if(!d.practice){
      if(d.loot > 0) cards.push({ icon:'💎', n:'+' + d.loot, label:'보석' });
      if(d.rare > 0) cards.push({ icon:'🌈', n:'+' + d.rare, label:'무지개 원석' });
      if(d.relic > 0) cards.push({ icon:'🏺', n:'+' + d.relic, label:'유물' });
      if(d.bonus) cards.push({ icon:'🎁', n:'+1', label:'첫 25m 보너스' });
    }
    $('mnSumLoot').innerHTML = cards.length
      ? cards.map(function(c, i){
          return '<li class="mn-sum-card" style="animation-delay:' + (i * 70) + 'ms">' +
            '<i>' + c.icon + '</i><b>' + c.n + '</b><small>' + esc(c.label) + '</small></li>';
        }).join('')
      : '<li class="mn-sum-none"><span>' + (d.practice ? '연습 지형 · 보상 없음' : '이번 탐험엔 보상이 없어요') + '</span></li>';
    $('mnSumTeam').innerHTML = d.team.map(function(id){
      var k = talentOf(id);
      return '<div class="mn-sum-doll"><img src="assets/dolls/' + esc(id) + '.png" alt="" decoding="async">' +
        '<b>' + esc(dollName(id)) + '</b><small><img src="' + talentIcon(k) + '" alt="">' +
        esc(D.TALENTS[k].name) + '</small></div>';
    }).join('');
    $('mnSumNote').textContent = '이동 ' + d.steps + '회';
  }
  function openSummary(d){
    var dlg = $('mnSummary');
    if(!dlg) return;
    S.summary = d;
    paintSummary(d);
    if(!dlg.open) dlg.showModal();
    sfx('mineSettle');
    buzz([16, 30, 16]);
  }

  /* ---------------- 상태 저장/반영 ---------------- */
  function commitGear(fn){
    var r = fn();
    if(r && r.error){ toast(r.error); return false; }
    refreshBag();
    paintPanel();
    draw($('mnNote').textContent);
    return true;
  }

  /* ---------------- 이벤트 ---------------- */
  function bind(){
    var screen = $('screen-mine');
    if(!screen || screen.dataset.bound) return;
    screen.dataset.bound = '1';

    screen.addEventListener('click', function(e){
      var cell = e.target.closest('.mn-cell');
      if(cell && !cell.disabled){
        move(Number(cell.getAttribute('data-i')), Number(cell.getAttribute('data-j')));
        return;
      }
      var mem = e.target.closest('.mn-member');
      if(mem){
        var k = Number(mem.getAttribute('data-k'));
        var who = S.active[Number(mem.getAttribute('data-idx'))] || S.active[0];
        var selected = k === 0 ? S.armed === true : S.armed === k;
        /* 지금 쓸 수 없는 재능(패시브·충전 중)도 탭하면 무엇을 하는 재능인지 짧게 알려 준다 */
        if(mem.getAttribute('aria-disabled') === 'true'){
          var tal = D.TALENTS[k];
          var line = tal.name + ' · ' + tal.desc;
          if(k === 3 && S.used) line = tal.name + ' · 사용 완료 · ' + tal.desc;
          else if([2, 3, 6, 9, 11].indexOf(k) < 0 && S.charge[k] < need(k)){
            line = tal.name + ' (' + S.charge[k] + '/' + need(k) + ') · ' + tal.desc;
          }
          sfx('tap');
          toast(line);
          return;
        }
        /* 이미 켜 둔 재능을 다시 누르면 컷인 없이 바로 취소 */
        if(selected){ S.armed = false; return draw('선택 취소'); }
        if(k === 7){
          return cutin(k, who, function(){
            S.shield += 3; S.charge[k] = 0; S.armed = false;
            draw('🛡️ 무료 채굴 ' + S.shield + '회');
          });
        }
        if(k === 10){
          return cutin(k, who, function(){
            var count = 0;
            for(var j = S.y; j <= S.y + 2; j++){
              for(var i = Math.max(0, S.x - 2); i <= Math.min(6, S.x + 2); i++){
                if(row(j)[i] <= 1){
                  var r2 = row(j).slice(); r2[i] = 3; S.grid.set(j, r2);
                  S.discount.add(j * 7 + i); count++;
                }
              }
            }
            S.armed = false;
            if(count) S.charge[k] = 0;
            finish(count ? '💎 ' + count + '칸 변환' : '주변에 흙이나 돌이 없어');
          });
        }
        if(k === 1){
          return cutin(k, who, function(){
            S.armed = false; S.energy = Math.min(S.cap, S.energy + 8); S.charge[1] = 0;
            sfx('digHeal');
            buzz(14);
            var hp = fxPoint(cellAt(S.x, S.y));
            if(hp){ sparks(hp, '#9fe7c2', 6); floatText(hp, '+' + '⚡8', 'gain', 0); }
            draw('🐰 에너지 회복!');
          });
        }
        /* 나머지 액티브 재능(폭파·순간이동·되돌리기·열 선택) — 컷인이 걷힌 뒤 대상 선택 */
        return cutin(k, who, function(){
          S.armed = k === 0 ? true : k;
          draw(k === 8 ? '아래 노란 칸에서 열을 골라 줘'
            : k === 5 ? '⏪ 돌아갈 층 선택 · 무료 복귀'
              : k === 4 ? '노란 칸으로 이동 · 도착 칸 비용만 소모'
                : '폭파할 노란 칸을 선택해!');
        });
      }
      var chip = e.target.closest('[data-chip]');
      if(chip){ U.filter = chip.getAttribute('data-chip'); paintPanel(); return; }
      var card = e.target.closest('[data-pick]');
      if(card){
        var id = card.getAttribute('data-pick');
        pickDoll(id);
        return;
      }
      var rm = e.target.closest('[data-remove]');
      if(rm){ U.party.splice(Number(rm.getAttribute('data-remove')), 1); paintPanel(); return; }
      var boost = e.target.closest('[data-boost]');
      if(boost){ chooseBoost(Number(boost.getAttribute('data-boost'))); return; }
    });

    $('mnSearch').addEventListener('input', function(){ U.search = this.value; paintPanel(); });
    $('mnPartyBtn').onclick = function(){ if(!U.party.length) U.party = autoParty(); openPanel(); };
    $('mnStart').onclick = function(){
      if(U.party.length !== 3) return;
      if(!S.over && !window.confirm('지금 탐험을 보상 없이 끝내고 새로 시작할까요?')) return;
      begin(true);
    };
    $('mnSame').onclick = function(){
      if(U.party.length !== 3) return;
      if(!S.over && !window.confirm('지금 탐험을 보상 없이 끝내고 같은 지형으로 다시 시작할까요?')) return;
      begin(false);
    };
    $('mnResume').onclick = function(){ closeDlg($('mnPanel')); };
    $('mnSettle').onclick = function(){
      if(S.over || S.settling) return;
      if(!window.confirm('지금까지 캔 원석을 정산하고 귀환할까요?')) return;
      closeDlg($('mnPanel'));
      S.over = true;
      finish('탐험 완료');
    };
    $('mnExit').onclick = function(){ closeDlg($('mnPanel')); game().showScreen('myroom'); };
    $('mnForge').onclick = function(){
      closeDlg($('mnPanel'));
      if(window.WorkshopMine && window.WorkshopMine.open) window.WorkshopMine.open();
      else game().showScreen('workshop');
    };
    /* 정산 팝업 → 새 탐험 준비(#mnPanel)로 이어 준다 */
    $('mnSumNext').onclick = function(){ closeDlg($('mnSummary')); openPanel(); };
    $('mnSumForge').onclick = function(){
      closeDlg($('mnSummary'));
      if(window.WorkshopMine && window.WorkshopMine.open) window.WorkshopMine.open();
      else game().showScreen('workshop');
    };
    $('mnSumTown').onclick = function(){ closeDlg($('mnSummary')); game().showScreen('town'); };
    $('mnSummary').addEventListener('cancel', function(e){
      /* ESC 로도 빠져나갈 수 있게 — 선택 화면으로 */
      e.preventDefault(); closeDlg($('mnSummary')); openPanel();
    });
    $('mnPanelClose').onclick = function(){
      /* 새 탐험 준비 화면에서는 나가기(#mnExit), 탐험 중 편성으로 열었으면 보드로 복귀 */
      if(S.over || S.settling){
        closeDlg($('mnPanel'));
        game().showScreen('myroom');
        return;
      }
      closeDlg($('mnPanel'));
      sfx('tap');
      draw('계속 탐험해요');
    };
    $('mnSumClose').onclick = function(){ closeDlg($('mnSummary')); openPanel(); };
    $('mnHelp').onclick = function(){
      $('mnBook').innerHTML = guideHTML();
      var dlg = $('mnGuide');
      dlg.scrollTop = 0;                 /* 다시 열 때마다 맨 위(내 탐험대 재능)부터 */
      dlg.showModal();
      dlg.scrollTop = 0;
    };
    $('mnGuideClose').onclick = function(){ closeDlg($('mnGuide')); };
    $('mnRest').addEventListener('cancel', function(e){ e.preventDefault(); });
    $('mnPanel').addEventListener('cancel', function(e){ if(S.over || S.settling) e.preventDefault(); });

    var fitTimer = null;
    window.addEventListener('resize', function(){
      clearTimeout(fitTimer);
      fitTimer = setTimeout(function(){ if($('screen-mine').classList.contains('active')) fitBoard(); }, 120);
    });
    document.addEventListener('claw:screen', function(e){
      if(e.detail.name === 'mine'){ open(); return; }
      /* 다른 화면으로 나가면 광산 대화상자를 모두 닫는다(모달이 남아 화면을 가리지 않게) */
      cutinDrop();
      closeDlg($('mnPanel')); closeDlg($('mnRest')); closeDlg($('mnGuide')); closeDlg($('mnSummary'));
    });
    document.addEventListener('mine:change', function(){ refreshBag(); });
    /* 언어를 바꾸면 지금 떠 있는 정산 팝업·선택 화면을 그 언어로 다시 그린다 */
    if(window.I18n && window.I18n.onChange){
      window.I18n.onChange(function(){
        var dlg = $('mnSummary');
        if(dlg && dlg.open && S.summary) paintSummary(S.summary);
        if($('mnPanel').open) paintPanel();
        var book = $('mnBook');
        if($('mnGuide').open && book) book.innerHTML = guideHTML();
      });
    }
  }

  function pickDoll(id){
    var at = U.party.indexOf(id);
    if(at >= 0){ U.party.splice(at, 1); sfx('tap'); return paintPanel(); }
    var k = talentOf(id);
    var same = U.party.findIndex(function(x){ return talentOf(x) === k; });
    if(same >= 0) U.party[same] = id;
    else {
      if(U.party.length >= 3) U.party.shift();
      U.party.push(id);
    }
    sfx('tap');
    paintPanel();
  }

  function guideHTML(){
    /* 내 탐험대 3인 재능 → 전체 재능 12종 → 이번 탐험·강화 → 블록 순서 */
    var team = S.active.length ? S.active : U.party;
    var teamRows = team.length ? team.map(function(id){
      var k = talentOf(id), t = D.TALENTS[k];
      return '<li class="mn-guide-talent on"><img src="' + t.icon + '" alt="">' +
        '<span><b>' + esc(t.name) + '</b><em>' + esc(t.desc) + '</em>' +
        '<small>' + esc(dollName(id)) + '</small>' + accTag(id) + '</span></li>';
    }).join('') : '<li class="mn-guide-none"><span>탐험대를 아직 고르지 않았어요</span></li>';
    var talents = D.TALENTS.map(function(t, k){
      var inTeam = team.some(function(id){ return talentOf(id) === k; });
      return '<li class="mn-guide-talent' + (inTeam ? ' mine' : '') + '">' +
        '<img src="' + t.icon + '" alt="">' +
        '<span><b>' + esc(t.name) + '</b><em>' + esc(t.desc) + '</em></span></li>';
    }).join('');
    var tiles = D.TILES.map(function(t, k){
      if(k === 6) return '';
      return '<li><img src="' + t.art + '" alt="">' + esc(t.name) + '<em>' +
        (t.cost ? '⚡' + t.cost : '무료') + (D.TILE_FX[k] ? ' · ' + esc(D.TILE_FX[k]) : '') + '</em></li>';
    }).join('');
    var boosts = S.historyList.length
      ? '<h3>이번 탐험 강화</h3><ul>' + S.historyList.map(function(k){
        return '<li><img src="' + D.BOOSTS[k].icon + '" alt="">' + esc(D.BOOSTS[k].name) + '<em>' + esc(D.BOOSTS[k].desc) + '</em></li>';
      }).join('') + '</ul>'
      : '';
    return '<h3>내 탐험대 재능</h3><ul class="mn-guide-list">' + teamRows + '</ul>' +
      '<h3>전체 재능 12종</h3><ul class="mn-guide-all">' + talents + '</ul>' +
      '<h3>이번 탐험</h3>' +
      '<p>150m부터 100m마다 유료 채굴 비용이 +1 (최대 +4) 늘어요.</p>' +
      '<p>4m부터 일반 원석 후보의 12%가 무지개 원석으로 바뀌고, ' +
      (S.team.indexOf(11) >= 0 ? '별을 읽는 자와 함께라서 23%!' : '「별을 읽는 자」와 함께라면 23%!') + '</p>' +
      '<p>🌈 ' + S.rare + '　🏺 ' + S.relic + '　🛡️ ' + S.shield + '　🥪 ' + S.lives + '</p>' +
      boosts +
      '<h3>블록</h3><ul>' + tiles + '</ul>' +
      '<p>칸 아래 숫자는 그 칸을 캘 때 드는 에너지예요. 노란 테두리는 지금 갈 수 있는 칸!</p>';
  }

  /* ---------------- 화면 열기 ---------------- */
  function open(){
    enterMine();
    window.FeatureGuides?.mine();
  }

  function enterMine(){
    bind();
    refreshBag();
    var b = bag();
    S.record = b.best || 0;
    if(!U.ready){
      U.ready = true;
      var restored = restore();
      if(restored){
        if(S.waiting) camp(true);
        else draw('저장한 탐험을 이어가요');
        return;
      }
    }
    if(S.currentRun && !S.over){
      draw($('mnNote').textContent);
      return;
    }
    if(!U.party.length) U.party = autoParty();
    S.over = true;
    paintChrome();
    paintBoard();
    paintTeam();
    fitBoard();
    $('mnNote').textContent = '탐험대를 정하고 광산에 들어가 보자!';
    openPanel();
  }

  /* 모듈을 읽자마자 화면 전환을 지켜본다 — 첫 진입 이벤트를 놓치지 않게 */
  function init(){
    bind();
    var screen = $('screen-mine');
    if(screen && screen.classList.contains('active')) open();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.MineScreen = {
    open: open,
    state: S,
    ui: U,
    begin: begin,
    draw: draw
  };
})();
