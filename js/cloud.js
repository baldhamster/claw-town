/* =========================================================
   cloud.js — 클로 타운 계정 · 칭호 · 쿠폰 · 실시간 전광판
   · 닉네임 + 비밀번호 로그인 (복구코드 4자리로 비밀번호 찾기)
   · 저장(코인·티켓·도감·마이룸)은 로그인 후 서버에 동기화
   · 칭호는 서버가 아는 고정 목록만 장착 (조건은 이 기기 세이브로 판정)
   · ★★★ 이상 뽑기는 live_events 로 전광판에 올라간다
   anon 키만 쓰고, 비밀번호·토큰은 콘솔에 남기지 않는다.
   ========================================================= */
(function(){
  'use strict';

  var Store = window.ClawTown.storage;
  var CFG = window.CLAW_SUPABASE || {};
  var ACC_KEY = 'account';
  var sb = null;
  try {
    if (window.supabase && CFG.url && CFG.anonKey) {
      sb = window.supabase.createClient(CFG.url, CFG.anonKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
      });
    }
  } catch (e) { sb = null; }

  var me = Store.get(ACC_KEY, null);
  if (!(me && me.id && me.token)) me = null;
  if (me && !me.nickname) me.nickname = '';

  /* ---------- 칭호 목록 (서버 화이트리스트와 같은 id) ---------- */
  var TITLES = [
    { id:'sprout',      emoji:'🌱', name:'새싹 집게',     cond:'인형 1종 이상 획득' },
    { id:'potato',      emoji:'🥔', name:'감자 장인',     cond:'감자 알바 누적 10개' },
    { id:'secret',      emoji:'🌟', name:'별빛 헌터',     cond:'★★★★ 시크릿 인형 획득' },
    { id:'myroom',      emoji:'🏠', name:'인테리어 장인', cond:'마이룸 가구 3개 이상 구매 (기본 가구 제외)' },
    { id:'collector50', emoji:'📚', name:'도감 마니아',   cond:'인형 50종 수집' },
    { id:'king100',     emoji:'👑', name:'클로 타운 왕',  cond:'인형 100종 수집' },
    { id:'winter',      emoji:'🎄', name:'겨울 요정',     cond:'산타의 선물 공방 인형 1종 획득' },
    { id:'lucky',       emoji:'🎟️', name:'행운의 손',     cond:'쿠폰 1회 이상 사용' }
  ];
  function titleById(id){
    for (var i=0;i<TITLES.length;i++) if (TITLES[i].id === id) return TITLES[i];
    return null;
  }
  function emojiOf(badge, id){
    var t = id ? titleById(id) : null;
    if (t) return t.emoji;
    if (badge && badge.length) return badge.split(' ')[0];
    return '';
  }

  /* ---------- 작은 도구 ---------- */
  function toast(msg){
    try {
      if (window.ClawTown && window.ClawTown.game && window.ClawTown.game.toast) return window.ClawTown.game.toast(msg);
    } catch (e) {}
    console.log('[claw]', msg);
  }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' })[c];
    });
  }
  function josa(word, withBatchim, without){
    var s = String(word || '');
    var c = s.charCodeAt(s.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return ((c - 0xAC00) % 28) ? withBatchim : without;
    return without;
  }
  function rpc(name, params){
    if (!sb) return Promise.resolve({ ok:false, error:'지금은 서버에 연결할 수 없어요' });
    return sb.rpc(name, params).then(function(res){
      if (res.error) return { ok:false, error:'서버에 연결하지 못했어요 · 잠시 후 다시 해 주세요' };
      return res.data || { ok:false, error:'응답이 비어 있어요' };
    }).catch(function(){
      return { ok:false, error:'서버에 연결하지 못했어요 · 잠시 후 다시 해 주세요' };
    });
  }
  function saveAcc(){ Store.set(ACC_KEY, me); }

  /* ---------- 저장 스냅숏 / 동기화 ---------- */
  var saveTimer = null;
  function snapshot(){
    return {
      game: Store.get('profile', null) || {},
      myroom: Store.get('myroom', null) || {}
    };
  }
  function pushSave(){
    if (!me) return Promise.resolve();
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    var st = snapshot();
    var coins = (st.game && typeof st.game.coins === 'number') ? st.game.coins : 0;
    var tickets = (st.game && typeof st.game.tickets === 'number') ? st.game.tickets : 0;
    return rpc('save_player', {
      p_player_id: me.id, p_secret: me.token,
      p_coins: coins, p_tickets: tickets, p_state: st
    }).then(function(r){
      if (r && r.ok && r.player) {
        me.nickname = r.player.nickname || me.nickname;
        me.title_id = r.player.title_id;
        me.title_badge = r.player.title_badge;
        saveAcc();
      }
    });
  }
  function saveSoon(){
    if (!me) return;
    if (saveTimer) return;
    saveTimer = setTimeout(function(){ saveTimer = null; pushSave(); }, 5000);
  }
  /* 게임·마이룸이 저장할 때마다 조용히 서버로 밀어 올린다 */
  var origSet = Store.set.bind(Store);
  Store.set = function(key, value){
    var ok = origSet(key, value);
    if (key === 'profile' || key === 'myroom') saveSoon();
    return ok;
  };
  window.addEventListener('pagehide', function(){ if (me && saveTimer) pushSave(); });
  document.addEventListener('visibilitychange', function(){
    if (document.visibilityState === 'hidden' && me && saveTimer) pushSave();
  });

  function countDolls(game){
    var got = (game && game.got) || {}, n = 0;
    for (var k in got) if (got[k] > 0) n++;
    return n;
  }
  function applyCloudState(state){
    var applied = false;
    if (!state || typeof state !== 'object') return false;
    if (state.game && typeof state.game === 'object' && Object.keys(state.game).length) {
      origSet('profile', state.game); applied = true;
    }
    if (state.myroom && typeof state.myroom === 'object' && Object.keys(state.myroom).length) {
      origSet('myroom', state.myroom); applied = true;
    }
    return applied;
  }

  /* ---------- 계정 ---------- */
  function signup(nick, pw, rc){
    var st = snapshot();
    var coins = (st.game && typeof st.game.coins === 'number') ? st.game.coins : 20;
    var tickets = (st.game && typeof st.game.tickets === 'number') ? st.game.tickets : 0;
    return rpc('signup_player', {
      p_nickname: nick, p_password: pw, p_recovery_code: rc,
      p_coins: coins, p_tickets: tickets, p_state: st,
      p_user_agent: navigator.userAgent
    }).then(function(r){
      if (!r.ok) return r;
      me = {
        id: r.player_id, token: r.session_token,
        nickname: r.player.nickname, title_id: r.player.title_id,
        title_badge: r.player.title_badge, coupons_used: r.coupons_used || 0
      };
      saveAcc(); emit();
      return { ok:true, player: r.player };
    });
  }

  function login(nick, pw){
    return rpc('login_player', {
      p_nickname: nick, p_password: pw, p_user_agent: navigator.userAgent
    }).then(function(r){
      if (!r.ok) return r;
      me = {
        id: r.player_id, token: r.session_token,
        nickname: r.player.nickname, title_id: r.player.title_id,
        title_badge: r.player.title_badge, coupons_used: r.coupons_used || 0
      };
      saveAcc();
      var localGame = Store.get('profile', null) || {};
      var cloudDolls = countDolls(r.player.state && r.player.state.game);
      var localDolls = countDolls(localGame);
      /* 계정이 비어 있는데 이 기기에 기록이 있으면, 이 기기 기록을 계정에 올린다 */
      if (cloudDolls === 0 && localDolls > 0) {
        emit();
        return pushSave().then(function(){ return { ok:true, pushed:true }; });
      }
      var applied = applyCloudState(r.player.state);
      emit();
      return { ok:true, restored:applied };
    });
  }

  function resetPassword(nick, rc, newPw){
    return rpc('reset_password', { p_nickname:nick, p_recovery_code:rc, p_new_password:newPw });
  }

  function logout(){
    var id = me && me.id, tok = me && me.token;
    me = null;
    Store.del(ACC_KEY);
    emit();
    if (id && tok) rpc('logout_player', { p_player_id:id, p_secret:tok });
  }

  function setTitle(id){
    if (!me) return Promise.resolve({ ok:false, error:'로그인이 필요해요' });
    return rpc('set_player_title', { p_player_id: me.id, p_secret: me.token, p_title_id: id || '' }).then(function(r){
      if (!r.ok) return r;
      me.title_id = r.title_id;
      me.title_badge = r.title_badge;
      saveAcc(); emit();
      return r;
    });
  }

  function redeem(code){
    if (!me) return Promise.resolve({ ok:false, error:'로그인이 필요해요' });
    return rpc('redeem_coupon', { p_player_id: me.id, p_secret: me.token, p_code: code }).then(function(r){
      if (!r.ok) return r;
      me.coupons_used = r.coupons_used || 0;
      saveAcc();
      var g = window.ClawTown && window.ClawTown.game;
      if (g && g.addCurrency) g.addCurrency(r.coins || 0, r.tickets || 0);
      emit();
      return r;
    });
  }

  function changeNickname(pw, nick){
    return rpc('change_nickname', { p_player_id: me.id, p_secret: me.token, p_password: pw, p_nickname: nick })
      .then(function(r){
        if (!r.ok) return r;
        me.nickname = r.player.nickname; saveAcc(); emit();
        return r;
      });
  }
  function changePassword(oldPw, newPw){
    return rpc('change_password', { p_player_id: me.id, p_secret: me.token, p_old_password: oldPw, p_new_password: newPw });
  }

  function postPull(dollName, stars){
    if (!me || !stars || stars < 3) return;
    rpc('post_live_event', {
      p_player_id: me.id, p_secret: me.token,
      p_event_type: 'pull', p_doll_name: dollName, p_stars: stars
    });
  }

  /* ---------- 칭호 해금 판정 ---------- */
  function furnitureCount(){
    try {
      var mr = Store.get('myroom', null) || {};
      var owned = mr.owned || {};
      var items = (window.MyRoomData && window.MyRoomData.ROOM_ITEMS) || [];
      var byId = {}; items.forEach(function(it){ byId[it.id] = it; });
      var n = 0;
      for (var k in owned) {
        var it = byId[k];
        if (owned[k] && it && it.theme !== 'starter_room') n++;
      }
      return n;
    } catch (e) { return 0; }
  }
  function ctx(){
    var g = (window.ClawTown && window.ClawTown.game) || null;
    var prof = Store.get('profile', null) || {};
    var dolls = (g && g.dolls) || [];
    var machines = (g && g.machines) || [];
    var got = prof.got || {}, found = prof.found || {};
    var xmasIds = {};
    machines.forEach(function(m){
      if (m.id === 's1') (m.dolls || []).forEach(function(id){ xmasIds[id] = true; });
    });
    var kinds = 0, secret = 0, xmas = 0;
    dolls.forEach(function(d){
      var own = (got[d.id] || 0) > 0 || !!found[d.id];
      if (!own) return;
      kinds++;
      if (d.grade === 'secret') secret++;
      if (xmasIds[d.id]) xmas++;
    });
    return {
      dollKinds: kinds, secretOwned: secret, xmasOwned: xmas,
      potatoTotal: prof.potatoTotal || 0,
      furniture: furnitureCount(),
      couponsUsed: (me && me.coupons_used) || 0
    };
  }
  function unlocked(id){
    var c = ctx();
    switch (id) {
      case 'sprout': return c.dollKinds >= 1;
      case 'potato': return c.potatoTotal >= 10;
      case 'secret': return c.secretOwned >= 1;
      case 'myroom': return c.furniture >= 3;
      case 'collector50': return c.dollKinds >= 50;
      case 'king100': return c.dollKinds >= 100;
      case 'winter': return c.xmasOwned >= 1;
      case 'lucky': return c.couponsUsed >= 1;
    }
    return false;
  }

  /* ---------- 구독자 ---------- */
  var listeners = [];
  function onChange(fn){ listeners.push(fn); }
  function emit(){
    listeners.forEach(function(fn){ try { fn(); } catch (e) {} });
  }

  /* ---------- 상단바 ---------- */
  function renderTopbar(){
    var btn = document.getElementById('btnProfile');
    if (!btn) return;
    var badge = document.getElementById('profileBadge');
    var name = document.getElementById('profileName');
    if (me) {
      var em = emojiOf(me.title_badge, me.title_id);
      badge.textContent = em || '👤';
      name.textContent = me.nickname;
      btn.classList.add('on');
      btn.setAttribute('aria-label', me.nickname + ' 내 정보');
    } else {
      badge.textContent = '👤';
      name.textContent = '로그인';
      btn.classList.remove('on');
      btn.setAttribute('aria-label', '로그인 / 회원가입');
    }
  }

  /* ---------- 모달 ---------- */
  var modal = null, body = null, currentTab = 'info';

  function open(tab){
    modal = document.getElementById('cloudModal');
    body = document.getElementById('cloudBody');
    if (!modal || !body) return;
    modal.classList.remove('hidden');
    requestAnimationFrame(function(){ modal.classList.add('on'); });
    modal.setAttribute('aria-hidden', 'false');
    if (!me) renderAuth('login', tab === 'coupon' ? '쿠폰은 로그인하고 받을 수 있어요' : '');
    else renderProfile(tab || currentTab);
  }
  function close(){
    if (!modal) return;
    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
    setTimeout(function(){ if (modal) modal.classList.add('hidden'); }, 220);
  }

  function authHead(){
    return '<div class="cloud-head">' +
      '<div class="cloud-logo" aria-hidden="true">🎪</div>' +
      '<h2>클로 타운 계정</h2>' +
      '<p class="cloud-sub">닉네임으로 저장하면 다른 기기에서도 이어서 놀 수 있어요</p>' +
      '</div>';
  }

  function renderAuth(mode, note){
    currentTab = mode;
    var html = authHead();
    html += '<div class="cloud-tabs" role="tablist">' +
      '<button type="button" class="ct-tab' + (mode === 'login' ? ' on' : '') + '" data-auth="login">로그인</button>' +
      '<button type="button" class="ct-tab' + (mode === 'signup' ? ' on' : '') + '" data-auth="signup">회원가입</button>' +
      '</div>';
    if (note) html += '<p class="cloud-note">' + esc(note) + '</p>';

    if (mode === 'reset') {
      html += '<form id="cloudForm" class="cloud-form" data-mode="reset" novalidate>' +
        '<label>닉네임<input name="nick" type="text" maxlength="10" autocomplete="username" placeholder="가입할 때 쓴 닉네임"></label>' +
        '<label>복구코드 (4자리)<input name="rc" type="text" maxlength="4" autocomplete="off" placeholder="영문·숫자 4자리" class="rc-input"></label>' +
        '<label>새 비밀번호<input name="pw" type="password" maxlength="64" autocomplete="new-password" placeholder="4자 이상"></label>' +
        '<p class="cloud-warn">복구코드가 없으면 비밀번호를 절대 찾을 수 없어요.<br>재설정하면 다른 기기의 로그인은 모두 풀려요.</p>' +
        '<div class="cloud-err" id="cloudErr" role="alert"></div>' +
        '<button class="cloud-submit" type="submit">비밀번호 재설정</button>' +
        '</form>' +
        '<button type="button" class="cloud-link" data-auth="login">← 로그인으로 돌아가기</button>';
    } else if (mode === 'signup') {
      html += '<form id="cloudForm" class="cloud-form" data-mode="signup" novalidate>' +
        '<label>닉네임<input name="nick" type="text" maxlength="10" autocomplete="username" placeholder="2~10자 · 한글/영문/숫자"></label>' +
        '<label>비밀번호<input name="pw" type="password" maxlength="64" autocomplete="new-password" placeholder="4자 이상"></label>' +
        '<label>복구코드 (4자리)<input name="rc" type="text" maxlength="4" autocomplete="off" placeholder="영문·숫자 4자리" class="rc-input"></label>' +
        '<p class="cloud-warn">⚠️ 복구코드를 잊어버리면 비밀번호를 절대 찾을 수 없으니 꼭 기억해 두세요!</p>' +
        '<p class="cloud-note">지금 이 기기의 코인·도감·마이룸이 그대로 계정에 저장돼요.</p>' +
        '<div class="cloud-err" id="cloudErr" role="alert"></div>' +
        '<button class="cloud-submit" type="submit">회원가입</button>' +
        '</form>' +
        '<button type="button" class="cloud-link" data-auth="login">이미 계정이 있어요 · 로그인</button>';
    } else {
      html += '<form id="cloudForm" class="cloud-form" data-mode="login" novalidate>' +
        '<label>닉네임<input name="nick" type="text" maxlength="10" autocomplete="username" placeholder="닉네임"></label>' +
        '<label>비밀번호<input name="pw" type="password" maxlength="64" autocomplete="current-password" placeholder="비밀번호"></label>' +
        '<div class="cloud-err" id="cloudErr" role="alert"></div>' +
        '<button class="cloud-submit" type="submit">로그인</button>' +
        '</form>' +
        '<button type="button" class="cloud-link" data-auth="signup">처음이에요 · 회원가입</button>' +
        '<button type="button" class="cloud-link dim" data-auth="reset">비밀번호 찾기</button>';
    }
    body.innerHTML = html;
    bindAuth();
    var first = body.querySelector('input');
    if (first && window.innerWidth > 700) setTimeout(function(){ try { first.focus(); } catch (e) {} }, 120);
  }

  function errEl(msg){
    var el = document.getElementById('cloudErr');
    if (el) { el.textContent = msg || ''; el.classList.toggle('on', !!msg); }
  }
  function busy(on, label){
    var b = body && body.querySelector('.cloud-submit');
    if (!b) return;
    b.disabled = !!on;
    if (on) { b.dataset.label = b.textContent; b.textContent = label || '처리 중…'; }
    else if (b.dataset.label) { b.textContent = b.dataset.label; }
  }

  function bindAuth(){
    body.querySelectorAll('[data-auth]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var to = btn.getAttribute('data-auth');
        renderAuth(to);
      });
    });
    var form = document.getElementById('cloudForm');
    if (!form) return;
    form.addEventListener('submit', function(ev){
      ev.preventDefault();
      var mode = form.getAttribute('data-mode');
      var nick = (form.nick.value || '').trim();
      var pw = form.pw.value || '';
      var rcEl = form.rc;
      var rc = rcEl ? (rcEl.value || '').trim().toUpperCase() : '';

      if (!nick) return errEl('닉네임을 입력해 주세요');
      if (mode === 'signup') {
        if (!/^[가-힣a-zA-Z0-9]{2,10}$/.test(nick)) return errEl('닉네임은 2~10자 한글·영문·숫자만 가능해요');
        if (pw.length < 4) return errEl('비밀번호는 4자 이상으로 정해 주세요');
        if (!/^[A-Z0-9]{4}$/.test(rc)) return errEl('복구코드는 영문·숫자 4자리로 정해 주세요');
      }
      if (mode === 'login' && !pw) return errEl('비밀번호를 입력해 주세요');
      if (mode === 'reset') {
        if (!/^[A-Z0-9]{4}$/.test(rc)) return errEl('복구코드는 영문·숫자 4자리예요');
        if (pw.length < 4) return errEl('새 비밀번호는 4자 이상으로 정해 주세요');
      }

      errEl('');
      busy(true, mode === 'signup' ? '가입 중…' : (mode === 'reset' ? '재설정 중…' : '로그인 중…'));
      var p;
      if (mode === 'signup') p = signup(nick, pw, rc);
      else if (mode === 'reset') p = resetPassword(nick, rc, pw);
      else p = login(nick, pw);

      p.then(function(r){
        busy(false);
        if (!r || !r.ok) return errEl((r && r.error) || '잠시 후 다시 해 주세요');
        if (mode === 'reset') {
          renderAuth('login', r.message || '비밀번호를 새로 정했어요 · 새 비밀번호로 로그인해 주세요');
          return;
        }
        if (mode === 'signup') {
          toast('🎉 ' + me.nickname + '님, 환영해요! 이 기기 기록이 계정에 저장됐어요');
          renderProfile('info');
          return;
        }
        if (r.restored) {
          body.innerHTML = '<div class="cloud-done"><div class="cd-emoji">☁️</div>' +
            '<h2>' + esc(me.nickname) + '님, 다시 오셨네요!</h2>' +
            '<p>클라우드에 저장된 코인·도감·마이룸을 불러오는 중이에요…</p></div>';
          setTimeout(function(){ location.reload(); }, 900);
        } else if (r.pushed) {
          toast('☁️ 이 기기의 기록을 ' + me.nickname + ' 계정에 올렸어요');
          renderProfile('info');
        } else {
          toast('👋 ' + me.nickname + '님, 로그인됐어요');
          renderProfile('info');
        }
      });
    });
  }

  function renderProfile(tab){
    currentTab = tab || 'info';
    var t = me.title_id ? titleById(me.title_id) : null;
    var g = window.ClawTown && window.ClawTown.game;
    var coins = g && g.coins ? g.coins() : 0;
    var tickets = (function(){ try { return (Store.get('profile', null) || {}).tickets || 0; } catch (e) { return 0; } })();

    var html = '<div class="cloud-head">' +
      '<div class="cloud-logo badge" aria-hidden="true">' + esc(emojiOf(me.title_badge, me.title_id) || '👤') + '</div>' +
      '<h2>' + esc(me.nickname) + '</h2>' +
      '<p class="cloud-sub">' + (t ? esc(t.emoji + ' ' + t.name) : '칭호 없음') + '</p>' +
      '</div>';

    html += '<div class="cloud-tabs" role="tablist">' +
      '<button type="button" class="ct-tab' + (currentTab === 'info' ? ' on' : '') + '" data-pane="info">내 정보</button>' +
      '<button type="button" class="ct-tab' + (currentTab === 'titles' ? ' on' : '') + '" data-pane="titles">칭호</button>' +
      '<button type="button" class="ct-tab' + (currentTab === 'coupon' ? ' on' : '') + '" data-pane="coupon">쿠폰</button>' +
      '</div>';

    if (currentTab === 'info') {
      html += '<div class="cloud-pane">' +
        '<div class="cloud-stats">' +
          '<div class="cs-cell"><small>코인</small><b>' + coins + '</b></div>' +
          '<div class="cs-cell"><small>티켓</small><b>' + tickets + '</b></div>' +
        '</div>' +
        '<div class="cloud-rows">' +
          '<button type="button" class="cloud-row" data-sub="nick"><span>닉네임 변경</span><i>' + esc(me.nickname) + ' ›</i></button>' +
          '<button type="button" class="cloud-row" data-sub="pw"><span>비밀번호 변경</span><i>›</i></button>' +
        '</div>' +
        '<p class="cloud-note">코인·도감·마이룸은 이 계정에 자동으로 저장돼요.</p>' +
        '<button type="button" class="cloud-ghost" data-act="logout">로그아웃</button>' +
        '</div>';
    } else if (currentTab === 'titles') {
      html += '<div class="cloud-pane"><p class="cloud-note">조건을 채우면 칭호가 열려요. 하나만 장착할 수 있어요.</p>';
      html += '<div class="title-grid">';
      html += '<button type="button" class="title-chip clear' + (!me.title_id ? ' on' : '') + '" data-title="">' +
        '<span class="tc-emoji">🚫</span><span class="tc-name">해제</span>' +
        '<span class="tc-cond">칭호 없음</span></button>';
      TITLES.forEach(function(ti){
        var open = unlocked(ti.id);
        var on = me.title_id === ti.id;
        html += '<button type="button" class="title-chip' + (on ? ' on' : '') + (open ? '' : ' locked') + '" data-title="' + ti.id + '">' +
          '<span class="tc-emoji">' + ti.emoji + '</span>' +
          '<span class="tc-name">' + esc(ti.name) + '</span>' +
          '<span class="tc-cond">' + (open ? esc(ti.cond) : '🔒 ' + esc(ti.cond)) + '</span>' +
          '</button>';
      });
      html += '</div></div>';
    } else {
      html += '<div class="cloud-pane">' +
        '<p class="cloud-note">쿠폰 코드를 넣으면 코인·티켓이 바로 들어와요.</p>' +
        '<form id="couponForm" class="cloud-form coupon-form" novalidate>' +
          '<input name="code" type="text" maxlength="20" placeholder="쿠폰 코드 (예: CLAWOPEN)" autocomplete="off" class="coupon-input">' +
          '<button class="cloud-submit" type="submit">받기</button>' +
        '</form>' +
        '<div class="cloud-err" id="couponErr" role="alert"></div>' +
        '<div id="couponOk" class="coupon-ok"></div>' +
        '</div>';
    }
    body.innerHTML = html;
    bindProfile();
  }

  function bindProfile(){
    body.querySelectorAll('[data-pane]').forEach(function(btn){
      btn.addEventListener('click', function(){ renderProfile(btn.getAttribute('data-pane')); });
    });
    body.querySelectorAll('[data-title]').forEach(function(btn){
      btn.addEventListener('click', function(){
        var id = btn.getAttribute('data-title') || '';
        if (id && !unlocked(id)) {
          var ti = titleById(id);
          toast('🔒 ' + (ti ? ti.name + ' — ' + ti.cond : '아직 열리지 않았어요'));
          return;
        }
        if ((me.title_id || '') === id) { if (id) return; }
        btn.disabled = true;
        setTitle(id).then(function(r){
          btn.disabled = false;
          if (!r.ok) return toast('⚠️ ' + (r.error || '칭호를 바꾸지 못했어요'));
          toast(id ? '🎖️ ' + titleById(id).name + ' 칭호를 달았어요' : '칭호를 해제했어요');
          renderProfile('titles');
        });
      });
    });
    var lo = body.querySelector('[data-act="logout"]');
    if (lo) lo.addEventListener('click', function(){
      logout();
      toast('로그아웃했어요 · 이 기기 기록은 그대로예요');
      renderAuth('login', '로그아웃했어요. 이 기기의 게임 기록은 그대로 남아 있어요.');
    });
    var nickBtn = body.querySelector('[data-sub="nick"]');
    if (nickBtn) nickBtn.addEventListener('click', function(){ renderNickChange(); });
    var pwBtn = body.querySelector('[data-sub="pw"]');
    if (pwBtn) pwBtn.addEventListener('click', function(){ renderPwChange(); });

    var cf = document.getElementById('couponForm');
    if (cf) {
      var inp = cf.querySelector('.coupon-input');
      inp.addEventListener('input', function(){
        var v = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
        if (v !== inp.value) inp.value = v;
      });
      cf.addEventListener('submit', function(ev){
        ev.preventDefault();
        var code = (inp.value || '').trim().toUpperCase();
        var err = document.getElementById('couponErr');
        var ok = document.getElementById('couponOk');
        err.textContent = ''; err.classList.remove('on');
        ok.innerHTML = '';
        if (!code) { err.textContent = '쿠폰 코드를 입력해 주세요'; err.classList.add('on'); return; }
        var sbmt = cf.querySelector('.cloud-submit');
        sbmt.disabled = true; sbmt.textContent = '확인 중…';
        redeem(code).then(function(r){
          sbmt.disabled = false; sbmt.textContent = '받기';
          if (!r.ok) {
            err.textContent = r.error || '쿠폰을 받지 못했어요';
            err.classList.add('on');
            return;
          }
          ok.innerHTML = '<div class="co-title">🎉 ' + esc(r.title) + '</div>' +
            '<div class="co-reward">' +
              (r.coins ? '<span class="co-coin">+' + r.coins + ' 코인</span>' : '') +
              (r.tickets ? '<span class="co-ticket">+' + r.tickets + ' 티켓</span>' : '') +
            '</div>';
          inp.value = '';
          toast('🎟️ ' + r.title + ' · ' + (r.coins ? '+' + r.coins + ' 코인 ' : '') + (r.tickets ? '+' + r.tickets + ' 티켓' : ''));
          renderTopbar();
        });
      });
    }
  }

  function renderNickChange(){
    body.innerHTML = '<div class="cloud-head"><h2>닉네임 변경</h2>' +
      '<p class="cloud-sub">지금 닉네임: ' + esc(me.nickname) + '</p></div>' +
      '<form id="nickForm" class="cloud-form" novalidate>' +
      '<label>새 닉네임<input name="nick" type="text" maxlength="10" placeholder="2~10자 · 한글/영문/숫자"></label>' +
      '<label>비밀번호<input name="pw" type="password" maxlength="64" placeholder="본인 확인용"></label>' +
      '<div class="cloud-err" id="cloudErr" role="alert"></div>' +
      '<button class="cloud-submit" type="submit">변경</button></form>' +
      '<button type="button" class="cloud-link" data-back="1">← 내 정보</button>';
    body.querySelector('[data-back]').addEventListener('click', function(){ renderProfile('info'); });
    document.getElementById('nickForm').addEventListener('submit', function(ev){
      ev.preventDefault();
      var f = ev.target;
      var nick = (f.nick.value || '').trim(), pw = f.pw.value || '';
      if (!/^[가-힣a-zA-Z0-9]{2,10}$/.test(nick)) return errEl('닉네임은 2~10자 한글·영문·숫자만 가능해요');
      if (!pw) return errEl('비밀번호를 입력해 주세요');
      errEl(''); busy(true, '변경 중…');
      changeNickname(pw, nick).then(function(r){
        busy(false);
        if (!r.ok) return errEl(r.error || '바꾸지 못했어요');
        toast('🏷️ 닉네임을 ' + me.nickname + '(으)로 바꿨어요');
        renderProfile('info');
      });
    });
  }

  function renderPwChange(){
    body.innerHTML = '<div class="cloud-head"><h2>비밀번호 변경</h2></div>' +
      '<form id="pwForm" class="cloud-form" novalidate>' +
      '<label>지금 비밀번호<input name="old" type="password" maxlength="64"></label>' +
      '<label>새 비밀번호<input name="pw" type="password" maxlength="64" placeholder="4자 이상"></label>' +
      '<div class="cloud-err" id="cloudErr" role="alert"></div>' +
      '<button class="cloud-submit" type="submit">변경</button></form>' +
      '<p class="cloud-note">바꾸면 다른 기기의 로그인은 풀려요.</p>' +
      '<button type="button" class="cloud-link" data-back="1">← 내 정보</button>';
    body.querySelector('[data-back]').addEventListener('click', function(){ renderProfile('info'); });
    document.getElementById('pwForm').addEventListener('submit', function(ev){
      ev.preventDefault();
      var f = ev.target;
      var o = f.old.value || '', p = f.pw.value || '';
      if (!o) return errEl('지금 비밀번호를 입력해 주세요');
      if (p.length < 4) return errEl('새 비밀번호는 4자 이상으로 정해 주세요');
      errEl(''); busy(true, '변경 중…');
      changePassword(o, p).then(function(r){
        busy(false);
        if (!r.ok) return errEl(r.error || '바꾸지 못했어요');
        toast('🔑 비밀번호를 바꿨어요');
        renderProfile('info');
      });
    });
  }

  /* ---------- 실시간 전광판 ---------- */
  var events = [], evIndex = 0, evTimer = null, channel = null;

  function liveLine(e){
    var star = '';
    for (var i = 0; i < (e.stars || 0); i++) star += '★';
    var badge = e.title_badge ? '[' + e.title_badge + '] ' : '';
    return '🎉 ' + badge + (e.nickname || '누군가') + '님이 ' + star + ' ' + (e.doll_name || '인형') +
      josa(e.doll_name, '을', '를') + ' 뽑았어요!';
  }
  function paintTicker(){
    var strip = document.getElementById('liveStrip');
    var text = document.getElementById('liveText');
    if (!strip || !text) return;
    if (!events.length) { strip.hidden = true; return; }
    strip.hidden = false;
    var e = events[evIndex % events.length];
    text.textContent = liveLine(e);
    var body = document.getElementById('liveBody');
    if (body) {
      body.classList.remove('swap');
      void body.offsetWidth;
      body.classList.add('swap');
    }
  }
  function nextEvent(){ if (!events.length) return; evIndex = (evIndex + 1) % events.length; paintTicker(); }
  function addEvent(e){
    if (!e) return;
    events.unshift(e);
    if (events.length > 12) events.length = 12;
    evIndex = 0;
    paintTicker();
  }
  function startTicker(){
    if (!sb) return;
    sb.from('live_events')
      .select('nickname,title_badge,doll_name,stars,created_at')
      .order('created_at', { ascending: false }).limit(10)
      .then(function(res){
        if (res && res.data && res.data.length) {
          events = res.data.slice();
          evIndex = 0;
          paintTicker();
        }
      });
    try {
      channel = sb.channel('claw_live_events')
        .on('postgres_changes', { event:'INSERT', schema:'public', table:'live_events' }, function(payload){
          if (payload && payload.new) addEvent(payload.new);
        })
        .subscribe();
    } catch (e) {}
    if (!evTimer) evTimer = setInterval(nextEvent, 5000);
  }

  /* ---------- 초기화 ---------- */
  function init(){
    renderTopbar();
    var pb = document.getElementById('btnProfile');
    if (pb) pb.addEventListener('click', function(){ open('info'); });
    var cb = document.getElementById('btnCoupon');
    if (cb) cb.addEventListener('click', function(){ open('coupon'); });
    var mc = document.getElementById('cloudClose');
    if (mc) mc.addEventListener('click', close);
    var cm = document.getElementById('cloudModal');
    if (cm) cm.addEventListener('click', function(ev){ if (ev.target === cm) close(); });
    document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape' && modal && modal.classList.contains('on')) close(); });
    startTicker();
  }
  onChange(renderTopbar);

  window.ClawCloud = {
    get account(){ return me; },
    isLoggedIn: function(){ return !!me; },
    open: open, close: close,
    saveSoon: saveSoon, pushSave: pushSave,
    postPull: postPull,
    redeem: redeem, setTitle: setTitle,
    titles: TITLES, unlocked: unlocked, ctx: ctx,
    onChange: onChange,
    _reloadTopbar: renderTopbar
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
