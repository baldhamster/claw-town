"""상단 바 사운드 버튼 + 회원가입·프로필 언어 선택 검증 (로컬).

사용: python3 scripts/verify_topbar_sound_lang.py [out_dir] [base_url]
- 390x844 모바일, 한국어/영어
- ① 상단 바에 EN 대신 사운드 버튼이 있고 클릭 시 음소거/해제가 동작하는지
- ② 회원가입(로그인) 창에 언어 선택이 보이고 고르면 언어가 바뀌는지
- ③ 내 정보(프로필) 탭에 언어 선택이 보이고 전환되는지
- ④ 콘솔/페이지 예외 0건인지
외부 Supabase 요청은 가로채 401로 돌려보내 실제 계정·DB에 아무것도 쓰지 않는다.
"""
import sys, json, os, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'screenshots/topbar_sound_lang_local')
os.makedirs(OUT, exist_ok=True)

class _Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

if len(sys.argv) > 2:
    BASE = sys.argv[2]
else:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(_Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % server.server_address[1]

results = []
def check(name, ok, detail=''):
    results.append({'check': name, 'ok': bool(ok), 'detail': detail})
    print(('PASS ' if ok else 'FAIL ') + name + (' — ' + str(detail) if detail else ''))

FAKE_ACCOUNT = {
    'id': '00000000-0000-4000-8000-000000000000',
    'token': 'local-test-token',
    'nickname': '테스트',
    'title_id': None,
    'title_badge': None,
}

def block_supabase(page):
    def handler(route, request):
        route.fulfill(status=401, content_type='application/json', body='{"message":"blocked in local test"}')
    page.route('**/*supabase*/**', handler)
    page.route('**/*.supabase.co/**', handler)

SEED_JS = """() => {
  const d = new Date();
  const day = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  localStorage.setItem('claw_town_orig_v1:dailyBannerSeen', JSON.stringify(day));
}"""

def close_overlays(page):
    page.evaluate("""() => {
      document.querySelectorAll('.modal.on').forEach(m => { if (m.id === 'cloudModal') return;
        m.classList.remove('on'); m.classList.add('hidden'); m.setAttribute('aria-hidden','true'); });
      document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch(e){} });
    }""")
    page.wait_for_timeout(150)

with sync_playwright() as p:
    browser = p.chromium.launch()

    # ---------- ① 상단 바 사운드 + ② 로그인/회원가입 언어 선택 (게스트, 한국어) ----------
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page = ctx.new_page()
    console, errors = [], []
    page.on('console', lambda m: console.append({'type': m.type, 'text': m.text}))
    page.on('pageerror', lambda e: errors.append(str(e)))
    block_supabase(page)
    page.goto(BASE, wait_until='load')
    page.evaluate(SEED_JS)
    page.reload(wait_until='load')
    page.wait_for_timeout(1200)

    hud = page.evaluate("""() => {
      const hudBtn = document.querySelector('.game-hud #btnSound');
      const all = document.querySelectorAll('#btnSound');
      const oldLang = document.querySelectorAll('#btnLang').length;
      const oldSheet = document.querySelectorAll('#langSheetBtn').length;
      const machine = document.querySelector('.hud-actions #btnSound');
      const box = hudBtn ? hudBtn.getBoundingClientRect() : null;
      return {
        hudSound: !!hudBtn, soundCount: all.length, oldLang, oldSheet, machineSound: !!machine,
        box: box ? {x:+box.x.toFixed(1), y:+box.y.toFixed(1), w:+box.width.toFixed(1), h:+box.height.toFixed(1)} : null,
        pressed: hudBtn && hudBtn.getAttribute('aria-pressed'),
        label: hudBtn && hudBtn.getAttribute('aria-label'),
        menuAfter: (() => { const n = hudBtn && hudBtn.nextElementSibling; return n ? n.getAttribute('data-sheet') : null; })(),
      };
    }""")
    check('상단 바에 사운드 버튼 1개(EN 버튼 없음)', hud['hudSound'] and hud['soundCount'] == 1 and hud['oldLang'] == 0, hud)
    check('햄버거 메뉴의 언어 버튼 제거', hud['oldSheet'] == 0, hud['oldSheet'])
    check('뽑기 화면 패널의 중복 사운드 버튼 제거', not hud['machineSound'])
    check('메뉴(☰) 버튼 바로 앞자리 유지', hud['menuAfter'] == 'settingsSheet', hud['menuAfter'])

    page.screenshot(path=os.path.join(OUT, 'ko_top.png'))
    if page.query_selector('.game-hud'):
        page.query_selector('.game-hud').screenshot(path=os.path.join(OUT, 'ko_topbar.png'))

    # 사운드 토글 (음소거 → 해제)
    st0 = page.evaluate("() => ({ on: window.ClawAudio.enabled, pressed: document.getElementById('btnSound').getAttribute('aria-pressed') })")
    page.click('#btnSound')
    page.wait_for_timeout(250)
    st1 = page.evaluate("""() => ({ on: window.ClawAudio.enabled,
        pressed: document.getElementById('btnSound').getAttribute('aria-pressed'),
        cls: document.getElementById('btnSound').className,
        label: document.getElementById('btnSound').getAttribute('aria-label'),
        mute: (JSON.parse(localStorage.getItem('claw_town_orig_v1:profile') || '{}') || {}).mute })""")
    page.screenshot(path=os.path.join(OUT, 'ko_sound_off.png'))
    page.click('#btnSound')
    page.wait_for_timeout(250)
    st2 = page.evaluate("""() => ({ on: window.ClawAudio.enabled,
        pressed: document.getElementById('btnSound').getAttribute('aria-pressed'),
        cls: document.getElementById('btnSound').className,
        mute: (JSON.parse(localStorage.getItem('claw_town_orig_v1:profile') || '{}') || {}).mute })""")
    check('사운드 버튼 클릭 → 음소거', st0['on'] is True and st1['on'] is False and st1['pressed'] == 'false' and 'off' in (st1['cls'] or ''), {'before': st0, 'off': st1})
    check('음소거 상태가 세이브에 저장(mute=true)', st1['mute'] is True, st1.get('mute'))
    check('다시 클릭 → 소리 켜짐', st2['on'] is True and st2['pressed'] == 'true' and 'off' not in (st2['cls'] or '') and st2['mute'] is False, st2)

    # 새로고침해도 음소거 상태 유지되는지 (한 번 꺼 두고 확인 후 되돌린다)
    page.click('#btnSound')
    page.wait_for_timeout(200)
    page.reload(wait_until='load')
    page.wait_for_timeout(1200)
    st3 = page.evaluate("""() => ({ on: window.ClawAudio.enabled,
        pressed: document.getElementById('btnSound').getAttribute('aria-pressed') })""")
    check('새로고침 후에도 음소거 상태 유지', st3['on'] is False and st3['pressed'] == 'false', st3)
    page.click('#btnSound')
    page.wait_for_timeout(200)

    # ---------- 언어 선택 (로그인 전 = 환영/로그인 창) ----------
    modal_open = page.evaluate("() => { const m = document.getElementById('cloudModal'); return !!m && m.getAttribute('aria-hidden') === 'false'; }")
    if not modal_open:
        page.click('#btnProfile')
        page.wait_for_timeout(400)
    pick = page.evaluate("""() => {
      const body = document.getElementById('cloudBody');
      const p = body.querySelector('.cloud-lang .lang-pick');
      if (!p) return null;
      const btns = [...p.querySelectorAll('[data-lang]')].map(b => ({lang: b.getAttribute('data-lang'), text: b.textContent, on: b.classList.contains('on'), pressed: b.getAttribute('aria-pressed')}));
      const r = p.getBoundingClientRect();
      return {btns, box:{x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}, overflow: r.right > window.innerWidth + 0.5};
    }""")
    check('로그인 전(환영) 창에 언어 선택 표시', bool(pick) and len(pick['btns']) == 2, pick)
    check('언어 선택 버튼이 화면 밖으로 넘치지 않음', bool(pick) and not pick['overflow'], pick and pick['box'])
    check('기본값은 한국어', bool(pick) and pick['btns'][0]['on'] and not pick['btns'][1]['on'], pick and pick['btns'])
    page.screenshot(path=os.path.join(OUT, 'ko_auth_lang.png'))

    # English 선택
    page.click('#cloudBody .lang-pick [data-lang="en"]')
    page.wait_for_timeout(500)
    en_state = page.evaluate("""() => {
      const body = document.getElementById('cloudBody');
      const on = [...body.querySelectorAll('.lang-pick [data-lang]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-lang'));
      return {
        htmlLang: document.documentElement.lang,
        dataLang: document.documentElement.getAttribute('data-lang'),
        stored: localStorage.getItem('clawtown_lang'),
        on,
        pickerText: [...body.querySelectorAll('.lang-pick [data-lang]')].map(b => b.textContent),
        tabLogin: (body.querySelector('[data-auth="login"]') || {}).textContent,
        heading: (body.querySelector('.cloud-head h2') || {}).textContent,
        sub: (body.querySelector('.cloud-sub') || {}).textContent,
        soundLabel: document.getElementById('btnSound').getAttribute('aria-label'),
        leftover: [...body.querySelectorAll('.cloud-head h2, .cloud-tabs button, .cloud-sub, .cloud-note')].map(e => e.textContent).filter(t => /[가-힣]/.test(t)),
      };
    }""")
    check('English 선택 → 문서 언어 en', en_state['htmlLang'] == 'en' and en_state['dataLang'] == 'en' and en_state['stored'] == 'en', en_state)
    check('선택 표시가 English로 이동', en_state['on'] == ['en'], en_state['on'])
    check('창 문구가 영어로 바뀜', en_state['tabLogin'] and not any('\uac00' <= ch <= '\ud7a3' for ch in en_state['tabLogin']), en_state['tabLogin'])
    check('사운드 버튼 라벨도 영어(Mute sound)', en_state['soundLabel'] == 'Mute sound', en_state['soundLabel'])
    page.screenshot(path=os.path.join(OUT, 'en_auth_lang.png'))

    # 회원가입 탭에서도 보이는지
    page.click('#cloudBody [data-auth="signup"]')
    page.wait_for_timeout(400)
    signup = page.evaluate("""() => {
      const body = document.getElementById('cloudBody');
      const form = body.querySelector('#cloudForm[data-mode="signup"]');
      return {
        form: !!form,
        picker: !!body.querySelector('.cloud-lang .lang-pick'),
        on: [...body.querySelectorAll('.lang-pick [data-lang]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-lang')),
        labels: [...body.querySelectorAll('form label')].map(l => l.textContent.trim()).slice(0, 5),
        submit: (body.querySelector('.cloud-submit') || {}).textContent,
        overflow: (() => { const p = body.querySelector('.lang-pick'); if (!p) return null; return p.getBoundingClientRect().right > window.innerWidth + 0.5; })(),
      };
    }""")
    check('회원가입 화면에 언어 선택 표시', signup['form'] and signup['picker'] and signup['on'] == ['en'], signup)
    check('회원가입 화면이 영어로 표시', all(not any('\uac00' <= ch <= '\ud7a3' for ch in t) for t in signup['labels']), signup['labels'])
    page.screenshot(path=os.path.join(OUT, 'en_signup_lang.png'), full_page=False)

    # 한국어로 되돌리기
    page.click('#cloudBody .lang-pick [data-lang="ko"]')
    page.wait_for_timeout(400)
    back = page.evaluate("""() => ({ htmlLang: document.documentElement.lang, stored: localStorage.getItem('clawtown_lang'),
        picker: [...document.querySelectorAll('.lang-pick [data-lang]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-lang')),
        submit: (document.querySelector('#cloudBody .cloud-submit') || {}).textContent })""")
    check('한국어로 되돌리기', back['htmlLang'] == 'ko' and back['stored'] == 'ko' and back['picker'] == ['ko'], back)
    check('한국어 문구 복원(회원가입)', back['submit'] == '회원가입', back['submit'])
    page.screenshot(path=os.path.join(OUT, 'ko_signup_lang.png'))
    ctx.close()

    # ---------- ③ 내 정보(프로필) 탭 언어 선택 — 로컬 가짜 계정 ----------
    ctx2 = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page2 = ctx2.new_page()
    console2, errors2 = [], []
    page2.on('console', lambda m: console2.append({'type': m.type, 'text': m.text}))
    page2.on('pageerror', lambda e: errors2.append(str(e)))
    page2.on('dialog', lambda d: d.accept())
    block_supabase(page2)
    page2.goto(BASE, wait_until='load')
    page2.evaluate("(acc) => { localStorage.setItem('claw_town_orig_v1:account', JSON.stringify(acc)); localStorage.setItem('clawtown_lang', 'ko'); localStorage.setItem('claw_town_orig_v1:townGuide:' + acc.id, 'true'); }", FAKE_ACCOUNT)
    page2.evaluate(SEED_JS)
    page2.reload(wait_until='load')
    page2.wait_for_timeout(1500)
    # 새 계정은 리나 안내(튜토리얼)가 떠서 다른 클릭을 막는다 — 검증 전에 건너뛰기
    page2.evaluate("() => { const s = document.querySelector('.rt-skip'); if (s) s.click(); }")
    page2.wait_for_timeout(700)
    page2.evaluate("() => { const m = document.getElementById('cloudModal'); if (m) { m.setAttribute('aria-hidden','true'); m.classList.add('hidden'); } }")
    check('튜토리얼 건너뛰기(프로필 검증 전)', page2.evaluate("() => !window.ResidentTour.active()"))
    page2.click('#btnProfile')
    page2.wait_for_timeout(600)
    prof = page2.evaluate("""() => {
      const body = document.getElementById('cloudBody');
      const pick = body.querySelector('.cloud-lang .lang-pick');
      const pane = [...body.querySelectorAll('[data-pane]')].find(b => b.getAttribute('data-pane') === 'info');
      return {
        loggedIn: !!(window.ClawCloud && window.ClawCloud.isLoggedIn()),
        infoPane: !!body.querySelector('#roomIntroForm'),
        picker: !!pick,
        on: pick ? [...pick.querySelectorAll('[data-lang]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-lang')) : null,
        box: pick ? (() => { const r = pick.parentElement.getBoundingClientRect(); return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; })() : null,
        overflow: pick ? pick.parentElement.getBoundingClientRect().right > window.innerWidth + 0.5 : null,
      };
    }""")
    check('프로필(내 정보) 탭에 언어 선택 표시', prof['loggedIn'] and prof['infoPane'] and prof['picker'] and prof['on'] == ['ko'], prof)
    check('프로필 언어 선택이 화면 폭 안에 들어옴', prof['overflow'] is False, prof['box'])
    page2.screenshot(path=os.path.join(OUT, 'ko_profile_lang.png'))

    # ---------- 내 정보의 낮/밤 전환 — 햄버거 메뉴와 상태 동기화 ----------
    theme0 = page2.evaluate("""() => {
      const body = document.getElementById('cloudBody');
      const pick = body.querySelector('.theme-pick');
      const btns = pick ? [...pick.querySelectorAll('[data-theme]')].map(b => ({mode: b.getAttribute('data-theme'), text: b.textContent, on: b.classList.contains('on')})) : [];
      return { picker: !!pick, btns,
        theme: window.ClawTown.game.theme(),
        htmlTheme: document.documentElement.getAttribute('data-theme'),
        menuName: (document.getElementById('themeName') || {}).textContent,
        overflow: pick ? pick.getBoundingClientRect().right > window.innerWidth + 0.5 : null };
    }""")
    check('프로필(내 정보)에 낮/밤 전환 표시', theme0['picker'] and [b['mode'] for b in theme0['btns']] == ['light', 'dark'], theme0)
    check('낮/밤 현재 상태가 햄버거 메뉴와 같음(낮)', theme0['on' if False else 'theme'] == 'light' and theme0['btns'][0]['on'] and theme0['menuName'] == '낮', theme0)
    check('낮/밤 선택이 화면 폭 안에 들어옴', theme0['overflow'] is False)
    page2.screenshot(path=os.path.join(OUT, 'ko_profile_lang_theme.png'))

    page2.click('#cloudBody .theme-pick [data-theme="dark"]')
    page2.wait_for_timeout(500)
    theme1 = page2.evaluate("""() => {
      const pick = document.querySelector('#cloudBody .theme-pick');
      return { theme: window.ClawTown.game.theme(),
        htmlTheme: document.documentElement.getAttribute('data-theme'),
        savedTheme: (JSON.parse(localStorage.getItem('claw_town_orig_v1:profile') || '{}') || {}).theme,
        on: pick ? [...pick.querySelectorAll('[data-theme]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-theme')) : null,
        menuName: (document.getElementById('themeName') || {}).textContent,
        menuBtnLight: document.getElementById('themeBtn').classList.contains('is-light') };
    }""")
    check('프로필에서 밤으로 전환', theme1['theme'] == 'dark' and theme1['htmlTheme'] == 'dark' and theme1['savedTheme'] == 'dark', theme1)
    check('밤 전환이 햄버거 메뉴 표시와 동기화', theme1['on'] == ['dark'] and theme1['menuName'] == '밤' and theme1['menuBtnLight'] is False, theme1)
    page2.screenshot(path=os.path.join(OUT, 'ko_profile_theme_dark.png'))

    # 햄버거 메뉴(낮·밤 전환 = game.setTheme)에서 바꾸면 프로필 표시도 따라오는지
    page2.evaluate("() => window.ClawTown.game.setTheme('light')")
    page2.wait_for_timeout(400)
    theme2 = page2.evaluate("""() => {
      const pick = document.querySelector('#cloudBody .theme-pick');
      return { theme: window.ClawTown.game.theme(), htmlTheme: document.documentElement.getAttribute('data-theme'),
        on: pick ? [...pick.querySelectorAll('[data-theme]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-theme')) : null,
        menuName: (document.getElementById('themeName') || {}).textContent,
        menuBtnLight: document.getElementById('themeBtn').classList.contains('is-light') };
    }""")
    check('메뉴에서 낮으로 바꾸면 프로필 표시도 낮으로', theme2['theme'] == 'light' and theme2['on'] == ['light'] and theme2['menuName'] == '낮' and theme2['menuBtnLight'] is True, theme2)

    page2.click('#cloudBody .theme-pick [data-theme="dark"]')
    page2.wait_for_timeout(300)
    page2.click('#cloudBody .theme-pick [data-theme="light"]')
    page2.wait_for_timeout(300)

    page2.click('#cloudBody .lang-pick [data-lang="en"]')
    page2.wait_for_timeout(500)
    profen = page2.evaluate("""() => {
      const body = document.getElementById('cloudBody');
      const pick = body.querySelector('.cloud-lang .lang-pick');
      return {
        htmlLang: document.documentElement.lang,
        stored: localStorage.getItem('clawtown_lang'),
        on: pick ? [...pick.querySelectorAll('[data-lang]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-lang')) : null,
        infoLabel: (body.querySelector('form label') || {}).textContent,
        rows: [...body.querySelectorAll('.cloud-row span')].map(e => e.textContent),
        mute: document.getElementById('btnSound').getAttribute('aria-label'),
      };
    }""")
    check('프로필에서 English 전환', profen['htmlLang'] == 'en' and profen['stored'] == 'en' and profen['on'] == ['en'], profen)
    check('프로필 문구가 영어로', profen['infoLabel'] and not any('\uac00' <= ch <= '\ud7a3' for ch in profen['infoLabel']), profen['infoLabel'])
    theme_en = page2.evaluate("""() => {
      const pick = document.querySelector('#cloudBody .theme-pick');
      return { label: (document.querySelector('#cloudBody .cloud-lang span') || {}).textContent,
        btns: pick ? [...pick.querySelectorAll('[data-theme]')].map(b => b.textContent) : null };
    }""")
    check('영어에서 낮/밤 라벨 번역(Day/Night)', theme_en['btns'] and all('Night' in (theme_en['btns'][1] or '') for _ in [0]) and 'Day' in (theme_en['btns'][0] or ''), theme_en)
    page2.screenshot(path=os.path.join(OUT, 'en_profile_lang.png'))
    ctx2.close()

    # ---------- ④ 콘솔/페이지 예외 ----------
    def real_errors(msgs, errs):
        bad = [m for m in msgs if m['type'] == 'error' and 'supabase' not in m['text'] and 'Failed to load resource' not in m['text']]
        return bad, errs
    bad1, err1 = real_errors(console, errors)
    bad2, err2 = real_errors(console2, errors2)
    check('콘솔 에러 0건 (게스트 KO/EN 흐름)', not bad1 and not err1, {'console': bad1[:5], 'pageerror': err1[:5]})
    check('콘솔 에러 0건 (프로필 흐름)', not bad2 and not err2, {'console': bad2[:5], 'pageerror': err2[:5]})

    # 1280 데스크톱 상단 바 한 장
    ctx3 = browser.new_context(viewport={'width': 1280, 'height': 844})
    page3 = ctx3.new_page()
    block_supabase(page3)
    page3.goto(BASE, wait_until='load')
    page3.evaluate(SEED_JS)
    page3.reload(wait_until='load')
    page3.wait_for_timeout(900)
    close_overlays(page3)
    page3.screenshot(path=os.path.join(OUT, 'desktop_top.png'))
    if page3.query_selector('.game-hud'):
        page3.query_selector('.game-hud').screenshot(path=os.path.join(OUT, 'desktop_topbar.png'))
    ctx3.close()
    browser.close()

ok = all(r['ok'] for r in results)
print('\n' + json.dumps({'ok': ok, 'passed': sum(1 for r in results if r['ok']), 'total': len(results), 'out': OUT}, ensure_ascii=False))
if not ok:
    print(json.dumps([r for r in results if not r['ok']], ensure_ascii=False, indent=1))
sys.exit(0 if ok else 1)
