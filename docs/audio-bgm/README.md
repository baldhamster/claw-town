# 배경음악 · 오르골 (audio-bgm)

마을 전체의 배경음악을 예전 WebAudio 합성 루프(마을 · 뽑기방 · 푸쉬 3곡)에서
**시은 님이 준 오르골 녹음 한 곡**으로 바꿨다. 효과음은 그대로 합성음을 쓴다.

| 파일 | 역할 |
| --- | --- |
| `assets/audio/bgm-orgel.mp3` | 배경음악 원본(2:34, 44.1kHz 스테레오 128kbps, 2.4MB) |
| `js/audio.js` | `window.ClawAudio` — 효과음 합성 + 배경음악 재생·볼륨·덕킹 |
| `js/voice.js` | NPC 대사 재생기 — 대사 동안 `ClawAudio.duck(true/false)` |
| `scripts/verify_orgel_bgm.py` | 로컬/라이브 검증(Range 지원 정적 서버 + Playwright) |

## 1. 음원 규칙

- 받은 원본은 `attachments/2026-12-17/햇살냥이 님 오르골-*.mp3`(2:37, 128kbps)이고,
  게임에 넣은 파일은 **끝의 3.6초 무음(154.1~157.7초)을 잘라** 2:34로 만든 뒤
  **+6.8dB(통합 -24.8 → -18 LUFS, 트루피크 -3.9dBFS)** 로 조금 키운 것이다.
  무음까지 두면 한 바퀴마다 3.6초 정적이 생기고, 원본은 폰 스피커에서 너무 작았다.
- 원본 파일은 저장소에 넣지 않는다(용량). 다시 만들 때는:
  `ffmpeg -i <원본> -t 154.15 -af "volume=6.8dB" -c:a libmp3lame -b:a 128k -ar 44100 -ac 2 assets/audio/bgm-orgel.mp3`
- 곡을 바꿀 때는 같은 경로의 파일만 갈아도 되고, 캐시 때문에 `index.html` 의
  `js/audio.js?v=...` 를 함께 올린다.

## 2. 재생 방식

- `new Audio()` 로 만든 **`<audio loop>` 요소** 하나를 계속 재사용한다(곡 한 곡).
- 만들 수 있으면 `AudioContext.createMediaElementSource()` 로 `bgmBus` 에 물린다.
  그래야 볼륨·페이드·덕킹·전체 음소거가 효과음과 **같은 마스터 게인**을 타서
  `element.volume` 을 무시하는 iOS 계열에서도 똑같이 동작한다.
  물리지 못하는 환경에서는 `element.volume` 으로 대신한다.
- **모바일 자동재생 정책**: 첫 `pointerdown`·`touchstart`·`keydown`·`mousedown`
  (`unlock()`) 전에는 요소를 만들지도, 요청을 보내지도 않는다. 그래서 음원
  2.4MB 는 첫 터치 뒤에 받기 시작한다. 재생이 차단되면 다음 제스처에서 다시 시도한다.
- **탭 전환**: `document.hidden` 이면 0.25초 페이드 후 `pause`, 돌아오면 이어서 재생한다.
- **화면 전환**: `setScene('town'|'room'|'push')` 는 화면 이름만 기억하고 곡은 그대로
  이어 간다(예전처럼 화면마다 곡이 바뀌지 않는다).

## 3. 볼륨과 겹침

| 상태 | 레벨 |
| --- | --- |
| 평소 | `0.52` |
| NPC 대사 재생 중(덕킹) | `0.20` |
| 음악 끔 / 전체 음소거 | `0` (페이드 후 pause) |

- 두 겹 토글: `setBgm(false)` 는 배경음악만, `setMaster(false)` 는 효과음까지 모두 멈춘다.
  저장 설정(`S.bgm`, `S.mute`)은 `SND.apply()` → `ClawAudio.init()` 으로 그대로 전달된다.
- 대사 덕킹은 `js/voice.js` 가 재생 중인 요소가 있는지(`current`)만 보고 맞춘다.
  대사가 끝나거나 취소·실패해도 `current` 가 비므로 자동으로 풀린다.

## 4. 검증

```
LD_LIBRARY_PATH=$HOME/aptroot/root/usr/lib/x86_64-linux-gnu python3 scripts/verify_orgel_bgm.py
python3 scripts/verify_orgel_bgm.py --base https://haetsalgalpi.github.io/claw-town/
```

390×844 모바일 뷰포트 · KO/EN 에서 아래를 본다.

- 첫 터치 전 음원 요청 0건 → 터치 뒤 `bgm-orgel.mp3` 200/206 · `loop=true` · `currentTime` 진행
- 끝자락(153초)으로 보내면 0.9초로 돌아가 계속 재생(반복 확인)
- 배경음악 토글·전체 음소거에서 `pause` + RMS 0, 다시 켜면 RMS 복귀
- `ClawVoice.playSrc()` 로 대사가 나는 동안 레벨 0.52 → 0.20, 끝나면 0.52 (RMS 약 1/3)
- 마을 → 뽑기방 → 푸쉬 화면 전환에서 재생 유지, `document.hidden` 동안 멈추고 돌아오면 재개
- 콘솔·페이지 에러 0건, 4xx/5xx 0건

2026-12-17 라이브(`f5a0075`) 검수 결과: 첫 터치 전 요청 0건 / 터치 뒤 206 · `loop=true` ·
2:34 · RMS 0.043(재생) · 음악 끔 0 · 음소거 0 · 덕킹 0.021(≈1/2) · 복귀 0.042 ·
탭 숨김 0 → 복귀 0.056 · 에러 0건 · 4xx 0건.
