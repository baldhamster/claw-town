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
    { id:'main_display',   no:'02', name:'대형 진열장',  cat:'storage',   group:'storage',layer:4, plush:6 },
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
      note:'가구 10 · 벽지 · 바닥 · 무료 지급', accent:'#f2a05a',
      cover:'assets/myroom/starter_room_cover.jpg' },
    { id:'strawberry_cottage', name:'딸기우유 코티지', emoji:'🍓', sub:'딸기우유처럼 분홍빛으로 달콤한 방',
      note:'인테리어 컬렉션 01 · 12종 · 총 1,550코인', accent:'#f28cab', total:1550,
      cover:'assets/myroom/strawberry_cottage_cover.jpg' },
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
      plushSlots:[ { x:40, y:77, w:42 }, { x:16, y:34, w:42 }, { x:87, y:40, w:30 } ],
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
      place:{ left:77, bottom:0.5, w:14 },
      plushSlots:[ { x:47, y:60, w:86 } ],
      desc:'제일 아끼는 인형을 올려 두는 상자 · 인형 1명' }
  ];

  /* =========================================================
     인테리어 컬렉션 01 · 🍓 딸기우유 코티지 (12종 · 총 1,550코인)
     ========================================================= */
  ROOM_ITEMS.push(
    { id:'strawberry_clock', slot:'wall_left', theme:'strawberry_cottage', name:'딸기잼 벽시계', price:70,
      img:'assets/myroom/strawberry_clock.png', w:294, h:467,
      place:{ left:0.5, bottom:79, w:9 },
      desc:'달콤한 딸기잼처럼 행복한 순간들을 차곡차곡 담아주는 벽시계.' },

    { id:'strawberry_shelf', slot:'main_display', theme:'strawberry_cottage', name:'딸기우유 찬장', price:280,
      img:'assets/myroom/strawberry_shelf.png', w:396, h:532,
      place:{ left:9, bottom:33, w:28 },
      /* 공통 2열×3행 — 1·2 위 / 3·4 가운데 / 5·6 아래 */
      plushSlots:[ { x:28.5, y:55, w:45 }, { x:71.5, y:55, w:45 },
                   { x:28.5, y:38, w:45 }, { x:71.5, y:38, w:45 },
                   { x:28.5, y:21, w:45 }, { x:71.5, y:21, w:45 } ],
      desc:'소중한 인형들에게 선물하는 달콤하고 포근한 보금자리.' },

    { id:'strawberry_bed', slot:'rest_area', theme:'strawberry_cottage', name:'딸기구름 침대', price:230,
      img:'assets/myroom/strawberry_bed.png', w:525, h:472,
      place:{ left:58, bottom:4, w:38 },
      desc:'딸기우유빛 구름 위에 누운 듯 포근한 꿈을 선물하는 침대.' },

    { id:'strawberry_window', slot:'wall_right', theme:'strawberry_cottage', name:'딸기밭 너머 창문', price:90,
      img:'assets/myroom/strawberry_window.png', night:'assets/myroom/strawberry_window_night.png',
      w:473, h:442,
      place:{ left:38.5, bottom:52, w:29 },
      desc:'창문을 열면 달콤한 딸기 향기가 바람을 타고 들어올 것만 같다.' },

    { id:'strawberry_basket', slot:'decor_left', theme:'strawberry_cottage', name:'갓 따온 딸기 바구니', price:50,
      img:'assets/myroom/strawberry_basket.png', w:430, h:436,
      place:{ left:0.5, bottom:1.5, w:12 },
      desc:'아침 햇살을 머금은 싱그러운 딸기를 한가득 담았다.' },

    { id:'strawberry_table', slot:'table', theme:'strawberry_cottage', name:'딸기 티파티', price:120,
      img:'assets/myroom/strawberry_table.png', w:553, h:432,
      place:{ left:22, bottom:9, w:25 },
      desc:'향긋한 차와 달콤한 케이크가 함께하는 행복한 오후.' },

    { id:'strawberry_slippers', slot:'decor_center', theme:'strawberry_cottage', name:'폭신폭신 토끼 슬리퍼', price:50,
      img:'assets/myroom/strawberry_slippers.png', w:498, h:320,
      place:{ left:50, bottom:1, w:12 },
      desc:'지친 하루를 마치고 집에 돌아왔을 때 가장 먼저 반겨주는 폭신한 토끼 슬리퍼.' },

    { id:'strawberry_lamp', slot:'decor_right', theme:'strawberry_cottage', name:'딸기꽃 스탠드', price:70,
      img:'assets/myroom/strawberry_lamp.png', w:321, h:527,
      place:{ left:47.5, bottom:26, w:10 },
      nightGlow:{ x:32, y:58, r:42 },
      desc:'어두운 밤이면 작은 딸기꽃이 따뜻한 빛을 피워낸다.' },

    { id:'strawberry_background', slot:'background', theme:'strawberry_cottage', name:'딸기빛 벽지', price:230,
      img:'assets/myroom/strawberry_background.jpg', w:1280, h:768, kind:'bg', nightTint:'soft',
      desc:'작은 딸기와 하얀 꽃들이 피어난 사랑스러운 분홍빛 벽지.' },

    { id:'strawberry_floor', slot:'floor', theme:'strawberry_cottage', name:'크림버터 마룻바닥', price:120,
      img:'assets/myroom/strawberry_floor.jpg', w:1600, h:640, kind:'bg', nightTint:'soft',
      desc:'부드러운 버터크림을 닮은 따뜻한 원목 마룻바닥.' },

    { id:'strawberry_rug', slot:'rug', theme:'strawberry_cottage', name:'딸기 한 조각', price:70,
      img:'assets/myroom/strawberry_rug.png', w:549, h:383,
      place:{ left:17, bottom:1, w:36 },
      desc:'커다란 딸기 위에 올라선 듯 폭신하고 달콤한 러그.' },

    { id:'strawberry_display', slot:'special_display', theme:'strawberry_cottage', name:'생크림 케이크 받침대', price:170,
      img:'assets/myroom/strawberry_display.png', w:480, h:623,
      place:{ left:82, bottom:0.5, w:14.5 },
      plushSlots:[ { x:54, y:55, w:58 } ],
      desc:'가장 소중한 인형을 세상에서 가장 달콤한 보물로 만들어주는 진열대.' }
  );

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
