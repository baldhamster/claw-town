// 운영 전 조정할 수치와 임시 리소스. 기간은 한국 시각, 종료 시각 미포함.
// 복각은 같은 set을 참조하는 기간을 추가한다. 기존 set과 ID는 삭제하지 않는다.
(function (root) {
  const furniture = [
    ['clock', '별빛 시계', 1],
    ['lamp', '달빛 등', 1],
    ['slippers', '밤하늘 슬리퍼', 1],
    ['chest', '별사탕 상자', 1],
    ['rug', '초승달 러그', 1],
    ['window', '은하수 창문', 2],
    ['table', '달맞이 테이블', 2],
    ['floor', '별무리 마루', 2],
    ['shelf', '작은 천문대', 2],
    ['display', '유성 유리돔', 3],
    ['bed', '구름 침대', 3],
    ['background', '새벽 하늘 벽지', 3],
    ['lamp', '소원을 담은 별', 4],
  ].map(([base, name, rank]) => ({
    id: 'starlit_' + (rank === 4 ? 'secret' : base),
    base: 'acorn_' + base,
    name,
    rank,
  }));
  const normal = [
    'clock',
    'basket',
    'slippers',
    'lamp',
    'table',
    'rug',
    'window',
    'shelf',
    'bed',
    'display',
    'background',
    'floor',
  ].map((key, i) => ({ id: 'strawberry_' + key, rank: 1 + Math.floor(i / 4) }));
  const config = {
    prices: { always: 1, theme: 3, season: 5 },
    names: {
      cotton: '몽글솜',
      thread: '실타래',
      cloth: '자투리 원단',
      button: '별빛 단추',
      wood: '목재',
      fabric: '패브릭',
      paint: '페인트',
      parts: '장식 부품',
      gem: '별빛 보석',
      piece: '한정 도안 조각',
    },
    gift: { amount: 3, hours: 12, offset: 9 },
    // 일반 재료는 범위 내 정수 균등 가안, 단추는 수량 0부터의 가중치
    recycle: {
      1: { cotton: [1, 3], thread: [0, 1], button: [100] },
      2: { cotton: [2, 4], thread: [0, 2], cloth: [0, 1], button: [100] },
      3: { cotton: [3, 6], thread: [1, 3], cloth: [0, 2], button: [97, 3] },
      4: { cotton: [5, 10], thread: [2, 5], cloth: [1, 3], button: [55, 40, 5] },
    },
    trades: [
      [{ cotton: 5 }, { wood: 1 }],
      [{ cotton: 2, thread: 2 }, { fabric: 1 }],
      [{ thread: 3 }, { paint: 1 }],
      [{ cloth: 2 }, { parts: 1 }],
      [{ button: 1 }, { gem: 1 }],
      [{ button: 1 }, { coins: 50 }],
      [{ button: 1 }, { wood: 5 }],
      [{ button: 1 }, { fabric: 4 }],
      [{ button: 1 }, { paint: 4 }],
      [{ button: 1 }, { parts: 3 }],
    ],
    pieces: [0, 5, 10, 25, 100],
    exchange: [0, 30, 60, 150, 600],
    // 판매가와 레시피는 테스트용. 개별 도안의 cost, sale로 대체 가능.
    sale: { normal: [0, 3, 5, 8], limited: [0, 3, 5, 8, 15] },
    recipes: [
      null,
      { wood: 2, paint: 1 },
      { wood: 4, fabric: 2, paint: 2 },
      { wood: 8, fabric: 4, paint: 3, parts: 2 },
      { wood: 15, fabric: 10, paint: 6, parts: 5 },
    ],
    extra: {
      rug: { fabric: 2 },
      decor_center: { fabric: 1 },
      table: { wood: 2 },
      main_display: { wood: 3 },
      rest_area: { fabric: 3 },
    },
    normal,
    sets: { starlit: furniture },
    seasons: [
      {
        id: 'winter_preview',
        set: 'starlit',
        name: '별빛 오두막 · 임시 시즌',
        start: '2026-12-01T00:00:00+09:00',
        end: '2027-02-01T00:00:00+09:00',
        pool: normal.map((x) => x.id),
        cost: 3,
        // 전체 1,000 기준. 제작 재료 4종 균등 가안
        weights: {
          material: 500,
          normal: 250,
          pieces: { 1: 30, 2: 30, 5: 20, 10: 10, 15: 7, 20: 3 },
          limited: { 1: 90, 2: 40, 3: 17, 4: 3 },
        },
        materials: { wood: [3, 8], fabric: [2, 6], paint: [2, 6], parts: [1, 4] },
      },
    ],
  };
  root.WorkshopData = config;
})(globalThis);
