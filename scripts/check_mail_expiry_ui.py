"""⏳ 관리자 우편 유효기간 화면 검증 (Playwright · 로컬 · 서버는 가짜 rpc)

사용: python3 scripts/check_mail_expiry_ui.py [out_dir] [width]
확인:
  · 보내기 폼의 유효기간 칩(무제한/1·3·7·14·30일/직접) · 기본값 무제한
  · 확인 카드의 유효기간 줄 · 보내기 요청의 p_expire_days(7일 / 직접 45일 / 무제한 null)
  · 범위 밖(400일)은 보내기 전에 막는다
  · 받은 우편 목록 D-7 · N시간 남음 표시, 편지 상세의 만료 안내
운영 DB 쓰기 0건 — get_my_mailbox/send_admin_mail 은 페이지 안에서 가짜로 바꿔 끼운다.
"""
import sys, os, threading, json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'screenshots/mail_expiry')
W = int(sys.argv[2]) if len(sys.argv) > 2 else 390
os.makedirs(OUT, exist_ok=True)

server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % server.server_address[1]
print('BASE', BASE, flush=True)

errors = []
checks = []


def ok(label, cond, detail=''):
    checks.append((label, bool(cond)))
    print(('  ✓ ' if cond else '  ✗ ') + label + (('  → ' + str(detail)) if not cond and detail else ''), flush=True)
    if not cond:
        raise AssertionError(label + (' | ' + str(detail) if detail else ''))


STUB = r"""() => {
  const now = Date.now();
  const iso = (ms) => new Date(now + ms).toISOString();
  window.ClawCloud.account = null;
  Object.defineProperty(window.ClawCloud, 'account', {
    configurable: true,
    get: () => ({ id: '11111111-1111-1111-1111-111111111111', token: 'x'.repeat(24), nickname: '클로타운 시장' }),
  });
  window.ClawCloud.isMayor = () => true;
  window.__sent = null;
  window.ClawCloud.rpc = function (name, params) {
    if (name === 'get_my_mailbox') {
      return Promise.resolve({
        ok: true, unread: 2, pending: 1, badge: 3, vouchers: {},
        mail: [
          { id: 901, title: '새해 인사', body: '올해도 함께해요!', reward_coins: 100, reward_tickets: 0,
            reward_furniture: [], reward_title: null, reward_items: [], has_reward: true,
            created_at: iso(-3600e3), expires_at: iso(7*86400e3 - 60e3),
            read_at: null, claimed_at: null, claimed: false },
          { id: 902, title: '곧 사라지는 편지', body: '오늘 안에 받아 주세요.', reward_coins: 0, reward_tickets: 0,
            reward_furniture: [], reward_title: null, reward_items: [], has_reward: false,
            created_at: iso(-86400e3), expires_at: iso(5*3600e3),
            read_at: null, claimed_at: null, claimed: false },
          { id: 903, title: '무제한 공지', body: '계속 남아 있는 편지예요.', reward_coins: 0, reward_tickets: 0,
            reward_furniture: [], reward_title: null, reward_items: [], has_reward: false,
            created_at: iso(-3*86400e3), expires_at: null,
            read_at: iso(-86400e3), claimed_at: null, claimed: false }
        ],
        admin: { players: 13, recent: [
          { id: 900, title: '지난주 이벤트 안내', target_type: 'all', target_limit: null, target_nicknames: null,
            reward_coins: 200, reward_tickets: 0, reward_furniture: [], reward_title: null, reward_items: [],
            created_at: iso(-2*86400e3), expires_at: iso(5*86400e3), claimed: 7, targets: 13 }
        ] }
      });
    }
    if (name === 'send_admin_mail') {
      window.__sent = params;
      return Promise.resolve({ ok: true, id: 999, targets: 13, expire_days: params.p_expire_days, expires_at: null, items: [] });
    }
    if (name === 'mark_mail_read') return Promise.resolve({ ok: true, unread: 1, pending: 1, badge: 2 });
    if (name === 'ensure_daily_furniture_mail') return Promise.resolve({ ok: true, created: false });
    return Promise.resolve({ ok: true });
  };
}"""


def body_text(page):
    return page.evaluate("() => document.getElementById('mailBody').innerText")


def confirm_text(page):
    return page.evaluate("() => (document.getElementById('msConfirm') || {}).innerText || ''")


with sync_playwright() as pw:
    br = pw.chromium.launch()
    page = br.new_page(viewport={'width': W, 'height': 844 if W == 390 else 900}, device_scale_factor=2, reduced_motion='reduce')
    page.set_default_timeout(15000)
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console: ' + m.text) if m.type == 'error' and 'Failed to load resource' not in m.text else None)
    page.route('**/*', lambda r: r.abort() if '127.0.0.1' not in r.request.url else r.continue_())
    page.goto(BASE, wait_until='load')

    page.wait_for_timeout(900)
    for sel in ['#dailyBannerDismiss']:
        if page.is_visible(sel):
            page.locator(sel).first.click(force=True)
    for _ in range(10):
        page.wait_for_timeout(200)
        if page.is_visible('#residentTour'):
            page.locator('#residentTour .rt-skip').first.click(force=True)
            continue
        if page.is_visible('.practice-skip'):
            page.locator('.practice-skip').first.click(force=True)
            continue
        break

    page.evaluate(STUB)
    page.evaluate("() => window.ClawMail.open()")
    page.wait_for_timeout(800)

    # 1) 목록의 남은 기간
    t = body_text(page)
    ok('목록에 D-7 표시', 'D-7' in t, t[:300])
    ok('목록에 5시간 남음 표시', '5시간 남음' in t, t[:300])
    pills = page.evaluate("() => document.querySelectorAll('#mailBody .mi-pill.exp').length")
    ok('만료 표시는 expires_at 있는 2통에만', pills == 2, 'pills=%s' % pills)
    page.screenshot(path=os.path.join(OUT, 'mail-expiry-list-%d.png' % W))

    # 2) 상세
    page.locator('#mailBody [data-mail="901"]').click()
    page.wait_for_timeout(500)
    t = body_text(page)
    ok('상세에 D-7 · 까지 보관해요', 'D-7' in t and '까지 보관해요' in t, t[:400])
    page.screenshot(path=os.path.join(OUT, 'mail-expiry-detail-%d.png' % W))
    page.locator('#mailBody [data-mailback]').click()
    page.wait_for_timeout(400)

    # 3) 보내기 탭 칩
    page.locator('#mailBody [data-mailtab="send"]').click()
    page.wait_for_timeout(700)
    chips = page.evaluate("() => [...document.querySelectorAll('#mailBody .ms-chip')].map(b => b.textContent.trim())")
    ok('칩 7종', chips == ['무제한', '1일', '3일', '7일', '14일', '30일', '직접'], chips)
    on = page.evaluate("() => document.querySelector('#mailBody .ms-chip.on').textContent.trim()")
    ok('기본값 무제한', on == '무제한', on)
    recent = page.evaluate("() => (document.querySelector('#mailBody .ms-recent') || {}).innerText || ''")
    ok('최근 보낸 우편에 남은 기간', '⏳ D-' in recent, recent[:200])
    page.screenshot(path=os.path.join(OUT, 'mail-expiry-send-default-%d.png' % W))

    page.fill('#msTitle', '유효기간 테스트')
    page.fill('#msBody', '7일 동안만 볼 수 있는 편지예요.')
    page.locator('#mailBody .ms-chip[data-expire="7"]').click()
    page.wait_for_timeout(350)
    ok('7일 힌트', '7일 동안 우편함에 남아요' in body_text(page), body_text(page)[:400])
    page.screenshot(path=os.path.join(OUT, 'mail-expiry-send-7-%d.png' % W))

    # 4) 확인 카드
    page.locator('#mailBody .mail-send').click()
    page.wait_for_timeout(400)
    c = confirm_text(page)
    ok('확인 카드 유효기간 7일 후 만료', '유효기간' in c and '7일 후 만료' in c, c)
    page.screenshot(path=os.path.join(OUT, 'mail-expiry-confirm-%d.png' % W))

    # 5) p_expire_days = 7
    page.locator('#msConfirm [data-sendgo]').click()
    page.wait_for_timeout(900)
    sent = page.evaluate("() => window.__sent && window.__sent.p_expire_days")
    ok('p_expire_days 7', sent == 7, sent)
    ok('보낸 안내에 7일 후 만료', '7일 후 만료' in body_text(page), body_text(page)[:300])

    # 6) 직접 45일
    page.fill('#msTitle', '직접 일수 테스트')
    page.locator('#mailBody .ms-chip[data-expire="custom"]').click()
    page.wait_for_timeout(300)
    ok('직접 입력 칸 열림', page.is_visible('#msExpireDays'))
    page.fill('#msExpireDays', '45')
    page.locator('#mailBody .mail-send').click()
    page.wait_for_timeout(400)
    c = confirm_text(page)
    ok('확인 카드 45일 후 만료', '45일 후 만료' in c, c)
    page.evaluate("() => { window.__sent = null; }")
    page.locator('#msConfirm [data-sendgo]').click()
    page.wait_for_timeout(900)
    sent = page.evaluate("() => window.__sent && window.__sent.p_expire_days")
    ok('p_expire_days 45', sent == 45, sent)

    # 7) 범위 밖 400일 차단
    page.fill('#msTitle', '범위 밖')
    page.locator('#mailBody .ms-chip[data-expire="custom"]').click()
    page.wait_for_timeout(250)
    page.fill('#msExpireDays', '400')
    page.evaluate("() => { window.__sent = null; }")
    page.locator('#mailBody .mail-send').click()
    page.wait_for_timeout(400)
    hidden = page.evaluate("() => (document.getElementById('msConfirm') || {}).hidden !== false")
    sent = page.evaluate("() => window.__sent")
    ok('400일은 보내기 전에 막음', hidden and not sent, 'hidden=%s sent=%s' % (hidden, sent))

    # 8) 무제한 → null
    page.fill('#msTitle', '무제한 테스트')
    page.locator('#mailBody .ms-chip[data-expire="none"]').click()
    page.wait_for_timeout(250)
    page.locator('#mailBody .mail-send').click()
    page.wait_for_timeout(350)
    ok('확인 카드 무제한', '무제한' in confirm_text(page), confirm_text(page))
    page.evaluate("() => { window.__sent = null; }")
    page.locator('#msConfirm [data-sendgo]').click()
    page.wait_for_timeout(900)
    sent = page.evaluate("() => window.__sent && window.__sent.p_expire_days")
    ok('무제한은 null', sent is None, sent)

    ok('콘솔·페이지 에러 0건', len(errors) == 0, errors)
    print('OK · 유효기간 UI 전 항목 통과 · 스크린샷', OUT, flush=True)
    br.close()
    server.shutdown()
