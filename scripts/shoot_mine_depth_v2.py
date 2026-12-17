"""새싹 광산 깊이감 v2 — 라이브(390×844) 12m / 70m / 210m 비교 스크린샷

usage: python3 scripts/shoot_mine_depth_v2.py [--local]

  (기본) https://haetsalgalpi.github.io/claw-town/ 를 연다
  --local : 작업 폴더를 로컬 서버로 띄워 같은 화면을 찍는다

저장: screenshots/mine_depth_v2/live_12m.png · live_70m.png · live_210m.png · live_compare.png
"""
import json
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCAL = '--local' in sys.argv
OUT = os.path.join(ROOT, 'screenshots/mine_depth_v2') if not LOCAL \
    else os.path.join(ROOT, 'screenshots/mine_depth_v2', 'local')
os.makedirs(OUT, exist_ok=True)

DEPTHS = [12, 70, 210]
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

GOTO = """(arg) => {
  const S = MineScreen.state;
  S.y = arg.y; S.deep = arg.y; S.x = 3;
  S.trail = {};
  for(let j = 0; j <= arg.y; j++) S.trail[j] = 3;
  S.energy = 24; S.cap = 40; S.loot = 6; S.rare = 1;
  S.gate = Math.max(25, Math.ceil((arg.y + 1) / 25) * 25);
  S.record = Math.max(S.record, arg.y);
  MineScreen.draw('');
  return { y: S.y, zone: document.getElementById('mnZone').textContent };
}"""

srv = None
if LOCAL:
    class Q(SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Q, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/index.html' % srv.server_address[1]
else:
    BASE = 'https://haetsalgalpi.github.io/claw-town/'

shots = []
with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page = ctx.new_page()
    page.goto(BASE, wait_until='load')
    page.evaluate(SEED)
    page.reload(wait_until='load')
    page.wait_for_timeout(900)
    page.evaluate(CLEAR)
    page.evaluate("() => { ClawTown.game.showScreen('mine'); }")
    page.wait_for_timeout(700)
    page.evaluate(CLEAR)
    page.evaluate("""() => { MineScreen.ui.party = %s; MineScreen.begin(true); }""" % json.dumps(DOLLS[:3]))
    page.wait_for_timeout(500)
    page.evaluate(CLEAR)
    for y in DEPTHS:
        info = page.evaluate(GOTO, {'y': y})
        page.wait_for_timeout(700)
        page.evaluate(CLEAR)
        path = os.path.join(OUT, ('local_%dm.png' if LOCAL else 'live_%dm.png') % y)
        page.screenshot(path=path)
        shots.append((y, path, info['zone']))
        print(y, json.dumps(info, ensure_ascii=False), path)
    # ── 실제로 파고 내려온 화면 (지나온 빈 칸이 돌 칸과 같은 명암으로 잠기는지 눈으로 확인용)
    page.evaluate("() => { MineScreen.begin(true); }")
    page.wait_for_timeout(400)
    page.evaluate(CLEAR)
    page.evaluate("() => { const S = MineScreen.state; S.energy = S.cap; MineScreen.draw(''); }")
    page.wait_for_timeout(250)
    for _ in range(5):
        loc = page.evaluate("() => ({x: MineScreen.state.x, y: MineScreen.state.y})")
        nxt = '#mnBoard .mn-cell[data-i="%d"][data-j="%d"]' % (loc['x'], loc['y'] + 1)
        cell = page.query_selector(nxt)
        if not cell or cell.get_attribute('disabled') is not None:
            break
        cell.click()
        page.wait_for_timeout(450)
        page.evaluate(CLEAR)
    walk_path = os.path.join(OUT, ('local_walk.png' if LOCAL else 'live_walk.png'))
    page.screenshot(path=walk_path)
    print('walk', page.evaluate("() => MineScreen.state.y"), walk_path)
    b.close()
if srv:
    srv.shutdown()

# 세 장을 나란히 붙여 한 장으로 (위에 깊이 라벨)
ims = [(y, Image.open(p).convert('RGB'), zone) for y, p, zone in shots]
w, h = ims[0][1].size
gap = 24
top = 70
canvas = Image.new('RGB', (w * 3 + gap * 4, h + top + gap), (18, 14, 24))
draw = ImageDraw.Draw(canvas)
try:
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 40)
except Exception:
    font = ImageFont.load_default()
for idx, (y, im, zone) in enumerate(ims):
    x = gap + idx * (w + gap)
    canvas.paste(im, (x, top))
    draw.text((x + 14, 16), '%dm' % y, fill=(255, 240, 210), font=font)
canvas.save(os.path.join(OUT, 'local_compare.png' if LOCAL else 'live_compare.png'))
print('compare', os.path.join(OUT, 'local_compare.png' if LOCAL else 'live_compare.png'))
