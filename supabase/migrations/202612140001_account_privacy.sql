begin;

-- 2026-12-14 운영 DB(kopdlvsgbkmkfvjkabgj) 실측: public.players.id 는 uuid,
-- 이 테이블을 참조하는 FK 는 모두 on delete cascade/set null 로 정리되어 있다(supabase/README.md 참고).
create table if not exists public.player_privacy_consents (
  player_id uuid not null references public.players(id) on delete cascade,
  notice_version text not null,
  accepted_at timestamptz not null default now(),
  primary key (player_id, notice_version)
);
alter table public.player_privacy_consents enable row level security;
revoke all on public.player_privacy_consents from public, anon, authenticated;

create or replace function public.signup_player_with_privacy(
  p_nickname text, p_password text, p_recovery_code text,
  p_coins integer, p_tickets integer, p_state jsonb, p_user_agent text,
  p_privacy_version text
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  result jsonb;
begin
  if p_privacy_version is distinct from 'claw-privacy-v1' then
    return jsonb_build_object('ok', false, 'error', '개인정보 수집·이용 안내를 읽고 동의해 주세요.');
  end if;

  result := public.signup_player(
    p_nickname => p_nickname, p_password => p_password,
    p_recovery_code => p_recovery_code, p_coins => p_coins,
    p_tickets => p_tickets, p_state => p_state, p_user_agent => p_user_agent
  );
  if result -> 'ok' = 'true'::jsonb then
    insert into public.player_privacy_consents (player_id, notice_version, accepted_at)
    select id, p_privacy_version, now()
    from public.players where id::text = result ->> 'player_id';
    if not found then raise exception 'Signup did not return a valid player'; end if;
  end if;
  return result;
end;
$$;

create or replace function public.delete_player_account(
  p_nickname text, p_password text, p_expected_player_id text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  result jsonb;
  target_id text;
  v_norm text;
begin
  if coalesce(length(p_nickname), 0) not between 2 and 10
     or coalesce(length(p_password), 0) not between 1 and 64 then
    return jsonb_build_object('ok', false, 'error', '닉네임과 비밀번호를 확인해 주세요.');
  end if;

  -- 비밀번호 검증은 기존 login_player 를 그대로 쓴다. 앱 안에서 다른 계정이 열려 있으면
  -- (p_expected_player_id 불일치) 예외로 되돌려 방금 발급된 세션까지 함께 롤백한다.
  result := public.login_player(
    p_nickname => p_nickname, p_password => p_password, p_user_agent => 'account-deletion'
  );
  if result -> 'ok' is distinct from 'true'::jsonb then
    return jsonb_build_object('ok', false, 'error', '닉네임과 비밀번호를 확인해 주세요.');
  end if;
  target_id := result ->> 'player_id';
  if target_id is null or (p_expected_player_id is not null and p_expected_player_id <> target_id) then
    raise exception 'Account mismatch';
  end if;

  select nickname_norm into v_norm from public.players where id::text = target_id;

  -- 닉네임으로만 남는 행 정리 — FK 가 없어 계정 삭제로 지워지지 않는다.
  delete from public.myroom_likes
   where target_norm = v_norm or viewer_norm = v_norm;
  update public.mailbox_messages m
     set target_nicknames = coalesce((
           select array_agg(x) from unnest(m.target_nicknames) x
            where public.nickname_norm_of(x) is distinct from v_norm), '{}'::text[])
   where m.target_nicknames is not null
     and exists (select 1 from unnest(m.target_nicknames) x
                  where public.nickname_norm_of(x) = v_norm);
  -- 전광판(마을 실황)은 남기되 닉네임은 익명으로 바꾼다. players 삭제 후 player_id 는 null 이 된다.
  update public.live_events set nickname = '탈퇴한 주민' where player_id::text = target_id;

  -- 계정 소유 행(세션·동의·저장·좋아요 기록·우편 수령·쿠폰·비밀번호 재설정)은 FK cascade 로 함께 지운다.
  -- 막히는 FK 가 있으면 이 트랜잭션 전체가 실패한다.
  delete from public.players where id::text = target_id;
  if not found then raise exception 'Player missing'; end if;
  return jsonb_build_object('ok', true, 'player_id', target_id);
end;
$$;

revoke all on function public.signup_player_with_privacy(text,text,text,integer,integer,jsonb,text,text) from public;
revoke all on function public.delete_player_account(text,text,text) from public;
grant execute on function public.signup_player_with_privacy(text,text,text,integer,integer,jsonb,text,text) to anon, authenticated;
grant execute on function public.delete_player_account(text,text,text) to anon, authenticated;

-- 구 가입 RPC(signup_player)는 그대로 둔다.
-- 배포된 안드로이드 내부테스트 0.1 앱이 이 함수를 직접 호출하므로, 권한을 회수하면
-- 새 .aab 를 배포하기 전까지 앱에서 회원가입이 막힌다. 새 빌드가 스토어에 올라간 뒤 회수한다.
-- (기존 13개 계정은 로그인·저장 경로가 바뀌지 않아 영향 없다. 구 경로로 만든 계정은 동의 기록이 없다.)

notify pgrst, 'reload schema';
commit;
