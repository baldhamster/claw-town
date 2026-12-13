# 소원의 분수 프론트엔드 RPC 계약

프론트엔드는 로그인 세션의 `p_player_id`와 `p_secret`으로 아래 함수를 요청한다. 로그인 상태에서 함수가 없거나 요청이 실패하면 안내를 표시하고 게스트 지급으로 넘어가지 않는다.

| RPC | 추가 파라미터 | 응답 |
| --- | --- | --- |
| `get_wish_fountain` | 없음 | `{ ok: true, state, serverNow? }` |
| `make_fountain_wish` | 없음 | `{ ok: true, state, reward: { type, amount }, serverNow? }` |
| `claim_wish_milestones` | `p_milestone_id` (단계 ID, 모두 받기는 null) | `{ ok: true, state, serverNow? }` |

`state`는 아래처럼 서버가 확정한 전체 소원 스냅숏이다. 실패 시 `{ ok: false, error }`를 반환한다. `serverNow`는 선택 필드이며 Unix epoch 밀리초다.

```json
{
  "totalWishes": 0,
  "lastWishDate": null,
  "claimedMilestones": [],
  "coinCredits": 0,
  "ticketCredits": 0,
  "matCredits": { "button": 0, "gem": 0, "wood": 0, "fabric": 0, "paint": 0, "parts": 0 },
  "seedCredits": { "green": 0, "violet": 0, "star": 0 }
}
```

- `lastWishDate`는 한국 시간 기준 `YYYY-MM-DD`, 아직 소원을 빌지 않았다면 null이다.
- `coinCredits`와 `ticketCredits`는 잔액이 아니라 소원의 분수에서 지금까지 확정한 지급 합계다. 프론트엔드는 이전 스냅숏과의 차이만 기존 잔액에 반영하고, 이미 반영한 스냅숏의 재수신에는 다시 지급하지 않는다.
- `matCredits`(공방 재료)와 `seedCredits`(정원 씨앗)도 같은 누계 방식이다. 프론트엔드는 차액만 `game.workshop.stock[키]`와 `game.garden.seeds[씨앗 번호]`에 더한다. 씨앗 키는 `green`=2·`violet`=3·`star`=4(정원 씨앗 상점 번호)다. 두 객체는 서버 `_wish_state`가 항상 정해진 키 6종·3종으로 정규화해 돌려준다.
- 서버는 세션 인증, 한국 날짜 검증, 보상 확정·지급을 한 트랜잭션으로 처리한다. 복합 보상과 모두 받기도 전체 지급 결과를 한 번에 확정한다.
- `save_player`와 로그인 스냅숏도 같은 기준을 써야 한다. 서버가 앞선 지급을 반영한 상태라면 오래된 `p_state.game.wishFountain`와 잔액이 최신 지급을 덮지 않도록 처리한다. 로그인 시 지급이 포함된 잔액과 그에 대응하는 `wishFountain` 스냅숏을 함께 돌려준다.
- 분수 칭호 5개는 `set_player_title` 허용 목록에 추가하고, 대응하는 누적 단계가 서버에서 수령된 경우에만 장착을 허용한다. 일일 보상 응답의 `type`은 `coin`·`resetTicket`·`mat`·`seed`이고, `mat`·`seed`는 `key`를 함께 준다(`make_fountain_wish` 응답의 `reward`도 같은 모양).
- 게스트 소원 기록은 이 브라우저의 세이브에 별도로 저장하며 로그인 소원 횟수로 병합하지 않는다. 브라우저가 Web Locks를 지원하면 게스트 탭 간 소원·수령을 직렬화한다. 게스트 이용 가능 날짜는 브라우저 시각을 따르며 기기 간 공유는 지원하지 않는다.
