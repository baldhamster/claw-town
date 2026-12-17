-- =========================================================
-- 2026-12-18 · 🩷 비서 인형 콤비(기념 인형 2종) — 우편으로 인형 지급
--   · mailbox_messages.reward_dolls (text[]) 추가
--   · 우편 한 통을 받으면 game.got +1 · game.found = true 로 인형이 들어온다
--   · 기념 인형(pini_pink · gipi_butter)은 도감 누적 수·시크릿 확률·판매·각성·광산과 분리
--   · 적용 전 백업: work/claw-anniversary/before_functions.json (함수 6개 원문)
--   · 되돌리기: 맨 아래 ROLLBACK 블록
-- =========================================================

-- 1) 보상 칸
alter table public.mailbox_messages add column if not exists reward_dolls text[];

-- 2) 인형 id 정리 (소문자·숫자·밑줄만 · 중복 제거 · 순서 유지)
create or replace function public._mail_dolls_clean(p_dolls text[])
 returns text[]
 language sql
 immutable
as $function$
  select coalesce(array_agg(d), '{}'::text[])
    from (select distinct d from unnest(coalesce(p_dolls, '{}'::text[])) as d
           where d ~ '^[a-z0-9_]{1,40}$'
           order by d) s;
$function$;

-- 3) 기념 인형 id — 우편으로만 받는 인형. save_player 가 보유 수를 줄이지 못하게 지킨다.
create or replace function public._keepsake_doll_ids()
 returns text[]
 language sql
 immutable
as $function$
  select array['pini_pink','gipi_butter']
$function$;

-- 4) _mailbox_list — reward_dolls 노출 · 인형만 있는 우편도 '보상 있음'
CREATE OR REPLACE FUNCTION public._mailbox_list(p_player_id uuid, p_norm text, p_rank integer)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'pg_temp'
AS $function$
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', m.id,
           'title', m.title,
           'body', m.body,
           'reward_coins', m.reward_coins,
           'reward_tickets', m.reward_tickets,
           'reward_furniture', to_jsonb(public._mail_furniture_clean(m.reward_furniture)),
           'reward_title', m.reward_title,
           'reward_title_badge', public.title_badge(m.reward_title),
           'reward_items', m.reward_items,
           'reward_dolls', to_jsonb(public._mail_dolls_clean(m.reward_dolls)),
           'has_reward', (public._mail_has_reward(m.reward_coins, m.reward_tickets, public._mail_furniture_clean(m.reward_furniture), m.reward_title, m.reward_items) or coalesce(array_length(public._mail_dolls_clean(m.reward_dolls),1),0) > 0),
           'created_at', m.created_at,
           'expires_at', m.expires_at,
           'read_at', c.read_at,
           'claimed_at', c.claimed_at,
           'claimed', (c.claimed_at is not null)
         ) order by m.created_at desc, m.id desc), '[]'::jsonb)
    from public.mailbox_messages m
    left join public.mailbox_claims c
      on c.mail_id = m.id and c.player_id = p_player_id
   where public._mail_targets(m.target_type, m.target_limit, m.target_nicknames, p_norm, p_rank)
     and (m.expires_at is null or m.expires_at > now())
     and not (
       (c.claimed_at is not null and c.claimed_at < now() - interval '7 days')
       or (not (public._mail_has_reward(m.reward_coins, m.reward_tickets, public._mail_furniture_clean(m.reward_furniture), m.reward_title, m.reward_items) or coalesce(array_length(public._mail_dolls_clean(m.reward_dolls),1),0) > 0)
           and c.read_at is not null and c.read_at < now() - interval '7 days')
     )
$function$;

-- 5) claim_mail_reward — 수령 시 인형 지급
CREATE OR REPLACE FUNCTION public.claim_mail_reward(p_player_id uuid, p_secret text, p_mail_id bigint DEFAULT NULL::bigint)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_row      public.players;
  v_rank     int;
  v_m        record;
  v_claimed  bigint[] := '{}';
  v_add_c    bigint := 0;
  v_add_t    bigint := 0;
  v_furn     text[] := '{}';
  v_titles   jsonb := '{}'::jsonb;
  v_new_tid  text := null;
  v_items    int := 0;
  v_coins    int;
  v_tickets  int;
  v_game     jsonb;
  v_state    jsonb;
  v_myroom   jsonb;
  v_owned    jsonb;
  v_vouch    jsonb;
  v_stock    jsonb := '{}'::jsonb;
  v_got_mat  jsonb := '{}'::jsonb;
  v_seeds    jsonb := '{}'::jsonb;
  v_got_seed jsonb := '{}'::jsonb;
  v_gdn      jsonb;
  v_gtmp     jsonb;
  v_gkey     text;
  v_ws       jsonb;
  v_mail     jsonb;
  v_unread   int;
  v_pending  int;
  v_badge    int;
  v_srv_c    bigint;
  v_srv_t    bigint;
  v_tid      text;
  v_it       jsonb;
  v_key      text;
  v_amt      int;
  v_seed     int;
  v_prev     jsonb;
  v_dolls    text[] := '{}';
  v_did      text;
  v_got      jsonb := '{}'::jsonb;
  v_fnd      jsonb := '{}'::jsonb;
begin
  perform public._auth(p_player_id, p_secret);
  select * into v_row from public.players where id = p_player_id for update;
  if not found then return jsonb_build_object('ok', false, 'error', '로그인이 필요해요'); end if;
  v_rank := public._mail_signup_rank(p_player_id);

  for v_m in
    select m.*
      from public.mailbox_messages m
      left join public.mailbox_claims c on c.mail_id = m.id and c.player_id = p_player_id
     where (p_mail_id is null or m.id = p_mail_id)
       and public._mail_targets(m.target_type, m.target_limit, m.target_nicknames, v_row.nickname_norm, v_rank)
       and (m.expires_at is null or m.expires_at > now())
       and (public._mail_has_reward(m.reward_coins, m.reward_tickets, public._mail_furniture_clean(m.reward_furniture), m.reward_title, m.reward_items) or coalesce(array_length(public._mail_dolls_clean(m.reward_dolls),1),0) > 0)
       and (c.claimed_at is null)
     order by m.created_at, m.id
     for update of m
  loop
    insert into public.mailbox_claims (mail_id, player_id, read_at, claimed_at)
    values (v_m.id, p_player_id, now(), now())
    on conflict (mail_id, player_id)
      do update set claimed_at = now(), read_at = coalesce(public.mailbox_claims.read_at, now())
        where public.mailbox_claims.claimed_at is null;
    get diagnostics v_items = row_count;
    continue when v_items = 0;

    v_claimed := array_append(v_claimed, v_m.id);
    v_add_c := v_add_c + greatest(0, coalesce(v_m.reward_coins, 0));
    v_add_t := v_add_t + greatest(0, coalesce(v_m.reward_tickets, 0));

    if coalesce(array_length(public._mail_furniture_clean(v_m.reward_furniture),1),0) > 0 then
      v_furn := v_furn || public._mail_furniture_clean(v_m.reward_furniture);
    end if;
    /* 🧸 인형 보상 — 이 통의 인형 id 를 모아 두었다가 아래에서 도감·보유에 넣는다 */
    foreach v_did in array public._mail_dolls_clean(v_m.reward_dolls) loop
      v_dolls := v_dolls || v_did;
    end loop;

    v_tid := nullif(lower(btrim(coalesce(v_m.reward_title,''))), '');
    if v_tid is not null and public.title_badge(v_tid) is not null then
      v_titles := jsonb_set(v_titles, array[v_tid], 'true'::jsonb, true);
      if v_new_tid is null and v_row.title_id is null then v_new_tid := v_tid; end if;
    end if;

    /* 재화 — 공방 재료는 workshop.stock, 정원 씨앗은 garden.seeds,
       coins 는 코인으로, 나머지 key 는 지금처럼 game.vouchers 로 */
    for v_it in select e from jsonb_array_elements(public._mail_items_clean(v_m.reward_items)) e loop
      v_key := v_it->>'key';
      v_amt := greatest(1, public._mail_int(v_it->>'amount'))::int;
      v_seed := public._mail_seed_id(v_key);
      if v_key = 'coins' then
        v_add_c := v_add_c + v_amt;
      elsif v_key in ('cotton','thread','cloth','button','wood','fabric','paint','parts','gem','piece') then
        v_stock := jsonb_set(v_stock, array[v_key],
          to_jsonb(public._mail_int(v_stock->>v_key) + v_amt), true);
        v_got_mat := jsonb_set(v_got_mat, array[v_key],
          to_jsonb(public._mail_int(v_got_mat->>v_key) + v_amt), true);
      elsif v_seed is not null then
        v_seeds := jsonb_set(v_seeds, array[v_seed::text],
          to_jsonb(public._mail_int(v_seeds->>v_seed::text) + v_amt), true);
        v_got_seed := jsonb_set(v_got_seed, array[v_seed::text],
          to_jsonb(public._mail_int(v_got_seed->>v_seed::text) + v_amt), true);
      else
        v_prev := coalesce(v_vouch->v_key, '{}'::jsonb);
        v_vouch := jsonb_set(coalesce(v_vouch, '{}'::jsonb), array[v_key], jsonb_build_object(
          'amount', public._mail_int(v_prev->>'amount') + v_amt,
          'name', coalesce(nullif(v_prev->>'name',''), v_it->>'name'),
          'icon', coalesce(nullif(v_prev->>'icon',''), v_it->>'icon')
        ), true);
      end if;
    end loop;
  end loop;

  if coalesce(array_length(v_claimed,1),0) = 0 then
    v_mail := public._mailbox_list(p_player_id, v_row.nickname_norm, v_rank);
    select count(*) filter (where (e->>'read_at') is null),
           count(*) filter (where coalesce((e->>'has_reward')::boolean, false)
                              and not coalesce((e->>'claimed')::boolean, false)),
           count(*) filter (where (e->>'read_at') is null
                              or (coalesce((e->>'has_reward')::boolean, false)
                                  and not coalesce((e->>'claimed')::boolean, false)))
      into v_unread, v_pending, v_badge
      from jsonb_array_elements(v_mail) e;
    return jsonb_build_object(
      'ok', true, 'nothing', true, 'claimed', '[]'::jsonb,
      'mail', v_mail, 'vouchers', public._mail_vouchers(v_row.state),
      'unread', coalesce(v_unread,0), 'pending', coalesce(v_pending,0),
      'badge', coalesce(v_badge,0),
      'player', public._player_json(v_row),
      'credits', jsonb_build_object(
        'coins',  public._mail_int(v_row.state#>>'{game,mailbox,coinCredits}'),
        'tickets',public._mail_int(v_row.state#>>'{game,mailbox,ticketCredits}')),
      'serverNow', (extract(epoch from clock_timestamp()) * 1000)::bigint
    );
  end if;

  v_coins   := v_row.coins   + v_add_c::int;
  v_tickets := v_row.tickets + v_add_t::int;
  v_srv_c   := public._mail_int(v_row.state#>>'{game,mailbox,coinCredits}')   + v_add_c;
  v_srv_t   := public._mail_int(v_row.state#>>'{game,mailbox,ticketCredits}') + v_add_t;

  v_state := coalesce(v_row.state, '{}'::jsonb);

  v_game := coalesce(v_state->'game', '{}'::jsonb) || jsonb_build_object(
              'coins', v_coins,
              'tickets', v_tickets,
              'coinsEarned', public._mail_int(v_state#>>'{game,coinsEarned}') + v_add_c,
              'peakCoins', greatest(public._mail_int(v_state#>>'{game,peakCoins}'), v_coins),
              'mailbox', jsonb_build_object('coinCredits', v_srv_c, 'ticketCredits', v_srv_t));
  if v_titles <> '{}'::jsonb then
    v_game := jsonb_set(v_game, '{mailTitles}',
      coalesce(v_game->'mailTitles', '{}'::jsonb) || v_titles, true);
  end if;
  if v_vouch is not null and v_vouch <> '{}'::jsonb then
    v_game := jsonb_set(v_game, '{vouchers}', v_vouch, true);
  end if;
  /* 🧸 우편 인형 — 보유(got) +1, 도감(found) = true */
  if coalesce(array_length(v_dolls,1),0) > 0 then
    v_got := public._obj_only(v_game->'got');
    v_fnd := public._obj_only(v_game->'found');
    foreach v_did in array v_dolls loop
      v_got := jsonb_set(v_got, array[v_did], to_jsonb(public._mail_int(v_got->>v_did) + 1), true);
      v_fnd := jsonb_set(v_fnd, array[v_did], 'true'::jsonb, true);
    end loop;
    v_game := jsonb_set(v_game, '{got}', v_got, true);
    v_game := jsonb_set(v_game, '{found}', v_fnd, true);
  end if;

  /* 공방 재료 — workshop.stock 에 '더하고' revision 을 올린다
     (기기의 '보유량이 바뀌었어요' 검사 통과 · 이미 있던 수량에 합산) */
  if v_stock <> '{}'::jsonb then
    v_ws := case when jsonb_typeof(v_game->'workshop') = 'object'
                 then v_game->'workshop' else '{}'::jsonb end;
    v_gtmp := case when jsonb_typeof(v_ws->'stock') = 'object'
                   then v_ws->'stock' else '{}'::jsonb end;
    for v_gkey in select jsonb_object_keys(v_stock) loop
      v_gtmp := jsonb_set(v_gtmp, array[v_gkey],
        to_jsonb(public._mail_int(v_gtmp->>v_gkey) + public._mail_int(v_stock->>v_gkey)), true);
    end loop;
    v_ws := v_ws || jsonb_build_object(
      'stock', v_gtmp,
      'revision', public._mail_int(v_ws->>'revision') + 1);
    if not (v_ws ? 'plans')   then v_ws := jsonb_set(v_ws, '{plans}',   '{}'::jsonb); end if;
    if not (v_ws ? 'locked')  then v_ws := jsonb_set(v_ws, '{locked}',  '{}'::jsonb); end if;
    if not (v_ws ? 'crafted') then v_ws := jsonb_set(v_ws, '{crafted}', '{}'::jsonb); end if;
    if not (v_ws ? 'stock')   then v_ws := jsonb_set(v_ws, '{stock}',   '{}'::jsonb); end if;
    if not (v_ws ? 'gift')    then v_ws := jsonb_set(v_ws, '{gift}',    '-1'::jsonb); end if;
    v_game := jsonb_set(v_game, '{workshop}', v_ws, true);
  end if;

  /* 정원 씨앗 — garden.seeds[1..4] 에 더하고 revision 을 올린다 */
  if v_seeds <> '{}'::jsonb then
    v_gdn := case when jsonb_typeof(v_game->'garden') = 'object'
                  then v_game->'garden' else '{}'::jsonb end;
    v_gtmp := case when jsonb_typeof(v_gdn->'seeds') = 'object'
                   then v_gdn->'seeds' else '{}'::jsonb end;
    for v_gkey in select jsonb_object_keys(v_seeds) loop
      v_gtmp := jsonb_set(v_gtmp, array[v_gkey],
        to_jsonb(public._mail_int(v_gtmp->>v_gkey) + public._mail_int(v_seeds->>v_gkey)), true);
    end loop;
    v_gdn := v_gdn || jsonb_build_object(
      'seeds', v_gtmp,
      'revision', public._mail_int(v_gdn->>'revision') + 1);
    v_game := jsonb_set(v_game, '{garden}', v_gdn, true);
  end if;

  v_state := jsonb_set(v_state, '{game}', v_game, true);

  if coalesce(array_length(v_furn,1),0) > 0 then
    v_myroom := case when jsonb_typeof(v_state->'myroom') = 'object'
                     then v_state->'myroom' else '{}'::jsonb end;
    v_owned  := coalesce(v_myroom->'owned', '{}'::jsonb);
    foreach v_tid in array v_furn loop
      if v_tid ~ '^[a-z0-9_]{1,40}$' then
        v_owned := jsonb_set(v_owned, array[v_tid], 'true'::jsonb, true);
      end if;
    end loop;
    v_myroom := jsonb_set(v_myroom, '{owned}', v_owned, true);
    v_state  := jsonb_set(v_state, '{myroom}', v_myroom, true);
  end if;

  update public.players
     set coins   = greatest(0, least(v_coins,   1000000000)),
         tickets = greatest(0, least(v_tickets, 1000000)),
         title_id = coalesce(v_new_tid, title_id),
         state   = v_state
   where id = p_player_id
   returning * into v_row;

  v_mail := public._mailbox_list(p_player_id, v_row.nickname_norm, v_rank);
  select count(*) filter (where (e->>'read_at') is null),
         count(*) filter (where coalesce((e->>'has_reward')::boolean, false)
                            and not coalesce((e->>'claimed')::boolean, false)),
         count(*) filter (where (e->>'read_at') is null
                            or (coalesce((e->>'has_reward')::boolean, false)
                                and not coalesce((e->>'claimed')::boolean, false)))
    into v_unread, v_pending, v_badge
    from jsonb_array_elements(v_mail) e;

  return jsonb_build_object(
    'ok', true,
    'claimed', to_jsonb(v_claimed),
    'rewards', jsonb_build_object(
      'coins', v_add_c, 'tickets', v_add_t,
      'furniture', to_jsonb(v_furn), 'title', v_new_tid,
      'items', v_got_mat, 'seeds', v_got_seed, 'dolls', to_jsonb(v_dolls)),
    'credits', jsonb_build_object('coins', v_srv_c, 'tickets', v_srv_t),
    'vouchers', public._mail_vouchers(v_row.state),
    'mail', v_mail,
    'unread', coalesce(v_unread,0),
    'pending', coalesce(v_pending,0),
    'badge', coalesce(v_badge,0),
    'player', public._player_json(v_row),
    'serverNow', (extract(epoch from clock_timestamp()) * 1000)::bigint
  );
exception when others then
  return jsonb_build_object('ok', false, 'error', '보상을 받지 못했어요 · 잠시 후 다시 시도해 주세요');
end
$function$;

-- 6) send_admin_mail — 인자 목록이 늘어나므로 옛 13인자 함수를 먼저 지운다(이름 충돌 방지)
drop function if exists public.send_admin_mail(uuid, text, text, text, text, integer, text[], integer, integer, text[], text, jsonb, integer);
CREATE OR REPLACE FUNCTION public.send_admin_mail(p_player_id uuid, p_secret text, p_title text, p_body text DEFAULT ''::text, p_target_type text DEFAULT 'all'::text, p_target_limit integer DEFAULT NULL::integer, p_target_nicknames text[] DEFAULT NULL::text[], p_reward_coins integer DEFAULT 0, p_reward_tickets integer DEFAULT 0, p_reward_furniture text[] DEFAULT NULL::text[], p_reward_title text DEFAULT NULL::text, p_reward_items jsonb DEFAULT '[]'::jsonb, p_expire_days integer DEFAULT NULL::integer, p_reward_dolls text[] DEFAULT NULL::text[])
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_row   public.players;
  v_title text := btrim(coalesce(p_title,''));
  v_body  text := btrim(coalesce(p_body,''));
  v_type  text := lower(btrim(coalesce(p_target_type,'all')));
  v_lim   int  := null;
  v_nicks text[] := '{}'::text[];
  v_nick  text;
  v_furn  text[] := '{}'::text[];
  v_item  text;
  v_items jsonb;
  v_tid   text := nullif(lower(btrim(coalesce(p_reward_title,''))), '');
  v_days  int  := null;
  v_exp   timestamptz := null;
  v_id    bigint;
  v_dolls text[] := '{}'::text[];
  v_doll  text;
  v_targets int;
  v_unknown text[] := '{}'::text[];
begin
  v_row := public._auth(p_player_id, p_secret);
  if not public._is_mayor(v_row.nickname_norm) then
    return jsonb_build_object('ok', false, 'error', '우편은 클로타운 시장만 보낼 수 있어요');
  end if;

  if v_title = '' then return jsonb_build_object('ok', false, 'error', '제목을 적어 주세요'); end if;
  if char_length(v_title) > 80 then return jsonb_build_object('ok', false, 'error', '제목은 80자까지예요'); end if;
  if char_length(v_body) > 4000 then return jsonb_build_object('ok', false, 'error', '내용은 4000자까지예요'); end if;
  if v_type not in ('all','first_n','nicknames') then
    return jsonb_build_object('ok', false, 'error', '받는 사람 설정이 올바르지 않아요');
  end if;

  if v_type = 'first_n' then
    v_lim := coalesce(p_target_limit, 0);
    if v_lim < 1 then return jsonb_build_object('ok', false, 'error', '초기 몇 명에게 보낼지 적어 주세요'); end if;
  elsif v_type = 'nicknames' then
    foreach v_nick in array coalesce(p_target_nicknames, '{}'::text[]) loop
      v_nick := btrim(coalesce(v_nick,''));
      continue when v_nick = '';
      if exists (select 1 from public.players p where p.nickname_norm = public.nickname_norm_of(v_nick)) then
        v_nicks := v_nicks || v_nick;
      else
        v_unknown := v_unknown || v_nick;
      end if;
    end loop;
    if coalesce(array_length(v_unknown,1),0) > 0 then
      return jsonb_build_object('ok', false,
        'error', '없는 닉네임: ' || array_to_string(v_unknown, ', '));
    end if;
    if coalesce(array_length(v_nicks,1),0) = 0 then
      return jsonb_build_object('ok', false, 'error', '받을 닉네임을 적어 주세요');
    end if;
    if array_length(v_nicks,1) > 200 then
      return jsonb_build_object('ok', false, 'error', '한 번에 200명까지 보낼 수 있어요');
    end if;
  end if;

  if v_tid is not null and public.title_badge(v_tid) is null then
    return jsonb_build_object('ok', false, 'error', '사용할 수 없는 칭호예요');
  end if;

  foreach v_item in array coalesce(p_reward_furniture, '{}'::text[]) loop
    v_item := lower(btrim(coalesce(v_item,'')));
    continue when v_item = '';
    if v_item !~ '^[a-z0-9_]{1,40}$' then
      return jsonb_build_object('ok', false, 'error', '가구 id 는 영문 소문자·숫자·밑줄만 써요: ' || v_item);
    end if;
    v_furn := v_furn || v_item;
  end loop;
  if coalesce(array_length(v_furn,1),0) > 12 then
    return jsonb_build_object('ok', false, 'error', '가구는 한 통에 12개까지 넣을 수 있어요');
  end if;

  /* 🧸 인형 — id 모양 검사 후 정리. 한 통에 4종까지 */
  foreach v_doll in array coalesce(p_reward_dolls, '{}'::text[]) loop
    v_doll := lower(btrim(coalesce(v_doll,'')));
    continue when v_doll = '';
    if v_doll !~ '^[a-z0-9_]{1,40}$' then
      return jsonb_build_object('ok', false, 'error', '인형 id 는 영문 소문자·숫자·밑줄만 써요: ' || v_doll);
    end if;
    v_dolls := v_dolls || v_doll;
  end loop;
  if coalesce(array_length(v_dolls,1),0) > 4 then
    return jsonb_build_object('ok', false, 'error', '인형은 한 통에 4종까지 넣을 수 있어요');
  end if;

  /* 재화 — 모양 검사 후 정리. key 가 비었거나 모양이 틀리면 거부 */
  if p_reward_items is not null and jsonb_typeof(p_reward_items) <> 'array' then
    return jsonb_build_object('ok', false, 'error', '재화 형식이 올바르지 않아요');
  end if;
  v_items := public._mail_items_clean(coalesce(p_reward_items, '[]'::jsonb));
  if jsonb_array_length(coalesce(p_reward_items, '[]'::jsonb)) <> jsonb_array_length(v_items) then
    return jsonb_build_object('ok', false, 'error', '재화 key 는 영문 소문자·숫자·밑줄로 적어 주세요');
  end if;
  if jsonb_array_length(v_items) > 16 then
    return jsonb_build_object('ok', false, 'error', '재화는 한 통에 16종까지 넣을 수 있어요');
  end if;

  if coalesce(p_reward_coins,0) < 0 or coalesce(p_reward_coins,0) > 1000000 then
    return jsonb_build_object('ok', false, 'error', '코인 보상은 0 ~ 1,000,000 사이로 정해 주세요');
  end if;
  if coalesce(p_reward_tickets,0) < 0 or coalesce(p_reward_tickets,0) > 1000 then
    return jsonb_build_object('ok', false, 'error', '티켓 보상은 0 ~ 1,000 사이로 정해 주세요');
  end if;

  /* ⏳ 유효기간 — NULL 이면 무제한, 1~365 사이 일수면 그날까지 */
  if p_expire_days is not null then
    if p_expire_days < 1 or p_expire_days > 365 then
      return jsonb_build_object('ok', false, 'error', '유효기간은 1 ~ 365일 사이로 정해 주세요');
    end if;
    v_days := p_expire_days;
    v_exp  := now() + make_interval(days => v_days);
  end if;

  insert into public.mailbox_messages
    (title, body, target_type, target_limit, target_nicknames,
     reward_coins, reward_tickets, reward_furniture, reward_title, reward_items, reward_dolls, sent_by, expires_at)
  values
    (v_title, v_body, v_type,
     case when v_type = 'first_n' then v_lim end,
     case when v_type = 'nicknames' then v_nicks end,
     coalesce(p_reward_coins,0), coalesce(p_reward_tickets,0), v_furn, v_tid, v_items, v_dolls, p_player_id, v_exp)
  returning id into v_id;

  v_targets := case v_type
    when 'all'   then (select count(*) from public.players p where p.nickname_norm <> '클로타운시장')
    when 'first_n' then least(v_lim, (select count(*) from public.players p where p.nickname_norm <> '클로타운시장'))
    else array_length(v_nicks,1)
  end;

  return jsonb_build_object(
    'ok', true, 'id', v_id, 'targets', v_targets,
    'title', v_title, 'target_type', v_type, 'items', v_items, 'dolls', to_jsonb(v_dolls),
    'expire_days', v_days, 'expires_at', v_exp,
    'reward_title_badge', public.title_badge(v_tid)
  );
exception when others then
  return jsonb_build_object('ok', false, 'error', '우편을 보내지 못했어요 · 잠시 후 다시 시도해 주세요');
end
$function$;

-- 7) get_my_mailbox — 운영자 최근 보낸 우편에 인형 표시
CREATE OR REPLACE FUNCTION public.get_my_mailbox(p_player_id uuid, p_secret text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_row     public.players;
  v_rank    int;
  v_mail    jsonb;
  v_unread  int;
  v_pending int;
  v_badge   int;
  v_admin   jsonb := null;
begin
  perform public._auth(p_player_id, p_secret);
  select * into v_row from public.players where id = p_player_id;
  if not found then return jsonb_build_object('ok', false, 'error', '로그인이 필요해요'); end if;

  v_rank := public._mail_signup_rank(p_player_id);
  v_mail := public._mailbox_list(p_player_id, v_row.nickname_norm, v_rank);

  select count(*) filter (where (e->>'read_at') is null),
         count(*) filter (where coalesce((e->>'has_reward')::boolean, false)
                            and not coalesce((e->>'claimed')::boolean, false)),
         count(*) filter (where (e->>'read_at') is null
                            or (coalesce((e->>'has_reward')::boolean, false)
                                and not coalesce((e->>'claimed')::boolean, false)))
    into v_unread, v_pending, v_badge
    from jsonb_array_elements(v_mail) e;

  /* 운영자에게는 발송 탭용 정보도 같이 준다 */
  if public._is_mayor(v_row.nickname_norm) then
    select jsonb_build_object(
      'players', (select count(*) from public.players p where p.nickname_norm <> '클로타운시장'),
      'recent', coalesce((
        select jsonb_agg(jsonb_build_object(
                 'id', x.id, 'title', x.title, 'target_type', x.target_type,
                 'target_limit', x.target_limit, 'target_nicknames', to_jsonb(x.target_nicknames),
                 'reward_coins', x.reward_coins, 'reward_tickets', x.reward_tickets,
                 'reward_furniture', to_jsonb(x.reward_furniture), 'reward_title', x.reward_title,
                 'reward_items', x.reward_items, 'reward_dolls', to_jsonb(x.reward_dolls),
                 'created_at', x.created_at, 'expires_at', x.expires_at,
                 'claimed', x.claimed, 'targets', x.targets) order by x.created_at desc)
          from (
            select m.*,
                   (select count(*) from public.mailbox_claims c
                     where c.mail_id = m.id and c.claimed_at is not null) as claimed,
                   case m.target_type
                     when 'all' then (select count(*) from public.players p where p.nickname_norm <> '클로타운시장')
                     when 'first_n' then least(coalesce(m.target_limit,0),
                             (select count(*) from public.players p where p.nickname_norm <> '클로타운시장'))
                     else coalesce(array_length(m.target_nicknames,1),0)
                   end as targets
              from public.mailbox_messages m
             order by m.created_at desc limit 8
          ) x
      ), '[]'::jsonb)
    ) into v_admin;
  end if;

  return jsonb_build_object(
    'ok', true,
    'mail', v_mail,
    'vouchers', public._mail_vouchers(v_row.state),
    'unread', coalesce(v_unread,0),
    'pending', coalesce(v_pending,0),
    'badge', coalesce(v_badge,0),
    'admin', v_admin,
    'serverNow', (extract(epoch from clock_timestamp()) * 1000)::bigint
  );
exception when others then
  return jsonb_build_object('ok', false, 'error', '우편함을 불러오지 못했어요 · 잠시 후 다시 시도해 주세요');
end
$function$;

-- 8) save_player — 기념 인형 보유 수는 줄지 않는다
CREATE OR REPLACE FUNCTION public.save_player(p_player_id uuid, p_secret text, p_coins integer DEFAULT NULL::integer, p_tickets integer DEFAULT NULL::integer, p_state jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'extensions', 'pg_temp'
AS $function$
declare
  v_row public.players;
  v_in_wish jsonb;
  v_srv_wish jsonb;
  v_coins bigint;
  v_tickets bigint;
  v_game jsonb;
  v_state jsonb;
  v_myroom jsonb;
  v_got jsonb;
  v_srv_got jsonb;
  v_myroom_owned jsonb;
  v_srv_owned jsonb;
  v_srv_mail jsonb;
  v_garden jsonb;
  v_in_mail jsonb;
  v_doll text;
  v_stat text;
  v_wish_dolls text[] := public._wish_doll_ids() || public._keepsake_doll_ids();
begin
  perform public._auth(p_player_id, p_secret);
  select * into v_row from public.players where id = p_player_id for update;

  v_srv_wish := public._wish_state(v_row.state);

  /* 이 계정의 세이브에 담긴 소원 스냅숏 — 다른 계정(게스트) 기록은 세지 않는다 */
  if p_state is not null and jsonb_typeof(p_state) = 'object' and p_state ? 'game'
     and (p_state#>>'{game,wishOwner}') = p_player_id::text then
    v_in_wish := public._wish_state(p_state);
  else
    v_in_wish := public._wish_state('{}'::jsonb);
  end if;

  /* 우편 보상 누계 — 기기가 아직 반영하지 않은 차액만 더한다.
     (기기는 claim 응답을 받을 때 state.game.mailbox 에 누계를 적어 두므로,
      그 값과 서버 누계의 차이가 곧 '이 기기가 아직 못 받은 몫'이다.
      소원(wishOwner)과 달리 계정 표시가 없어도 되는 이유: save_player 는 항상
      로그인한 계정의 세이브로만 호출되고, 로그인 직후에는 클라우드 상태로 덮어쓴다.) */
  v_srv_mail := jsonb_build_object(
    'coinCredits',   public._mail_int(v_row.state#>>'{game,mailbox,coinCredits}'),
    'ticketCredits', public._mail_int(v_row.state#>>'{game,mailbox,ticketCredits}'));
  if p_state is not null and jsonb_typeof(p_state) = 'object' then
    v_in_mail := jsonb_build_object(
      'coinCredits',   least(public._mail_int(p_state#>>'{game,mailbox,coinCredits}'),   public._mail_int(v_srv_mail->>'coinCredits')),
      'ticketCredits', least(public._mail_int(p_state#>>'{game,mailbox,ticketCredits}'), public._mail_int(v_srv_mail->>'ticketCredits')));
  else
    v_in_mail := jsonb_build_object('coinCredits', 0, 'ticketCredits', 0);
  end if;

  v_coins   := case when p_coins   is null then v_row.coins
                    else greatest(0, least(p_coins,   1000000000)) end;
  v_tickets := case when p_tickets is null then v_row.tickets
                    else greatest(0, least(p_tickets, 1000000)) end;
  /* 서버가 확정한 소원·우편 지급을 아직 반영하지 않은 기기의 세이브라면 그 차액을 더한다 */
  if p_coins is not null then
    v_coins := v_coins + greatest(0, public._wish_int(v_srv_wish->>'coinCredits') - public._wish_int(v_in_wish->>'coinCredits'));
    v_coins := v_coins + greatest(0, public._mail_int(v_srv_mail->>'coinCredits')   - public._mail_int(v_in_mail->>'coinCredits'));
  end if;
  if p_tickets is not null then
    v_tickets := v_tickets + greatest(0, public._wish_int(v_srv_wish->>'ticketCredits') - public._wish_int(v_in_wish->>'ticketCredits'));
    v_tickets := v_tickets + greatest(0, public._mail_int(v_srv_mail->>'ticketCredits') - public._mail_int(v_in_mail->>'ticketCredits'));
  end if;
  v_coins := least(v_coins, 1000000000);
  v_tickets := least(v_tickets, 1000000);

  v_state := case when p_state is null then v_row.state
                  when jsonb_typeof(p_state) = 'object' then p_state
                  else v_row.state end;

  /* 들어온 게임 상태가 없거나 비었으면 서버 상태를 지킨다(빈 세이브로 덮어쓰기 방지) */
  if jsonb_typeof(v_state->'game') = 'object' and v_state->'game' <> '{}'::jsonb then
    v_game := v_state->'game';
  else
    v_game := coalesce(nullif(v_row.state->'game', 'null'::jsonb), '{}'::jsonb);
  end if;

    /* 도감 최초 획득(found): 줄어들지 않는 기록 — 서버와 합집합 (객체끼리만) */
    v_game := jsonb_set(v_game, '{found}',
      public._obj_only(v_row.state->'game'->'found') || public._obj_only(v_game->'found'), true);
    /* 수집 보상 수령/완성 기록도 합집합 */
    v_game := jsonb_set(v_game, '{collectionClaims}',
      public._obj_only(v_row.state->'game'->'collectionClaims') || public._obj_only(v_game->'collectionClaims'), true);
    v_game := jsonb_set(v_game, '{collectionCompleted}',
      public._obj_only(v_row.state->'game'->'collectionCompleted') || public._obj_only(v_game->'collectionCompleted'), true);
    /* 우편으로 받은 칭호도 합집합 (기기가 지워도 남는다) */
    v_game := jsonb_set(v_game, '{mailTitles}',
      public._obj_only(v_row.state->'game'->'mailTitles') || public._obj_only(v_game->'mailTitles'), true);

    /* 히든 칭호 — 다른 기기에서 해금한 칭호(unlocked)·야간 접속 기록(nights)은
       어느 기기의 세이브로도 지워지지 않게 서버 값과 합집합 */
    v_game := jsonb_set(v_game, '{hiddenTitles}',
      public._hidden_titles_merge(v_row.state->'game'->'hiddenTitles', v_game->'hiddenTitles'), true);

    /* 🌿 마법의 정원 — 도감·물뿌리개·해금한 밭·누적 수확은 기기 간에 합집합(최댓값),
       밭(plots)은 마지막에 플레이한 기기 값을 쓴다. 새 클라이언트가 garden 을 안 보내면
       서버 값을 지키고, 서버에 아직 없으면 들어온 값을 그대로 쓴다. */
    v_garden := public._garden_merge(v_row.state->'game'->'garden', v_game->'garden');
    if v_garden <> '{}'::jsonb then
      v_game := jsonb_set(v_game, '{garden}', v_garden, true);
    end if;

    /* 누적 통계 — 이미 쌓인 기록은 줄어들지 않는다: GREATEST(서버값, 입력값) */
    foreach v_stat in array array['coinsEarned','coinsSpent','peakCoins','pulls','wins','tries',
                                  'shiftsCompleted','sandwichShifts','sandwichOrders','sandwichPlays',
                                  'dollsSold','potatoTotal'] loop
      if (v_game ? v_stat) or (v_row.state->'game' ? v_stat) then
        v_game := jsonb_set(v_game, array[v_stat], to_jsonb(greatest(
          public._mail_int(v_game->>v_stat),
          public._mail_int(v_row.state->'game'->>v_stat))), true);
      end if;
    end loop;

    /* 소원 인형 보유 수는 줄지 않는다(교환 대상 제외) — 서버 기록과 큰 값 유지 */
    v_got := public._obj_only(v_game->'got');
    v_srv_got := public._obj_only(v_row.state->'game'->'got');
    foreach v_doll in array v_wish_dolls loop
      v_got := jsonb_set(v_got, array[v_doll],
        to_jsonb(greatest(public._wish_int(v_got->>v_doll), public._wish_int(v_srv_got->>v_doll))), true);
    end loop;
    v_game := jsonb_set(v_game, '{got}', v_got, true);

    /* 소원 기록은 서버가 확정한 값만 남긴다(오래된 기기가 덮어쓰지 못하게) */
    v_game := jsonb_set(v_game, '{wishFountain}', v_srv_wish, true);
    v_game := jsonb_set(v_game, '{wishOwner}', to_jsonb(p_player_id::text), true);
    v_game := jsonb_set(v_game, '{coins}', to_jsonb(v_coins), true);
    v_game := jsonb_set(v_game, '{tickets}', to_jsonb(v_tickets), true);
    /* 최고 보유 코인은 지금 잔액보다 작을 수 없다 */
    if v_game ? 'peakCoins' then
      v_game := jsonb_set(v_game, '{peakCoins}', to_jsonb(greatest(
        public._mail_int(v_game->>'peakCoins'), v_coins)), true);
    end if;
    /* 우편 보상 누계·특수 재화는 서버가 확정한 값만 (기기는 이 값을 그대로 받아 적는다) */
    v_game := jsonb_set(v_game, '{mailbox}', v_srv_mail, true);
    v_game := jsonb_set(v_game, '{vouchers}', public._mail_vouchers(v_row.state), true);

    v_state := jsonb_set(v_state, '{game}', v_game, true);

  /* 마이룸: 들어온 값이 비었으면 서버 것을 지키고, 소유 목록은 합집합 */
  v_myroom := case when jsonb_typeof(v_state->'myroom') = 'object' then v_state->'myroom' else null end;
  if v_myroom is null or v_myroom = '{}'::jsonb then
    v_myroom := v_row.state->'myroom';
  else
    v_srv_owned := public._obj_only(v_row.state->'myroom'->'owned');
    v_myroom_owned := public._obj_only(v_myroom->'owned');
    v_myroom := jsonb_set(v_myroom, '{owned}', v_srv_owned || v_myroom_owned, true);
  end if;
  if v_myroom is not null then
    v_state := jsonb_set(v_state, '{myroom}', v_myroom, true);
  end if;

  update public.players
     set coins   = v_coins::int,
         tickets = v_tickets::int,
         state   = v_state
   where id = p_player_id
   returning * into v_row;

  return jsonb_build_object('ok', true, 'player', public._player_json(v_row));
exception
  when others then
    return jsonb_build_object('ok', false, 'error', '로그인이 필요해요');
end
$function$;

-- 9) 도감 순위(_dex_count) — 기념 인형은 172종 밖이므로 세지 않는다
create or replace function public._dex_count(p_state jsonb)
 returns integer
 language sql
 immutable
as $function$
  select count(*)::int
    from jsonb_each(coalesce(p_state->'game'->'found', '{}'::jsonb)) f
   where f.value = 'true'::jsonb
     and not (f.key = any (public._keepsake_doll_ids()))
$function$;

-- 10) 운영자 현황 뷰 — 인형만 있는 우편도 보상 있음
create or replace view public.mailbox_admin_status as
 SELECT m.id,
    m.title,
    m.created_at,
    m.target_type,
    m.target_limit,
    COALESCE(array_length(m.target_nicknames, 1), 0) AS nickname_targets,
    (public._mail_has_reward(m.reward_coins, m.reward_tickets, m.reward_furniture, m.reward_title, m.reward_items)
      or COALESCE(array_length(public._mail_dolls_clean(m.reward_dolls), 1), 0) > 0) AS has_reward,
        CASE m.target_type
            WHEN 'all'::text THEN ( SELECT count(*) AS count
               FROM public.players p
              WHERE (p.nickname_norm <> '클로타운시장'::text))
            WHEN 'first_n'::text THEN LEAST((COALESCE(m.target_limit, 0))::bigint, ( SELECT count(*) AS count
               FROM public.players p
              WHERE (p.nickname_norm <> '클로타운시장'::text)))
            ELSE (COALESCE(array_length(m.target_nicknames, 1), 0))::bigint
        END AS target_count,
    ( SELECT count(*) AS count
           FROM public.mailbox_claims c
          WHERE ((c.mail_id = m.id) AND (c.read_at IS NOT NULL))) AS read_count,
    ( SELECT count(*) AS count
           FROM public.mailbox_claims c
          WHERE ((c.mail_id = m.id) AND (c.claimed_at IS NOT NULL))) AS claimed_count
   FROM public.mailbox_messages m;

-- =========================================================
-- ROLLBACK
--   alter table public.mailbox_messages drop column if exists reward_dolls;
--   drop function if exists public._mail_dolls_clean(text[]);
--   drop function if exists public._keepsake_doll_ids();
--   create or replace view public.mailbox_admin_status as (원래 정의 — before_functions.json 참고)
--   옛 함수 6개는 work/claw-anniversary/before_functions.json 에 그대로 있다.
-- =========================================================
