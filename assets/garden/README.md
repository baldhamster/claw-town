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
| 완성 식물 24종 | `plants/{id}.webp` | 320×268 (바닥 중앙이 흙에 닿게) | **아직 없음 — SVG 폴백** |
| 완성 식물 목록 | `plants/manifest.json` | — | 있음(자동 생성) |

## 완성 식물 24종 id

```
cotton_candy_flower  butter_daisy      strawberry_bell   rabbit_clover
milk_drop_flower     peach_tulip       mint_ribbon_grass mini_sunflower
moon_lily_valley     star_candy_flower cloud_hydrangea   rainbow_clover
fairy_candle         pearl_orchid      butterfly_flower  aurora_rose
crystal_lily         star_candy_tree   dreaming_lotus    crescent_flower
glasshouse_flower    star_world_tree   sleeping_flower_fairy  flower_of_time
```

## 완성 식물 그림을 넣는 방법

1. `plants/` 아래에 위 id 로 파일을 넣는다. 예: `plants/aurora_rose.webp`
2. `npm run build:www` 를 한 번 돌리면 `plants/manifest.json` 이 자동으로 갱신된다.
   (정원은 이 목록에 있는 파일만 불러오므로, 목록에 없으면 콘솔 404 없이 SVG 로 보인다)
3. `main` 에 커밋·푸시하면 라이브에 바로 반영된다.

그림이 없는 동안에도 24종 모두 SVG 아트로 100% 플레이할 수 있다.
