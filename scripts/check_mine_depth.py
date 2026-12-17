"""새싹 광산 — 깊이감(지나온 윗줄 어둡게 · 랜턴 · 깊이별 바위 톤) 검수 (390×844)

usage: python3 scripts/check_mine_depth.py [--live]
  --live : https://haetsalgalpi.github.io/claw-town/ 를 연다 (기본은 로컬 서버)

보는 것
  1) 지나온 윗줄(j < y)은 .sealed.passed + data-above(1~3) + 지나온 층 라벨 + 클릭 불가,
     남은 돌 그림은 DOM 에 있되 어둡게(밝기·채도·투명도) 가라앉고 비용 숫자는 숨는다.
  2) 그 줄의 실제 픽셀 밝기가 바로 아래 미개척 줄보다 확실히 어둡다.
  3) 내가 선 줄 주변은 랜턴 빛으로 조금 밝다(랜턴을 끄면 어두워진다).
  4) 깊이 구간(data-band 0~3)과 --mn-deep 이 깊이에 따라 바뀌고, 흙·돌·암석 그림 톤이
     구간마다 달라진다(보석·상자 그림은 그대로).
  5) 390×844 에서 보드가 잘리지 않고, 콘솔·페이지 오류가 없다.
"""
import io
import json
import os
import sys
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = '--live' in sys.argv
OUT = os.path.join(ROOT, 'screenshots/mine_depth', 'check_live' if LIVE else 'check')
os.makedirs(OUT, exist_ok=True)

DOLLS = ['baby_seal', 'bath_capybara', 'alpaca_baby', 'acorn_squirrel', 'abyssinian']
errors = []
checks = []


def utf8(s):
    return s or ''


def check(name, ok, detail=None):
    checks.append((name, bool(ok), detail))
    print(('PASS ' if ok else 'FAIL ') + name +
          ('' if ok else ' :: ' + json.dumps(detail, ensure_ascii=False)[:600]))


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
  S.trail = {}; for(let j = 0; j <= arg.y; j++) S.trail[j] = 3;
  S.energy = 24; S.cap = 40; S.loot = 6; S.rare = 1;
  S.gate = Math.max(25, Math.ceil((arg.y + 1) / 25) * 25);
  S.record = Math.max(S.record, arg.y);
  MineScreen.draw('');
  return true;
}"""

INSPECT = """(arg) => {
  const S = MineScreen.state;
  const cells = [...document.querySelectorAll('#mnBoard .mn-cell')];
  const byRow = {};
  cells.forEach(c => {
    const j = +c.getAttribute('data-j');
    (byRow[j] = byRow[j] || []).push(c);
  });
  const above = (byRow[arg.y - 1] || [])[0];
  const above2 = (byRow[arg.y - 2] || [])[0];
  const here = (byRow[arg.y] || []).find(c => c.classList.contains('here'));
  const below = (byRow[arg.y + 1] || [])[0];
  const info = (c) => {
    if(!c) return null;
    const img = c.querySelector('.mn-tile');
    const cost = c.querySelector('i');
    const cs = img ? getComputedStyle(img) : null;
    return {
      cls: c.className, above: c.getAttribute('data-above'), t: c.getAttribute('data-t'),
      disabled: !!c.disabled, label: c.getAttribute('aria-label'),
      hasTile: !!img, src: img ? img.getAttribute('src') : null,
      filter: cs ? cs.filter : null, opacity: cs ? cs.opacity : null,
      costShown: cost ? getComputedStyle(cost).display !== 'none' : false
    };
  };
  const board = document.getElementById('mnBoard');
  const wrap = document.querySelector('.mn-board-wrap');
  const br = board.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
  const lastRow = (byRow[arg.y + 7] || [])[0];
  return {
    y: S.y,
    band: document.getElementById('screen-mine').dataset.band,
    deep: getComputedStyle(document.getElementById('screen-mine')).getPropertyValue('--mn-deep').trim(),
    boardTint: getComputedStyle(board, '::after').opacity,
    boardCls: board.className,
    above: info(above), above2: info(above2), here: info(here), below: info(below),
    belowFilter: below ? getComputedStyle(below).filter : null,
    hereFilter: here ? getComputedStyle(here).filter : null,
    belowT: below ? below.getAttribute('data-t') : null,
    rows: Object.keys(byRow).sort((a, b) => a - b).map(Number),
    boardRect: {x:+br.x.toFixed(1), y:+br.y.toFixed(1), w:+br.width.toFixed(1), h:+br.height.toFixed(1)},
    wrapRect: {x:+wr.x.toFixed(1), y:+wr.y.toFixed(1), w:+wr.width.toFixed(1), h:+wr.height.toFixed(1)},
    lastRowBottom: lastRow ? +lastRow.getBoundingClientRect().bottom.toFixed(1) : null,
    boardBottom: +br.bottom.toFixed(1),
    vp: {w: innerWidth, h: innerHeight},
    lantern: (() => {
      const l = document.querySelector('.mn-lantern');
      const r = l ? l.getBoundingClientRect() : null;
      const h = here ? here.getBoundingClientRect() : null;
      return r ? {x:+r.x.toFixed(1), y:+r.y.toFixed(1), w:+r.width.toFixed(1), h:+r.height.toFixed(1),
        cx:+(r.x + r.width / 2).toFixed(1), cy:+(r.y + r.height / 2).toFixed(1),
        blend: getComputedStyle(l).mixBlendMode, hereCx: h ? +(h.x + h.width / 2).toFixed(1) : null,
        hereCy: h ? +(h.y + h.height / 2).toFixed(1) : null} : null;
    })()
  };
}"""


def mean_lum(page, selector):
    """그 칸들의 평균 밝기(0~255) — 그림이 어둡게 가라앉았는지 픽셀로 본다"""
    els = page.query_selector_all(selector)
    vals = []
    for el in els:
        try:
            shot = Image.open(io.BytesIO(el.screenshot())).convert('L')
        except Exception:
            continue
        px = list(shot.getdata())
        vals.append(sum(px) / len(px))
    return sum(vals) / len(vals) if vals else None


def cell_rgb(page, selector):
    """칸 하나의 가운데 40% 평균 RGB — 소재(흔·돌·바위) 색이 살아 있는지 본다"""
    el = page.query_selector(selector)
    if not el:
        return None
    im = Image.open(io.BytesIO(el.screenshot())).convert('RGB')
    w, h = im.size
    box = im.crop((int(w * .3), int(h * .3), int(w * .7), int(h * .7)))
    px = list(box.getdata())
    n = len(px)
    return tuple(round(sum(p[k] for p in px) / n) for k in range(3))


console = []
page_errors = []
failed = []

with sync_playwright() as pw:
    b = pw.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    page = ctx.new_page()
    page.on('console', lambda m: console.append(m.text) if m.type == 'error' else None)
    page.on('pageerror', lambda e: page_errors.append(str(e)))
    page.on('requestfailed', lambda r: failed.append(r.url))
    page.goto(BASE, wait_until='load')
    page.evaluate(SEED)
    page.reload(wait_until='load')
    page.wait_for_timeout(700)
    page.evaluate(CLEAR)
    page.evaluate("() => { ClawTown.game.showScreen('mine'); }")
    page.wait_for_timeout(600)
    page.evaluate(CLEAR)
    page.evaluate("() => { MineScreen.ui.party = %s; MineScreen.begin(true); }" % json.dumps(DOLLS[:3]))
    page.wait_for_timeout(400)
    page.evaluate(CLEAR)

    # ---------- 45m — 지나온 두 줄 · 랜턴 · 보드 밝기 ----------
    page.evaluate(GOTO, {'y': 45})
    page.wait_for_timeout(400)
    page.evaluate(CLEAR)
    m = page.evaluate(INSPECT, {'y': 45})
    page.screenshot(path=os.path.join(OUT, 'depth_045.png'))
    print('INFO45', json.dumps(m, ensure_ascii=False)[:1400])

    check('rows_start_at_y-2', m['rows'][0] == 43 and len(m['rows']) == 8, m['rows'])
    a1, a2 = m['above'], m['above2']
    check('passed_row1_class', a1 and 'sealed' in a1['cls'] and 'passed' in a1['cls'], a1)
    check('passed_row1_above_attr', a1 and a1['above'] == '1', a1 and a1['above'])
    check('passed_row2_above_attr', a2 and a2['above'] == '2', a2 and a2['above'])
    check('passed_rows_disabled', a1 and a1['disabled'] and a2 and a2['disabled'], (a1 and a1['disabled'], a2 and a2['disabled']))
    check('passed_rows_label', a1 and a1['label'] == '지나온 층' and a2['label'] == '지나온 층', (a1 and a1['label'], a2 and a2['label']))
    # 남은 돌 그림은 남아 있되 어둡게
    tiles = [x for x in (a1, a2) if x and x['hasTile']]
    check('passed_keeps_tile_art', len(tiles) >= 1, [x['src'] for x in tiles])
    check('passed_tile_dimmed',
          all(x['filter'] and 'brightness' in x['filter'] and 'saturate' in x['filter'] for x in tiles)
          and all(float(x['opacity']) <= 1 for x in tiles),
          [(x['filter'], x['opacity']) for x in tiles])
    check('passed_cost_hidden', not any(x['costShown'] for x in tiles if x), [x['costShown'] for x in tiles])
    # 위층은 더 짙게 — 돌 그림이 있는 칸끼리 계산된 필터를 비교한다
    def _b(v):
        try:
            return float(v.split('brightness(')[1].split(')')[0])
        except Exception:
            return None

    b1 = page.evaluate("""() => {
      const c = [...document.querySelectorAll('#mnBoard .mn-cell[data-above=\"1\"]')].find(x => x.querySelector('.mn-tile'));
      return c ? getComputedStyle(c.querySelector('.mn-tile')).filter : null;
    }""")
    b2 = page.evaluate("""() => {
      const c = [...document.querySelectorAll('#mnBoard .mn-cell[data-above=\"2\"]')].find(x => x.querySelector('.mn-tile'));
      return c ? getComputedStyle(c.querySelector('.mn-tile')).filter : null;
    }""")
    check('higher_row_darker', _b(b1) and _b(b2) and _b(b2) < _b(b1), {'above1': b1, 'above2': b2})

    # 실제 픽셀 밝기 — 지나온 줄 < 아래 미개척 줄
    lum_above = mean_lum(page, '#mnBoard .mn-cell[data-above="1"]')
    lum_above2 = mean_lum(page, '#mnBoard .mn-cell[data-above="2"]')
    lum_below = mean_lum(page, '#mnBoard .mn-cell[data-j="46"]')
    check('pixel_above_darker', lum_above and lum_below and lum_above < lum_below * 0.7,
          {'above1': round(lum_above or -1, 1), 'below': round(lum_below or -1, 1)})
    check('pixel_above2_darker_still', lum_above2 and lum_above and lum_above2 < lum_above,
          {'above2': round(lum_above2 or -1, 1), 'above1': round(lum_above or -1, 1)})

    # 랜턴 — 위치가 내 칸 중심과 맞고, 켜면 그 칸이 밝아진다
    lan = m['lantern']
    check('lantern_present', bool(lan), lan)
    check('lantern_centered_on_here',
          lan and lan['hereCx'] and abs(lan['cx'] - lan['hereCx']) < 6 and abs(lan['cy'] - lan['hereCy']) < lan['h'] / 3,
          lan)
    check('lantern_screen_blend', lan and lan['blend'] == 'screen', lan and lan['blend'])
    here_box = page.query_selector('#mnBoard .mn-cell.here')
    lum_on = Image.open(io.BytesIO(here_box.screenshot())).convert('L')
    lum_on = sum(lum_on.getdata()) / (lum_on.width * lum_on.height)
    block_lum_on = mean_lum(page, '#mnBoard .mn-cell[data-j="46"]')
    page.evaluate("() => { document.querySelector('.mn-lantern').style.display = 'none'; }")
    page.wait_for_timeout(150)
    block_lum_off = mean_lum(page, '#mnBoard .mn-cell[data-j="46"]')
    page.evaluate("() => { document.querySelector('.mn-lantern').style.display = ''; }")
    page.wait_for_timeout(150)
    check('lantern_lights_near_row', block_lum_on and block_lum_off and block_lum_on > block_lum_off + 0.5,
          {'on': round(block_lum_on or -1, 1), 'off': round(block_lum_off or -1, 1), 'here': round(lum_on, 1)})

    # ---------- 보드가 잘리지 않는지 ----------
    check('board_inside_wrap', m['boardRect']['y'] >= m['wrapRect']['y'] - 1 and
          m['boardBottom'] <= m['wrapRect']['y'] + m['wrapRect']['h'] + 1,
          (m['boardRect'], m['wrapRect'], m['boardBottom']))
    last_bottom = page.evaluate("""() => {
      const cells = [...document.querySelectorAll('#mnBoard .mn-cell')];
      const j = Math.max(...cells.map(c => +c.getAttribute('data-j')));
      const row = cells.filter(c => +c.getAttribute('data-j') === j);
      return row.length ? +row[0].getBoundingClientRect().bottom.toFixed(1) : null;
    }""")
    board_bottom = page.evaluate("() => +document.getElementById('mnBoard').getBoundingClientRect().bottom.toFixed(1)")
    check('last_row_visible', last_bottom is not None and last_bottom <= board_bottom,
          {'lastRowBottom': last_bottom, 'boardBottom': board_bottom})

    # ---------- 깊이 구간 ----------
    bands = {}
    for y, want in [(0, '0'), (29, '0'), (30, '1'), (45, '1'), (79, '1'), (80, '2'), (85, '2'),
                    (149, '2'), (150, '3'), (160, '3'), (240, '3')]:
        page.evaluate(GOTO, {'y': y})
        page.wait_for_timeout(180)
        st = page.evaluate(INSPECT, {'y': y})
        bands[y] = st
        if y in (0, 45, 85, 160, 240):
            page.screenshot(path=os.path.join(OUT, 'depth_%03d.png' % y))
        check('band_%dm' % y, st['band'] == want, {'band': st['band'], 'want': want})

    deeps = [float(bands[y]['deep']) for y in (0, 45, 85, 160, 240)]
    check('deep_var_grows', deeps == sorted(deeps) and deeps[0] == 0, deeps)
    tints = [float(bands[y]['boardTint']) for y in (45, 85, 160, 240)]
    check('board_tint_grows', tints == sorted(tints) and tints[-1] > tints[0], tints)

    # 흙·돌·암석 그림만 구간별 톤이 바뀐다
    rock_filters = {}
    for y in (0, 45, 85, 160):
        page.evaluate(GOTO, {'y': y})
        page.wait_for_timeout(150)
        rock_filters[y] = page.evaluate("""() => {
          const out = {};
          document.querySelectorAll('#mnBoard .mn-cell').forEach(c => {
            const t = c.getAttribute('data-t');
            const img = c.querySelector('.mn-tile');
            if(img && !c.classList.contains('sealed') && !out[t]) out[t] = getComputedStyle(img).filter;
          });
          return out;
        }""")
    check('band0_rock_untinted', rock_filters[0].get('0') in (None, 'none') or 'hue-rotate' not in rock_filters[0].get('0', 'none'),
          rock_filters[0])
    check('band1_rock_muted', 'saturate' in (rock_filters[45].get('0') or ''), rock_filters[45].get('0'))

    def _num(v, fn):
        try:
            return float(v.split(fn + '(')[1].split(')')[0])
        except Exception:
            return None

    # 깊은 층에서도 돌 그림은 거의 원래대로 — 과한 탈색·파란 필터 없음
    for y in (85, 160):
        f = rock_filters[y].get('0') or ''
        check('band_rock_kept_%dm' % y,
              'hue-rotate' not in f and 'sepia' not in f
              and (_num(f, 'brightness') or 0) >= .93 and (_num(f, 'saturate') or 0) >= .85,
              f)
    check('band_changes_by_depth',
          rock_filters[85].get('0') != rock_filters[45].get('0') != rock_filters[160].get('0'),
          {k: rock_filters[k].get('0') for k in rock_filters})
    # 보석·상자는 원래 색 (톤 필터 없음)
    gem_filters = {t: f for t, f in rock_filters[85].items() if t not in ('0', '1', '2')}
    check('gems_untinted', all('hue-rotate' not in f for f in gem_filters.values()), gem_filters)

    # ---------- 이번 개선 4가지 ----------
    # (1) 지나온 칸 실루엣 통일 — 빈 칸에만 남던 무너짐/같라짐 결이 없고, 빈 칸 밝기가 돌 칸과 같은 대에 있다
    page.evaluate(GOTO, {'y': 45})
    page.wait_for_timeout(250)
    laid = page.evaluate("""() => document.querySelectorAll('#mnBoard .mn-cell.sealed').length""")
    rubble = page.evaluate("""() => {
      const c = document.querySelector('#mnBoard .mn-cell.sealed');
      if(!c) return null;
      const b = getComputedStyle(c, '::before');
      const cs = getComputedStyle(c);
      return {before: b.content, beforeBg: b.backgroundImage.slice(0, 40), bg: cs.backgroundImage.slice(0, 40)};
    }""")
    check('passed_no_rubble_overlay',
          rubble and rubble['before'] in ('none', 'normal') and 'url(' not in utf8(rubble['bg']),
          rubble)
    lum_dug = lum_stone = None
    dug_row = None
    for yy in (45, 70, 120, 15):
        page.evaluate(GOTO, {'y': yy})
        page.wait_for_timeout(200)
        dug_row = page.evaluate("""() => {
          const c = document.querySelector('#mnBoard .mn-cell.sealed[data-above="1"][data-t="6"]')
            || document.querySelector('#mnBoard .mn-cell.sealed[data-t="6"]');
          return c ? c.getAttribute('data-j') : null;
        }""")
        if dug_row is None:
            continue
        dug_sel = '#mnBoard .mn-cell.sealed[data-j="%s"][data-t="6"]' % dug_row
        lum_dug = mean_lum(page, dug_sel)
        lum_stone = mean_lum(page, '#mnBoard .mn-cell.sealed[data-j="%s"][data-t="0"], '
                                  '#mnBoard .mn-cell.sealed[data-j="%s"][data-t="1"], '
                                  '#mnBoard .mn-cell.sealed[data-j="%s"][data-t="2"]' % (dug_row, dug_row, dug_row))
        if lum_dug is not None and lum_stone is not None:
            break
    # 같은 줄의 돌 실루엣과 같은 명암대인지 — 아주 어두운 값에서는 몇 레벨 차이는 눈에 보이지 않으므로 절대 여유도 둔다
    check('passed_dug_matches_stone_tone',
          lum_dug is not None and lum_stone is not None
          and abs(lum_dug - lum_stone) <= max(10, lum_stone * .45),
          {'dug_row': dug_row, 'dug': round(lum_dug or -1, 1), 'stone': round(lum_stone or -1, 1)})

    # (2) 바깥 배경도 깊이에 맞춰 어두워진다 (.mn-cave) + 헤더·버튼 가독성 유지(배경 위에 깔리지 않음)
    cave = {}
    for y in (0, 45, 120, 210):
        page.evaluate(GOTO, {'y': y})
        page.wait_for_timeout(520)   # .mn-cave 의 opacity transition(.3s)이 끝난 뒤에 읽는다
        cave[y] = page.evaluate("""() => {
          const el = document.querySelector('#screen-mine .mn-cave');
          if(!el) return null;
          const cs = getComputedStyle(el);
          const head = document.querySelector('#screen-mine .mn-head h2');
          const r = head.getBoundingClientRect();
          const top = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          const team = document.querySelector('#mnTeam .mn-member');
          const tr = team ? team.getBoundingClientRect() : null;
          const topTeam = tr ? document.elementFromPoint(tr.x + tr.width / 2, tr.y + tr.height / 2) : null;
          return {
            opacity: +cs.opacity,
            sceneZ: getComputedStyle(document.querySelector('#screen-mine .mn-scene')).zIndex,
            headOnTop: !!(top && head.contains(top)),
            teamOnTop: !!(topTeam && team.contains(topTeam))
          };
        }""")
    ops = [cave[y]['opacity'] for y in (0, 45, 120, 210)]
    check('cave_off_at_surface', cave[0] and cave[0]['opacity'] < .05, cave[0])
    check('cave_darkens_with_depth', ops == sorted(ops) and cave[210]['opacity'] >= .6, ops)
    check('cave_behind_ui', all(c and c['headOnTop'] and c['teamOnTop'] for c in cave.values() if c), cave)

    # (3) 210m 에서도 흔·돌·바위 색이 살아 있다 — 흔은 따뜻하고(R-B 큼), 바위는 푸른 기가 남는다
    page.evaluate(GOTO, {'y': 210})
    page.wait_for_timeout(300)

    def pick_cell(t):
        """랜턴(내 줄 주변)에서 벗어난 3줄 아래 칸 하나 — 소재 본색을 재려고"""
        sel = page.evaluate("""(t) => {
          const S = MineScreen.state;
          const all = [...document.querySelectorAll('#mnBoard .mn-cell')]
            .filter(c => c.getAttribute('data-t') === t && !c.classList.contains('sealed')
              && !c.classList.contains('near') && !c.classList.contains('here')
              && c.querySelector('.mn-tile'));
          if(!all.length) return null;
          // 랜턴이 닿지 않는 3줄 아래를 먼저, 없으면 그 아래 아무 칸
          const far = all.filter(c => +c.getAttribute('data-j') >= S.y + 3);
          const deep2 = all.filter(c => +c.getAttribute('data-j') >= S.y + 2);
          const c = far[0] || deep2[0] || all[all.length - 1];
          return '#mnBoard .mn-cell[data-j="' + c.getAttribute('data-j') + '"][data-i="' + c.getAttribute('data-i') + '"]';
        }""", t)
        return cell_rgb(page, sel) if sel else None

    dirt = pick_cell('0')
    stone = pick_cell('1')
    rock = pick_cell('2')

    def _dist(a, b):
        return round(sum((a[k] - b[k]) ** 2 for k in range(3)) ** .5, 1)

    check('deep_materials_distinct',
          dirt and stone and rock and (dirt[0] - dirt[2]) >= 40
          and _dist(dirt, stone) >= 25 and _dist(dirt, rock) >= 25 and _dist(stone, rock) >= 18,
          {'dirt': dirt, 'stone': stone, 'rock': rock})
    deep_num = page.evaluate("""() => {
      const c = document.querySelector('#mnBoard .mn-cell[data-t="2"]:not(.sealed) i');
      if(!c) return null;
      const cs = getComputedStyle(c);
      return {display: cs.display, color: cs.color, font: cs.fontSize, visible: c.getBoundingClientRect().height > 4};
    }""")
    check('deep_numbers_readable', deep_num and deep_num['display'] not in ('none',) and deep_num['visible'], deep_num)

    # (4) 내 줄에서 아래로 갈수록 부드럽게 어두워진다
    page.evaluate(GOTO, {'y': 70})
    page.wait_for_timeout(300)
    fall = page.evaluate("""() => {
      const f = document.querySelector('#mnBoard .mn-fall');
      const b = document.getElementById('mnBoard');
      return f ? {here: b.style.getPropertyValue('--mn-here'), z: getComputedStyle(f).zIndex,
        bg: getComputedStyle(f).backgroundImage.slice(0, 80)} : null;
    }""")
    check('falloff_gradient_present', fall and fall['here'] and 'gradient' in utf8(fall['bg']), fall)
    row_lums = []
    for j in range(71, 76):
        row_lums.append(mean_lum(page, '#mnBoard .mn-cell[data-j="%d"]' % j))
    vals = [x for x in row_lums if x is not None]
    check('below_gets_darker_downward',
          len(vals) == 5 and all(vals[i] >= vals[i + 1] - 1.5 for i in range(len(vals) - 1))
          and vals[-1] <= vals[0] * .8,
          [round(v, 1) for v in vals])

    # ---------- 콘솔 · 요청 ----------
    bad_req = [u for u in failed if '/index.html' not in u and 'supabase.co' not in u]
    check('no_console_errors', not console, console[:4])
    check('no_page_errors', not page_errors, page_errors[:4])
    check('no_failed_requests', not bad_req, bad_req[:4])
    b.close()

if srv:
    srv.shutdown()

fails = [c for c in checks if not c[1]]
print('\n==== SUMMARY %d/%d ====' % (len(checks) - len(fails), len(checks)))
for name, ok, detail in fails:
    print('FAIL', name, json.dumps(detail, ensure_ascii=False)[:300] if detail else '')
sys.exit(1 if fails else 0)
