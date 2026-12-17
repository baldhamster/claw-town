-- =========================================================
-- 명예의 전당 5종 개편 (2026-12-17)
--   ⛏️ 광산 깊이 · 📖 인형 도감 · ✨ 인형 각성 · 🪙 보유 코인 · 💖 좋아요
--
-- · 광산 깊이  = state.game.mine.best (탐험 최고 기록 m)
-- · 인형 각성  = state.game.awakening 값의 합(★) + 각성한 인형 종수
-- · 나머지 셋은 기존 헬퍼(_dex_count·coins·myroom_likes)를 그대로 쓴다.
-- 적용: api.supabase.com /v1/projects/{ref}/database/query (SUPABASE_ACCESS_TOKEN)
-- =========================================================

create or replace function public._mine_best(p_state jsonb)
 returns integer
 language sql
 immutable
as $function$
  select case
    when (p_state->'game'->'mine'->>'best') ~ '^[0-9]{1,9}$' then (p_state->'game'->'mine'->>'best')::int
    else 0
  end
$function$;

create or replace function public._awaken_total(p_state jsonb)
 returns integer
 language sql
 immutable
as $function$
  select coalesce(sum(greatest(0, floor((v.value #>> '{}')::numeric))), 0)::int
    from jsonb_each(coalesce(p_state->'game'->'awakening', '{}'::jsonb)) v
   where jsonb_typeof(v.value) = 'number'
     and (v.value #>> '{}') ~ '^-?[0-9]{1,9}(\.[0-9]+)?$'
$function$;

create or replace function public._awaken_dolls(p_state jsonb)
 returns integer
 language sql
 immutable
as $function$
  select count(*)::int
    from jsonb_each(coalesce(p_state->'game'->'awakening', '{}'::jsonb)) v
   where jsonb_typeof(v.value) = 'number'
     and (v.value #>> '{}') ~ '^-?[0-9]{1,9}(\.[0-9]+)?$'
     and floor((v.value #>> '{}')::numeric) > 0
$function$;

create or replace function public._rank_list(p_kind text)
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public', 'pg_temp'
as $function$
  with base as (
    select p.nickname,
           p.title_id,
           public.title_badge(p.title_id)                as title_badge,
           public._dex_count(p.state)                    as dex_count,
           public._secret_count(p.state)                 as secret_count,
           public._doll_count(p.state)                   as doll_count,
           greatest(0, p.coins)::int                     as coin_count,
           public._alba_total(p.state)                   as alba_count,
           public._state_int(p.state, 'shiftsCompleted') as potato_shifts,
           public._state_int(p.state, 'sandwichShifts')  as sandwich_shifts,
           public._potato_total(p.state)                 as potato_total,
           public._mine_best(p.state)                    as mine_best,
           public._awaken_total(p.state)                 as awaken_total,
           public._awaken_dolls(p.state)                 as awaken_dolls,
           coalesce(l.like_count, 0)                     as like_count
      from public.players p
      left join (
        select target_norm, count(*)::int as like_count
          from public.myroom_likes
         group by target_norm
      ) l on l.target_norm = p.nickname_norm
     where p.nickname_norm <> '클로타운시장'
  ), scored as (
    select b.*,
           case p_kind
             when 'mine'   then b.mine_best
             when 'awaken' then b.awaken_total
             when 'dolls'  then b.doll_count
             when 'coins'  then b.coin_count
             when 'alba'   then b.alba_count
             when 'likes'  then b.like_count
             when 'potato' then b.potato_total
             else b.dex_count
           end as metric
      from base b
  ), ranked as (
    select s.*,
           case p_kind
             when 'mine'   then rank() over (order by s.mine_best desc)
             when 'awaken' then rank() over (order by s.awaken_total desc, s.awaken_dolls desc)
             when 'dolls'  then rank() over (order by s.doll_count desc)
             when 'coins'  then rank() over (order by s.coin_count desc)
             when 'alba'   then rank() over (order by s.alba_count desc)
             when 'likes'  then rank() over (order by s.like_count desc)
             when 'potato' then rank() over (order by s.potato_total desc)
             else rank() over (order by s.dex_count desc, s.secret_count desc)
           end as rk
      from scored s
     where s.metric > 0
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'rank', rk,
           'nickname', nickname,
           'room_id', nickname,
           'title_id', title_id,
           'title_badge', title_badge,
           'dex_count', dex_count,
           'secret_count', secret_count,
           'doll_count', doll_count,
           'coin_count', coin_count,
           'alba_count', alba_count,
           'potato_shifts', potato_shifts,
           'sandwich_shifts', sandwich_shifts,
           'potato_total', potato_total,
           'mine_best', mine_best,
           'awaken_total', awaken_total,
           'awaken_dolls', awaken_dolls,
           'like_count', like_count
         ) order by rk, nickname), '[]'::jsonb)
    from (select * from ranked order by rk, nickname limit 20) t
$function$;

create or replace function public.get_rankings(p_player_id uuid default null::uuid, p_secret text default null::text, p_kind text default 'mine'::text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public', 'pg_temp'
as $function$
declare
  v_kind   text := case when p_kind in ('mine','awaken','dex','dolls','coins','alba','likes','potato') then p_kind else 'mine' end;
  v_mine   jsonb;
  v_dex    jsonb;
  v_awaken jsonb;
  v_coins  jsonb;
  v_likes  jsonb;
  v_dolls  jsonb;
  v_alba   jsonb;
  v_potato jsonb;
  v_me     jsonb := null;
  v_row    public.players;
  v_ok     boolean := false;
  v_my_dex int;
  v_my_sec int;
  v_my_doll int;
  v_my_coin int;
  v_my_alba int;
  v_my_pot  int;
  v_my_mine int;
  v_my_awk  int;
  v_my_awkd int;
  v_my_like int;
begin
  v_mine   := public._rank_list('mine');
  v_dex    := public._rank_list('dex');
  v_awaken := public._rank_list('awaken');
  v_coins  := public._rank_list('coins');
  v_likes  := public._rank_list('likes');
  v_dolls  := public._rank_list('dolls');
  v_alba   := public._rank_list('alba');
  v_potato := public._rank_list('potato');

  if p_player_id is not null and p_secret is not null and length(p_secret) > 0 then
    begin
      v_row := public._auth(p_player_id, p_secret);
      v_ok := true;
    exception when others then
      v_ok := false;
    end;
  end if;

  if v_ok and v_row.nickname_norm <> '클로타운시장' then
    v_my_dex  := public._dex_count(v_row.state);
    v_my_sec  := public._secret_count(v_row.state);
    v_my_doll := public._doll_count(v_row.state);
    v_my_coin := greatest(0, v_row.coins);
    v_my_alba := public._alba_total(v_row.state);
    v_my_pot  := public._potato_total(v_row.state);
    v_my_mine := public._mine_best(v_row.state);
    v_my_awk  := public._awaken_total(v_row.state);
    v_my_awkd := public._awaken_dolls(v_row.state);
    select count(*) into v_my_like from public.myroom_likes where target_norm = v_row.nickname_norm;
    v_my_like := coalesce(v_my_like, 0);

    select jsonb_build_object(
             'nickname', v_row.nickname,
             'title_id', v_row.title_id,
             'title_badge', public.title_badge(v_row.title_id),
             'dex_count', v_my_dex,
             'secret_count', v_my_sec,
             'doll_count', v_my_doll,
             'coin_count', v_my_coin,
             'alba_count', v_my_alba,
             'potato_shifts', public._state_int(v_row.state, 'shiftsCompleted'),
             'sandwich_shifts', public._state_int(v_row.state, 'sandwichShifts'),
             'potato_total', v_my_pot,
             'mine_best', v_my_mine,
             'awaken_total', v_my_awk,
             'awaken_dolls', v_my_awkd,
             'like_count', v_my_like,
             'mine_rank', case when v_my_mine > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and public._mine_best(p.state) > v_my_mine
             ) else null end,
             'dex_rank', case when v_my_dex > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and (public._dex_count(p.state) > v_my_dex
                       or (public._dex_count(p.state) = v_my_dex
                           and public._secret_count(p.state) > v_my_sec))
             ) else null end,
             'awaken_rank', case when v_my_awk > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and (public._awaken_total(p.state) > v_my_awk
                       or (public._awaken_total(p.state) = v_my_awk
                           and public._awaken_dolls(p.state) > v_my_awkd))
             ) else null end,
             'doll_rank', case when v_my_doll > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and public._doll_count(p.state) > v_my_doll
             ) else null end,
             'coin_rank', case when v_my_coin > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and greatest(0, p.coins) > v_my_coin
             ) else null end,
             'alba_rank', case when v_my_alba > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and public._alba_total(p.state) > v_my_alba
             ) else null end,
             'potato_rank', case when v_my_pot > 0 then 1 + (
               select count(*) from public.players p
                where p.nickname_norm <> '클로타운시장'
                  and public._potato_total(p.state) > v_my_pot
             ) else null end,
             'like_rank', case when v_my_like > 0 then 1 + (
               select count(*) from public.players p
                left join (
                  select target_norm, count(*)::int as like_count
                    from public.myroom_likes group by target_norm
                ) l on l.target_norm = p.nickname_norm
                where p.nickname_norm <> '클로타운시장'
                  and coalesce(l.like_count, 0) > v_my_like
             ) else null end
           )
      into v_me;
  end if;

  return jsonb_build_object(
    'ok', true,
    'updated_at', now(),
    'kind', v_kind,
    'mine', v_mine,
    'dex', v_dex,
    'awaken', v_awaken,
    'coins', v_coins,
    'likes', v_likes,
    'dolls', v_dolls,
    'alba', v_alba,
    'potato', v_potato,
    'me', v_me
  );
end
$function$;

revoke all on function public._mine_best(jsonb) from public, anon, authenticated;
revoke all on function public._awaken_total(jsonb) from public, anon, authenticated;
revoke all on function public._awaken_dolls(jsonb) from public, anon, authenticated;
grant execute on function public.get_rankings(uuid, text, text) to anon, authenticated;
