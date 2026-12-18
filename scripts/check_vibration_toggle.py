"""내 정보 → 진동 켜기/끄기 토글 검증.

사용: python3 scripts/check_vibration_toggle.py [out_dir] [base_url]

- ① 내 정보(프로필)에 '진동' 켜기/끄기 토글이 언어·낮/밤과 같은 스타일로 보이는지 (KO/EN, 390x844·1280x800)
- ② 기본은 켜짐, 끄면 localStorage `clawtown_vibrate` = 'off' 로 남고 새로고침 뒤에도 유지되는지
- ③ 끄면 뽑기(claw:haptic)·광산 캐기(buzz)가 navigator.vibrate 를 부르지 않고, 켜면 부르는지
- ④ 앱(Android Capacitor Haptics)도 같은 스위치를 따르는지 (가짜 Capacitor 네이티브로 확인)
- ⑤ 소스에 게이트를 거치지 않는 직접 navigator.vibrate·Haptics 호출이 없는지
- ⑥ 콘솔·페이지 예외 0건

외부 Supabase 요청은 가로채 401로 돌려보내 실제 계정·DB에 아무것도 쓰지 않는다.
"""
import os
import re
import sys
import json
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'screenshots/vibrate_toggle/local')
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

SEED_JS = """() => {
  const d = new Date();
  const day = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
  localStorage.setItem('claw_town_orig_v1:dailyBannerSeen', JSON.stringify(day));
}"""

VIBRATE_SPY = """
window.__vibes = [];
try {
  Object.defineProperty(Navigator.prototype, 'vibrate', {
    configurable: true, writable: true,
    value: function (p) { window.__vibes.push(p); return true; }
  });
} catch (e) {}
"""

NATIVE_STUB = """
window.__haptics = [];
window.Capacitor = {
  isNativePlatform: function () { return true; },
  getPlatform: function () { return 'android'; },
  Plugins: {
    Haptics: { impact: function (o) { window.__haptics.push(o); return Promise.resolve(); } },
    App: { addListener: function () { return { remove: function () {} }; }, exitApp: function () {} }
  }
};
""" + VIBRATE_SPY

def block_supabase(page):
    def handler(route, request):
        route.fulfill(status=401, content_type='application/json', body='{"message":"blocked in local test"}')
    page.route('**/*supabase*/**', handler)
    page.route('**/*.supabase.co/**', handler)

def is_clean(msgs, errs):
    bad = [m for m in msgs if m['type'] == 'error' and 'supabase' not in m['text'] and 'Failed to load resource' not in m['text']]
    return bad, errs

def open_profile(page):
    page.evaluate("() => { const m = document.getElementById('cloudModal'); if (m) { m.setAttribute('aria-hidden','true'); m.classList.add('hidden'); m.classList.remove('on'); } }")
    page.click('#btnProfile')
    page.wait_for_timeout(600)

PROFILE_STATE = """() => {
  const body = document.getElementById('cloudBody');
  const pane = body.querySelector('.cloud-pane');
  const pick = body.querySelector('.vibe-pick');
  const rows = [...body.querySelectorAll('.cloud-pane > .cloud-lang')].map(r => ({
    label: (r.querySelector(':scope > span') || {}).textContent || '',
    kind: r.querySelector('.lang-pick') ? 'lang' : r.querySelector('.theme-pick') ? 'theme' : r.querySelector('.vibe-pick') ? 'vibe' : '?',
    box: (() => { const b = r.getBoundingClientRect(); return {x:+b.x.toFixed(1), y:+b.y.toFixed(1), w:+b.width.toFixed(1), h:+b.height.toFixed(1), r:+b.right.toFixed(1), b:+b.bottom.toFixed(1)}; })()
  }));
  const card = body.closest('.modal-card');
  const cr = card ? card.getBoundingClientRect() : null;
  return {
    loggedIn: !!(window.ClawCloud && window.ClawCloud.isLoggedIn()),
    infoPane: !!body.querySelector('#roomIntroForm'),
    picker: !!pick,
    aria: pick ? pick.getAttribute('aria-label') : null,
    role: pick ? pick.getAttribute('role') : null,
    label: pick ? (pick.parentElement.querySelector(':scope > span') || {}).textContent : null,
    btnText: pick ? [...pick.querySelectorAll('[data-vibe]')].map(b => b.textContent) : null,
    on: pick ? [...pick.querySelectorAll('[data-vibe]')].filter(b => b.classList.contains('on')).map(b => b.getAttribute('data-vibe')) : null,
    pressed: pick ? [...pick.querySelectorAll('[data-vibe]')].map(b => b.getAttribute('aria-pressed')) : null,
    overflow: pick ? pick.getBoundingClientRect().right > window.innerWidth + 0.5 : null,
    cardInView: cr ? (cr.left >= -0.5 && cr.right <= window.innerWidth + 0.5 && cr.top >= -0.5 && cr.bottom <= window.innerHeight + 0.5) : null,
    card: cr ? {x:+cr.x.toFixed(1), y:+cr.y.toFixed(1), w:+cr.width.toFixed(1), h:+cr.height.toFixed(1), b:+cr.bottom.toFixed(1)} : null,
    vp: {w: innerWidth, h: innerHeight},
    rows,
  };
}"""

with sync_playwright() as p:
    browser = p.chromium.launch()

    # ---------- ⑤ 소스 정적 검사 ----------
    def read(rel):
        with open(os.path.join(ROOT, rel), encoding='utf-8') as f:
            return f.read()
    game_js = read('js/game.js')
    mine_js = read('js/mine.js')
    awaken_js = read('js/workshop-awaken.js')
    android_js = read('js/android.js')
    cloud_js = read('js/cloud.js')
    gate_ok = ('window.ClawVibration' in game_js and "clawtown_vibrate" in game_js and
               'if(!vibrationOn()) return false;' in game_js)
    check('game.js 에 진동 게이트(ClawVibration·clawtown_vibrate) 존재', gate_ok)
    direct_ok = True
    direct_detail = {}
    for name, src in (('mine.js', mine_js), ('workshop-awaken.js', awaken_js)):
        n_vib = len(re.findall(r'navigator\.vibrate', src))
        n_gate = len(re.findall(r'window\.ClawVibration\.vibrate\(', src))
        direct_detail[name] = {'direct_navigator_vibrate': n_vib, 'gate_calls': n_gate}
        if n_vib != 0 or n_gate < 1:
            direct_ok = False
    check('광산·각성 진동이 게이트(window.ClawVibration.vibrate)만 거침', direct_ok, direct_detail)
    android_ok = ('window.ClawVibration.isOn()' in android_js and 'plugins.Haptics' in android_js)
    check('Android Haptics 가 진동 스위치를 확인', android_ok)
    raw_game = re.findall(r'navigator\.vibrate\s*\(', game_js)
    check('game.js 의 navigator.vibrate 호출은 webVibrate 게이트 한 곳뿐', len(raw_game) == 1 and 'function webVibrate' in game_js, {'count': len(raw_game)})
    check('cloud.js 내 정보에 진동 선택기(vibePicker) 추가', 'function vibePicker' in cloud_js and 'vibePicker() +' in cloud_js)

    # ---------- ①~④+a 모바일 KO: 토글·기본값·끄기/켜기·새로고침 유지 ----------
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page = ctx.new_page()
    console, errors = [], []
    page.on('console', lambda m: console.append({'type': m.type, 'text': m.text}))
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.add_init_script(VIBRATE_SPY)
    block_supabase(page)
    page.goto(BASE, wait_until='load')
    page.evaluate(SEED_JS)
    page.evaluate("(acc) => { localStorage.setItem('claw_town_orig_v1:account', JSON.stringify(acc)); localStorage.setItem('clawtown_lang', 'ko'); localStorage.setItem('claw_town_orig_v1:townGuide:' + acc.id, 'true'); }", FAKE_ACCOUNT)
    page.reload(wait_until='load')
    page.wait_for_timeout(1500)
    page.evaluate("() => { const s = document.querySelector('.rt-skip'); if (s) s.click(); }")
    page.wait_for_timeout(700)
    check('리나 안내 건너뛰기(프로필 검증 전)', page.evaluate("() => !window.ResidentTour.active()"))
    open_profile(page)
    st = page.evaluate(PROFILE_STATE)
    check('내 정보 탭에 진동 토글 표시(한국어)', st['loggedIn'] and st['infoPane'] and st['picker'] and st['label'] == '진동' and st['btnText'] == ['켜기', '끄기'] and st['aria'] == '진동' and st['role'] == 'group', st)
    kinds = [r['kind'] for r in st['rows']]
    check('언어·낮/밤·진동이 같은 설정 영역에 나란히', kinds[:3] == ['lang', 'theme', 'vibe'], kinds)
    same_width = all(abs(r['box']['w'] - st['rows'][0]['box']['w']) < 1.0 and abs(r['box']['x'] - st['rows'][0]['box']['x']) < 1.0 for r in st['rows'])
    check('세 설정 줄이 같은 폭·정렬', same_width, [r['box'] for r in st['rows']])
    check('진동 토글이 화면 폭 안에 들어옴(모바일)', st['overflow'] is False and st['cardInView'] is True, st['card'])
    check('기본값은 켜짐', st['on'] == ['on'] and st['pressed'] == ['true', 'false'] and page.evaluate("() => window.ClawVibration.isOn()"), {'on': st['on'], 'pressed': st['pressed'], 'stored': page.evaluate("() => localStorage.getItem('clawtown_vibrate')")})
    page.screenshot(path=os.path.join(OUT, 'ko_mobile_on.png'))

    # 끄기
    before = page.evaluate("() => window.__vibes.length")
    page.click('#cloudBody .vibe-pick [data-vibe="off"]')
    page.wait_for_timeout(350)
    st2 = page.evaluate(PROFILE_STATE)
    after = page.evaluate("() => window.__vibes.length")
    check('끄기를 누르면 OFF 로 저장', st2['on'] == ['off'] and st2['pressed'] == ['false', 'true'] and page.evaluate("() => localStorage.getItem('clawtown_vibrate')") == 'off', {'on': st2['on'], 'stored': page.evaluate("() => localStorage.getItem('clawtown_vibrate')")})
    check('끈다고 진동이 울리지 않음', after == before, {'before': before, 'after': after})
    page.screenshot(path=os.path.join(OUT, 'ko_mobile_off.png'))

    # OFF 상태에서 뽑기(claw:haptic)·ClawHaptic 직접 호출 → 진동 없음
    page.evaluate("() => { window.__vibes.length = 0; document.dispatchEvent(new Event('claw:haptic')); }")
    page.wait_for_timeout(120)
    off_evt = page.evaluate("() => window.__vibes.slice()")
    page.evaluate("() => { window.ClawHaptic(18); }")
    page.wait_for_timeout(120)
    off_fn = page.evaluate("() => window.__vibes.slice()")
    check('OFF 이면 뽑기(claw:haptic)가 navigator.vibrate 를 부르지 않음', off_evt == [], off_evt)
    check('OFF 이면 ClawHaptic() 도 navigator.vibrate 를 부르지 않음', off_fn == [], off_fn)

    # 새로고침 뒤에도 유지
    page.reload(wait_until='load')
    page.wait_for_timeout(1400)
    page.evaluate("() => { const s = document.querySelector('.rt-skip'); if (s) s.click(); }")
    page.wait_for_timeout(600)
    open_profile(page)
    st3 = page.evaluate(PROFILE_STATE)
    check('새로고침 뒤에도 OFF 유지', st3['on'] == ['off'] and page.evaluate("() => window.ClawVibration.isOn()") is False and page.evaluate("() => localStorage.getItem('clawtown_vibrate')") == 'off', {'on': st3['on'], 'stored': page.evaluate("() => localStorage.getItem('clawtown_vibrate')")})
    page.evaluate("() => { window.__vibes.length = 0; document.dispatchEvent(new Event('claw:haptic')); window.ClawHaptic(18); }")
    page.wait_for_timeout(120)
    check('새로고침 뒤 OFF 상태에서도 진동 없음', page.evaluate("() => window.__vibes.slice()") == [], page.evaluate("() => window.__vibes.slice()"))
    page.screenshot(path=os.path.join(OUT, 'ko_mobile_off_reloaded.png'))

    # 켜기 → 확인 진동 1번
    page.evaluate("() => { window.__vibes.length = 0; }")
    page.click('#cloudBody .vibe-pick [data-vibe="on"]')
    page.wait_for_timeout(350)
    st4 = page.evaluate(PROFILE_STATE)
    on_tap = page.evaluate("() => window.__vibes.slice()")
    check('켜기를 누르면 ON 으로 저장·표시', st4['on'] == ['on'] and st4['pressed'] == ['true', 'false'] and page.evaluate("() => localStorage.getItem('clawtown_vibrate')") == 'on', {'on': st4['on'], 'stored': page.evaluate("() => localStorage.getItem('clawtown_vibrate')")})
    check('켜면 짧은 확인 진동이 한 번 울림', len(on_tap) == 1 and isinstance(on_tap[0], (int, float)) and 5 <= on_tap[0] <= 40, on_tap)
    page.evaluate("() => { window.__vibes.length = 0; document.dispatchEvent(new Event('claw:haptic')); }")
    page.wait_for_timeout(120)
    on_evt = page.evaluate("() => window.__vibes.slice()")
    page.evaluate("() => { window.__vibes.length = 0; window.ClawHaptic(18); }")
    page.wait_for_timeout(120)
    on_fn = page.evaluate("() => window.__vibes.slice()")
    check('ON 이면 뽑기(claw:haptic)가 navigator.vibrate 를 부름', len(on_evt) == 1 and on_evt[0] == 18, on_evt)
    check('ON 이면 ClawHaptic() 도 navigator.vibrate 를 부름', len(on_fn) == 1 and on_fn[0] == 18, on_fn)
    page.screenshot(path=os.path.join(OUT, 'ko_mobile_on_again.png'))

    # ---------- EN ----------
    page.click('#cloudBody .lang-pick [data-lang="en"]')
    page.wait_for_timeout(500)
    st_en = page.evaluate(PROFILE_STATE)
    hangul = re.compile(r'[\uac00-\ud7a3]')
    check('영어 모드: Vibration / On / Off 로 표시', st_en['label'] == 'Vibration' and st_en['btnText'] == ['On', 'Off'] and st_en['aria'] == 'Vibration' and not any(hangul.search(x or '') for x in [st_en['label'], st_en['aria']] + (st_en['btnText'] or [])), {'label': st_en['label'], 'btnText': st_en['btnText'], 'aria': st_en['aria']})
    check('영어 모드에서도 현재 상태 유지(On)', st_en['on'] == ['on'], st_en['on'])
    check('영어 모드에서도 화면 폭 안(모바일)', st_en['overflow'] is False, st_en['overflow'])
    page.screenshot(path=os.path.join(OUT, 'en_mobile_on.png'))
    page.click('#cloudBody .vibe-pick [data-vibe="off"]')
    page.wait_for_timeout(300)
    st_en2 = page.evaluate(PROFILE_STATE)
    check('영어 모드에서 Off 전환 동작', st_en2['on'] == ['off'] and page.evaluate("() => localStorage.getItem('clawtown_vibrate')") == 'off', st_en2['on'])
    page.screenshot(path=os.path.join(OUT, 'en_mobile_off.png'))
    page.click('#cloudBody .vibe-pick [data-vibe="on"]')
    page.wait_for_timeout(250)
    page.click('#cloudBody .lang-pick [data-lang="ko"]')
    page.wait_for_timeout(400)

    bad, errs = is_clean(console, errors)
    check('모바일 컨텍스트 콘솔·페이지 오류 없음', not bad and not errs, {'console': bad[:5], 'pageerrors': errs[:5]})
    ctx.close()

    # ---------- PC 1280x800 ----------
    ctxpc = browser.new_context(viewport={'width': 1280, 'height': 800})
    pagepc = ctxpc.new_page()
    consolep, errorsp = [], []
    pagepc.on('console', lambda m: consolep.append({'type': m.type, 'text': m.text}))
    pagepc.on('pageerror', lambda e: errorsp.append(str(e)))
    pagepc.on('dialog', lambda d: d.accept())
    pagepc.add_init_script(VIBRATE_SPY)
    block_supabase(pagepc)
    pagepc.goto(BASE, wait_until='load')
    pagepc.evaluate(SEED_JS)
    pagepc.evaluate("(acc) => { localStorage.setItem('claw_town_orig_v1:account', JSON.stringify(acc)); localStorage.setItem('clawtown_lang', 'ko'); localStorage.setItem('claw_town_orig_v1:townGuide:' + acc.id, 'true'); }", FAKE_ACCOUNT)
    pagepc.reload(wait_until='load')
    pagepc.wait_for_timeout(1500)
    pagepc.evaluate("() => { const s = document.querySelector('.rt-skip'); if (s) s.click(); }")
    pagepc.wait_for_timeout(600)
    open_profile(pagepc)
    stp = pagepc.evaluate(PROFILE_STATE)
    check('PC: 진동 토글 표시·기본 켜짐·화면 안', stp['picker'] and stp['label'] == '진동' and stp['btnText'] == ['켜기', '끄기'] and stp['on'] == ['on'] and stp['overflow'] is False and stp['cardInView'] is True, {'label': stp['label'], 'on': stp['on'], 'card': stp['card']})
    pagepc.screenshot(path=os.path.join(OUT, 'ko_pc_on.png'))
    pagepc.click('#cloudBody .vibe-pick [data-vibe="off"]')
    pagepc.wait_for_timeout(300)
    pagepc.screenshot(path=os.path.join(OUT, 'ko_pc_off.png'))
    pagepc.click('#cloudBody .lang-pick [data-lang="en"]')
    pagepc.wait_for_timeout(500)
    stp_en = pagepc.evaluate(PROFILE_STATE)
    check('PC 영어: Vibration / On / Off', stp_en['label'] == 'Vibration' and stp_en['btnText'] == ['On', 'Off'] and stp_en['on'] == ['off'], {'label': stp_en['label'], 'btnText': stp_en['btnText'], 'on': stp_en['on']})
    pagepc.screenshot(path=os.path.join(OUT, 'en_pc_off.png'))
    pagepc.click('#cloudBody .vibe-pick [data-vibe="on"]')
    pagepc.wait_for_timeout(250)
    pagepc.click('#cloudBody .lang-pick [data-lang="ko"]')
    pagepc.wait_for_timeout(300)
    badp, errsp = is_clean(consolep, errorsp)
    check('PC 컨텍스트 콘솔·페이지 오류 없음', not badp and not errsp, {'console': badp[:5], 'pageerrors': errsp[:5]})
    ctxpc.close()

    # ---------- 광산 캐기 게이트 (게스트 + 광산 세이브) ----------
    DOLLS = ['mainecoon', 'ragdoll', 'abyssinian', 'siamese', 'tuxedo', 'cheesetabby',
             'calico_orig', 'redpanda', 'quokka', 'melon_frog', 'star_ghost', 'cloud_sheep']
    MINE_SEED = """
    (function(){
      const dolls = %s;
      const got = {}; dolls.forEach(d => got[d] = 1);
      const profile = {
        coins: 4200, tickets: 3, pity: 0, tries: 0, streak: 0, got, found: Object.assign({}, got),
        machine: 'a1', theme: 'light', buff: null, foodBuff: null, potatoTotal: 0,
        coinsEarned: 1200, coinsSpent: 300, peakCoins: 5000, shiftsCompleted: 4, dollsSold: 0,
        residentTour: { owner: 'guest', index: 99, done: true, skipped: true, skipGifts: true, attempts: 0 },
        paco: null,
        sandwichOrders: 0, sandwichShifts: 0, sandwichDay: '', sandwichPlays: 0,
        wishGuest: null, wishFountain: null, wishOwner: null,
        pushMachines: null, hiddenTitles: null, collectionClaims: {}, collectionCompleted: {},
        vouchers: {}, mailbox: {coinCredits: 0, ticketCredits: 0}, mailTitles: {},
        garden: null, mute: true, bgm: false, lastCoin: Date.now(), version: 1,
        workshopTour: { owner: 'guest', index: 99, skipped: true, granted: true },
        mine: { ore: 320, rainbow: 18, items: [], sets: [null, null, null], next: 1,
          best: 0, relic: 0, first25: false, lastRun: '' },
        workshop: { revision: 7, stock: { cotton: 1800, thread: 1500, cloth: 1200, button: 40, wood: 10, fabric: 8,
          paint: 6, parts: 5, gem: 24, piece: 12 }, plans: {}, locked: {}, crafted: {}, gift: -1 }
      };
      localStorage.setItem('claw_town_orig_v1:profile', JSON.stringify(profile));
      const myroom = { v: 1, layout: {}, owned: {}, partner: null, granted: true, welcome: true,
        effectSlots: [null, null, null], unlockedEffectSlots: 3,
        plush: { main_display: dolls.slice(0, 6), special_display: ['calico_orig'] } };
      localStorage.setItem('claw_town_orig_v1:myroom', JSON.stringify(myroom));
      localStorage.removeItem('claw_town_orig_v1:account');
    })();
    """ % json.dumps(DOLLS)

    def mine_click(page_m, max_clicks=4, want_vibes=False):
        for _ in range(max_clicks):
            if want_vibes and page_m.evaluate("() => window.__vibes.length"):
                break
            cells = page_m.query_selector_all('#mnBoard .mn-cell.near')
            if not cells:
                break
            target = None
            for c in cells:
                try:
                    if int(c.get_attribute('data-j') or 0) > 0:
                        target = c
                        break
                except Exception:
                    pass
            target = target or cells[0]
            try:
                target.click()
            except Exception:
                break
            page_m.wait_for_timeout(450)
        return page_m.evaluate("() => window.__vibes.slice()")

    ctxm = browser.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    pagem = ctxm.new_page()
    consolem, errorsm = [], []
    pagem.on('console', lambda m: consolem.append({'type': m.type, 'text': m.text}))
    pagem.on('pageerror', lambda e: errorsm.append(str(e)))
    pagem.add_init_script(VIBRATE_SPY)
    block_supabase(pagem)
    pagem.goto(BASE, wait_until='load')
    pagem.evaluate(SEED_JS)
    pagem.evaluate(MINE_SEED)
    pagem.evaluate("() => { localStorage.setItem('clawtown_vibrate', 'off'); }")
    pagem.reload(wait_until='networkidle')
    pagem.wait_for_timeout(900)
    pagem.evaluate("""() => {
      try { ClawTown.game.closeDailyBanner && ClawTown.game.closeDailyBanner(); } catch(e){}
      document.querySelectorAll('.modal.on').forEach(m => { m.classList.remove('on'); m.setAttribute('aria-hidden','true'); });
    }""")
    pagem.wait_for_timeout(300)
    pagem.evaluate("() => { try { ClawTown.game.showScreen('myroom'); } catch(e){} }")
    pagem.wait_for_timeout(500)
    pagem.click('.mr-mine-entry')
    pagem.wait_for_timeout(900)
    if pagem.query_selector('#mnStart'):
        pagem.click('#mnStart')
        pagem.wait_for_timeout(900)
    pagem.evaluate("() => { window.__vibes.length = 0; }")
    off_dig = mine_click(pagem, 3, want_vibes=False)
    steps_off = pagem.evaluate("() => MineScreen.state.steps")
    check('OFF 이면 광산 캐기가 navigator.vibrate 를 부르지 않음(실제로 캤음)', off_dig == [] and steps_off >= 1, {'vibes': off_dig, 'steps': steps_off})
    pagem.screenshot(path=os.path.join(OUT, 'mine_off.png'))

    # 같은 화면에서 켜기(설정 API) 후 다시 캐기
    pagem.evaluate("() => { window.ClawVibration.setOn(true); window.__vibes.length = 0; }")
    on_dig = mine_click(pagem, 4, want_vibes=True)
    check('ON 이면 광산 캐기가 navigator.vibrate 를 부름', len(on_dig) >= 1 and all(isinstance(x, (int, float)) and x > 0 for x in on_dig), on_dig)
    pagem.screenshot(path=os.path.join(OUT, 'mine_on.png'))
    badm, errsm = is_clean(consolem, errorsm)
    check('광산 컨텍스트 콘솔·페이지 오류 없음', not badm and not errsm, {'console': badm[:5], 'pageerrors': errsm[:5]})
    ctxm.close()

    # ---------- ④ 앱(Android Capacitor Haptics) 게이트 ----------
    ctxn = browser.new_context(viewport={'width': 390, 'height': 844})
    pagen = ctxn.new_page()
    consolen, errorsn = [], []
    pagen.on('console', lambda m: consolen.append({'type': m.type, 'text': m.text}))
    pagen.on('pageerror', lambda e: errorsn.append(str(e)))
    pagen.on('dialog', lambda d: d.accept())
    pagen.add_init_script(NATIVE_STUB)
    block_supabase(pagen)
    pagen.goto(BASE, wait_until='load')
    pagen.evaluate(SEED_JS)
    pagen.reload(wait_until='load')
    pagen.wait_for_timeout(1500)
    pagen.evaluate("""() => {
      document.querySelectorAll('.modal.on').forEach(m => { m.classList.remove('on'); m.setAttribute('aria-hidden','true'); });
      const s = document.querySelector('.rt-skip'); if (s) s.click();
    }""")
    pagen.wait_for_timeout(500)
    native_on = pagen.evaluate("""() => { window.__haptics.length = 0; window.__vibes.length = 0;
      document.dispatchEvent(new Event('claw:haptic')); return { haptics: window.__haptics.length, vibes: window.__vibes.length, native: !!(window.Capacitor && window.Capacitor.isNativePlatform()) }; }""")
    check('앱(네이티브) ON: Haptics.impact 호출·웹 vibrate 없음', native_on['native'] and native_on['haptics'] == 1 and native_on['vibes'] == 0, native_on)
    pagen.evaluate("() => { window.ClawVibration.setOn(false); window.__haptics.length = 0; window.__vibes.length = 0; document.dispatchEvent(new Event('claw:haptic')); }")
    pagen.wait_for_timeout(120)
    native_off = pagen.evaluate("() => ({ haptics: window.__haptics.length, vibes: window.__vibes.length, stored: localStorage.getItem('clawtown_vibrate') })")
    check('앱(네이티브) OFF: Haptics.impact 도 울리지 않음', native_off['haptics'] == 0 and native_off['vibes'] == 0 and native_off['stored'] == 'off', native_off)
    pagen.evaluate("() => { window.ClawVibration.setOn(true); window.__haptics.length = 0; document.dispatchEvent(new Event('claw:haptic')); }")
    pagen.wait_for_timeout(120)
    native_on2 = pagen.evaluate("() => ({ haptics: window.__haptics.length })")
    check('앱(네이티브) 다시 ON: Haptics.impact 복귀', native_on2['haptics'] == 1, native_on2)
    badn, errsn = is_clean(consolen, errorsn)
    check('네이티브 컨텍스트 콘솔·페이지 오류 없음', not badn and not errsn, {'console': badn[:5], 'pageerrors': errsn[:5]})
    ctxn.close()

    browser.close()

passed = sum(1 for r in results if r['ok'])
print('\n== %d/%d PASS ==' % (passed, len(results)))
out_json = os.path.join(OUT, 'results.json')
with open(out_json, 'w', encoding='utf-8') as f:
    json.dump(results, f, ensure_ascii=False, indent=2)
print(out_json)
sys.exit(0 if passed == len(results) else 1)
