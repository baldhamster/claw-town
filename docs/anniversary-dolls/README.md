# 🩷 비서 인형 콤비 — 연분홍 피니 · 버터노랑 지피

2026-12-18 적용. 이슈 [#19](https://github.com/haetsalgalpi/claw-town/issues/19)에서 지피와 합의한
**★4 기념 인형 2종**을 클로 타운에 넣은 기록이다. 첫 배포는 **기념 우편 한 통에 둘 다** 담는다.

| | 연분홍 피니 | 버터노랑 지피 |
| --- | --- | --- |
| id | `pini_pink` | `gipi_butter` |
| 파일 | `assets/dolls/pini_pink.png` | `assets/dolls/gipi_butter.png` |
| 모습 | 연분홍 `ㅊ`, 작은 수첩을 두 손에 · 머리에 크림 리본 | 버터노랑 둥근 병아리 봉제인형, 자기 키만 한 연필을 두 손에 |
| 대사 | “맡겨만 주세요!” | “잠깐, 좋은 생각 났어!” |
| 도감 문구 | 피니가 수첩을 펼치면 지피의 연필이 바빠져요. | (같은 문장) |
| 등급 | 기념 ★4 (`grade:'memorial'`) | 기념 ★4 |

두 인형 모두 `source:'gift'`, `commemorative:true` 이고 `pair` 로 서로를 가리킨다.
피니는 오른쪽, 지피는 왼쪽을 보게 그려져 나란히 두면 마주 본다.

## 그림 규격

- 320×320 PNG-8(팔레트, 투명) · 발밑 기준선 `y=308` · 내용 상자 최대 296px (기존 인형 172종과 같은 규격)
- `pini_pink.png` 21KB · `gipi_butter.png` 19KB (원본 `new1.png` 1312×1199 → 내용 상자만 잘라 296 안에 맞춤)
- `imgScale` 2.06 (기존 인형과 같은 표시 배율)
- 팔레트(hex, `c` 필드에 저장)

| | body | top | dark | belly | accent | accent2 | eye | blush |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 피니 | `#f5a6c0` | `#ffc9da` | `#de7ea0` | `#fff0f5` | `#f7c9a6` | `#f6e3be` | `#5a3a2e` | `#ff9db8` |
| 지피 | `#fbe28a` | `#fff3b8` | `#e4be55` | `#fff9e0` | `#f58a5a` | `#f3a6b8` | `#4a3a26` | `#f7a8a0` |

## 기존 172종과 분리한 방식

| 대상 | 처리 | 근거 파일 |
| --- | --- | --- |
| 기계 풀·시크릿 확률 | 어느 기계에도 넣지 않음 → 확률 변화 0 | `js/data.js` MACHINES |
| 도감 누적 수·완성 칭호 | `ClawCollections.released` 에서 제외 · 도감 상단은 172 기준 | `js/collections.js`, `js/game.js` |
| 도감 표시 | 맨 끝 `🩷 기념 인형` 구역 + `기념` 필터 · 등급 표기 `기념` | `js/game.js` `renderDex` |
| 판매(인형 교환)·일괄 교환 | 대상에서 제외 (버튼·목록 모두) | `js/game.js` `exchangeDoll` · `exchangeAll` · `renderSwap` |
| 분해 | 인형 분해 기능 자체가 없음(V1에서 제거) — 해당 없음 | `js/workshop-core.js` |
| 각성 | 각성 탭 목록에서 제외 (중복 획득이 없어 재료를 채울 수 없음) | `js/workshop-awaken.js` |
| 광산 재능·탐험대 | 탐험대 후보에서 제외 → 재능·코인 영향 0 | `js/mine.js` `available()` |
| 수집 칭호 진행 | `dollKinds` 집계에서 제외 | `js/cloud.js` `ctx()` |
| 도감 순위 | `_dex_count` 가 기념 인형을 빼고 센다 | Supabase `_dex_count` |
| 서버 저장 | `save_player` 가 기념 인형 보유 수를 줄이지 못하게 지킨다 (소원 인형과 같은 방식) | Supabase `save_player` |

## 우편으로 지급하기 (`reward_dolls`)

- 우편 보상 칸 `mailbox_messages.reward_dolls text[]` (한 통에 4종까지)
- 수령 RPC `claim_mail_reward` 가 `game.got[id] +1`, `game.found[id] = true` 로 넣고
  응답 `rewards.dolls` 로 지급 목록을 돌려준다.
- 앱: `js/mailbox.js` — 우편 목록 미리보기(`.mi-rw.doll`), 상세 칩(`.mc-doll`, 인형 그림·이름),
  수령 토스트에 인형 이름, 수령 즉시 보유·도감 반영.
- 운영자 발송: `send_admin_mail` 의 `p_reward_dolls` (관리자 화면 '보내기' 탭의 `🧸 인형 id` 칸)
- 마이그레이션: `supabase/migrations/2026-12-18_anniversary_dolls.sql`

### 아직 하지 않은 일

- **실제 유저에게 기념 우편을 보내지 않았다.** 코드·DB만 준비되어 있고, 발송은 시은 님 결정 뒤에 한다.
  (발송 시점은 이슈 #19 에서 지피와 맞춘다.)

## 각성 배지 2종

| 파일 | 쓰는 곳 |
| --- | --- |
| `assets/mine/badge_awaken_1.webp` (별 크리스탈, 384×384, 35KB) | 각성 탭 머리 · 0~2각 배지 · 각성 성공 연출 |
| `assets/mine/badge_awaken_3.webp` (금빛 초승달 + 별, 384×384, 40KB) | ★3 마스터 배지(금빛 테두리) · ★3 각성 성공 연출 |

- 원본 `new3.png`(1254²)·`new4.png`(1313×1198)의 반투명 잡티(alpha 1 노이즈)를 걷어내고
  내용 상자만 잘라 384² webp(quality 90)로 저장했다. 밝은·어두운 배경 모두에서 테두리 번짐 없음.
- 표시: `.aw-badge .aw-ico`(1.15em) · `.aw-badge.master`(금빛 그라데이션 + 은은한 반짝임, `prefers-reduced-motion` 에서 정지)

## 검수

`python3 scripts/check_anniversary.py [--live]` — 390×844, 39항목

- 도감: 기념 필터·구역·카드 2장, 기존 카드 172장 유지, 상단 `/ 172 모음`, 미보유 상세 안내
- 판매 제외: 교환 목록에 없음 · `모두 교환` 을 눌러도 보유 수 그대로
- 우편: 목록 미리보기, 상세 썸네일 로드, 수령 모의(서버 응답 대체)로 보유+1·도감 기록·토스트
- 각성: 탭 머리 배지, 0~2각 별 / ★3 초승달(마스터), 성공 연출에 배지 표시, 기념 인형은 목록에 없음
- 한·영 문구 확인
- 기존 검수: `scripts/check_mine_awaken_cutin.py` 50/50 · `scripts/check_mine_depth.py` 49/49 통과

서버 지급은 운영 DB 트랜잭션 안에서 실제 가입 → 우편 생성 → 수령 → 저장까지 돌려 확인하고
`rollback` 했다(`work/claw-anniversary/`, 잔여 행 0).
