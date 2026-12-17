"""새싹 광산 — 내려가는 깊이감(지나온 윗줄 어둡게 · 깊이별 바위 톤) 검수용 스크린샷 (390×844)

usage: python3 scripts/shoot_mine_depth.py [--live] [--tag NAME]
  --live : https://haetsalgalpi.github.io/claw-town/ 를 연다 (기본은 로컬 서버)
  --tag  : 출력 폴더 이름 (기본 local / live)

깊이 0 · 12 · 45 · 70 · 120 · 210m 를 각각 그려 screenshots/mine_depth/<tag>/ 에 저장한다.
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
TAG = sys.argv[sys.argv.index('--tag') + 1] if '--tag' in sys.argv else ('live' if LIVE else 'local')
OUT = os.path.join(ROOT, 'screenshots/mine_depth', TAG)
os.makedirs(OUT, exist_ok=True)

DEPTHS = [0, 12, 45, 70, 120, 210]
DOLLS = ['baby_seal', 'bath_capybara', 'alpaca_baby', 'acorn_squirrel', 'abyssinian']

SEED = """
(function(){
  const dolls = %s;
  const got = {}; dolls.forEach(d => got[d] = 4);
  const profile = {
    coins: 6200, tickets: 3, pity: 0, tries: 0, streak: 0, got, found: Object.assign({}, got),
    machine: 'a1', theme: 'light', buff: null, foodBuff: null, potatoTotal: 0,
    coinsEarned: 1200, coinsSpent: 300, peakCoins: 5000, shiftsCompleted: 4, dollsSold: 0,
    residentTour: { owner: 'guest', index: 99, done: true, skipped: true, skipGifts: true, attempts: 0 },
    paco: null,
    sandwichOrders: 0, sandwichShifts: 0, sandwichDay: '', sandwichPlays: 0,
    wishGuest: null, wishFountain: null, wishOwner: null,
    pushMachines: null, hiddenTitles: null, collectionClaims: {}, collectionCompleted: {},
    vouchers: {}, mailbox: { coinCredits: 0, ticketCredits: 0 }, mailTitles: {},
    garden: null, mute: true, bgm: false, lastCoin: Date.now(), version: 1,
    workshopTour: { owner: 'guest', index: 99, skipped: true, granted: true },
    awakening: {},
    mine: { ore: 400, rainbow: 24, items: [], sets: [null, null, null], next: 1,
      best: 0, relic: 6, first25: true, lastRun: '' },
    workshop: { revision: 7, stock: { cotton: 1800, thread: 1500, cloth: 1200, button: 40, wood: 10,
      fabric: 8, paint: 6, parts: 5, gem: 24, piece: 12 },
      plans: {}, locked: {}, crafted: {}, gift: -1 }
  };
  localStorage.setItem('claw_town_orig_v1:profile', JSON.stringify(profile));
  const myroom = {
    v: 1, layout: {}, owned: {}, partner: null, granted: true, welcome: true,
    effectSlots: [null, null, null], unlockedEffectSlots: 3,
    plush: { main_display: ['baby_seal', 'bath_capybara', 'alpaca_baby'], special_display: [] }
  };
  localStorage.setItem('claw_town_orig_v1:myroom', JSON.stringify(myroom));
  localStorage.removeItem('claw_town_orig_v1:account');
})();
""" % json.dumps(DOLLS)

CLEAR = """() => {
  document.querySelectorAll('.rt-skip').forEach(b => { try { b.click(); } catch(e){} });
  const t = document.getElementById('residentTour');
  if(t){ t.hidden = true; t.style.display = 'none'; }
  document.querySelectorAll('#modal.on, .modal.on').forEach(m => {
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
  });
  try { ClawTown.game.state.paco = null; } catch(e){}
}"""

# 고정 시드로 판을 깔고, 그 깊이까지 실제로 내려온 상태를 만든다
GOTO = """(arg) => {
  const S = MineScreen.state;
  S.y = arg.y; S.deep = arg.y; S.x = 3;
  S.trail = {};
  for(let j = 0; j <= arg.y; j++) S.trail[j] = 3;
  S.energy = 24; S.cap = 40; S.loot = 6; S.rare = 1;
  S.gate = Math.max(25, Math.ceil((arg.y + 1) / 25) * 25);
  S.record = Math.max(S.record, arg.y);
  MineScreen.draw('');
  return { y:S.y, zone: document.getElementById('mnZone').textContent };
}"""

MEASURE = """() => {
  const rows = {};
  document.querySelectorAll('#mnBoard .mn-cell').forEach(c => {
    const j = c.getAttribute('data-j');
    if(!rows[j]) rows[j] = { cls:c.className, above:c.getAttribute('data-above'), n:0, tiles:0 };
    rows[j].n++;
    if(c.querySelector('.mn-tile')) rows[j].tiles++;
  });
  const board = document.getElementById('mnBoard');
  return {
    rows,
    boardCls: board.className,
    deepVar: getComputedStyle(document.getElementById('screen-mine')).getPropertyValue('--mn-deep').trim(),
    zone: document.getElementById('mnZone').textContent,
    depth: document.getElementById('mnDepth').textContent
  };
}"""

srv = None
if LIVE:
    BASE = 'https://haetsalgalpi.github.io/claw-town/'
else:
    class Q(SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page = ctx.new_page()
    page.goto(BASE, wait_until='load')
    page.evaluate(SEED)
    page.reload(wait_until='load')
    page.wait_for_timeout(700)
    page.evaluate(CLEAR)
    page.evaluate("() => { ClawTown.game.showScreen('mine'); }")
    page.wait_for_timeout(600)
    page.evaluate(CLEAR)
    page.evaluate("""() => {
      const U = MineScreen.ui;
      U.party = %s;
      MineScreen.begin(true);
    }""" % json.dumps(DOLLS[:3]))
    page.wait_for_timeout(400)
    page.evaluate(CLEAR)
    for y in DEPTHS:
        info = page.evaluate(GOTO, {'y': y})
        page.wait_for_timeout(350)
        page.evaluate(CLEAR)
        shot = os.path.join(OUT, 'depth_%03d.png' % y)
        page.screenshot(path=shot)
        m = page.evaluate(MEASURE)
        print(y, json.dumps(info, ensure_ascii=False), m['zone'], m['depth'],
              'deep=', m['deepVar'], 'board=', m['boardCls'])
        for j in sorted(m['rows'], key=lambda x: int(x))[:3]:
            print('   row', j, m['rows'][j])
    b.close()

if srv:
    srv.shutdown()
print(OUT)
