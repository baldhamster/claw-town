"""✨ 인형 각성 재료 상향 패치 검수 (390×844)

usage: python3 scripts/check_awaken_cost.py [--live]
  --live : https://haetsalgalpi.github.io/claw-town/ 를 연다

검수 범위
  1) MineData.AW.COST / awakenCost / awakenRate — 0~4단계 새 수치(중복 3·5·10·15·20)
  2) 공방 「인형 각성」 탭 — 0→1 · 1→2 · 2→3 카드의 재료 칩(무지개·유물 포함)과 가로 넘침 없음
  3) 실제 각성 실행 — 0→1 · 1→2 · 2→3 에서 재료가 정확히 빠지는지
  4) 3각 도달 후 최고 단계 표시
"""
import json
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = '--live' in sys.argv
OUT = os.path.join(ROOT, 'screenshots/awaken_cost', 'live' if LIVE else 'local')
os.makedirs(OUT, exist_ok=True)
errors = []
failed = []
checks = []


def log_err(kind, text):
    errors.append('[%s] %s' % (kind, text))


def check(name, ok, detail=None):
    checks.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else ' :: ' + json.dumps(detail, ensure_ascii=False)[:600]))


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

EXPECT = [
    {'dup': 3, 'ore': 40, 'rainbow': 3, 'relic': 0},
    {'dup': 5, 'ore': 100, 'rainbow': 8, 'relic': 1},
    {'dup': 10, 'ore': 220, 'rainbow': 18, 'relic': 4},
    {'dup': 15, 'ore': 360, 'rainbow': 30, 'relic': 7},
    {'dup': 20, 'ore': 520, 'rainbow': 45, 'relic': 10},
]

SEED = """
(function(){
  const dolls = ['baby_seal', 'bath_capybara', 'acorn_squirrel', 'wish_lucky_cat', 'abyssinian',
                 'mainecoon', 'ragdoll', 'siamese', 'tuxedo', 'cheesetabby', 'calico_orig', 'redpanda'];
  const got = {}; dolls.forEach(d => got[d] = 30);
  const profile = {
    coins: 6200, tickets: 3, pity: 0, tries: 0, streak: 0, got, found: Object.assign({}, got),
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
    awakening: {},
    mine: { ore: 1000, rainbow: 100, items: [], sets: [null, null, null], next: 1,
      best: 0, relic: 20, first25: true, lastRun: '' },
    workshop: { revision: 7, stock: { cotton: 1800, thread: 1500, cloth: 1200, button: 40, wood: 10,
      fabric: 8, paint: 6, parts: 5, gem: 24, piece: 12 },
      plans: {}, locked: {}, crafted: {}, gift: -1 }
  };
  localStorage.setItem('claw_town_orig_v1:profile', JSON.stringify(profile));
  const myroom = {
    v: 1, layout: {}, owned: {}, partner: null, granted: true, welcome: true,
    effectSlots: [null, null, null], unlockedEffectSlots: 3,
    plush: { main_display: ['baby_seal', 'bath_capybara'], special_display: ['tuxedo'] }
  };
  localStorage.setItem('claw_town_orig_v1:myroom', JSON.stringify(myroom));
  localStorage.removeItem('claw_town_orig_v1:account');
})();
"""

CLEAR = """() => {
  document.querySelectorAll('.rt-skip').forEach(b => { try { b.click(); } catch(e){} });
  ['residentTour'].forEach(id => {
    const el = document.getElementById(id);
    if(el){ el.hidden = true; el.style.display = 'none'; }
  });
  document.querySelectorAll('#modal.on, .modal.on').forEach(m => {
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
  });
  try { ClawTown.game.closeDailyBanner && ClawTown.game.closeDailyBanner(); } catch(e){}
  try { ClawTown.game.state.paco = null; } catch(e){}
}"""

CARD = """() => {
  const panel = document.getElementById('awakenPanel');
  const card = panel && panel.querySelector('.wsa-card');
  if(!card) return {open:false};
  const chips = [...card.querySelectorAll('.wsa-cost span')].map(s => ({
    key:s.getAttribute('data-mat'), text:s.textContent.replace(/\\s+/g,' ').trim(), lack:s.classList.contains('lack')
  }));
  const btn = card.querySelector('[data-wsa-go]');
  return {
    open:true,
    screen:document.querySelector('.screen.active')?.id || null,
    tab:document.querySelector('#bench header strong')?.textContent || null,
    hero:card.querySelector('h3')?.textContent || null,
    chips,
    chipKeys:chips.map(c => c.key),
    rateText:/성공 확률 (\\d+)%/.exec(card.textContent)?.[0] || null,
    btn:btn ? btn.textContent : (card.querySelector('.wsa-btn[disabled]')?.textContent || null),
    btnDisabled:btn ? btn.disabled : true,
    maxLabel:/최고 단계/.test(card.textContent),
    overflow:card.scrollWidth - card.clientWidth
  };
}"""

STATE = """() => ({
  lv:DollAwaken.levelOf('baby_seal'),
  got:ClawTown.game.state.got.baby_seal,
  ore:MineLink.mine().ore, rainbow:MineLink.mine().rainbow, relic:MineLink.mine().relic,
  flash:(document.querySelector('.wsa-flash') || {}).textContent || null
})"""


def clear(page, ms=300):
    page.evaluate(CLEAR)
    page.wait_for_timeout(ms)


with sync_playwright() as pw:
    b = pw.chromium.launch()
    page = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page.set_extra_http_headers({'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
    page.on('console', lambda m: log_err('console', m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: log_err('pageerror', str(e)))
    page.on('response', lambda r: failed.append('%s %s' % (r.status, r.url)) if r.status >= 400 else None)

    page.goto(BASE, wait_until='networkidle')
    page.evaluate(SEED)
    page.reload(wait_until='networkidle')
    page.wait_for_timeout(900)
    clear(page, 300)
    check('no_boot_errors', not errors, errors[:4])

    # ---- 1) MineData 새 재료표 ----
    data = page.evaluate("""() => {
      const D = MineData;
      return {
        costs:[0,1,2,3,4].map(i => D.awakenCost(i)),
        raw:D.AW.COST.map(c => ({dup:c.dup, ore:c.ore, rainbow:c.rainbow, relic:c.relic})),
        rates:[0,1,2,3,4].map(i => D.awakenRate(i)),
        activeMax:D.AW.ACTIVE_MAX, hardMax:D.AW.HARD_MAX
      };
    }""")
    print('DATA', json.dumps(data, ensure_ascii=False))
    check('aw_cost_table_exact', data.get('raw') == EXPECT, data.get('raw'))
    check('awaken_cost_fn_exact', data.get('costs') == EXPECT, data.get('costs'))
    check('awaken_rate_table', data.get('rates') == [100, 90, 75, 55, 40], data.get('rates'))
    check('aw_caps', data.get('activeMax') == 3 and data.get('hardMax') == 5, data)

    # ---- 2) 0→1각 카드 ----
    page.evaluate("WorkshopAwaken.open('baby_seal')")
    page.wait_for_timeout(900)
    clear(page, 300)
    s0 = page.evaluate(STATE)
    c0 = page.evaluate(CARD)
    page.screenshot(path=os.path.join(OUT, '01-awaken-0to1-card.png'))
    print('CARD_0TO1', json.dumps(c0, ensure_ascii=False))
    check('ui_tab_open', c0.get('screen') == 'screen-workshop' and c0.get('tab') == '인형 각성' and c0.get('hero') == '아기 물범', c0)
    check('card_0to1_keys', c0.get('chipKeys') == ['dup', 'ore', 'rainbow'], c0.get('chips'))
    check('card_0to1_texts', any('29/3' in c['text'] for c in c0['chips'])
          and any('1,000/40' in c['text'] for c in c0['chips'])
          and any('100/3' in c['text'] for c in c0['chips']), c0.get('chips'))
    check('card_0to1_rate_100', c0.get('rateText') == '성공 확률 100%', c0.get('rateText'))
    check('card_0to1_overflow', c0.get('overflow') == 0, c0.get('overflow'))

    # 0→1 실행 (성공 고정)
    page.evaluate("() => { window.__origRandom = Math.random; Math.random = () => 0; window.confirm = () => true; }")
    page.click('[data-wsa-go]')
    page.wait_for_timeout(500)
    s1 = page.evaluate(STATE)
    print('AFTER_0TO1', json.dumps(s1, ensure_ascii=False))
    check('run_0to1_success', s1['lv'] == 1 and s1['got'] == s0['got'] - 3
          and s1['ore'] == s0['ore'] - 40 and s1['rainbow'] == s0['rainbow'] - 3
          and s1['relic'] == s0['relic'], {'before': s0, 'after': s1})
    check('run_0to1_flash', bool(s1['flash']) and '각성 성공' in (s1['flash'] or ''), s1.get('flash'))
    page.wait_for_timeout(1500)
    page.evaluate("WorkshopAwaken.render()")
    page.wait_for_timeout(350)

    # ---- 3) 1→2각 카드 ----
    c1 = page.evaluate(CARD)
    page.screenshot(path=os.path.join(OUT, '02-awaken-1to2-card.png'))
    print('CARD_1TO2', json.dumps(c1, ensure_ascii=False))
    check('card_1to2_keys', c1.get('chipKeys') == ['dup', 'ore', 'rainbow', 'relic'], c1.get('chips'))
    check('card_1to2_texts', any('26/5' in c['text'] for c in c1['chips'])
          and any('960/100' in c['text'] for c in c1['chips'])
          and any('97/8' in c['text'] for c in c1['chips'])
          and any('20/1' in c['text'] for c in c1['chips']), c1.get('chips'))
    check('card_1to2_rate_90', c1.get('rateText') == '성공 확률 90%', c1.get('rateText'))
    check('card_1to2_overflow', c1.get('overflow') == 0, c1.get('overflow'))
    check('card_1to2_ready', not c1.get('btnDisabled') and '각성하기' in (c1.get('btn') or ''), c1.get('btn'))

    page.click('[data-wsa-go]')
    page.wait_for_timeout(500)
    s2 = page.evaluate(STATE)
    print('AFTER_1TO2', json.dumps(s2, ensure_ascii=False))
    check('run_1to2_success', s2['lv'] == 2 and s2['got'] == s1['got'] - 5
          and s2['ore'] == s1['ore'] - 100 and s2['rainbow'] == s1['rainbow'] - 8
          and s2['relic'] == s1['relic'] - 1, {'before': s1, 'after': s2})
    page.wait_for_timeout(1500)
    page.evaluate("WorkshopAwaken.render()")
    page.wait_for_timeout(350)

    # ---- 4) 2→3각 카드 ----
    c2 = page.evaluate(CARD)
    page.screenshot(path=os.path.join(OUT, '03-awaken-2to3-card.png'))
    print('CARD_2TO3', json.dumps(c2, ensure_ascii=False))
    check('card_2to3_keys', c2.get('chipKeys') == ['dup', 'ore', 'rainbow', 'relic'], c2.get('chips'))
    check('card_2to3_texts', any('21/10' in c['text'] for c in c2['chips'])
          and any('860/220' in c['text'] for c in c2['chips'])
          and any('89/18' in c['text'] for c in c2['chips'])
          and any('19/4' in c['text'] for c in c2['chips']), c2.get('chips'))
    check('card_2to3_rate_75', c2.get('rateText') == '성공 확률 75%', c2.get('rateText'))
    check('card_2to3_overflow', c2.get('overflow') == 0, c2.get('overflow'))

    page.click('[data-wsa-go]')
    page.wait_for_timeout(500)
    s3 = page.evaluate(STATE)
    print('AFTER_2TO3', json.dumps(s3, ensure_ascii=False))
    check('run_2to3_success', s3['lv'] == 3 and s3['got'] == s2['got'] - 10
          and s3['ore'] == s2['ore'] - 220 and s3['rainbow'] == s2['rainbow'] - 18
          and s3['relic'] == s2['relic'] - 4, {'before': s2, 'after': s3})
    page.wait_for_timeout(1500)
    page.evaluate("WorkshopAwaken.render()")
    page.wait_for_timeout(350)

    # ---- 5) 3각 = 최고 단계 ----
    c3 = page.evaluate(CARD)
    page.screenshot(path=os.path.join(OUT, '04-awaken-3-max.png'))
    print('CARD_MAX', json.dumps(c3, ensure_ascii=False))
    check('card_3_max', c3.get('maxLabel') and c3.get('btnDisabled') and not c3.get('chips')
          and c3.get('overflow') == 0, c3)

    # ---- 6) 재료 부족 — 부족한 칩에 lack 표시, 버튼 잠김 ----
    page.evaluate("""() => {
      const m = MineLink.mine();
      m.ore = 39; m.rainbow = 2; m.relic = 0;
      ClawTown.game.state.awakening = {};
      ClawTown.game.state.got.bath_capybara = 3;   /* 중복 2마리 → 3마리 필요 */
      WorkshopAwaken.open('bath_capybara');
    }""")
    page.wait_for_timeout(600)
    clear(page, 250)
    page.evaluate("() => { if(window.__origRandom) Math.random = window.__origRandom; }")
    lk = page.evaluate(CARD)
    page.screenshot(path=os.path.join(OUT, '05-awaken-lack.png'))
    print('CARD_LACK', json.dumps(lk, ensure_ascii=False))
    check('lack_chips_marked', lk.get('chipKeys') == ['dup', 'ore', 'rainbow']
          and all(c['lack'] for c in lk['chips']), lk.get('chips'))
    check('lack_btn_disabled', lk.get('btnDisabled') and lk.get('btn') == '재료 부족', lk.get('btn'))

    print('ERRORS', json.dumps(errors, ensure_ascii=False))
    print('FAILED', json.dumps(failed[:12], ensure_ascii=False))
    check('no_console_errors', not errors, errors[:5])
    check('no_network_errors', not failed, failed[:5])
    b.close()
if srv:
    srv.shutdown()

bad = [c for c in checks if not c[1]]
print('SUMMARY %d/%d' % (len(checks) - len(bad), len(checks)))
for c in bad:
    print(' - FAILED:', c[0], json.dumps(c[2], ensure_ascii=False)[:300])
sys.exit(1 if bad else 0)
