"""새싹 광산 · 재능 컷인 연출 — 로컬 검수 (390x844, KO/EN, reduced motion)

usage: python3 scripts/check_mine_cutin.py [--live]
       (--live 면 https://haetsalgalpi.github.io/claw-town/ 를 연다)
"""
import json
import os
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = '--live' in sys.argv
OUT = os.path.join(ROOT, 'screenshots/mine_cutin', 'live' if LIVE else 'local')
os.makedirs(OUT, exist_ok=True)


class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = None
if LIVE:
    BASE = 'https://haetsalgalpi.github.io/claw-town/'
else:
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]

# 재능 0(파괴의 화신) · 1(치유의 천사) · 7(수호천사) · 4(신출귀몰)
DOLLS = ['baby_seal', 'bath_capybara', 'alpaca_baby', 'mainecoon', 'ragdoll', 'siamese',
         'tuxedo', 'cheesetabby', 'calico_orig', 'redpanda', 'quokka', 'cloud_sheep']

SEED = """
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
    workshop: { revision: 7, stock: { cotton: 1800, thread: 1500, cloth: 1200, button: 40, wood: 10,
      fabric: 8, paint: 6, parts: 5, gem: 24, piece: 12 },
      plans: {}, locked: {}, crafted: {}, gift: -1 }
  };
  localStorage.setItem('claw_town_orig_v1:profile', JSON.stringify(profile));
  const myroom = {
    v: 1, layout: {}, owned: {}, partner: null, granted: true, welcome: true,
    effectSlots: [null, null, null], unlockedEffectSlots: 3,
    plush: { main_display: ['baby_seal', 'bath_capybara', 'alpaca_baby', 'mainecoon', 'ragdoll', 'siamese'],
             special_display: ['tuxedo'] }
  };
  localStorage.setItem('claw_town_orig_v1:myroom', JSON.stringify(myroom));
  localStorage.removeItem('claw_town_orig_v1:account');
})();
""" % json.dumps(DOLLS)

errors = []


def log_err(kind, text):
    errors.append('[%s] %s' % (kind, text))


SNAP = """() => {
  const el = document.querySelector('#screen-mine .mn-cutin');
  if(!el) return {open:false};
  const band = el.querySelector('.mn-cutin-band');
  const txt = el.querySelector('.mn-cutin-txt');
  const img = el.querySelector('.mn-cutin-art img');
  const art = el.querySelector('.mn-cutin-art');
  const frame = document.querySelector('#screen-mine .mn-frame');
  const r = band.getBoundingClientRect(), a = art.getBoundingClientRect();
  const f = frame.getBoundingClientRect();
  const cs = getComputedStyle(el);
  return {
    open: true, cls: el.className,
    opacity: +parseFloat(cs.opacity).toFixed(2),
    tag: el.querySelector('small').textContent,
    name: el.querySelector('.mn-cutin-name b').textContent,
    bang: el.querySelector('.mn-cutin-name i').textContent,
    line: el.querySelector('u').textContent,
    desc: el.querySelector('em').textContent,
    skip: el.querySelector('.mn-cutin-skip').textContent,
    art: {w:+a.width.toFixed(1), h:+a.height.toFixed(1)},
    img: {src:(img.currentSrc||img.src).split('/').slice(-1)[0], nw:img.naturalWidth, complete:img.complete},
    band: {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1),
           rotate:getComputedStyle(band).transform},
    txtOverflow: txt.scrollWidth - txt.clientWidth,
    bandInsideFrame: (r.left >= f.left - 40) && (r.right <= f.right + 40),
    vp: {w:innerWidth, h:innerHeight}
  };
}"""

STATE = """() => {
  const S = MineScreen.state;
  return {armed:S.armed, energy:S.energy, cap:S.cap, shield:S.shield, charge:S.charge.slice(),
    note:document.getElementById('mnNote').textContent,
    team:S.team.slice(), active:S.active.slice(),
    disabled:[...document.querySelectorAll('#mnTeam .mn-member')].map(b=>b.disabled)};
}"""


def press(page, k):
    """재능 버튼을 누르고 컷인이 사라질 때까지의 시간(ms)을 잰다."""
    t0 = time.time()
    page.click('#mnTeam .mn-member[data-k="%d"]' % k)
    page.wait_for_selector('#screen-mine .mn-cutin', timeout=2000)
    return t0


with sync_playwright() as pw:
    b = pw.chromium.launch()
    page = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page.set_extra_http_headers({'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
    page.on('console', lambda m: log_err('console', m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: log_err('pageerror', str(e)))
    failed = []
    page.on('response', lambda r: failed.append('%s %s' % (r.status, r.url)) if r.status >= 400 else None)

    page.goto(BASE, wait_until='networkidle')
    page.evaluate(SEED)
    page.reload(wait_until='networkidle')
    page.wait_for_timeout(900)
    page.evaluate("""() => {
      try { ClawTown.game.closeDailyBanner && ClawTown.game.closeDailyBanner(); } catch(e){}
      document.querySelectorAll('.modal.on').forEach(m => { m.classList.remove('on'); m.setAttribute('aria-hidden','true'); });
    }""")
    page.wait_for_timeout(300)

    # ---- 광산 진입 → 탐험 시작 ----
    page.evaluate("ClawTown.game.showScreen('mine')")
    page.wait_for_timeout(800)
    if not page.evaluate("() => document.getElementById('mnPanel').open"):
        page.click('#mnPartyBtn')
        page.wait_for_timeout(400)
    page.evaluate("""() => {
      const U = MineScreen.ui;
      U.party = ['baby_seal','bath_capybara','alpaca_baby'];
      document.getElementById('mnStart').disabled = false;
    }""")
    page.click('#mnStart')
    page.wait_for_timeout(700)
    page.screenshot(path=os.path.join(OUT, '01-board.png'))
    st = page.evaluate(STATE)
    print('START', json.dumps(st, ensure_ascii=False))
    assert sorted(st['team']) == [0, 1, 4], st['team']

    # ---- 1) 파괴의 화신(0) — 대상 선택형 컷인 ----
    t0 = press(page, 0)
    page.wait_for_timeout(140)
    page.screenshot(path=os.path.join(OUT, '02-cutin-blast.png'))
    s1 = page.evaluate(SNAP)
    print('CUTIN0', json.dumps(s1, ensure_ascii=False))
    page.wait_for_timeout(140)
    page.screenshot(path=os.path.join(OUT, '03-cutin-blast-mid.png'))
    page.wait_for_selector('#screen-mine .mn-cutin', state='detached', timeout=2500)
    t_gone = (time.time() - t0) * 1000
    st = page.evaluate(STATE)
    print('AFTER0', json.dumps(st, ensure_ascii=False), 'gone_ms=%.0f' % t_gone)
    page.screenshot(path=os.path.join(OUT, '04-after-blast.png'))

    # 컷인 뒤 폭파가 실제로 적용되는지 — 노란 칸을 눌러 확인
    loot0 = page.evaluate("() => MineScreen.state.loot + MineScreen.state.rare")
    opened = page.evaluate("""() => {
      const cells = [...document.querySelectorAll('#mnBoard .mn-cell.near:not([disabled])')];
      if(!cells.length) return null;
      const before = MineScreen.state.grid.size;
      cells[0].click();
      return {cell: cells[0].getAttribute('data-i') + ',' + cells[0].getAttribute('data-j'), before};
    }""")
    page.wait_for_timeout(500)
    blast = page.evaluate("() => ({loot: MineScreen.state.loot + MineScreen.state.rare, armed: MineScreen.state.armed, note: document.getElementById('mnNote').textContent})")
    print('BLAST_APPLY', json.dumps({'click': opened, 'loot0': loot0, 'after': blast}, ensure_ascii=False))
    page.screenshot(path=os.path.join(OUT, '04b-blast-done.png'))

    # ---- 2) 탭하면 즉시 스킵 ----
    page.evaluate("MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.draw('')")
    page.wait_for_timeout(200)
    t0 = press(page, 4)
    page.wait_for_timeout(90)
    page.click('#screen-mine .mn-cutin')
    page.wait_for_selector('#screen-mine .mn-cutin', state='detached', timeout=1500)
    t_skip = (time.time() - t0) * 1000
    st = page.evaluate(STATE)
    print('SKIP4', json.dumps(st, ensure_ascii=False), 'gone_ms=%.0f' % t_skip)
    page.screenshot(path=os.path.join(OUT, '05-after-skip.png'))

    # ---- 3) 치유의 천사(1) — 즉시 효과, 에너지 +8 ----
    before = page.evaluate("() => MineScreen.state.energy")
    page.evaluate("MineScreen.state.energy = Math.max(0, MineScreen.state.energy - 12); MineScreen.draw('')")
    page.wait_for_timeout(150)
    mid = page.evaluate("() => MineScreen.state.energy")
    t0 = press(page, 1)
    page.wait_for_timeout(130)
    page.screenshot(path=os.path.join(OUT, '06-cutin-heal.png'))
    s2 = page.evaluate(SNAP)
    print('CUTIN1', json.dumps(s2, ensure_ascii=False))
    page.wait_for_selector('#screen-mine .mn-cutin', state='detached', timeout=2500)
    after = page.evaluate("() => MineScreen.state.energy")
    print('HEAL', json.dumps({'before': before, 'mid': mid, 'after': after, 'gone_ms': round((time.time() - t0) * 1000)}))
    page.screenshot(path=os.path.join(OUT, '07-after-heal.png'))

    # ---- 4) 패시브는 이동해도 컷인이 뜨지 않는다 ----
    page.evaluate("MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.draw('')")
    page.wait_for_timeout(150)
    for _ in range(3):
        near = page.query_selector_all('#mnBoard .mn-cell.near')
        if not near:
            break
        near[0].click()
        page.wait_for_timeout(260)
        assert not page.query_selector('#screen-mine .mn-cutin'), 'passive move showed a cut-in'
    print('PASSIVE_OK', json.dumps(page.evaluate("() => !!document.querySelector('#screen-mine .mn-cutin')")))
    page.screenshot(path=os.path.join(OUT, '08-moves.png'))

    # ---- 5) 영어 모드 ----
    page.evaluate("I18n.setLang('en')")
    page.wait_for_timeout(500)
    page.evaluate("MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.draw('')")
    page.wait_for_timeout(200)
    press(page, 0)
    page.wait_for_timeout(180)
    page.screenshot(path=os.path.join(OUT, '09-cutin-en.png'))
    s3 = page.evaluate(SNAP)
    print('CUTIN_EN', json.dumps(s3, ensure_ascii=False))
    page.wait_for_selector('#screen-mine .mn-cutin', state='detached', timeout=2500)
    page.evaluate("I18n.setLang('ko')")
    page.wait_for_timeout(400)

    # ---- 6) prefers-reduced-motion ----
    page.emulate_media(reduced_motion='reduce')
    page.evaluate("MineScreen.state.energy = MineScreen.state.cap - 10; MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.draw('')")
    page.wait_for_timeout(200)
    press(page, 1)
    page.wait_for_timeout(170)
    page.screenshot(path=os.path.join(OUT, '10-cutin-reduced.png'))
    s4 = page.evaluate(SNAP)
    lines = page.evaluate("() => { const l=document.querySelector('.mn-cutin-lines'); return l ? getComputedStyle(l).display : 'none'; }")
    page.wait_for_selector('#screen-mine .mn-cutin', state='detached', timeout=2500)
    print('CUTIN_REDUCED', json.dumps({'snap': s4, 'lines': lines}, ensure_ascii=False))
    page.emulate_media(reduced_motion='no-preference')

    # ---- 6b) 시간 계측 — 화면 캡처를 빼고 정확히 잰다 ----
    page.evaluate("""() => {
      MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.draw('');
      window.__cut = { t0:0, shownAt:0, goneAt:0, armedAt:0 };
      const mo = new MutationObserver(() => {
        const el = document.querySelector('#screen-mine .mn-cutin');
        const now = performance.now();
        if(el && !window.__cut.shownAt){ window.__cut.shownAt = now; }
        if(!el && window.__cut.shownAt && !window.__cut.goneAt){ window.__cut.goneAt = now; mo.disconnect(); }
      });
      mo.observe(document.querySelector('#screen-mine .mn-frame'), { childList:true });
    }""")
    page.wait_for_timeout(150)
    page.evaluate("() => { window.__cut.t0 = performance.now(); document.querySelector('#mnTeam .mn-member[data-k=\"0\"]').click(); }")
    page.wait_for_timeout(70)
    page.evaluate("() => { window.__cut.shift0 = performance.now(); }")
    page.wait_for_function("() => window.__cut.goneAt > 0", timeout=3000)
    tm = page.evaluate("() => window.__cut")
    print('TIMING', json.dumps({'shown_ms': round(tm['shownAt'] - tm['t0']), 'gone_ms': round(tm['goneAt'] - tm['t0'])}))

    # ---- 7) 화면을 떠나면 컷인이 남지 않는다 ----
    page.evaluate("MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.draw('')")
    page.wait_for_timeout(150)
    press(page, 1)
    page.wait_for_timeout(80)
    page.evaluate("ClawTown.game.showScreen('myroom')")
    page.wait_for_timeout(500)
    left = page.evaluate("() => !!document.querySelector('#screen-mine .mn-cutin')")
    print('LEAVE_LEFT_OVER', left)
    page.evaluate("ClawTown.game.showScreen('mine')")
    page.wait_for_timeout(600)

    print('ERRORS', json.dumps(errors, ensure_ascii=False))
    print('FAILED', json.dumps(failed[:10], ensure_ascii=False))
    b.close()
if srv:
    srv.shutdown()
