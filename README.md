# 클로 타운 · 오리지널 인형뽑기 (Claw Town Original)

오리지널 봉제인형 **111종**을 모으는 인형뽑기 마을 게임입니다.
앞서 만든 개인용 인형뽑기에서 **조작감(등급별 집게 확률·끌고 가다 놓치기·출구통 턱 가드)** 과 고양이·햄스터 11종 아트만 이어받고, 나머지는 전부 새로 만들었습니다.
**저작권 캐릭터는 한 종도 포함하지 않습니다.**

▶ **바로 플레이: https://baldhamster.github.io/claw-town/**

- 순수 정적 HTML/CSS/JS — 빌드 없이 `index.html`을 열거나 그대로 호스팅하면 됩니다.
- 기계 7대 × 인형 111종 — **상시 뽑기 3대 · 테마 뽑기 3대 · 시즌 뽑기 1대(🎄 산타의 선물 공방)**, 마을 지도, 식당(물·라면·돈까스·초기화 티켓), 감자 깎기 알바
- 테마 기계 **디저트 왕국 · 꿈나라 친구들 · 마법학교** — 기계별 테마 스킨(팔레트·장식·연출·캔버스 장면) 구조
- 🎄 **12월 시즌 한정 산타의 선물 공방** — 캔디 케인 기둥·지붕에 쌓인 눈·전구 가랜드·휘날리는 눈 스킨과 겨울 친구 12종
- 테마 뽑기는 **1시간마다 LIVE 2대가 교체**(전 유저 공통 · UTC 기준 시각)되고, 로비에는 그 2대만 보입니다. 도감에는 111종 전체가 그대로 남아요
- 🔇 소리 켜기/끄기 토글(WebAudio 합성 효과음, 저장됨)
- 다크 / 라이트 테마, 모바일·데스크톱 반응형
- 10분마다 기계 리필 + 🎟️ 초기화 티켓, 28회 연속 놓침 확정 뽑기
- 30초 회전 마을 전광판 + 기계별 배너 슬롯
- 🏠 **마이룸** — 내 방 12칸(가구 10·벽지·바닥) 꾸미기, 인테리어(종류별/테마별), 진열장에 인형 배치, 데이·나이트 연동
- 🍓 **인테리어 컬렉션 01 딸기우유 코티지**(12종·1,550코인) · 🎄 **02 크리스마스 마을**(12종·3,580코인·12월 시즌 한정) — 배경과 바닥은 따로 사고 따로 적용, 다른 테마와 자유롭게 섞어 꾸미기
- `localStorage` 네임스페이스 `claw_town_orig_v1:` + 교체 가능한 `STORAGE_ADAPTER`

## 실행

```bash
git clone https://github.com/baldhamster/claw-town.git
cd claw-town
python3 -m http.server 8080
# http://localhost:8080
```

`index.html`을 파일로 직접 열어도 됩니다(외부 요청·모듈 없음).

## 배포

빌드 명령·환경 변수 없이 저장소 루트를 그대로 올리면 끝입니다.

- **GitHub Pages**: `main` 브랜치 루트(`/`)에서 서빙 중 → https://baldhamster.github.io/claw-town/
- Netlify/Vercel: 프로젝트 루트를 이 저장소로, 빌드 커맨드는 비워 두고 publish 디렉터리를 `.`로

## 파일 구조

```
claw-town/
├─ index.html            화면 마크업 (마을·뽑기방 로비·뽑기·식당·메뉴·알바·도감)
├─ favicon.svg
├─ assets/dolls/          인형 PNG 이미지 (투명 배경)
├─ assets/town/           마을 건물 3채 PNG (인형 뽑기방 · 마을 식당 · 마이룸)
├─ css/app.css           테마 변수 · 레이아웃 · 반응형
├─ css/myroom.css        🏠 마이룸 화면 · 방 무대 · 데이/나이트 팔레트
└─ js/
   ├─ storage.js         STORAGE_ADAPTER (localStorage 드라이버 + 교체 지점)
   ├─ data.js            인형 111종 · 기계 7대(상시3·테마3·시즌1, 테마·시즌 스킨 포함) · 식당 메뉴 · 전광판
   ├─ art-kit.js         봉제인형 드로잉 키트 (그라에이션·털·눈·날개·장식)
   ├─ art-cats.js        이어받은 고양이·햄스터 11종 아트 (원본 그대로)
   ├─ art-m2.js          아기 동물원관 8종
   ├─ art-m3.js          분식·디저트 요정관 8종
   ├─ art-m4.js          날씨·밤하늘관 8종
   ├─ art-m5.js          화분·숲속관 10종
   ├─ art-m6.js          마을 시크릿 12종 + 삼색고양이
   ├─ physics.js         인형 물리 · 등급별 확률 · 출구통 턱(wallH) 가드
   ├─ myroom-data.js     🏠 ROOM_SLOTS(고정 12칸) · ROOM_ITEMS(가구) · ROOM_THEMES(테마)
   ├─ myroom.js          🏠 마이룸 메인 · 인테리어(미리보기/구매/적용) · 인형 배치
   └─ game.js            화면·경제·집게 단계·식당·도감·전광판
```

## 조작

| 동작 | 입력 (모바일) | 입력 (데스크톱) |
|---|---|---|
| 집게 좌우 | ◀ ▶ 버튼 | ← → / A D |
| 뽑기 | **뽑기** 버튼 | Space / Enter |
| 끌고 가다 그 자리에 세우기 | 출구로 이동 중 **뽑기** 두 번 | Space 두 번 |

- 한 판 1코인. 10분마다 코인 +8(최대 60), 기계 인형 12개 리필(동물 친구관은 34종 중 14개).
- 28회 연속 놓치면 다음 뽑기는 무조건 성공(집게가 가장 가까운 인형 위로 이동).
- 같은 인형을 또 뽑으면 보유 개수가 쌓이고, 도감의 `인형 교환` 탭에서 등급별 코인으로 바꿀 수 있습니다(노멀 3 · 보통 5 · 레어 8 · 시크릿 15). 도감 발견 기록은 교환 후에도 남습니다.

## 인형 111종

### 🎪 상시 뽑기 (3대 · 61종)

**🐾 동물 친구관 (34)** — 고양이·햄스터 14종 + 아기 동물원 9종 + 숲속·마을 동물 11종
맹이 · 랙돌 · 아비시니안 · 샴 · 턱시도고양이 · 치즈고양이 · 모냥 · 고등어 방울냥 · 리본 냥이 · 로보로보스키 · 세피아 밴디드 · 블랙 도미넌트 · 정글리안 · 푸딩 · 유자 카피바라 · 아기 수달 · 리본 생쥐 · 레서판다 · 아기 알파카 · 쿼카 · 사막여우 · 아기 물범 · 솜털 아기여우 · 버섯 모자 다람쥐 · 네잎클로버 토끼 · 튤립 오리 · 도토리 다람쥐 · 줄무늬 다람쥐 · 솜털 다람쥐 · 솔방울 부엉이 · **벚꽃 사슴(시크릿)** · 개구리 탈 곰돌이 · 앞치마 강아지 · 꿀벌 곰돌이

**🍙 먹거리·마을관 (15)** — 분식·디저트 8종 + 마을 마스코트 7종
슈크림 붕어빵 · 팥 붕어빵 · 삼각김밥 병아리 · 딸기생크림 케이크 곰 · 떡꼬치 · 메론소다 개구리 · 계란말이 강아지 · 타코야끼 문어 · **황금감자 요정(시크릿)** · **집게 너구리 사장님** · 왕감자 인형 · 전광판 꼬마로봇 · 코인 요정 · 딸기우유 고양이 · 모찌 곰

**✨ 자연·판타지관 (12)** — 날씨·밤하늘 8종 + 화분·판타지 4종
하얀 아기 고래 · 별사탕 유령 · 반달 고양이 · 번개 아기용 · 무지개 해파리 · **오로라 여우(시크릿)** · 눈사람 토끼 · 태양 사자 · 선인장 곰돌이 · 별빛 유니콘 · 달빛 토끼 · 무지개 알파카

### 🎭 테마 뽑기 (3대 · 38종 · 1시간마다 2대 LIVE)

**🍰 디저트 왕국 (12)**
딸기모찌 토끼 · 커스터드 푸딩 오리 · 초코 소라빵 고슴도치 · 블루베리 마카롱 고양이 · 메론빵 거북이 · 솜사탕 양 · 도넛 판다 · 복숭아 타르트 여우 · 딸기 크레페 수달 · 크림소다 물범 · 초코케이크 곰 · **딸기 파르페 공주(시크릿)**

**🌙 꿈나라 친구들 (13)**
이불 햄스터 · 베개 토끼 · 꾸벅꾸벅 펭귄 · 별사탕 아기곰 · 잠옷 수달 · 구름 양 · 꿈먹는 맥 · 초승달 여우 · 자장가 오르골 고양이 · 꿈나비 고양이 · 잠든 아기 용 · **은하수 꿈의 요정(시크릿)** · **드림캐쳐 부엉이(시크릿)**

**🪄 마법학교 (13)**
견습 마법사 고양이 · 마법 양초 유령 · 마법약 슬라임 · 빗자루 햄스터 · 마법책 부엉이 · 아기 만드라고라 · 불꽃 아기 드래곤 · 수정구슬 토끼 · 마법 열쇠 페럿 · 장미 마녀 곰 · 마법 가마솥 문어 · **고대의 크리스탈 드래곤(시크릿)** · **마법학교의 수호 피닉스(시크릿)**

### 🎄 시즌 뽑기 (1대 · 12종 · 12월 한정)

**🎅 산타의 선물 공방 (12)** — 12월 한정. 운영 기간은 `data.js`의 `season.start/end`로 바꿉니다(12.01~12.31).

- ★ 노멀(4) — `xmas_santa_bear` 산타 곰돌이 · `xmas_rudolph` 꼬마 루돌프 · `xmas_snow_bunny` 눈송이 토끼 · `xmas_penguin` 목도리 펭귄
- ★★ 보통(4) — `xmas_gingerbread` 진저브레드 쿠키 · `xmas_tree_cat` 크리스마스 트리냥 · `xmas_gift_hamster` 선물상자 햄스터 · `xmas_cocoa_otter` 핫초코 수달
- ★★★ 레어(3) — `xmas_nutcracker` 호두까기 병정 · `xmas_ballerina` 눈꽃 발레리나 · `xmas_fairy` 크리스마스 요정
- ★★★★ 시크릿(1) — `xmas_angel` 성야의 천사

기계 스킨 `christmas_workshop` — 지시서 팔레트(빈티지 레드 `#C85A54` · 모스그린 `#718568` · 샴페인 골드 `#E8C58C` · 아이보리 `#FFF3E4` · 크림 베이지 `#EAD8C1` · 스노우 화이트 `#FFFAF5` · 딥레드 `#A83F42` · 웜 골드 `#FFD58A`),
지붕에 쌓인 눈(`snowCap`), 캔디 케인 기둥(`candyCane`), 전구 가랜드(`garland`), 벽의 눈송이(`snowGlass`)와 휘날리는 눈(`snowFall`), 집게의 리본(`clawBow`), 선물상자 출구(`giftChute`).
나이트 모드에서도 기계 안쪽은 따뜻한 아이보리로 밝게 유지하고, 인형마다 개별 타원 그림자는 그리지 않습니다(`noDollShadow`).

## 🏠 마이룸

마을 상단의 **🏠 마이룸** 버튼(모든 화면 공통)으로 들어갑니다. 처음 들어오면 `starter_room`
**나의 첫 자취방 12종**(가구 10 · 벽지 · 바닥)이 0코인으로 지급되고 12칸에 자동 적용됩니다.

- **방 그리기** — 바닥(뒤) → 배경(60%) → 벽면 장식 → 후면 가구 → 러그 → 전면 가구·소품 → 진열 인형 → 유리 앞면 → 야간 조명 순으로 합성합니다.
  모든 좌표는 방 무대(가로:세로 1.2:1) 기준 %라서 모바일·데스크톱에서 가구·인형의 상대 위치가 그대로 유지됩니다.
- **인테리어** — `종류별`(전체/침대·휴식/테이블/수납·진열/소품/벽·바닥 + 4×3 고정 슬롯 12장) / `테마별`(보유 수·일괄 적용).
  슬롯을 누르면 가구 선택 뷰가 열리고, 미보유 가구는 **미리보기**만 됩니다. 구매·적용 없이 화면을 나가면 원래 인테리어로 돌아갑니다.
- **인형 배치** — 진열 가능한 가구(대형 진열장 3칸 + 특별 진열대 1칸)에 실제로 뽑은 인형을 올립니다.
  보유 수량만큼만 진열할 수 있고, 진열해도 도감·보유 수량은 줄지 않습니다. 회수·교체는 무료이며 진열장을 다른 가구로 바꿔 칸이 줄면 넘치는 인형은 자동으로 진열 해제됩니다(삭제 없음).
- **배경·바닥 독립** — 배경과 바닥은 서로를 바꾸지 않습니다(크리스마스 배경을 골라도 바닥은 그대로).
  하단이 뚫린 야외 배경(`cutout:true` + `floorTop`)은 바닥 레이어를 위로 늘려 뒤에 깔고 투명 배경을 위에 합성해, 건물 실루엣 아래로 흰 공백이 보이지 않습니다.
- **시즌 한정** — `season:{start:'12-01', end:'12-31'}` 이면 테마 카드에 `❄ 시즌 한정` 배지가 붙고, 기간이 지나면 신규 구매만 막힙니다. 이미 산 아이템은 계속 적용·교체됩니다.
- **데이 / 나이트** — 클로 타운의 기존 테마 토글과 그대로 연동됩니다. 나이트에는 벽·바닥에 남보라 야간 색감,
  창문이 `starter_window_night.png` 로 바뀌고, 스탠드 주변에 따뜻한 노란 빛 번짐이 생기며, 마이룸 UI도 라벤더/딥퍼플 팔레트로 전환됩니다.
  방 안의 인형·가구에는 필터를 걸지 않아 어둡게 뭉개지지 않습니다.

### 마이룸 데이터

`js/myroom-data.js` 한 파일만 고치면 새 테마·가구가 붙습니다.

```js
ROOM_SLOTS  // 고정 12칸: id(wall_left·main_display·rest_area·wall_right·decor_left·table·
            //          decor_center·decor_right·background·floor·rug·special_display) · 이름 · layer · 진열 칸 수
ROOM_ITEMS  // 가구: { id, slot, theme, name, price, img, w, h, place:{left,bottom,w}, plushSlots, night, nightGlow }
ROOM_THEMES // 테마: { id, name, emoji, sub }  (soon:true 면 '준비 중' 카드)
```

- `place` 는 방 무대 기준 %(left 가로, bottom 세로, w 가로)이고, `plushSlots` 는 가구 그림 안에서의 진열 자리(%)입니다.
- 아이템 그림은 `assets/myroom/` 에 투명 PNG 로 넣습니다(벽지·바닥은 JPG/PNG). 야외 배경은 낮·밤 두 장(`img`·`nightImg`)을 쓰고, 두 장의 크기·앵커·투명 영역을 똑같이 맞춥니다.
- `nightGlows` 는 가구 그림 안 좌표(%)로 여러 곳에 따뜻한 빛을 얹고, `glass` 는 스노우볼처럼 인형 앞에 유리를 덮는 자리입니다.
- 새 테마를 넣으면 `테마별` 탭에 보유 수·일괄 적용이 자동으로 생깁니다. 유료 가구는 `price` 를 채우면 `구매하기`가 나타납니다.
- 마이룸 저장은 `claw_town_orig_v1:myroom` 키 하나에만 남습니다(`layout`·`owned`·`plush`). 기존 뽑기 저장(`profile`)은 건드리지 않습니다.

```js
// 현재 마이룸 상태 보기 (콘솔)
MyRoom.state;        // { layout, owned, plush, granted, welcome }
```

## 저장소 · 외부 DB 연결

모든 키는 `claw_town_orig_v1:` 아래에 저장됩니다(프로필/기계별 인형 배치/리필 시각).

```js
// 저장된 값 읽기/쓰기
const st = window.ClawTown.storage;
st.get('profile', {});       // { coins, tickets, pity, got:{...}, theme, buff, ... }
st.set('profile', next);
st.get('pit:m1', null);      // { v:1, list:[{id,x,y,a}, ...] }
```

외부 DB(Supabase/Firebase)로 옮길 때는 **드라이버만 교체**합니다.

```js
// 예: Supabase를 붙인 동기 캐시 드라이버 (앱은 localStorage를 먼저 읽고,
//     서버 동기화는 백그라운드에서 처리)
import { createClient } from '@supabase/supabase-js';
const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const cache = {};
const SupaDriver = {
  get: (k) => cache[k] ?? localStorage.getItem('mirror:' + k),
  set: (k, v) => {
    cache[k] = v;
    localStorage.setItem('mirror:' + k, v);
    sb.from('claw_town_saves').upsert({ key: k, value: JSON.parse(v) }); // 비동기
    return true;
  },
  remove: (k) => { delete cache[k]; localStorage.removeItem('mirror:' + k); },
  keys: () => Object.keys(cache)
};
window.ClawTown.storage.useDriver(SupaDriver);
// 앱 시작 시 서버에서 받아 cache를 채우면 이후 읽기가 즉시 반영됩니다.
```

`storage.js`의 `exportAll()` / `importAll()`로 백업·이사도 가능합니다.

## 콘텐츠 추가

1. `js/data.js`의 `DOLLS`에 한 줄 추가 (`id`, `name`, `grade`, `stars`, `weight`, `size`, `grip`, `cog`, `c` 팔레트, `desc`, `tip`).
2. 같은 `id`로 `js/art-m*.js`에 `ART.<id> = function(c, col){ ... }` 아트를 추가.
   좌표계는 반지름 1 기준, 몸이 `-0.9 ~ 1.0` 안에 들어오게 그립니다. `col.sil`일 때는 실루엣 팔레트가 들어오므로 디테일을 생략합니다.
   벡터 아트 대신 그림 파일을 쓰려면 `assets/dolls/`에 투명 PNG를 넣고 `DOLLS` 항목에 `img:'assets/dolls/<id>.png'`(선택: `imgScale` — 반지름 1 기준 높이, 기본 2.06)를 적습니다. 이미지가 아직 없거나 실패하면 벡터 아트로 그립니다.
3. 기계에 넣으려면 `MACHINES[].dolls` 배열에 `id`를 추가.
4. 전광판 문구는 `BILLBOARD_SLIDES`, 기계 배너는 `MACHINES[].banners`, 식당 메뉴는 `DINER_MENU`.

### 기계 테마 스킨

기계 한 대의 겉모습은 `MACHINES[].skin` 데이터가 결정합니다. 다른 테마 기계도 `skin`만 넣으면 같은 규칙으로 입혀집니다.

```js
skin: {
  id:'dessert', name:'디저트 왕국',
  palette:{ main:'#F5A9C4', cream:'#FFF3DC', point:'#E86A85',
            butter:'#FFE2A1', inner:'#FFF0E8', text:'#795044' },
  decor:{ creamWave:true, icing:true, cakeSheet:true, fruit:true,
          sugarLights:true, sprinkles:true, wafer:true, clawCherry:true },
  fx:{ win:'sugar', secret:'royal' },
  scene:{ dark:{ /* 기계 내부 캔버스 장면 — sky·floor·chute·claw 색 */ },
          light:{ ... } }
}
```

- `palette`는 `--sk-*` CSS 변수로 내려가 간판·버튼·테두리 색을 바꿉니다(`css/app.css`의 `cabinet[data-skin]` 규칙).
- `decor`는 장식 레이어 on/off — `sk-creamWave`·`sk-icing`·`sk-cakeSheet`·`sk-fruit`·`sk-sugarLights` 클래스로 붙습니다.
  꿈나라(`cloudWave`·`moonGlyph`·`starLights`·`constellation`·`cloudFloor`·`moonGlow`)와 마법학교(`goldTrim`·`archTrim`·`candleGlyph`·`gemStuds`·`archWindow`·`magicCircle`·`library`),
  산타의 선물 공방(`snowCap`·`candyCane`·`garland`·`bellGlyph`·`snowGlass`·`snowFall`·`clawBow`·`giftChute`·`noDollShadow`)도 같은 규칙입니다.
- `scene`은 기계 안쪽(유리·바닥·배출구·집게)을 그리는 캔버스 색이고, `fx`는 획득 연출(설탕 별·시크릿 금빛)입니다. 물리·조작은 기계와 무관하게 그대로입니다.
- 아이콘은 이모지 대신 `icon:'cake'` 같은 SVG 키(`game.js`의 `MACHINE_ICONS`)를 씁니다.
- 테마 기계 인형은 `imgBoost`(기본 1.15)로 표시 배율만 올려 기본 인형과 체감 크기를 맞춥니다. 도감 id·물리·확률은 그대로입니다.

## 검증

개발용 검증 스크립트(`test/`, Playwright headless Chromium)는 이 공개 저장소에는 포함하지 않았습니다.

확인 항목: 콘솔/페이지 오류 0, 인형 111종·기계 7대(상시3·테마3·시즌1), 모든 기계 렌더·리필, 뽑기 단계·놓침·확정 뽑기, 2연타 정지,
초기화 티켓, 식당 구매·버프, 감자 알바(+코인), 도감 111장·기계별 필터, 다크/라이트,
마을 첫 화면(건물 3채 클릭 이동, 도감 랜덤 6명 3×2, 전체 도감 버튼), 뽑기 결과 모달 버튼 순서(도감 보기 | 한 번 더),
테마 스킨 4종(디저트·꿈나라·마법학교·산타의 선물 공방)과 획득 연출, 소리 토글, 전광판·기계 배너 30초 회전, 새로고침 후 저장 유지·기존 저장 이어받기,
🏠 마이룸(12종 자동 지급·12칸 자동 적용, 최초 안내 1회, 종류별/테마별·미리보기 원복·구매 1회 차감, 인형 배치·회수·칸 축소 시 자동 해제, 데이/나이트 창문·발광 전환).

## 저작권

- 인형 111종은 모두 이 프로젝트를 위해 새로 그린 오리지널 캐릭터입니다. 특정 애니메이션·게임의 기존 캐릭터를 쓰지 않습니다.
- 고양이·햄스터 11종 아트는 앞서 만든 개인용 인형뽑기 미니앱에서 가져왔습니다(해당 아트도 오리지널).
- 효과음은 WebAudio로 그때그때 합성하고(외부 사운드 파일 없음), 외부 폰트도 쓰지 않아 오프라인에서도 그대로 동작합니다.
