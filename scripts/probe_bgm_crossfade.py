"""화면 전환 크로스페이드가 소리 없이 비지 않는지 마스터 RMS를 150ms 간격으로 재 본다.

  python3 scripts/probe_bgm_crossfade.py --base https://haetsalgalpi.github.io/claw-town/

마이룸에서 4.5초 → 광산으로 전환(3.3초) → 광산에서 4.5초 구간의 RMS를 찍어
전환 중 최소값이 재생 중 값의 1/4 아래로 떨어지지 않는지 본다.
"""
import json, sys
from playwright.sync_api import sync_playwright

BASE = 'https://haetsalgalpi.github.io/claw-town/'
if '--base' in sys.argv:
    BASE = sys.argv[sys.argv.index('--base') + 1]

SETUP = """() => { const A = window.ClawAudio, c = A.ctx;
  if(!c.__an){ c.__an = c.createAnalyser(); c.__an.fftSize = 2048; A.bus.master.connect(c.__an); } }"""

RMS = """() => { const c = window.ClawAudio.ctx, an = c.__an, b = new Float32Array(an.fftSize);
  an.getFloatTimeDomainData(b);
  let s = 0; for(let i = 0; i < b.length; i++) s += b[i] * b[i];
  return +Math.sqrt(s / b.length).toFixed(4); }"""


def sample(page, n, step=150):
    out = []
    for _ in range(n):
        out.append(page.evaluate(RMS))
        page.wait_for_timeout(step)
    return out


with sync_playwright() as pw:
    b = pw.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True, locale='ko-KR')
    page = ctx.new_page()
    errs = []
    page.on('pageerror', lambda e: errs.append(str(e)))
    page.goto(BASE, wait_until='networkidle')
    page.wait_for_timeout(1500)
    page.mouse.click(195, 420)
    page.wait_for_timeout(6000)
    page.evaluate(SETUP)
    room = sample(page, 30)
    page.evaluate("() => window.ClawTown.game.showScreen('mine')")
    trans = sample(page, 22)
    mine = sample(page, 30)
    page.evaluate("() => window.ClawTown.game.showScreen('myroom')")
    back = sample(page, 22)
    room2 = sample(page, 20)
    print(json.dumps({
        'base': BASE,
        'room_median': sorted(room)[len(room) // 2], 'room_max': max(room),
        'to_mine': trans, 'to_mine_min': min(trans),
        'mine_median': sorted(mine)[len(mine) // 2], 'mine_max': max(mine),
        'back_to_room': back, 'back_min': min(back),
        'room2_median': sorted(room2)[len(room2) // 2],
        'errors': errs,
    }, ensure_ascii=False))
    b.close()
