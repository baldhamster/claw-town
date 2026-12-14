begin;

-- Use the deployed player ID type for the consent receipt.
create table public.player_privacy_consents as
select id as player_id, ''::text as notice_version, now() as accepted_at
from public.players where false;

alter table public.player_privacy_consents
  alter column notice_version set not null,
  alter column accepted_at set not null,
  add primary key (player_id, notice_version),
  add foreign key (player_id) references public.players(id) on delete cascade;
alter table public.player_privacy_consents enable row level security;
revoke all on public.player_privacy_consents from public, anon, authenticated;

create function public.signup_player_with_privacy(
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

create function public.delete_player_account(
  p_nickname text, p_password text, p_expected_player_id text default null
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  result jsonb;
  target_id text;
begin
  if coalesce(length(p_nickname), 0) not between 2 and 10
     or coalesce(length(p_password), 0) not between 1 and 64 then
    return jsonb_build_object('ok', false, 'error', '닉네임과 비밀번호를 확인해 주세요.');
  end if;

  -- Reuse the current password check and login attempt limits. A mismatched
  -- in-app account raises an exception to roll back the newly issued session.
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

  -- All account-owned rows must use reviewed FK cascades before rollout.
  -- A blocking foreign key aborts the entire deletion.
  delete from public.players where id::text = target_id;
  if not found then raise exception 'Player missing'; end if;
  return jsonb_build_object('ok', true, 'player_id', target_id);
end;
$$;

revoke all on function public.signup_player_with_privacy(text,text,text,integer,integer,jsonb,text,text) from public;
revoke all on function public.delete_player_account(text,text,text) from public;
grant execute on function public.signup_player_with_privacy(text,text,text,integer,integer,jsonb,text,text) to anon, authenticated;
grant execute on function public.delete_player_account(text,text,text) to anon, authenticated;

-- Revoke the old public entry point so clients cannot skip the receipt.
do $$
declare signup regprocedure;
begin
  for signup in
    select p.oid::regprocedure from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname = 'signup_player'
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', signup);
  end loop;
end;
$$;

notify pgrst, 'reload schema';
commit;
