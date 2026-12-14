"""라이브(GitHub Pages) 검수 — 마이룸 390x844 / 390x700, 정원 화면"""
import os, json, time
from playwright.sync_api import sync_playwright

OUT = '/workspace/repos/claw-town/screenshots/garden_entry/live'
os.makedirs(OUT, exist_ok=True)
BASE = 'https://haetsalgalpi.github.io/claw-town/'

MEASURE = """() => {
  const box = el => { if(!el) return null; const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), r:+r.right.toFixed(1), b:+r.bottom.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; };
  const area = (a,b) => { if(!a||!b) return 0; const w=Math.min(a.r,b.r)-Math.max(a.x,b.x), h=Math.min(a.b,b.b)-Math.max(a.y,b.y); return (w>0&&h>0)? +(w*h).toFixed(1):0; };
  const eye = box(document.getElementById('viewRoom'));
  const garden = box(document.querySelector('.mr-garden-entry'));
  const name = box(document.querySelector('#screen-myroom .room-name'));
  const introEl = document.getElementById('mrRoomIntro');
  const intro = (introEl && !introEl.hidden) ? box(introEl) : null;
  const quick = box(document.querySelector('#screen-myroom .quick-menu'));
  const dock = box(document.querySelector('.game-dock'));
  const cards = [...document.querySelectorAll('.quick-menu button')].map(b => ({label:b.textContent.trim(), ...box(b)}));
  const clock = null;
  const gimg = document.querySelector('.mr-garden-entry img');
  return {vp:{w:innerWidth,h:innerHeight}, eye, garden, name, intro, quick, dock, cards,
    gapEyeIntro: (eye&&intro)? +(eye.y-intro.b).toFixed(1):null,
    gapEyeName: (eye&&name)? +(eye.y-name.b).toFixed(1):null,
    overlapEyeIntro: area(eye,intro), overlapEyeName: area(eye,name), overlapEyeQuick: area(eye,quick),
    overlapGardenQuick: area(garden,quick), overlapGardenDock: area(garden,dock), overlapGardenEye: area(garden,eye),
    gardenImg: gimg?{src:gimg.currentSrc.split('/').slice(-3).join('/'), ...box(gimg), natural:[gimg.naturalWidth,gimg.naturalHeight], complete:gimg.complete}:null};
}"""

GD = """() => {
  const box = el => { if(!el) return null; const r = el.getBoundingClientRect();
    return {x:+r.x.toFixed(1), y:+r.y.toFixed(1), r:+r.right.toFixed(1), b:+r.bottom.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1)}; };
  const btn = document.getElementById('gdDexBtn'); const img = btn.querySelector('img');
  const acts = box(document.querySelector('.gd-acts')), grid = box(document.getElementById('gdGrid'));
  const d = document.getElementById('gdDexSheet'); const himg = d ? d.querySelector('header img') : null;
  return {acts, grid, gap: (acts&&grid)? +(acts.y-grid.b).toFixed(1):null,
    dexBtn: box(btn), dexIcon: img?{src:img.currentSrc.split('/').slice(-1)[0], ...box(img), natural:[img.naturalWidth,img.naturalHeight], complete:img.complete}:null,
    sheetHdrImg: himg?{...box(himg), natural:[himg.naturalWidth,himg.naturalHeight], complete:himg.complete}:null,
    sheetTitle: d?d.querySelector('h2').textContent.trim():null};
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
        p.on('response', lambda r: bad.append(f'{r.status} {r.url.split("/")[-1]}') if r.status >= 400 else None)
        p.goto(BASE, wait_until='networkidle')
        p.wait_for_timeout(1500)
        p.evaluate("""()=>{const m=document.getElementById('dailyBannerModal'); if(m&&!m.classList.contains('hidden')){const c=document.getElementById('dailyBannerClose'); if(c)c.click();}}""")
        p.wait_for_timeout(300)
        p.evaluate("()=>window.ClawTown.game.showScreen('myroom')")
        p.wait_for_timeout(1000)
        p.evaluate("""()=>{
          const e=document.getElementById('mrRoomIntro'); e.textContent='햇빛은 쨍쨍 대머리는 반짝'; e.hidden=false;
          const b=document.getElementById('mailBadge'); b.textContent='3'; b.hidden=false;
          const gb=document.getElementById('gardenBadge'); if(gb){ gb.textContent='2'; gb.hidden=false; }
          const nm=document.querySelector('#screen-myroom .room-name h1'); if(nm) nm.textContent='햇빛';
          const ol=document.getElementById('mrOwnLikes'); if(ol){ ol.textContent='❤ 내 방이 받은 좋아요 3개'; ol.hidden=false; }
        }""")
        p.wait_for_timeout(800)
        r = p.evaluate(MEASURE)
        r['shot'] = os.path.join(OUT, label + '_live_myroom.png')
        p.screenshot(path=r['shot'])
        print('MYROOM', label, json.dumps(r, ensure_ascii=False))
        p.evaluate("()=>window.ClawTown.game.showScreen('garden')")
        p.wait_for_timeout(1600)
        g = p.evaluate(GD)
        g['shot'] = os.path.join(OUT, label + '_live_garden.png')
        p.screenshot(path=g['shot'])
        p.click('#gdDexBtn'); p.wait_for_timeout(700)
        g2 = p.evaluate(GD)
        p.screenshot(path=os.path.join(OUT, label + '_live_dexsheet.png'))
        print('GARDEN', label, json.dumps({**g, 'sheet': {k: g2[k] for k in ['sheetHdrImg','sheetTitle']}}, ensure_ascii=False))
        print('ERRORS', label, json.dumps(errors, ensure_ascii=False), json.dumps(bad, ensure_ascii=False))
        c.close()
    b.close()
