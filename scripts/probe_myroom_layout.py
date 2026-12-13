"""마이룸 무대 안 요소들의 실제 위치를 재서 정원 아이콘·눈 버튼 자리를 잡는다."""
import os, json, threading, sys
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

PROBE = """() => {
  const box = el => { if(!el) return null; const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), r:+r.right.toFixed(1), b:+r.bottom.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; };
  const out = {};
  const app = box(document.getElementById('app'));
  const stage = document.querySelector('#screen-myroom .mr-stage');
  out.app = app; out.stage = box(stage); out.stageWrap = box(document.querySelector('#screen-myroom .mr-stage-wrap'));
  out.roomName = box(document.querySelector('#screen-myroom .room-name'));
  out.intro = box(document.getElementById('mrRoomIntro'));
  out.quick = box(document.querySelector('#screen-myroom .quick-menu'));
  out.dock = box(document.querySelector('.game-dock'));
  out.eye = box(document.getElementById('viewRoom'));
  out.kids = [];
  if (stage) [...stage.children].forEach((c, i) => out.kids.push({i, cls: c.className, tag: c.tagName, ...box(c)}));
  out.screenKids = [];
  [...document.getElementById('screen-myroom').children].forEach((c,i)=>out.screenKids.push({i, cls:c.className, ...box(c)}));
  out.vp = {w: innerWidth, h: innerHeight};
  return out;
}"""

with sync_playwright() as pw:
    b = pw.chromium.launch()
    for label, vp in [('390x844', {'width': 390, 'height': 844}), ('390x700', {'width': 390, 'height': 700})]:
        c = b.new_context(viewport=vp, is_mobile=True, device_scale_factor=2, locale='ko-KR', timezone_id='Asia/Seoul')
        p = c.new_page()
        p.goto(BASE, wait_until='networkidle')
        p.wait_for_timeout(1200)
        p.evaluate("""()=>{const m=document.getElementById('dailyBannerModal'); if(m&&!m.classList.contains('hidden')){const c=document.getElementById('dailyBannerClose'); if(c)c.click();}}""")
        p.wait_for_timeout(300)
        p.evaluate("()=>window.ClawTown.game.showScreen('myroom')")
        p.wait_for_timeout(1200)
        p.screenshot(path=os.path.join(OUT, label + '_plain.png'))
        print(label, json.dumps(p.evaluate(PROBE), ensure_ascii=False, indent=1))
        c.close()
    b.close()
