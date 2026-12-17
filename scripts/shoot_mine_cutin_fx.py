"""컷인 고퀄 이펙트 프레임 — 검수용 스크린샷 + 배치 측정 (390×844)

usage: python3 scripts/shoot_mine_cutin_fx.py [--live] [--tag NAME]
  --live : https://haetsalgalpi.github.io/claw-town/ 를 연다 (기본은 로컬 서버)
  --tag  : 출력 폴더 이름 (기본 local / live)

재능 12종의 프레임 매핑(불꽃 0·6·9 / 은하 4·5·8·11 / 보석 2·10 / 꽃·빛 1·3·7)을 확인하고,
대표 4종(0 불꽃 · 4 은하 · 2 보석 · 1 꽃)을 성공/대성공으로 띄워 screenshots/mine_cutin_fx/<tag>/ 에 저장한다.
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
OUT = os.path.join(ROOT, 'screenshots/mine_cutin_fx', TAG)
os.makedirs(OUT, exist_ok=True)

FRAMES = ['fx_flame.webp', 'fx_galaxy.webp', 'fx_gem.webp', 'fx_bloom.webp']
# 재능 k → 인형 (mine-data TALENT_OF 기준) · 각성 단계
DOLL_OF = {0: 'baby_seal', 1: 'bath_capybara', 2: 'wish_lucky_cat', 3: 'abyssinian',
           4: 'alpaca_baby', 5: 'aqua_beluga_prince', 6: 'aqua_otter', 7: 'acorn_squirrel',
           8: 'crystal_ball_rabbit', 9: 'abyssinian', 10: 'bath_duck', 11: 'aurora_fox'}
LVL = 3
CASES = [0, 4, 10, 1]         # 대표 4종(불꽃·은하·보석·꽃) — 모두 액티브 재능

SEED = """
(function(){
  const dolls = %s;
  const got = {}; dolls.forEach(d => got[d] = 4);
  const awakening = {}; dolls.forEach(d => awakening[d] = %d);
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
    awakening,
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
""" % (json.dumps(list(DOLL_OF.values())), LVL)

CLEAR = """() => {
  document.querySelectorAll('.rt-skip').forEach(b => { try { b.click(); } catch(e){} });
  const t = document.getElementById('residentTour');
  if(t){ t.hidden = true; t.style.display = 'none'; }
  document.querySelectorAll('#modal.on, .modal.on').forEach(m => {
    m.classList.remove('on'); m.setAttribute('aria-hidden', 'true');
  });
  try { ClawTown.game.closeDailyBanner && ClawTown.game.closeDailyBanner(); } catch(e){}
  try { ClawTown.game.state.paco = null; } catch(e){}
}"""

FRAME_SNAP = """() => {
  const el = document.querySelector('.mn-cutin');
  if(!el) return {open:false};
  const img = el.querySelector('.mn-cutin-frame');
  const r = img ? img.getBoundingClientRect() : null;
  const cs = img ? getComputedStyle(img) : null;
  const zi = sel => { const n = el.querySelector(sel); return n ? getComputedStyle(n).zIndex : null; };
  const tag = el.querySelector('.mn-cutin-tag').getBoundingClientRect();
  const stage = el.querySelector('.mn-cutin-stage').getBoundingClientRect();
  const bar = el.querySelector('.mn-cutin-bar');
  return {
    open:true, k:+el.getAttribute('data-k'), cls:el.className,
    src: img ? img.getAttribute('src') : null,
    natural: img ? {w:img.naturalWidth, h:img.naturalHeight} : null,
    complete: img ? img.complete : null,
    rect: r ? {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)} : null,
    fit: cs ? cs.objectFit : null,
    zFrame: cs ? cs.zIndex : null,
    zStage: zi('.mn-cutin-stage'), zTag: zi('.mn-cutin-tag'),
    zBar: zi('.mn-cutin-bar'), zVerdict: zi('.mn-cutin-verdict'),
    vp:{w:innerWidth, h:innerHeight},
    tagTop:+tag.top.toFixed(1), stageTop:+stage.top.toFixed(1),
    stageBottom:+stage.bottom.toFixed(1), barTop: bar ? +bar.getBoundingClientRect().top.toFixed(1) : null
  };
}"""

MAP = """() => {
  const out = {};
  (MineData.AW.THEME || []).forEach((t, k) => { out[k] = t.frame || null; });
  return out;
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

loaded = []
failed = []
errors = []


def wait(ms):
    page.wait_for_timeout(ms)


def open_talent(k):
    page.evaluate("""(arg) => {
      const S = MineScreen.state;
      S.team = [arg.k, 2, 9];
      S.active = [arg.doll, 'acorn_squirrel', 'abyssinian'];
      S.charge = S.charge.map(()=>99);
      S.energy = Math.max(20, Math.min(S.cap - 8, 40));
      S.y = Math.max(S.y, 2); S.deep = Math.max(S.deep, S.y);
      S.armed = false; S.grade = 'normal'; S.jumpFree = false; S.backBonus = 0; S.colGemFree = false;
      MineScreen.draw('');
    }""", {'k': k, 'doll': DOLL_OF[k]})
    wait(160)
    page.click('#mnTeam .mn-member[data-k="%d"]' % k)
    page.wait_for_selector('.mn-cutin', timeout=3000)


def judge(grade):
    if grade == 'great':
        lo, hi = 0.48, 0.52
    else:
        lo, hi = 0.30, 0.36
    return page.evaluate("""(arg) => new Promise(res => {
      const t0 = performance.now();
      if(!document.querySelector('.mn-cutin-bar')){ res(null); return; }
      const tick = () => {
        const el = document.querySelector('.mn-cutin');
        const host = el && el.querySelector('.mn-cutin-bar');
        if(!host){ res('closed'); return; }
        const p = parseFloat(host.style.getPropertyValue('--p')) || 0;
        if(p >= arg.lo && p <= arg.hi){ el.click(); res(+p.toFixed(3)); return; }
        if(performance.now() - t0 > 4000){ res(null); return; }
        requestAnimationFrame(tick);
      };
      tick();
    })""", {'lo': lo, 'hi': hi})


with sync_playwright() as pw:
    b = pw.chromium.launch()
    page = b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page.set_extra_http_headers({'Cache-Control': 'no-cache', 'Pragma': 'no-cache'})
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('response', lambda r: (loaded.append(r.url) if 'mine/cutin/' in r.url and r.status < 400
                                   else (failed.append('%s %s' % (r.status, r.url)) if r.status >= 400 else None)))
    page.on('requestfailed', lambda r: failed.append('REQFAIL %s' % r.url))

    page.goto(BASE, wait_until='networkidle')
    page.evaluate(SEED)
    page.reload(wait_until='networkidle')
    wait(1000)
    page.evaluate(CLEAR)
    wait(200)

    page.evaluate("ClawTown.game.showScreen('mine')")
    wait(1200)
    page.evaluate(CLEAR)
    wait(300)
    preloaded = page.evaluate("""() => performance.getEntriesByType('resource')
        .map(e => e.name).filter(n => n.indexOf('mine/cutin/') >= 0)
        .map(n => n.split('/').pop().split('?')[0])""")
    print('MINE_RES', json.dumps(page.evaluate("""() => performance.getEntriesByType('resource')
        .map(e => e.name).filter(n => n.indexOf('assets/mine/') >= 0).length""")))
    print('PRELOAD', json.dumps(preloaded, ensure_ascii=False))
    mapping = page.evaluate(MAP)
    print('MAP', json.dumps(mapping, ensure_ascii=False, sort_keys=True))

    if not page.evaluate("() => document.getElementById('mnPanel').open"):
        page.click('#mnPartyBtn')
        wait(400)
    page.evaluate("""() => {
      MineScreen.ui.party = ['baby_seal','acorn_squirrel','abyssinian'];
      document.getElementById('mnStart').disabled = false;
    }""")
    page.click('#mnStart')
    wait(900)
    page.evaluate("() => { MineScreen.state.charge = MineScreen.state.charge.map(()=>99); MineScreen.state.energy = 40; MineScreen.draw(''); }")
    wait(200)

    snaps = {}
    for k in CASES:
        for grade in ('good', 'great'):
            open_talent(k)
            wait(420)                     # 등장 애니메이션이 자리 잡은 뒤
            page.screenshot(path=os.path.join(OUT, 'k%02d-%s.png' % (k, grade)))
            p = judge(grade)
            wait(90)
            page.screenshot(path=os.path.join(OUT, 'k%02d-%s-judged.png' % (k, grade)))
            snap = page.evaluate(FRAME_SNAP)
            snaps['%d-%s' % (k, grade)] = {'marker': p, **snap}
            page.wait_for_selector('.mn-cutin', state='detached', timeout=4000)
            wait(260)

    # 패시브 컷인도 프레임이 뜨는지 (재능 2 행운의 손 — 보석 프레임)
    page.evaluate("() => MineScreen.cutin(2, 'wish_lucky_cat', true)")
    page.wait_for_selector('.mn-cutin.passive', timeout=3000)
    wait(380)
    passive = page.evaluate(FRAME_SNAP)
    page.screenshot(path=os.path.join(OUT, 'k02-passive.png'))
    page.evaluate("() => { const el=document.querySelector('.mn-cutin'); if(el) el.click(); }")
    wait(320)

    print('SNAPS', json.dumps(snaps, ensure_ascii=False, indent=1))
    print('PASSIVE', json.dumps(passive, ensure_ascii=False))
    print('LOADED', json.dumps(sorted(set(u.split('/')[-1].split('?')[0] for u in loaded)), ensure_ascii=False))
    print('FAILED', json.dumps(failed[:10], ensure_ascii=False))
    print('ERRORS', json.dumps(errors[:10], ensure_ascii=False))
    b.close()

if srv:
    srv.shutdown()
print(OUT)
