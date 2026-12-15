"""🌸 꽃의 마법사(flower_magician) 칭호 검증 — 이미지·전설 테두리·영구 소장·원형 프로필.

사용:
  python3 scripts/verify_flower_magician.py [out_dir] [base_url]
    out_dir  : 스크린샷 저장 폴더 (기본 screenshots/flower_magician)
    base_url : 지정하면 그 주소(라이브)로 검증, 없으면 로컬 서버를 띄워 검증

검증 계정은 이 스크립트가 새로 가입시키고, 끝나면 --delete 로 지운다(닉네임·비밀번호를 출력).
"""
import os, sys, json, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, 'screenshots/flower_magician')
os.makedirs(OUT, exist_ok=True)

NICK = '꽃마법사검증'
PW = 'flower1234'
RC = '7315'


class _Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


if len(sys.argv) > 2:
    BASE = sys.argv[2]
else:
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(_Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % server.server_address[1]
print('BASE', BASE, flush=True)

console_errors, page_errors = [], []


def shot(page, name, selector=None):
    path = os.path.join(OUT, name)
    if selector:
        el = page.query_selector(selector)
        if el:
            el.screenshot(path=path)
            return path
        print('  (요소 없음)', selector, flush=True)
    page.screenshot(path=path, full_page=False)
    return path


def wait_logged_in(page, timeout=30000):
    page.wait_for_function("() => window.ClawCloud && ClawCloud.isLoggedIn && ClawCloud.isLoggedIn()", timeout=timeout)
    page.wait_for_function("() => ClawCloud.isSynced && ClawCloud.isSynced()", timeout=timeout)


def signup_login(page):
    """게스트 세이브를 그대로 올려 검증 계정을 만들고, 그 계정으로 다시 접속한다."""
    page.goto(BASE, wait_until='load')
    page.wait_for_function("() => window.ClawCloud && window.ClawTown && ClawTown.game", timeout=30000)
    res = page.evaluate(
        """async ([nick, pw, rc]) => {
            const st = {
              game: JSON.parse(localStorage.getItem('claw_town_orig_v1:profile') || '{}'),
              myroom: JSON.parse(localStorage.getItem('claw_town_orig_v1:myroom') || '{}'),
              onboarding_completed: false
            };
            const r = await ClawCloud.rpc('signup_player_with_privacy', {
              p_nickname: nick, p_password: pw, p_recovery_code: rc,
              p_coins: (st.game.coins || 0), p_tickets: (st.game.tickets || 0),
              p_state: st, p_privacy_version: 'claw-privacy-v1',
              p_user_agent: navigator.userAgent
            });
            return r;
        }""", [NICK, PW, RC])
    if not res.get('ok'):
        print('signup 응답', json.dumps(res, ensure_ascii=False)[:300], flush=True)
        # 이미 있는 계정이면 같은 닉네임·비밀번호로 로그인한다
        res = page.evaluate(
            """async ([nick, pw]) => { return await ClawCloud.rpc('login_player', { p_nickname: nick, p_password: pw, p_user_agent: navigator.userAgent }); }""",
            [NICK, PW])
        print('login 응답', json.dumps(res, ensure_ascii=False)[:200], flush=True)
    page.evaluate(
        """([nick, pw, res]) => {
            const acc = res && res.ok ? {
              id: res.player_id, token: res.session_token,
              nickname: res.player.nickname, title_id: res.player.title_id,
              title_badge: res.player.title_badge, coupons_used: res.coupons_used || 0
            } : null;
            if (acc) {
              localStorage.setItem('claw_town_orig_v1:account', JSON.stringify(acc));
              localStorage.setItem('claw_town_orig_v1:saveOwner', JSON.stringify(res.player_id));
            }
        }""", [NICK, PW, res])
    page.reload(wait_until='load')
    if page.evaluate("() => !!(window.ClawCloud && ClawCloud.isLoggedIn && ClawCloud.isLoggedIn())"):
        wait_logged_in(page)
    else:
        page.evaluate("""async ([nick, pw]) => {
            try { await new Promise(r => setTimeout(r, 500)); } catch (e) {}
        }""", [NICK, PW])
    return page.evaluate("() => ClawCloud.isLoggedIn()")


def open_titles(page):
    page.evaluate("() => ClawCloud.open('titles')")
    page.wait_for_selector('.title-chip[data-title="flower_magician"]', timeout=15000)


def chip_state(page):
    return page.evaluate(
        """() => {
            const el = document.querySelector('.title-chip[data-title="flower_magician"]');
            if (!el) return {missing: true};
            const img = el.querySelector('img');
            return {
              cls: el.className,
              name: (el.querySelector('.tc-name') || {}).textContent,
              cond: (el.querySelector('.tc-cond') || {}).textContent,
              desc: (el.querySelector('.tc-desc') || {}).textContent || '',
              rarity: (el.querySelector('.tc-rarity') || {}).textContent,
              unlocked: !el.classList.contains('locked'),
              legendary: el.classList.contains('r-legend'),
              on: el.classList.contains('on'),
              img: img ? img.getAttribute('src') : null,
              imgLoaded: img ? (img.complete && img.naturalWidth) : 0,
              progress: ClawCloud.progressOf(ClawCloud.titleById('flower_magician'))
            };
        }""")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={'width': 430, 'height': 900}, device_scale_factor=2)
        page.on('console', lambda m: console_errors.append(m.text) if m.type == 'error' else None)
        page.on('pageerror', lambda e: page_errors.append(str(e)))

        report = {'base': BASE}
        logged = signup_login(page)
        report['logged_in'] = logged
        print('로그인', logged, flush=True)

        # 1) 아직 도감이 비어 있을 때 — 잠김 + 진행도 0/24 + 이미지 표시
        page.evaluate("""() => {
            const g = ClawTown.game.state;
            g.garden = g.garden || {};
            g.garden.dex = {};
            g.garden.titleEarned = {};
            ClawTown.game.writeProfile();
        }""")
        open_titles(page)
        report['locked'] = chip_state(page)
        shot(page, '01_title_locked.png', '.title-chip[data-title="flower_magician"]')

        # 2) 정원의 모든 꽃을 모은 상태 — 열림 + 영구 소장 기록
        page.evaluate("""() => {
            const g = ClawTown.game.state, D = window.GardenData;
            g.garden = g.garden || {};
            g.garden.dex = {};
            D.PLANTS.forEach(p => { g.garden.dex[p.id] = 1; });
            ClawTown.game.writeProfile();
            ClawGarden.ensureFlowerTitle();
        }""")
        page.wait_for_timeout(300)
        open_titles(page)
        report['completed'] = chip_state(page)
        report['earned_flag'] = page.evaluate("() => (ClawTown.game.state.garden.titleEarned || {})")
        shot(page, '02_title_unlocked.png', '.title-chip[data-title="flower_magician"]')
        shot(page, '03_title_grid.png', '.cloud-pane')

        # 3) 장착 — 전설 테두리 그대로, 상단바 원형 프로필에 그림
        page.click('.title-chip[data-title="flower_magician"]')
        page.wait_for_function("() => ClawCloud.account && ClawCloud.account.title_id === 'flower_magician'", timeout=20000)
        page.evaluate("() => ClawCloud.close()")
        page.wait_for_timeout(600)
        report['equipped'] = page.evaluate("""() => {
            const badge = document.getElementById('profileBadge');
            const img = badge ? badge.querySelector('img') : null;
            return { title_id: ClawCloud.account.title_id,
                     badgeImg: img ? img.getAttribute('src') : null,
                     badgeLoaded: img ? (img.complete && img.naturalWidth) : 0,
                     titleText: (document.getElementById('btnProfile') || {}).title || '' };
        }""")
        shot(page, '04_topbar_profile.png')
        page.evaluate("() => ClawCloud.open('info')")
        page.wait_for_timeout(400)
        shot(page, '05_profile_modal.png', '.cloud-head')
        report['modal_logo'] = page.evaluate("""() => {
            const img = document.querySelector('.cloud-logo-img');
            return img ? { src: img.getAttribute('src'), loaded: img.complete && img.naturalWidth } : null;
        }""")
        page.evaluate("() => ClawCloud.close()")

        # 4) 영구 소장 — 도감 기록이 줄어도, 새 꽃이 추가돼도 회수하지 않는다
        perm = page.evaluate("""() => {
            const g = ClawTown.game.state;
            g.garden.dex = {};                       // 수확 이력이 사라진 상황
            ClawTown.game.writeProfile();
            const a = ClawCloud.unlocked('flower_magician');
            // 새 꽃 1종이 추가된 상황
            const D = window.GardenData;
            const before = D.PLANTS.length;
            D.PLANTS.push({ id: 'test_new_flower', name: '새 꽃', grade: 'common', trait: 'balance' });
            const b = ClawCloud.unlocked('flower_magician');
            const pr = ClawCloud.progressOf(ClawCloud.titleById('flower_magician'));
            D.PLANTS.length = before;                 // 되돌리기
            return { afterDexEmptied: a, afterNewPlantAdded: b, progress: pr };
        }""")
        report['permanent'] = perm
        open_titles(page)
        report['after_perm_chip'] = chip_state(page)
        shot(page, '06_title_after_perm.png', '.title-chip[data-title="flower_magician"]')

        # 5) 예전 세이브 호환 — '전체 24종' 보상을 이미 받은 계정
        legacy = page.evaluate("""() => {
            const g = ClawTown.game.state;
            g.garden.dex = {};
            g.garden.titleEarned = {};
            g.garden.dexRewards = { all: true };
            ClawTown.game.writeProfile();
            return { unlocked: ClawCloud.unlocked('flower_magician') };
        }""")
        report['legacy_dex_reward'] = legacy

        report['console_errors'] = console_errors
        report['page_errors'] = page_errors
        browser.close()

    report_path = os.path.join(OUT, 'report.json')
    with open(report_path, 'w', encoding='utf-8') as fh:
        json.dump(report, fh, ensure_ascii=False, indent=1)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    print('SHOTS', OUT)
    print('TEST_ACCOUNT', NICK, PW)


if __name__ == '__main__':
    main()
