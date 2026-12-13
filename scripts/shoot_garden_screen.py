"""정원 화면의 '정원 도감' 아이콘 + 도감 시트 헤더 아이콘 검수"""
import os, json, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = '/workspace/repos/claw-town'
OUT = os.path.join(ROOT, 'screenshots/garden_entry')
os.makedirs(OUT, exist_ok=True)


class Q(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


srv = ThreadingHTTPServer(('127.0.0.1', 0), partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = 'http://127.0.0.1:%d/' % srv.server_address[1]

CHECK = """() => {
  const box = el => { if(!el) return null; const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), r:+r.right.toFixed(1), b:+r.bottom.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; };
  const btn = document.getElementById('gdDexBtn');
  const img = btn.querySelector('img');
  const acts = box(document.querySelector('.gd-acts'));
  const grid = box(document.getElementById('gdGrid'));
  const sum = document.getElementById('gdSum');
  const tour = document.getElementById('gdTour');
  const shop = box(document.getElementById('gdShopBtn'));
  return {
    vp:{w:innerWidth,h:innerHeight},
    acts, grid, shop, dexBtn:box(btn), dexIcon: img?{src:img.getAttribute('src'),...box(img),natural:[img.naturalWidth,img.naturalHeight],complete:img.complete}:null,
    actsH: acts&&acts.h, stageH: box(document.querySelector('.gd-frame'))?.h,
    gridBottomGap: (grid&&acts)? +(acts.y-grid.b).toFixed(1):null,
    sumBox: box(sum), tourHidden: tour?tour.hidden:null, tourBox: tour&&!tour.hidden?box(tour):null,
    cards: [...document.querySelectorAll('.gd-acts button')].map(b=>({t:b.textContent.trim(), hidden:b.hidden, ...box(b)})),
  };
}"""

SHEET = """() => {
  const box = el => { if(!el) return null; const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; };
  const d = document.getElementById('gdDexSheet');
  const img = d.querySelector('header img');
  return {open:d.open, hdrImg: img?{src:img.getAttribute('src'),...box(img),natural:[img.naturalWidth,img.naturalHeight],complete:img.complete}:null,
          title: d.querySelector('h2').textContent.trim(), body: box(d.querySelector('.gd-dex-body')),
          rows: d.querySelectorAll('.gd-dex-row, li, article').length};
}"""

with sync_playwright() as pw:
    b = pw.chromium.launch()
    for label, vp in [('390x844', {'width': 390, 'height': 844}), ('390x700', {'width': 390, 'height': 700})]:
        c = b.new_context(viewport=vp, is_mobile=True, device_scale_factor=2, locale='ko-KR', timezone_id='Asia/Seoul')
        p = c.new_page()
        errors = []
        p.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
        p.on('console', lambda m: errors.append('console.' + m.type + ': ' + m.text) if m.type == 'error' else None)
        bad = []
        p.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        p.goto(BASE, wait_until='networkidle')
        p.wait_for_timeout(1200)
        p.evaluate("""()=>{const m=document.getElementById('dailyBannerModal'); if(m&&!m.classList.contains('hidden')){const c=document.getElementById('dailyBannerClose'); if(c)c.click();}}""")
        p.evaluate("()=>window.ClawTown.game.showScreen('garden')")
        p.wait_for_timeout(1500)
        r = p.evaluate(CHECK)
        p.screenshot(path=os.path.join(OUT, label + '_garden.png'))
        p.locator('.gd-acts').screenshot(path=os.path.join(OUT, label + '_gdacts.png'))
        print('GARDEN', label, json.dumps(r, ensure_ascii=False))
        p.click('#gdDexBtn')
        p.wait_for_timeout(800)
        s = p.evaluate(SHEET)
        p.screenshot(path=os.path.join(OUT, label + '_dexsheet.png'))
        print('SHEET', label, json.dumps(s, ensure_ascii=False))
        print('ERRORS', label, json.dumps(errors, ensure_ascii=False), json.dumps(bad, ensure_ascii=False))
        c.close()
    b.close()
