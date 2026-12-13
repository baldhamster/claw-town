# assets/garden — 마법의 정원 그림

정원은 아래 경로의 파일이 있으면 그 그림을 쓰고, 없으면 `js/garden.js` 의 SVG 폴백을 그린다.
**파일만 넣으면 코드 수정 없이 바로 적용된다.** (파일 이름은 바꾸지 말 것)

| 쓰임 | 파일 | 크기(권장) | 상태 |
| --- | --- | --- | --- |
| 정원 배경 (낮·밤 공용, 밤은 CSS 로 어둡게) | `garden.jpg` | 864×1536 (9:16) | 있음 |
| 잠긴 밭 | `plot-wild.webp` | 480×300 | 있음 |
| 빈 밭(마른 흙) | `plot-dry.webp` | 480×300 | 있음 |
| 물 준 밭 | `plot-wet.webp` | 480×300 | 있음 |
| 파종 완료 | `grow-seed.webp` | 320×268 | 있음 |
| 발아(새싹) | `grow-sprout.webp` | 320×268 | 있음 |
| 성장 중(잎) | `grow-leaves.webp` | 320×268 | 있음 |
| 개화 직전(꽃봉오리) | `grow-bud.webp` | 320×268 | 있음 |
| 일반 씨앗 | `seed-cream.webp` | 336×336 | 있음 |
| 중급 씨앗 | `seed-green.webp` | 336×336 | 있음 |
| 희귀 씨앗 | `seed-violet.webp` | 336×336 | 있음 |
| 전설 씨앗 | `seed-star.webp` | 336×336 | 있음 |
| 물뿌리개 Lv.1~2 | `can-cream.webp` | 304×240 | 있음 |
| 물뿌리개 Lv.3~4 | `can-green.webp` | 304×240 | 있음 |
| 물뿌리개 Lv.5~6 | `can-pink.webp` | 304×240 | 있음 |
| 물뿌리개 Lv.7~8 | `can-blue.webp` | 304×240 | 있음 |
| 물뿌리개 Lv.9~10 | `can-purple.webp` | 304×240 | 있음 |
| 완성 식물 24종 | `plants/{별}/NN-이름.webp` | 320×400 (바닥 중앙이 흙에 닿게) | 있음(PR #29) |
| 완성 식물 목록 | `plants/manifest.json` | — | 있음(자동 생성) |

## 완성 식물 24종 — 파일 ↔ 도감 id

| 등급 | 파일 | 도감 id | 이름 |
| --- | --- | --- | --- |
| ★ | `plants/1star/01-lily.webp` | `milk_drop_flower` | 우유방울꽃 |
| ★ | `plants/1star/02-tulip.webp` | `peach_tulip` | 복숭아 튤립 |
| ★ | `plants/1star/03-foliage.webp` | `mint_ribbon_grass` | 민트 리본풀 |
| ★ | `plants/1star/04-sunflower.webp` | `mini_sunflower` | 꼬마 해바라기 |
| ★ | `plants/1star/05-hydrangea.webp` | `cotton_candy_flower` | 솜사탕꽃 |
| ★ | `plants/1star/06-daisy.webp` | `butter_daisy` | 버터 데이지 |
| ★ | `plants/1star/07-bells.webp` | `strawberry_bell` | 딸기방울꽃 |
| ★ | `plants/1star/08-bunny-tail.webp` | `rabbit_tail_grass` | 토끼꼬리풀 |
| ★★ | `plants/2star/01-blue-bells.webp` | `moon_lily_valley` | 달빛 은방울꽃 |
| ★★ | `plants/2star/02-star-flowers.webp` | `star_candy_flower` | 별사탕꽃 |
| ★★ | `plants/2star/03-cloud-mushroom.webp` | `cloud_mushroom` | 구름 버섯 |
| ★★ | `plants/2star/04-rainbow-clover.webp` | `rainbow_clover` | 무지개 클로버 |
| ★★ | `plants/2star/05-flame-lily.webp` | `flame_lily` | 불꽃 백합 |
| ★★ | `plants/2star/06-orchid.webp` | `pearl_orchid` | 진주 난초 |
| ★★ | `plants/2star/07-butterfly.webp` | `butterfly_flower` | 나비꽃 |
| ★★★ | `plants/3star/01-galaxy-rose.webp` | `aurora_rose` | 오로라 장미 |
| ★★★ | `plants/3star/02-crystal-lily.webp` | `crystal_lily` | 수정 백합 |
| ★★★ | `plants/3star/03-star-tree.webp` | `star_candy_tree` | 별사탕 나무 |
| ★★★ | `plants/3star/04-pearl-lotus.webp` | `dreaming_lotus` | 꿈꾸는 연꽃 |
| ★★★ | `plants/3star/05-twilight-bells.webp` | `twilight_bells` | 황혼의 종꽃 |
| ★★★ | `plants/3star/06-glass-flower.webp` | `glasshouse_flower` | 유리온실 꽃 |
| SECRET | `plants/secret/01-fairy.webp` | `sleeping_flower_fairy` | 잠자는 꽃의 요정 |
| SECRET | `plants/secret/02-seasons.webp` | `flower_of_seasons` | 사계의 꽃 |
| SECRET | `plants/secret/03-galaxy-tree.webp` | `star_world_tree` | 별을 품은 세계수 |

경로는 `js/garden-data.js` 의 각 식물 `img` 에 그대로 적혀 있다. 그림을 바꾸려면 같은 파일 이름으로 덮어쓰면 되고,
id 나 파일 이름을 바꾸면 `garden-data.js` 의 `img` 도 함께 고친다.

## 다른 그림을 넣는 방법

1. 위 표의 경로에 파일을 덮어쓰거나, 새 식물이면 `garden-data.js` 의 `img` 를 채운다.
2. `npm run build:www` 를 한 번 돌리면 `plants/manifest.json` 이 다시 만들어지고 `www/`(안드로이드 앱)에 함께 복사된다.
3. `main` 에 커밋·푸시하면 라이브에 바로 반영된다.

그림이 없거나 목록에서 빠진 식물은 콘솔 404 없이 `js/garden.js` 의 SVG 아트로 보인다.
