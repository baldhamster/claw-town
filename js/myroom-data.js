/* =========================================================
   myroom-data.js — 🏠 마이룸 데이터
   ROOM_SLOTS (고정 12슬롯) · ROOM_ITEMS (가구·소품) · ROOM_THEMES (테마)
   새 테마는 ROOM_THEMES 에 한 줄, 새 아이템은 ROOM_ITEMS 에 한 줄만 추가하면
   상점·미리보기·적용·테마 탭이 그대로 동작한다.
   ========================================================= */
(function(){
  'use strict';

  /* 방 무대 가로:세로 = 1.2 : 1 (모든 좌표는 이 무대 기준 %)
     left/width = 무대 가로 %, bottom = 무대 세로 % */
  var STAGE_AR = 1.2;

  /* ---------- 고정 12슬롯 ----------
     layer: 그리기 순서 (1 배경 · 2 바닥 · 3 벽면 장식 · 4 후면 가구 · 5 러그 · 6 전면 가구·소품 · 7 진열 인형 · 8 야간 조명) */
  var ROOM_SLOTS = [
    { id:'wall_left',      no:'01', name:'좌측 벽 장식', cat:'wall',      group:'wall',   layer:3 },
    { id:'main_display',   no:'02', name:'대형 진열장',  cat:'storage',   group:'storage',layer:4, plush:3 },
    { id:'rest_area',      no:'03', name:'휴식 공간',    cat:'rest',      group:'rest',   layer:4 },
    { id:'wall_right',     no:'04', name:'우측 벽 장식', cat:'wall',      group:'wall',   layer:3 },
    { id:'decor_left',     no:'05', name:'좌측 소품',    cat:'prop',      group:'prop',   layer:6 },
    { id:'table',          no:'06', name:'테이블',       cat:'table',     group:'table',  layer:6 },
    { id:'decor_center',   no:'07', name:'중앙 소품',    cat:'prop',      group:'prop',   layer:6 },
    { id:'decor_right',    no:'08', name:'우측 소품',    cat:'prop',      group:'prop',   layer:6 },
    { id:'background',     no:'09', name:'배경',         cat:'wallpaper', group:'wall',   layer:1 },
    { id:'floor',          no:'10', name:'바닥',         cat:'flooring',  group:'wall',   layer:2 },
    { id:'rug',            no:'11', name:'러그',         cat:'rug',       group:'prop',   layer:5 },
    { id:'special_display',no:'12', name:'특별 진열대',  cat:'special',   group:'storage',layer:6, plush:1 }
  ];

  /* ---------- 카테고리 필터 ---------- */
  var ROOM_GROUPS = [
    { id:'all',     name:'전체' },
    { id:'rest',    name:'침대·휴식' },
    { id:'table',   name:'테이블' },
    { id:'storage', name:'수납·진열' },
    { id:'prop',    name:'소품' },
    { id:'wall',    name:'벽·바닥' }
  ];

  /* ---------- 테마 ---------- */
  var ROOM_THEMES = [
    { id:'starter_room', name:'나의 첫 자취방', emoji:'📦', sub:'이삿짐을 막 풀기 시작한 방',
      note:'가구 10 · 벽지 · 바닥 · 무료 지급', accent:'#f2a05a' },
    { id:'upcoming', name:'새로운 방', emoji:'🔮', sub:'다음 컬렉션 준비 중', soon:true }
  ];

  /* ---------- 아이템 ----------
     place: 무대 기준 위치 (left 가로% · bottom 세로% · w 가로%)
     슬롯별로 여러 아이템을 둘 수 있고, 슬롯 안에서 크기·위치를 각자 가진다.
     night: 나이트 모드에서 바뀌는 그림 (창문 등)
     glow : 나이트 모드 발광 (스탠드) */
  var ROOM_ITEMS = [
    { id:'starter_clock', slot:'wall_left', theme:'starter_room', name:'오래된 벽시계', price:0,
      img:'assets/myroom/starter_clock.png', w:281, h:291,
      place:{ left:3.5, bottom:82.8, w:13 },
      desc:'똑딱똑딱, 이사 온 날부터 걸려 있던 시계' },

    { id:'starter_shelf', slot:'main_display', theme:'starter_room', name:'골판지 박스 진열장', price:0,
      img:'assets/myroom/starter_shelf.png', w:407, h:352,
      place:{ left:8, bottom:36, w:34 },
      /* 진열 자리 — 이미지 안 좌표(%): x 중심, y 아래에서부터, w 가로 */
      plushSlots:[ { x:41, y:97, w:24 }, { x:24.6, y:85.2, w:26 }, { x:91, y:42, w:16 } ],
      desc:'이삿짐을 쌓아 만든 진열장 · 인형 3명' },

    { id:'starter_bed', slot:'rest_area', theme:'starter_room', name:'낡은 매트리스', price:0,
      img:'assets/myroom/starter_bed.png', w:371, h:266,
      place:{ left:52, bottom:5, w:44 },
      desc:'누우면 삐걱거리지만 포근한 매트리스' },

    { id:'starter_window', slot:'wall_right', theme:'starter_room', name:'작은 자취방 창문', price:0,
      img:'assets/myroom/starter_window.png', night:'assets/myroom/starter_window_night.png',
      w:380, h:290,
      place:{ left:56, bottom:72.9, w:30 },
      desc:'낮에는 마을이, 밤에는 별이 보이는 창' },

    { id:'starter_moving_box', slot:'decor_left', theme:'starter_room', name:'정리 못 한 이삿짐', price:0,
      img:'assets/myroom/starter_moving_box.png', w:331, h:271,
      place:{ left:2, bottom:2, w:15 },
      desc:'아직 뜯지 못한 상자 · 언젠가 정리할 거예요' },

    { id:'starter_table', slot:'table', theme:'starter_room', name:'접이식 밥상', price:0,
      img:'assets/myroom/starter_table.png', w:408, h:267,
      place:{ left:30, bottom:6, w:22 },
      desc:'밥도 먹고 인형도 앉히는 낮은 밥상' },

    { id:'starter_slippers', slot:'decor_center', theme:'starter_room', name:'고양이 슬리퍼', price:0,
      img:'assets/myroom/starter_slippers.png', w:346, h:234,
      place:{ left:62, bottom:1, w:14 },
      desc:'발을 넣으면 고양이가 웃는 슬리퍼' },

    { id:'starter_lamp', slot:'decor_right', theme:'starter_room', name:'오래된 스탠드', price:0,
      img:'assets/myroom/starter_lamp.png', w:239, h:330,
      place:{ left:86, bottom:32, w:12 },
      nightGlow:{ x:50, y:16, r:46 },
      desc:'밤이 되면 노랗게 켜지는 스탠드' },

    { id:'starter_background', slot:'background', theme:'starter_room', name:'허름한 벽지', price:0,
      img:'assets/myroom/starter_background.jpg', w:1280, h:853, kind:'bg',
      desc:'곳곳이 벗겨진 분홍 벽지' },

    { id:'starter_floor', slot:'floor', theme:'starter_room', name:'낡은 마루 장판', price:0,
      img:'assets/myroom/starter_floor.jpg', w:1280, h:853, kind:'bg',
      desc:'걸을 때마다 삐걱거리는 장판' },

    { id:'starter_rug', slot:'rug', theme:'starter_room', name:'낡은 발매트', price:0,
      img:'assets/myroom/starter_rug.png', w:462, h:199,
      place:{ left:22, bottom:2, w:38 },
      desc:'보들보들, 발이 편한 러그' },

    { id:'starter_display', slot:'special_display', theme:'starter_room', name:'나만의 보물 상자', price:0,
      img:'assets/myroom/starter_display.png', w:309, h:254,
      place:{ left:78, bottom:0.5, w:13 },
      plushSlots:[ { x:48.5, y:72.4, w:56 } ],
      desc:'제일 아끼는 인형을 올려 두는 상자 · 인형 1명' }
  ];

  var ITEM_BY = {};
  ROOM_ITEMS.forEach(function(it){ ITEM_BY[it.id] = it; });

  /* 새 테마·아이템을 나중에 붙일 때 쓰는 등록 지점 (data.js 를 고칠 수 없을 때) */
  function registerItem(it){
    if(!it || !it.id || ITEM_BY[it.id]) return ITEM_BY[it.id] || null;
    ROOM_ITEMS.push(it);
    ITEM_BY[it.id] = it;
    return it;
  }

  window.MyRoomData = {
    STAGE_AR: STAGE_AR,
    ROOM_SLOTS: ROOM_SLOTS,
    ROOM_GROUPS: ROOM_GROUPS,
    ROOM_THEMES: ROOM_THEMES,
    ROOM_ITEMS: ROOM_ITEMS,
    itemById: function(id){ return ITEM_BY[id] || null; },
    registerItem: registerItem,
    slotById: function(id){
      for(var i=0;i<ROOM_SLOTS.length;i++) if(ROOM_SLOTS[i].id===id) return ROOM_SLOTS[i];
      return null;
    },
    itemsForSlot: function(slotId){
      return ROOM_ITEMS.filter(function(it){ return it.slot === slotId; });
    },
    themeById: function(id){
      for(var i=0;i<ROOM_THEMES.length;i++) if(ROOM_THEMES[i].id===id) return ROOM_THEMES[i];
      return null;
    }
  };
})();
