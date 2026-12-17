"""뽑기방 로비 — 대표 인형 바닥 밀착 + 가격 알약 위치 확인용 (Playwright, 390×844).

사용: python3 scripts/shoot_arcade_doll_floor.py [out.png] [base_url]
"""
import sys, os, json, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'screenshots/arcade_doll_floor/shot.png')

if len(sys.argv) > 2:
    BASE = sys.argv[2]
else:
    class _Quiet(SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(_Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    BASE = 'http://127.0.0.1:%d/' % server.server_address[1]
print('BASE', BASE)

QAIT_JS = """() => {
  function alphaBottom(cv){
    const w = cv.width, h = cv.height;
    const d = cv.getContext('2d').getImageData(0,0,w,h).data;
    for(let y=h-1; y>=0; y--){
      for(let x=0; x<w; x++){
        if(d[(y*w+x)*4+3] > 40) return y;
      }
    }
    return -1;
  }
  const st = document.getElementById('arcadeStage');
  const sr = st ? st.getBoundingClientRect() : null;
  const out = {screen: document.querySelector('.screen.active')?.id, stage: sr ? {x:+sr.x.toFixed(1), y:+sr.y.toFixed(1), w:+sr.width.toFixed(1), h:+sr.height.toFixed(1)} : null, cards: []};
  document.querySelectorAll('#screen-lobby .arcade-machine').forEach(card => {
    const cr = card.getBoundingClientRect();
    const g = card.querySelector('.am-glass');
    const gr = g ? g.getBoundingClientRect() : null;
    const pill = card.querySelector('.am-pill');
    const pr = pill ? pill.getBoundingClientRect() : null;
    const sign = card.querySelector('.am-sign');
    const si = sign ? sign.getBoundingClientRect() : null;
    const dolls = [];
    card.querySelectorAll('.am-doll').forEach(d => {
      const r = d.getBoundingClientRect();
      const cv = d.querySelector('canvas');
      const ab = cv ? alphaBottom(cv) : -1;
      const frac = cv ? (ab+1)/cv.height : 1;
      dolls.push({top:+r.top.toFixed(1), bottom:+r.bottom.toFixed(1), left:+r.left.toFixed(1), right:+r.right.toFixed(1), h:+r.height.toFixed(1),
                  alphaFrac:+frac.toFixed(3),
                  inkBottom: cv ? +(r.top + r.height*frac).toFixed(1) : null});
    });
    out.cards.push({
      slot: card.getAttribute('data-arcade-slot'),
      card: {x:+cr.x.toFixed(1), y:+cr.y.toFixed(1), w:+cr.width.toFixed(1), h:+cr.height.toFixed(1)},
      glass: gr ? {x:+gr.x.toFixed(1), y:+gr.y.toFixed(1), w:+gr.width.toFixed(1), h:+gr.height.toFixed(1), bottom:+gr.bottom.toFixed(1)} : null,
      pill: pr ? {x:+pr.x.toFixed(1), y:+pr.y.toFixed(1), w:+pr.width.toFixed(1), h:+pr.height.toFixed(1), bottom:+pr.bottom.toFixed(1), text: pill.textContent, scrollW: pill.scrollWidth, clientW: pill.clientWidth} : null,
      sign: si ? {x:+si.x.toFixed(1), y:+si.y.toFixed(1), w:+si.width.toFixed(1), h:+si.height.toFixed(1)} : null,
      dolls
    });
  });
  return out;
}"""

with sync_playwright() as p:
    browser = p.chromium.launch()
    ctx = browser.new_context(viewport={'width': 390, 'height': 844},
                              device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(BASE, wait_until='networkidle', timeout=60000)
    page.wait_for_timeout(800)
    page.evaluate("""() => {
      document.querySelectorAll('.modal, .tour, .tutorial').forEach(n => { if (n.style) n.style.display='none'; });
      if (window.ClawEncounter) { window.ClawEncounter.chance = 0; window.ClawEncounter.cancelPending(); }
      const pin = document.querySelector('[data-go="lobby"]');
      if (pin) pin.click();
    }""")
    page.wait_for_timeout(1800)
    page.evaluate("""() => {
      if (window.ClawEncounter) { window.ClawEncounter.cancelPending(); window.ClawEncounter.chance = 0; }
      if (window.NpcDialogue && window.NpcDialogue.busy) window.NpcDialogue.dismiss();
    }""")
    page.wait_for_timeout(500)
    page.screenshot(path=OUT, full_page=False)
    info = page.evaluate(QAIT_JS)
    print(json.dumps(info, ensure_ascii=False, indent=1))
    print('ERRORS', errors[:5])
    browser.close()
