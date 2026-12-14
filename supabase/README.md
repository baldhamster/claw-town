# 클로타운 회원 탈퇴와 개인정보 동의

가입 화면의 필수 동의는 서버에서 검사한다. 서버는 동의 문구 버전(`claw-privacy-v1`)과 시각을 계정 생성과 같은 트랜잭션에서 `player_privacy_consents`에 저장한다. 기존 계정은 계속 로그인할 수 있고, 기존 회원의 동의 기록을 소급 생성하지 않는다.

회원 탈퇴는 `내 정보 → 회원 탈퇴`에서 진행한다. 앱을 삭제한 뒤에도 브라우저의 [클로타운 탈퇴 페이지](https://haetsalgalpi.github.io/claw-town/?account=delete)에서 닉네임과 현재 비밀번호로 요청할 수 있다. 서버 삭제가 성공하면 현재 기기에서 해당 계정 기록도 비운다.

## 배포 상태 (2026-12-14)

- 마이그레이션 `202612140001_account_privacy.sql`을 운영 Supabase(`kopdlvsgbkmkfvjkabgj`)에 적용했다.
- 적용 전 백업: git 브랜치·태그 `backup/main-before-pr33-20261214`(`86b3932`), DB 덤프 `work/claw-supabase/backup_before_pr33_20261214.json`.
- 운영 스키마 실측(적용 시점): `public.players.id`는 `uuid`이고, 계정을 참조하는 FK 9개는 모두 `on delete cascade`(세션·동의·우편 수령·일일 가구 우편·쿠폰 사용·비밀번호 재설정 시도) 또는 `on delete set null`(전광판·우편 발신자·추천인)이다. FK가 없는 곳은 `myroom_likes`(닉네임 norm 두 칸), `mailbox_messages.target_nicknames`, `live_events.nickname`이라 삭제 함수에서 따로 정리한다.
- 적용 후 확인: 테스트 계정으로 가입(동의 포함) → 로그인 → `save_player` → `get_player` → 탈퇴 → 로그인·옛 세션·저장 모두 거부, 잔여 행 0(플레이어·동의·세션·우편 수령·좋아요·재설정 기록), 전광판 닉네임 익명화, 같은 닉네임 재가입 성공. 기존 13개 계정은 `players` 13행과 12개 테이블 행 수가 백업과 동일했다.

## 구 가입 RPC 호환

배포된 안드로이드 내부테스트 0.1 앱은 `signup_player`를 직접 호출한다. 마이그레이션에서 이 함수의 실행 권한을 회수하면 새 `.aab`를 배포하기 전까지 **앱에서는 회원가입이 막힌다.** 그래서 이번 적용에서는 `signup_player` 권한을 그대로 두었다.

- 새 웹 빌드와 다음 앱 빌드는 `signup_player_with_privacy`만 호출한다.
- 새 앱 빌드가 스토어에 올라간 뒤 `revoke execute on function public.signup_player(...) from public, anon, authenticated;`로 회수한다.
- 구 경로로 만들어진 계정은 동의 기록이 없다. 필요하면 다음 로그인 때 안내를 한 번 더 보여 주고 동의를 받는다.

## 남은 일 (출시 전)

1. 운영 주체·연락처, 위탁·국외 처리 여부, 보유 기간과 백업 보존 정책을 확정해 **게시용 개인정보 처리방침**을 작성한다. 앱 안내 문구(목적·항목·보유 기간·거부권)는 초안이므로 이 확정 내용에 맞춰 고친다.
2. Google Play Console 데이터 보안 양식에 계정 생성·삭제와 수집 항목(닉네임, 비밀번호/복구코드 해시, 세션 식별자, 사용자 에이전트, 게임 기록, 동의 기록)을 등록하고, **계정 삭제 웹 주소**(`?account=delete`)를 앱 정보에 기재한다.
3. 새 `.aab`를 빌드해 0.1 앱을 대체하고, 그 뒤 구 가입 RPC 권한을 회수한다.
4. `coupons.used_count`는 탈퇴한 계정의 사용 기록이 지워져도 줄지 않는다(관리자 집계용 누계). 쿠폰 통계를 정확히 쓰려면 삭제 시 함께 차감하는 로직을 검토한다.
