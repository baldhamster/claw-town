/* =========================================================
   마법의 정원 — 데이터
   · 식물 도감 24종 (★8 · ★★7 · ★★★6 · SECRET 3)
   · 씨앗 4종 · 물뿌리개 Lv.1~10 · 밭 해금 가격
   그림은 assets/garden/... 에 파일이 생기면 그 파일을 쓰고,
   없으면 js/garden.js 의 SVG 아트가 대신 그려진다.
   ========================================================= */
(function (root) {
  'use strict';

  /* 등급 — 별 표기·보상 코인·색 */
  var GRADES = {
    common: { key: 'common', label: '★', stars: 1, name: '일반', coin: 140, color: '#7fae72', tint: '#eaf6e2' },
    uncommon: { key: 'uncommon', label: '★★', stars: 2, name: '중급', coin: 320, color: '#7f6ec4', tint: '#eee9ff' },
    rare: { key: 'rare', label: '★★★', stars: 3, name: '희귀', coin: 760, color: '#d4557e', tint: '#ffe7ee' },
    secret: { key: 'secret', label: 'SECRET', stars: 4, name: '전설', coin: 2600, color: '#c8912f', tint: '#fff4d8' },
  };
  var GRADE_ORDER = ['common', 'uncommon', 'rare', 'secret'];

  /* 24종 — arch 는 SVG 폴백 그림 모양, img 는 PR #29 로 들어온 완성 그림.
     이름·설명은 완성 그림(수채화)에 맞춰 두었다. */
  var PLANTS = [
    /* ---------- ★ 일반 8 ---------- */
    { id: 'milk_drop_flower', name: '우유방울꽃', grade: 'common', arch: 'drop',
      img: 'assets/garden/plants/1star/01-lily.webp',
      c1: '#ffffff', c2: '#ffeccd', c3: '#9fd6a8',
      desc: '우유빛 방울이 조랑조랑 매달린 꽃. 코를 대면 달콤하고 포근한 냄새가 나요.' },
    { id: 'peach_tulip', name: '복숭아 튤립', grade: 'common', arch: 'tulip',
      img: 'assets/garden/plants/1star/02-tulip.webp',
      c1: '#ffb08f', c2: '#ff8a6b', c3: '#87c98f',
      desc: '복숭아빛으로 물든 튤립. 꽃잎 끝이 살짝 발그레해요.' },
    { id: 'mint_ribbon_grass', name: '민트 리본풀', grade: 'common', arch: 'grass',
      img: 'assets/garden/plants/1star/03-foliage.webp',
      c1: '#9fe6c9', c2: '#65c9a6', c3: '#4fae8b',
      desc: '민트빛과 크림빛이 번갈아 든 잎풀. 정원사들이 작은 선물을 묶을 때 써요.' },
    { id: 'mini_sunflower', name: '꼬마 해바라기', grade: 'common', arch: 'sunflower',
      img: 'assets/garden/plants/1star/04-sunflower.webp',
      c1: '#ffd166', c2: '#b07a35', c3: '#84c98f',
      desc: '손바닥만 한 해바라기. 해를 닮아서인지 하루 종일 웃고 있어요.' },
    { id: 'cotton_candy_flower', name: '솜사탕꽃', grade: 'common', arch: 'poof',
      img: 'assets/garden/plants/1star/05-hydrangea.webp',
      c1: '#ffc4dd', c2: '#fff3f9', c3: '#8fd3a0',
      desc: '구름처럼 폭신한 분홍 꽃송이. 만지면 솜사탕 냄새가 살짝 나요.' },
    { id: 'butter_daisy', name: '버터 데이지', grade: 'common', arch: 'daisy',
      img: 'assets/garden/plants/1star/06-daisy.webp',
      c1: '#ffe6a8', c2: '#f7b955', c3: '#8ccf9a',
      desc: '아침마다 버터 한 조각을 얹은 듯 노랗게 피어나는 데이지.' },
    { id: 'strawberry_bell', name: '딸기방울꽃', grade: 'common', arch: 'bell',
      img: 'assets/garden/plants/1star/07-bells.webp',
      c1: '#ff8f9e', c2: '#ffe1e6', c3: '#84c98f',
      desc: '딸기 모양 방울이 바람에 조랑조랑. 흔들면 새콤한 향이 퍼져요.' },
    { id: 'rabbit_tail_grass', name: '토끼꼬리풀', grade: 'common', arch: 'grass',
      img: 'assets/garden/plants/1star/08-bunny-tail.webp',
      c1: '#fff1d8', c2: '#e9cfa6', c3: '#9ccf9f',
      desc: '토끼 꼬리처럼 폭신한 이삭이 달린 풀. 쓰다듬으면 몰랑몰랑해요.' },

    /* ---------- ★★ 중급 7 ---------- */
    { id: 'moon_lily_valley', name: '달빛 은방울꽃', grade: 'uncommon', arch: 'bell',
      img: 'assets/garden/plants/2star/01-blue-bells.webp',
      c1: '#e8f0ff', c2: '#ffe9a8', c3: '#8fb7d6', glow: true,
      desc: '달빛을 머금으면 은은하게 빛나는 푸른 방울꽃. 밤에만 향이 진해져요.' },
    { id: 'star_candy_flower', name: '별사탕꽃', grade: 'uncommon', arch: 'star',
      img: 'assets/garden/plants/2star/02-star-flowers.webp',
      c1: '#ffe07a', c2: '#ff9ec6', c3: '#8ccf9a', glow: true,
      desc: '별 모양 꽃잎이 사탕처럼 반짝여요. 하나 따서 먹으면 달다고 해요.' },
    { id: 'cloud_mushroom', name: '구름 버섯', grade: 'uncommon', arch: 'cluster',
      img: 'assets/garden/plants/2star/03-cloud-mushroom.webp',
      c1: '#c9d8ff', c2: '#a48ff0', c3: '#8ccf9a',
      desc: '구름을 닮은 갓 아래에 잔별이 내려앉은 버섯. 만지면 폭신해요.' },
    { id: 'rainbow_clover', name: '무지개 클로버', grade: 'uncommon', arch: 'clover',
      img: 'assets/garden/plants/2star/04-rainbow-clover.webp',
      c1: '#ffb3c7', c2: '#a9d8ff', c3: '#b6e6a8', rainbow: true,
      desc: '잎마다 다른 빛을 품은 클로버. 비 온 뒤에 가장 선명해져요.' },
    { id: 'flame_lily', name: '불꽃 백합', grade: 'uncommon', arch: 'candle',
      img: 'assets/garden/plants/2star/05-flame-lily.webp',
      c1: '#fff0c2', c2: '#ffb35c', c3: '#8ccf9a', glow: true,
      desc: '꽃잎 끝이 작은 촛불처럼 타오르는 백합. 요정들이 길을 잃지 않게 밤새 켜 둬요.' },
    { id: 'pearl_orchid', name: '진주 난초', grade: 'uncommon', arch: 'orchid',
      img: 'assets/garden/plants/2star/06-orchid.webp',
      c1: '#fff6fb', c2: '#e7d2f0', c3: '#8cc9a8',
      desc: '꽃잎마다 진주 같은 이슬이 맺혀요. 조용한 방에 두면 향이 오래가요.' },
    { id: 'butterfly_flower', name: '나비꽃', grade: 'uncommon', arch: 'butterfly',
      img: 'assets/garden/plants/2star/07-butterfly.webp',
      c1: '#b6a8ff', c2: '#ffd6ec', c3: '#87c98f',
      desc: '나비가 앉은 줄 알았는데 꽃이었어요. 바람이 불면 같이 팔랑여요.' },

    /* ---------- ★★★ 희귀 6 ---------- */
    { id: 'aurora_rose', name: '오로라 장미', grade: 'rare', arch: 'rose',
      img: 'assets/garden/plants/3star/01-galaxy-rose.webp',
      c1: '#ff9ec6', c2: '#8fd8ff', c3: '#7fc59a', glow: true,
      desc: '꽃잎을 넘길 때마다 초록·보라·분홍빛이 번지는 장미. 오로라를 담았다고 해요.' },
    { id: 'crystal_lily', name: '수정 백합', grade: 'rare', arch: 'lily',
      img: 'assets/garden/plants/3star/02-crystal-lily.webp',
      c1: '#cdeeff', c2: '#ffffff', c3: '#8fd6c4', glow: true,
      desc: '유리처럼 맑은 꽃잎. 낮에는 햇빛을, 밤에는 별빛을 모아 빛나요.' },
    { id: 'star_candy_tree', name: '별사탕 나무', grade: 'rare', arch: 'tree',
      img: 'assets/garden/plants/3star/03-star-tree.webp',
      c1: '#ffd97a', c2: '#ff9ec6', c3: '#6fbb8c', glow: true,
      desc: '가지마다 별사탕이 열리는 작은 나무. 흔들면 사르르 소리가 나요.' },
    { id: 'dreaming_lotus', name: '꿈꾸는 연꽃', grade: 'rare', arch: 'lotus',
      img: 'assets/garden/plants/3star/04-pearl-lotus.webp',
      c1: '#ffc7e0', c2: '#fff3c8', c3: '#84c9a8', glow: true,
      desc: '물 위에 떠서 꿈을 피우는 연꽃. 달빛 아래에서 천천히 열려요.' },
    { id: 'twilight_bells', name: '황혼의 종꽃', grade: 'rare', arch: 'bell',
      img: 'assets/garden/plants/3star/05-twilight-bells.webp',
      c1: '#c9d8ff', c2: '#ffe9a8', c3: '#7f9fc4', glow: true,
      desc: '해가 지면 남색으로 물드는 종꽃. 황혼 무렵에 가장 곱게 빛나요.' },
    { id: 'glasshouse_flower', name: '유리온실 꽃', grade: 'rare', arch: 'glass',
      img: 'assets/garden/plants/3star/06-glass-flower.webp',
      c1: '#bfe6ff', c2: '#ffd9ec', c3: '#8ccf9a', glow: true,
      desc: '유리처럼 투명한 꽃잎이 겹겹이. 온실 밖으로는 향이 새어 나가지 않아요.' },

    /* ---------- SECRET 전설 3 ---------- */
    { id: 'sleeping_flower_fairy', name: '잠자는 꽃의 요정', grade: 'secret', arch: 'fairy',
      img: 'assets/garden/plants/secret/01-fairy.webp',
      c1: '#ffc4dd', c2: '#fff3c8', c3: '#8ccf9a', glow: true,
      desc: '꽃잎 침대에서 새근새근 잠든 요정. 깨우지 말고 조용히 물만 주세요.' },
    { id: 'flower_of_seasons', name: '사계의 꽃', grade: 'secret', arch: 'clock',
      img: 'assets/garden/plants/secret/02-seasons.webp',
      c1: '#ffe7a8', c2: '#c9b6ff', c3: '#7fc59a', glow: true,
      desc: '봄·여름·가을·겨울의 빛이 한 송이에 겹친 꽃. 꽃잎을 세면 계절이 바뀌어요.' },
    { id: 'star_world_tree', name: '별을 품은 세계수', grade: 'secret', arch: 'worldtree',
      img: 'assets/garden/plants/secret/03-galaxy-tree.webp',
      c1: '#ffd97a', c2: '#b6a8ff', c3: '#6fbb8c', glow: true,
      desc: '수백 개의 별을 가지에 매달고 있는 세계수. 정원에서 가장 오래된 생명이에요.' },
  ];

  /* 실제 리소스 경로 — 파일 이름은 PR #29 로 들어온 17종 그대로 쓴다.
     완성 식물(plants/{id}.webp)은 아직 없어서 없으면 SVG 로 그린다. */
  var ASSETS = {
    bg: 'assets/garden/garden.jpg',
    plot: {
      locked: 'assets/garden/plot-wild.webp',
      empty: 'assets/garden/plot-dry.webp',
      planted: 'assets/garden/plot-dry.webp',
      watered: 'assets/garden/plot-wet.webp',
      sprout1: 'assets/garden/plot-wet.webp',
      sprout2: 'assets/garden/plot-wet.webp',
      bud: 'assets/garden/plot-wet.webp',
      bloomed: 'assets/garden/plot-wet.webp',
    },
    grow: {
      planted: 'assets/garden/grow-seed.webp',
      sprout1: 'assets/garden/grow-sprout.webp',
      sprout2: 'assets/garden/grow-leaves.webp',
      bud: 'assets/garden/grow-bud.webp',
    },
    plant: function (id) { return 'assets/garden/plants/' + id + '.webp'; },
    plantManifest: 'assets/garden/plants/manifest.json',
  };

  /* 씨앗 — 어떤 꽃이 나올지 개화 전까지는 알 수 없다 */
  var SEEDS = [
    { id: 1, name: '일반 씨앗', price: 100, minutes: 15, c1: '#cdebc8', c2: '#8cc98a',
      img: 'assets/garden/seed-cream.webp',
      odds: { common: 80, uncommon: 20, rare: 0, secret: 0 },
      line: '★ 위주 · 가끔 ★★' },
    { id: 2, name: '중급 씨앗', price: 250, minutes: 30, c1: '#d8d0ff', c2: '#8d7be0',
      img: 'assets/garden/seed-green.webp',
      odds: { common: 20, uncommon: 72, rare: 8, secret: 0 },
      line: '★★ 위주 · ★·★★★ 섞임' },
    { id: 3, name: '희귀 씨앗', price: 600, minutes: 60, c1: '#ffd0dc', c2: '#e06a8e',
      img: 'assets/garden/seed-violet.webp',
      odds: { common: 0, uncommon: 25, rare: 70, secret: 5 },
      line: '★★★ 위주 · SECRET 소량' },
    { id: 4, name: '전설 씨앗', price: 1200, minutes: 120, c1: '#ffe6ad', c2: '#d19a2e',
      img: 'assets/garden/seed-star.webp',
      odds: { common: 0, uncommon: 0, rare: 65, secret: 35 },
      line: '★★★·SECRET 특화' },
  ];

  /* 밭 — 1~3 은 무료, 4~9 는 순서대로 코인 해금 */
  var PLOT_UNLOCK_COSTS = [300, 500, 800, 1200, 1800, 2500];
  var FREE_PLOTS = 3;
  var PLOT_COUNT = 9;

  /* 물뿌리개 — 단계별 성장 시간 단축(레벨당 5%p, Lv.10 45%) + 보너스 수확 확률 */
  var CAN_COST = [150, 300, 500, 800, 1200, 1800, 2600, 3800, 5500]; /* Lv.2 ~ Lv.10 */
  var CAN_LOOK = [
    { name: '크림 물뿌리개', tone: '#fff1d6', trim: '#e6c48f', img: 'assets/garden/can-cream.webp' },
    { name: '크림 물뿌리개', tone: '#fff1d6', trim: '#e6c48f', img: 'assets/garden/can-cream.webp' },
    { name: '민트 물뿌리개', tone: '#d7f6e6', trim: '#7fc9a6', img: 'assets/garden/can-green.webp' },
    { name: '민트 물뿌리개', tone: '#d7f6e6', trim: '#7fc9a6', img: 'assets/garden/can-green.webp' },
    { name: '분홍 꽃 물뿌리개', tone: '#ffdcea', trim: '#ef93b5', img: 'assets/garden/can-pink.webp' },
    { name: '분홍 꽃 물뿌리개', tone: '#ffdcea', trim: '#ef93b5', img: 'assets/garden/can-pink.webp' },
    { name: '은빛 푸른수정 물뿌리개', tone: '#e4ecf6', trim: '#8fb6d6', img: 'assets/garden/can-blue.webp' },
    { name: '은빛 푸른수정 물뿌리개', tone: '#e4ecf6', trim: '#8fb6d6', img: 'assets/garden/can-blue.webp' },
    { name: '황금 별 물뿌리개', tone: '#ffe9ad', trim: '#d19a2e', img: 'assets/garden/can-purple.webp' },
    { name: '황금 별 물뿌리개', tone: '#ffe9ad', trim: '#d19a2e', img: 'assets/garden/can-purple.webp' },
  ];
  function canReduction(level) { return Math.max(0, Math.min(10, level) - 1) * 0.05; }
  function canBonus(level) { return 0.04 + Math.max(0, Math.min(10, level) - 1) * 0.016; }
  function canCost(level) { return level >= 10 ? null : CAN_COST[level - 1]; }

  /* 수확 보너스로 가끔 나오는 공방 재료 */
  var BONUS_MATERIAL = {
    common: [['cotton', 2, 3]],
    uncommon: [['thread', 2, 3]],
    rare: [['cloth', 1, 2], ['parts', 1, 1]],
    secret: [['button', 1, 1], ['gem', 1, 1]],
  };

  /* 성장 단계 — 물을 준 뒤 흐른 시간 비율로 정해진다 */
  var STAGES = ['planted', 'watered', 'sprout1', 'sprout2', 'bud', 'bloomed'];
  var STAGE_LABEL = {
    locked: '잠긴 밭', empty: '빈 밭', planted: '씨앗', watered: '물 주는 중',
    sprout1: '새싹', sprout2: '잎이 자라는 중', bud: '꽃봉오리', bloomed: '활짝',
  };

  var BY_ID = {};
  PLANTS.forEach(function (p) { BY_ID[p.id] = p; });

  root.GardenData = {
    GRADES: GRADES, GRADE_ORDER: GRADE_ORDER,
    PLANTS: PLANTS, BY_ID: BY_ID,
    SEEDS: SEEDS, seedById: function (id) { return SEEDS[(id | 0) - 1] || SEEDS[0]; },
    PLOT_COUNT: PLOT_COUNT, FREE_PLOTS: FREE_PLOTS, PLOT_UNLOCK_COSTS: PLOT_UNLOCK_COSTS,
    CAN_COST: CAN_COST, CAN_LOOK: CAN_LOOK,
    canReduction: canReduction, canBonus: canBonus, canCost: canCost,
    BONUS_MATERIAL: BONUS_MATERIAL,
    ASSETS: ASSETS,
    STAGES: STAGES, STAGE_LABEL: STAGE_LABEL,
    plantById: function (id) { return BY_ID[id] || null; },
    plantsByGrade: function (g) { return PLANTS.filter(function (p) { return p.grade === g; }); },
    /* 파일이 있으면 그 그림, 없으면 SVG — 경로 규칙은 assets/garden/README.md 참고 */
    asset: function (path) { return 'assets/garden/' + path; },
    canLook: function (level) { return CAN_LOOK[Math.max(1, Math.min(10, level)) - 1]; },
  };
})(window);
