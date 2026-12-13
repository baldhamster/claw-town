"""마이룸 새 배치 검수 — 눈(감상) 왼쪽 이동 · 우하단 정원 아치문 · 3칸 툴바"""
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

MEASURE = """() => {
  const box = el => { if(!el) return null; const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), r:+r.right.toFixed(1), b:+r.bottom.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; };
  const area = (a,b) => { if(!a||!b) return 0; const w=Math.min(a.r,b.r)-Math.max(a.x,b.x), h=Math.min(a.b,b.b)-Math.max(a.y,b.y); return (w>0&&h>0)? +(w*h).toFixed(1):0; };
  const eye = box(document.getElementById('viewRoom'));
  const garden = box(document.querySelector('.mr-garden-entry'));
  const name = box(document.querySelector('#screen-myroom .room-name'));
  const intro = document.getElementById('mrRoomIntro');
  const introBox = (intro && !intro.hidden) ? box(intro) : null;
  const quick = box(document.querySelector('#screen-myroom .quick-menu'));
  const dock = box(document.querySelector('.game-dock'));
  const cards = [...document.querySelectorAll('.quick-menu button')].map(b => ({label:b.textContent.trim(), ...box(b)}));
  const stage = document.getElementById('mrStageMain');
  const hits = [];
  const walk = (root) => { [...root.querySelectorAll('*')].forEach(el => {
      const s = getComputedStyle(el); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return;
      const b = box(el);
      if (!b || b.w < 12 || b.h < 12) return;
      const g = area(b, garden); const e = area(b, eye);
      if (g > 40) hits.push({what:'garden', cls:el.className, tag:el.tagName, area:g, ...b});
      if (e > 40) hits.push({what:'eye', cls:el.className, tag:el.tagName, area:e, ...b});
  }); };
  if (stage) walk(stage);
  const gimg = document.querySelector('.mr-garden-entry img');
  return {
    eye, garden, name, intro: introBox, quick, dock, cards,
    gapEyeIntro: (eye && introBox) ? +(eye.y - introBox.b).toFixed(1) : null,
    gapEyeName: (eye && name) ? +(eye.y - name.b).toFixed(1) : null,
    overlapEyeIntro: area(eye, introBox), overlapEyeName: area(eye, name), overlapEyeQuick: area(eye, quick),
    overlapGardenQuick: area(garden, quick), overlapGardenDock: area(garden, dock), overlapGardenEye: area(garden, eye),
    gardenImg: gimg ? {src:gimg.getAttribute('src'), ...box(gimg), natural:[gimg.naturalWidth, gimg.naturalHeight], complete:gimg.complete} : null,
    eyeBelowDockGap: (garden && dock) ? +(dock.y - garden.b).toFixed(1) : null,
    furnitureHits: hits,
  };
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
        p.wait_for_timeout(300)
        p.evaluate("()=>window.ClawTown.game.showScreen('myroom')")
        p.wait_for_timeout(900)
        p.evaluate("""()=>{
          const e=document.getElementById('mrRoomIntro'); e.textContent='햇빛은 쨍쨍 대머리는 반짝'; e.hidden=false;
          const b=document.getElementById('mailBadge'); b.textContent='3'; b.hidden=false;
          const ol=document.getElementById('mrOwnLikes'); if(ol){ ol.textContent='❤ 내 방이 받은 좋아요 3개'; ol.hidden=false; }
          const gb=document.getElementById('gardenBadge'); if(gb){ gb.textContent='2'; gb.hidden=false; }
          const nm=document.querySelector('#screen-myroom .room-name h1'); if(nm) nm.textContent='햇빛';
        }""")
        p.wait_for_timeout(700)
        r = p.evaluate(MEASURE)
        r['shot'] = os.path.join(OUT, label + '_v2.png')
        p.screenshot(path=r['shot'])
        p.locator('.mr-garden-entry').screenshot(path=os.path.join(OUT, label + '_garden_entry.png'))
        print('MEASURE', label, json.dumps(r, ensure_ascii=False, indent=1))
        # 소개 없는 상태
        p.evaluate("()=>{document.getElementById('mrRoomIntro').hidden=true;}")
        p.wait_for_timeout(400)
        r2 = p.evaluate(MEASURE)
        p.screenshot(path=os.path.join(OUT, label + '_v2_nointro.png'))
        print('NOINTRO', label, json.dumps({k: r2[k] for k in ['eye','gapEyeName','overlapEyeName','overlapGardenDock','overlapGardenQuick']}, ensure_ascii=False))
        print('ERRORS', label, json.dumps(errors, ensure_ascii=False), json.dumps(bad, ensure_ascii=False))
        c.close()
    b.close()
