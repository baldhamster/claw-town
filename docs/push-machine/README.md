# 푸쉬 뽑기 (Push Machine)

뽑기방 로비 맨 위에 붙는 **상시 푸쉬 기계**. 손잡이를 아래로 당겨 힘을, 좌우로 기울여 방향을 정한 뒤 놓으면
막대가 인형을 위로 밀어 올리고, 인형이 위쪽 **출구** 자리에 걸치면 획득합니다.

- 첫 기계: **푸른 바다 친구들** (인형 13종 · 1코인/1회 · 10분 리필 · 초기화 티켓)
- 13종을 모두 도감에 등록하면 전설 칭호 **🌊 바다가 품은 아이** (`aquarium_master`)
- 판 상태(밀린 위치·각도·다음 인형 순서·리필 시각)는 계정 프로필에 기계별로 저장된다

## 파일 나누기

| 파일 | 맡는 것 | 고칠 때 |
|---|---|---|
| `js/push-machine.js` | 무대 좌표(`BOARD`)·밀기 판정·리필 계산, 기계 등록소 `ClawPushMachines` | 물리·판정을 바꿀 때 (테마와 무관) |
| `js/<테마>-data.js` (예: `aquarium-data.js`) | 그 기계의 인형 목록·판 배치(`layouts`)·칭호 | 테마를 더하거나 인형을 바꿀 때 |
| `js/push-screen.js` | 화면 하나로 여러 기계를 그리는 뷰, 로비 입구 목록 | 조작감·연출 |
| `js/game.js` | `pushMachines[기계 id]` 저장, 코인·도감·칭호·획득 카드 연결 | 저장·경제 연결 |

## 새 기계 추가하기

1. `js/aquarium-data.js` 를 복사해 `js/<새 테마>-data.js` 로 저장하고
   `CLAW_DATA.DOLLS.push(...)` 로 인형을 더한다. `layouts` 의 `x·y·angle` 은 무대 좌표
   (가로 320 × 세로 396, 손잡이 중심 `x:160, y:306`, 출구 턱 `y:62`) 기준이다.
2. 같은 파일 끝에서 기계를 등록한다.

   ```js
   window.ClawPushMachines.register({
     id:'my_machine',            // 저장 키 · 도감 필터 id
     name:'내 푸쉬 기계',         // 로비 입구·화면 제목
     note:'푸쉬 뽑기 · 상시 이용 · 5종',
     source:'my_machine',        // 인형 def.source 와 같게
     dolls:[...], layouts:[...], // layouts.length 만큼 순서대로 채워진다
     title:{ id:'my_machine_master', name:'칭호 이름', icon:'png 파일', ... }
   });
   ```
3. `index.html` 에 스크립트 한 줄을 추가한다 ( `push-machine.js` 뒤, `game.js` 앞 ).
4. 칭호를 쓰면 Supabase `title_badge()` 화이트리스트에 id 를 넣는다 (`work/claw-supabase/migrations` 참고).

로비 입구 버튼과 화면 제목은 등록소에서 자동으로 만들어지므로 HTML 은 손대지 않아도 된다.
기계별 판 상태는 `profile.pushMachines[기계 id]` 에 따로 담기므로 기계를 여러 개 붙여도 서로 섞이지 않는다.

## 지금 정해진 규칙

- 한 번 밀기 = 1코인. 놓쳐도 인형은 미끄러진 자리에 남고, 다시 밀어 출구 쪽으로 옮길 수 있다.
- 10분마다(또는 초기화 티켓 1장) 다음 인형으로 새 판이 나온다. 판이 바뀌면 예전 조준으로는 쏠 수 없다.
- 등급별 확률·컬렉션 코인 지급·음식 버프는 아직 정해지지 않았다(순차 배치).
