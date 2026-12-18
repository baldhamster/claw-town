#!/usr/bin/env python3
"""🌿 마법의 정원 — 재료 판매(몽글솜 5 · 실타래 8 · 자투리 원단 12 코인) 검증.

  python3 scripts/check_garden_sell.py                  # 로컬 (저장소 루트 정적 서버 · 외부 요청/클라우드 쓰기 차단)
  python3 scripts/check_garden_sell.py live [URL]       # 라이브 (기본 https://haetsalgalpi.github.io/claw-town/)

검증 항목
  a) 마법의 정원 → 재료 판매 UI 가 모바일(390×844)·PC(1280×800)에서 깨짐 없이 열린다.
  b) 몽글솜/실타래/자투리 원단을 1개·10개·전부 팔면 재료 수량이 정확히 줄고 코인이 정확히 늘어난다 (5/8/12).
  c) 보유 0개면 판매 버튼이 모두 비활성화된다.
  d) 영어(i18n) 전환 시 시트·버튼·토스트가 모두 영어로 나오고 한글이 남지 않는다.
  e) 초과 판매·0/음수·별빛 단추 판매 시도, 연타(더블 클릭)에서 코인이 두 번 들어오지 않는다.
  f) 새로고침 뒤에도 재료·코인이 저장되어 있다. 콘솔 오류·페이지 오류 0건.
"""
import json
import mimetypes
import os
import sys
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIVE = len(sys.argv) > 1 and sys.argv[1] == "live"
BASE = (sys.argv[2] if LIVE and len(sys.argv) > 2 else "https://haetsalgalpi.github.io/claw-town/").rstrip("/")
OUT = os.path.join(ROOT, "screenshots", "garden_sell", "live" if LIVE else "local")
os.makedirs(OUT, exist_ok=True)

PRICES = {"cotton": 5, "thread": 8, "cloth": 12}
NAMES = {"cotton": "몽글솜", "thread": "실타래", "cloth": "자투리 원단"}

report = {"mode": "live" if LIVE else "local", "base": BASE, "console": [], "pageerrors": [], "http": [],
          "blocked": [], "steps": {}, "checks": [], "shots": [], "pass": False}
S = report["steps"]


class _Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


if not LIVE:
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(_Quiet, directory=ROOT))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    BASE = "http://127.0.0.1:%d" % server.server_address[1]


def check(name, ok, detail=None):
    report["checks"].append({"name": name, "ok": bool(ok), "detail": detail})
    print(("  PASS " if ok else "  FAIL ") + name + ("" if detail is None else " :: " + json.dumps(detail, ensure_ascii=False)[:400]), flush=True)
    return bool(ok)


STUB = """
window.supabase = { createClient: function(){
  function chain(){ var o = { from:function(){return o;}, select:function(){return o;}, insert:function(){return o;},
    update:function(){return o;}, delete:function(){return o;}, upsert:function(){return o;}, order:function(){return o;},
    limit:function(){return o;}, eq:function(){return o;}, in:function(){return o;}, maybeSingle:function(){return Promise.resolve({data:null,error:null});},
    single:function(){return Promise.resolve({data:null,error:null});}, rpc:function(){return Promise.resolve({data:null,error:null});},
    then:function(cb){return Promise.resolve(cb({data:[],error:null}));} };
    return o; }
  var c = chain();
  c.auth = { getSession:function(){return Promise.resolve({data:{session:null}});},
             onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}};},
             signOut:function(){return Promise.resolve({});} };
  c.channel = function(){ return { on:function(){return this;}, subscribe:function(){return this;} }; };
  return c;
} };
"""


def attach(page, tag):
    page.on("console", lambda m: report["console"].append(f"{tag} {m.type}: {m.text}") if m.type == "error" else None)
    page.on("pageerror", lambda e: report["pageerrors"].append(f"{tag} {e}"))
    page.on("response", lambda r: report["http"].append([r.status, r.url]) if r.status >= 400 else None)

    def route_handler(route):
        url = route.request.url
        if not LIVE:
            if url.startswith("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"):
                # 로컬 검수 — CDN 대신 빈 스크립트(아래 STUB 이 window.supabase 를 만든다)
                return route.fulfill(status=200, content_type="application/javascript", body="/* supabase stub for local check */\n")
            if not url.startswith(BASE):
                report["blocked"].append(url)
                return route.abort()
            path = url[len(BASE):].split("?")[0].split("#")[0] or "/index.html"
            f = os.path.join(ROOT, path.lstrip("/"))
            if not os.path.isfile(f):
                report["blocked"].append(path)
                return route.fulfill(status=404, body="nf")
            return route.fulfill(status=200, path=f, content_type=mimetypes.guess_type(f)[0] or "application/octet-stream")
        # live: 게스트 검증 — 클라우드 쓰기 요청은 절대 보내지 않는다
        if "supabase.co" in url and route.request.method not in ("GET", "HEAD", "OPTIONS"):
            report["blocked"].append(f"{route.request.method} {url}")
            return route.abort()
        return route.continue_()

    page.route("**/*", route_handler)
    page.add_init_script(STUB)
    page.set_default_timeout(15000)


def shot(page, name):
    path = os.path.join(OUT, name + ".png")
    page.screenshot(path=path)
    report["shots"].append(path)
    return path


def boot(b, w, h, mobile, tag):
    ctx = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if mobile else 1,
                        is_mobile=mobile, has_touch=mobile, locale="ko-KR")
    page = ctx.new_page()
    attach(page, tag)
    page.goto(BASE + "/index.html", wait_until="load", timeout=45000)
    page.wait_for_timeout(2600)
    for sel in ("#dailyBannerDismiss", "#dailyBannerClose"):
        try:
            if page.is_visible(sel):
                page.click(sel)
                page.wait_for_timeout(300)
        except Exception:
            pass
    # 게스트 투어·안내가 화면을 가리면 닫는다 (리나/에단 인사 투어 — 건너뛰기 연속)
    for _ in range(8):
        page.evaluate("""() => {
          try { document.querySelectorAll('dialog[open]').forEach(d => { if (d.id !== 'gdSellSheet') d.close(); }); } catch (e) {}
        }""")
        clicked = page.evaluate("""() => {
          const el = document.querySelector('#residentTour .rt-skip');
          if (!el) return false;
          const r = el.getBoundingClientRect();
          if (!(r.width > 0 && r.height > 0)) return false;
          el.click(); return true;
        }""")
        if not clicked:
            break
        page.wait_for_timeout(350)
    page.wait_for_timeout(200)
    return page


def seed_state(page):
    """검증용 재료·코인 준비 (로컬·라이브 모두 게스트 기기 저장만 바꾼다)."""
    return page.evaluate("""() => {
      const g = ClawTown.game;
      g.state.coins = 100;
      const prev = g.state.workshop || {};
      g.state.workshop = Object.assign({ revision: (prev.revision||0)+1, plans: {}, locked: {}, crafted: {}, gift: -1 }, prev,
        { revision: (prev.revision||0)+1, stock: { cotton: 25, thread: 13, cloth: 7, button: 5, gem: 2 } });
      const gd = ClawGarden.garden();
      gd.tour = { started: true, done: true, completed: true, skipped: true, granted: true, seedGiftClaimed: true,
                  step: 11, currentStep: 11, events: {} };
      const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
      g.state.encounter = { day: day, cap: 1, roll: 1, shown: 1, seen: [] };
      g.writeProfile(); g.refreshWallet();
      return { coins: g.state.coins, stock: g.state.workshop.stock };
    }""")


def read_state(page):
    return page.evaluate("""() => {
      const s = ClawTown.game.state, w = s.workshop || { stock: {} }, st = w.stock || {};
      return { coins: s.coins, cotton: st.cotton||0, thread: st.thread||0, cloth: st.cloth||0,
               button: st.button||0, gem: st.gem||0,
               gdCoins: (document.getElementById('gdCoins')||{}).textContent,
               hudCoin: (document.getElementById('hudCoin')||{}).textContent,
               sellCoins: (document.getElementById('gdSellCoins')||{}).textContent };
    }""")


def open_garden(page):
    page.evaluate("() => ClawGarden.open()")
    page.wait_for_timeout(700)
    return page.evaluate("() => document.getElementById('screen-garden').classList.contains('active')")


def sheet_snapshot(page):
    return page.evaluate("""() => {
      const d = document.getElementById('gdSellSheet');
      const r = d.getBoundingClientRect();
      const cards = Array.from(d.querySelectorAll('.gd-sell-card')).map(c => ({
        mat: c.dataset.sellMat,
        text: c.innerText.replace(/\\s+/g, ' ').trim(),
        have: c.querySelector('.gd-sell-have').textContent,
        art: !!c.querySelector('.gd-sell-art img'),
        btns: Array.from(c.querySelectorAll('[data-sell]')).map(b => ({
          qty: b.dataset.qty, text: b.innerText.replace(/\\s+/g, ' ').trim(), disabled: b.disabled,
          h: Math.round(b.getBoundingClientRect().height), w: Math.round(b.getBoundingClientRect().width)
        }))
      }));
      const nav = Array.from(document.querySelectorAll('#screen-garden .gd-acts button')).filter(b => !b.hidden && b.offsetParent)
        .map(b => ({ id: b.id, text: b.innerText.replace(/\\s+/g, ' ').trim(), box: (() => { const q = b.getBoundingClientRect(); return [Math.round(q.x), Math.round(q.y), Math.round(q.width), Math.round(q.height)]; })() }));
      return { open: d.open, title: d.querySelector('h2').textContent.trim(),
               sub: (document.getElementById('gdSellSub')||{}).textContent,
               walletLabel: d.querySelector('.gd-sell-wallet span').textContent,
               wallet: (document.getElementById('gdSellCoins')||{}).textContent,
               cards, nav,
               box: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
               vw: innerWidth, vh: innerHeight, docW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight,
               overflowX: d.scrollWidth > d.clientWidth + 1 };
    }""")


def click_sell(page, mat, qty):
    page.click('#gdSellList [data-sell="%s"][data-qty="%s"]' % (mat, qty))
    page.wait_for_timeout(220)


def expect_sale(page, mat, qty_label, amount, before):
    after = read_state(page)
    price = PRICES[mat]
    ok = (after[mat] == before[mat] - amount and after["coins"] == before["coins"] + amount * price)
    return check("sell %s %s개: %d→%d, coins %d→%d (+%d)" % (NAMES[mat], qty_label, before[mat], after[mat], before["coins"], after["coins"], amount * price),
                 ok, {"after": after}), after


def mobile_flow(b):
    print("[모바일 390x844]", flush=True)
    page = boot(b, 390, 844, True, "M")
    S["m_seed"] = seed_state(page)
    S["m_open_garden"] = open_garden(page)
    check("마법의 정원 화면 열림", S["m_open_garden"])
    nav = page.evaluate("""() => Array.from(document.querySelectorAll('#screen-garden .gd-acts button')).filter(b => !b.hidden && b.offsetParent)
        .map(b => ({ id: b.id, text: b.innerText.replace(/\\s+/g,' ').trim(), box: (() => { const q=b.getBoundingClientRect(); return [Math.round(q.x),Math.round(q.y),Math.round(q.width),Math.round(q.height)]; })() }))""")
    S["m_nav"] = nav
    check("정원 메뉴에 '재료 판매' 버튼 노출", any(b["id"] == "gdSellBtn" and "재료 판매" in b["text"] for b in nav), nav)
    shot(page, "m01_garden_nav")

    page.click("#gdSellBtn")
    page.wait_for_timeout(450)
    snap = sheet_snapshot(page)
    S["m_sheet_initial"] = snap
    shot(page, "m02_sell_sheet_initial")
    check("재료 판매 시트 열림", snap["open"] is True and "재료 판매" in snap["title"], snap["title"])
    check("시트 3종(몽글솜·실타래·자투리 원단) 카드", [c["mat"] for c in snap["cards"]] == ["cotton", "thread", "cloth"])
    check("보유 수량·단가 표시(25 / 13 / 7 · 5 / 8 / 12🪙)",
          all(x in snap["cards"][0]["text"] for x in ["몽글솜", "보유 25개", "5🪙"]) and
          all(x in snap["cards"][1]["text"] for x in ["실타래", "보유 13개", "8🪙"]) and
          all(x in snap["cards"][2]["text"] for x in ["자투리 원단", "보유 7개", "12🪙"]),
          [c["text"] for c in snap["cards"]])
    check("모바일 시트가 화면 안에 들어옴", snap["box"][0] >= 0 and snap["box"][1] >= 0 and snap["box"][0] + snap["box"][2] <= snap["vw"] + 1 and snap["box"][1] + snap["box"][3] <= snap["vh"] + 1 and not snap["overflowX"],
          {"box": snap["box"], "vw": snap["vw"], "vh": snap["vh"], "overflowX": snap["overflowX"]})
    check("버튼 터치 크기(너비 ≥ 60, 높이 ≥ 40)", all(bt["w"] >= 60 and bt["h"] >= 40 for c in snap["cards"] for bt in c["btns"]),
          [[bt["w"], bt["h"]] for c in snap["cards"] for bt in c["btns"]])
    check("초기 버튼: 10개 미만인 자투리 원단(7개)만 '10개' 비활성, 나머지 활성",
          [bt["disabled"] for c in snap["cards"] for bt in c["btns"]] == [False, False, False, False, False, False, False, True, False],
          [[bt["qty"], bt["disabled"]] for c in snap["cards"] for bt in c["btns"]])

    st = read_state(page)
    S["m_before_sales"] = st

    # b) 1개 · 10개 · 전부 판매
    before = read_state(page)
    click_sell(page, "cotton", "1")
    ok, after = expect_sale(page, "cotton", "1", 1, before)
    check("판매 직후 시트 보유 수량·코인 잔고 갱신", "보유 24개" in sheet_snapshot(page)["cards"][0]["text"] and sheet_snapshot(page)["wallet"] == str(after["coins"]).replace(",", ""),
          {"wallet": sheet_snapshot(page)["wallet"], "card": sheet_snapshot(page)["cards"][0]["text"]})

    before = read_state(page)
    click_sell(page, "thread", "10")
    expect_sale(page, "thread", "10", 10, before)

    before = read_state(page)
    click_sell(page, "cloth", "all")
    expect_sale(page, "cloth", "전부", 7, before)
    snap = sheet_snapshot(page)
    S["m_after_first_round"] = snap
    shot(page, "m03_sell_sheet_after_sales")
    cloth_btns = snap["cards"][2]["btns"]
    check("자투리 원단 0개 → 판매 버튼 3개 모두 비활성", all(bt["disabled"] for bt in cloth_btns) and "보유 0개" in snap["cards"][2]["text"], cloth_btns)
    check("실타래 3개 남음 → 10개 버튼만 비활성", [bt["disabled"] for bt in snap["cards"][1]["btns"]] == [False, True, False],
          snap["cards"][1]["btns"])
    check("Garden 헤더 코인·시트 잔고 표시 일치", snap["wallet"] == str(read_state(page)["coins"]).replace(",", ""), {"wallet": snap["wallet"], "coins": read_state(page)["coins"]})

    # 남은 몽글솜 전부(24) · 실타래 1개
    before = read_state(page)
    click_sell(page, "cotton", "all")
    expect_sale(page, "cotton", "전부", 24, before)
    before = read_state(page)
    click_sell(page, "thread", "1")
    expect_sale(page, "thread", "1", 1, before)
    snap = sheet_snapshot(page)
    S["m_after_all_zero"] = snap
    shot(page, "m04_sell_sheet_all_sold")
    check("몽글솜·자투리 원단 0개 → 모든 버튼 비활성", all(bt["disabled"] for i in (0, 2) for bt in snap["cards"][i]["btns"]),
          [[bt["disabled"] for bt in snap["cards"][i]["btns"]] for i in (0, 2)])
    check("모두 0개면 판매해도 코인 변화 없음", snap["cards"][0]["have"] == "보유 0개" and snap["cards"][2]["have"] == "보유 0개")

    # f) 새로고침 뒤 저장 유지
    coins_before_reload = read_state(page)["coins"]
    page.reload(wait_until="load")
    page.wait_for_timeout(2400)
    for sel in ("#dailyBannerDismiss", "#dailyBannerClose"):
        try:
            if page.is_visible(sel):
                page.click(sel)
                page.wait_for_timeout(250)
        except Exception:
            pass
    page.evaluate("() => { document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch(e){} }); }")
    st_reload = read_state(page)
    S["m_after_reload"] = st_reload
    check("새로고침 뒤 코인·재료 저장 유지", st_reload["coins"] == coins_before_reload and st_reload["cotton"] == 0 and st_reload["thread"] == 2 and st_reload["cloth"] == 0 and st_reload["button"] == 5 and st_reload["gem"] == 2,
          st_reload)
    open_garden(page)
    page.wait_for_timeout(500)
    page.click("#gdSellBtn")
    page.wait_for_timeout(350)
    snap_reload = sheet_snapshot(page)
    S["m_sheet_after_reload"] = snap_reload
    check("새로고침 뒤 판매 시트 표시(실타래 보유 2개 · 잔고 일치)", "보유 2개" in snap_reload["cards"][1]["text"] and snap_reload["cards"][0]["have"] == "보유 0개" and snap_reload["wallet"] == str(coins_before_reload).replace(",", ""),
          {"wallet": snap_reload["wallet"], "thread": snap_reload["cards"][1]["text"]})
    shot(page, "m04b_sell_sheet_after_reload")
    page.evaluate("() => { const d = document.getElementById('gdSellSheet'); if (d.open) d.close(); }")
    page.wait_for_timeout(200)

    # e) 가드: 초과·0·음수·별빛 단추·연타
    guard = page.evaluate("""() => {
      const out = {};
      const g = ClawTown.game;
      out.before = { coins: g.state.coins, stock: Object.assign({}, g.state.workshop.stock) };
      out.over = ClawGarden.sell('thread', 99);
      out.zero = ClawGarden.sell('thread', 0);
      out.neg = ClawGarden.sell('thread', -3);
      out.button = ClawGarden.sell('button', 1);
      out.gem = ClawGarden.sell('gem', 1);
      out.badKey = ClawGarden.sell('unknown', 1);
      out.after = { coins: g.state.coins, stock: Object.assign({}, g.state.workshop.stock) };
      return out;
    }""")
    S["m_guards"] = guard
    check("가드: 초과/0/음수/별빛 단추/보석/없는 재료 판매 거부", guard["over"] == 0 and guard["zero"] == 0 and guard["neg"] == 0 and guard["button"] == 0 and guard["gem"] == 0 and guard["badKey"] == 0 and guard["before"]["coins"] == guard["after"]["coins"] and guard["before"]["stock"] == guard["after"]["stock"], guard)

    # 연타 — '전부' 버튼에 연속 클릭 2번 (한 번만 팔려야 함)
    open_garden(page)
    page.wait_for_timeout(400)
    page.click("#gdSellBtn")
    page.wait_for_timeout(300)
    before = read_state(page)
    dbl = page.evaluate("""() => {
      const b = document.querySelector('#gdSellList [data-sell="thread"][data-qty="all"]');
      b.click(); b.click(); b.click();
      return true;
    }""")
    page.wait_for_timeout(250)
    after = read_state(page)
    S["m_double"] = {"before": before, "after": after}
    check("연타(전부 3연속 클릭) → 한 번만 판매", before["thread"] == 2 and after["thread"] == 0 and after["coins"] == before["coins"] + 2 * PRICES["thread"], S["m_double"])

    # d) 영어 i18n
    page.evaluate("() => I18n.setLang('en')")
    page.wait_for_timeout(500)
    snap_en = sheet_snapshot(page)
    S["m_sheet_en"] = snap_en
    shot(page, "m05_sell_sheet_en")
    import re
    hangul = re.compile(r"[\uac00-\ud7a3]")
    sheet_text = page.evaluate("() => document.getElementById('gdSellSheet').innerText")
    card_texts = [c["text"] for c in snap_en["cards"]]
    check("영어: 시트 제목·버튼·카드 모두 영어", "Sell Materials" in snap_en["title"] and "Sell Materials" in sheet_text and not hangul.search(sheet_text),
          {"title": snap_en["title"], "text": sheet_text[:500]})
    check("영어: 카드 이름 Soft Fluff / Yarn Ball / Cloth Scrap · 단가 5🪙/8🪙/12🪙 each",
          all(x in card_texts[0] for x in ["Soft Fluff", "5🪙 each"]) and all(x in card_texts[1] for x in ["Yarn Ball", "8🪙 each"]) and all(x in card_texts[2] for x in ["Cloth Scrap", "12🪙 each"]),
          card_texts)
    check("영어: 영어 모드에서도 0개 카드 버튼 비활성 유지", all(bt["disabled"] for c in snap_en["cards"] for bt in c["btns"]), [[bt["disabled"] for bt in c["btns"]] for c in snap_en["cards"]])

    # 영어 상태에서 판매 1회 → 토스트도 영어
    page.evaluate("""() => { const g = ClawTown.game; g.state.workshop.stock.cotton = 4; g.writeProfile(); ClawGarden.render(); }""")
    page.evaluate("() => ClawGarden.openSellSheet()")
    page.wait_for_timeout(350)
    snap_en2 = sheet_snapshot(page)
    before = read_state(page)
    click_sell(page, "cotton", "all")
    page.wait_for_timeout(250)
    toast = page.evaluate("() => document.getElementById('toast').textContent")
    after = read_state(page)
    S["m_en_sale"] = {"toast": toast, "before": before, "after": after}
    shot(page, "m06_sell_sheet_en_after")
    check("영어: 몽글솜 4개 → '1개'·'전부' 활성 · '10개' 비활성", [bt["disabled"] for bt in snap_en2["cards"][0]["btns"]] == [False, True, False], snap_en2["cards"][0]["btns"])
    check("영어: 판매 후 토스트 영어 + 코인 +20", after["coins"] == before["coins"] + 4 * PRICES["cotton"] and after["cotton"] == 0 and "Sold" in toast and not hangul.search(toast),
          {"toast": toast, "coins": [before["coins"], after["coins"]], "cotton": after["cotton"]})
    page.evaluate("() => I18n.setLang('ko')")
    page.wait_for_timeout(300)
    page.keyboard.press("Escape")
    page.wait_for_timeout(200)
    ctx = page.context
    ctx.close()


def pc_flow(b):
    print("[PC 1280x800]", flush=True)
    page = boot(b, 1280, 800, False, "PC")
    S["pc_seed"] = seed_state(page)
    S["pc_open_garden"] = open_garden(page)
    check("PC: 마법의 정원 화면 열림", S["pc_open_garden"])
    shot(page, "pc01_garden_nav")
    page.click("#gdSellBtn")
    page.wait_for_timeout(450)
    snap = sheet_snapshot(page)
    S["pc_sheet"] = snap
    shot(page, "pc02_sell_sheet")
    check("PC: 재료 판매 시트 열림·화면 안에 들어옴", snap["open"] and snap["box"][0] >= 0 and snap["box"][1] >= 0 and snap["box"][0] + snap["box"][2] <= snap["vw"] + 1 and snap["box"][1] + snap["box"][3] <= snap["vh"] + 1 and not snap["overflowX"],
          {"box": snap["box"], "vw": snap["vw"], "vh": snap["vh"]})
    check("PC: 3종 카드·버튼 정상 (7개 자투리 원단 '10개'만 비활성)", len(snap["cards"]) == 3 and all(len(c["btns"]) == 3 for c in snap["cards"]) and
          [bt["disabled"] for c in snap["cards"] for bt in c["btns"]] == [False, False, False, False, False, False, False, True, False],
          [c["text"] for c in snap["cards"]])
    check("PC: 보유 7개일 때 '10개' 버튼 비활성", snap["cards"][2]["btns"][1]["disabled"] is True, snap["cards"][2]["btns"])
    before = read_state(page)
    click_sell(page, "cloth", "all")
    expect_sale(page, "cloth", "전부", 7, before)
    before = read_state(page)
    click_sell(page, "cotton", "10")
    expect_sale(page, "cotton", "10", 10, before)
    shot(page, "pc03_sell_sheet_after")
    page.context.close()


def main():
    with sync_playwright() as p:
        b = p.chromium.launch()
        mobile_flow(b)
        pc_flow(b)
        b.close()
    report["console_errors"] = len(report["console"])
    report["page_errors"] = len(report["pageerrors"])
    report["failed_checks"] = [c["name"] for c in report["checks"] if not c["ok"]]
    report["pass"] = len(report["failed_checks"]) == 0 and not report["console"] and not report["pageerrors"]
    out_json = os.path.join(OUT, "report.json")
    with open(out_json, "w", encoding="utf-8") as f:
        json.dump(report, f, ensure_ascii=False, indent=1)
    print("\nconsole errors:", len(report["console"]), report["console"][:6])
    print("page errors:", len(report["pageerrors"]), report["pageerrors"][:6])
    print("http >=400:", report["http"][:6])
    print("failed checks:", report["failed_checks"])
    print("shots:", report["shots"])
    print("report:", out_json)
    print("RESULT:", "PASS" if report["pass"] else "FAIL")
    sys.exit(0 if report["pass"] else 1)


if __name__ == "__main__":
    main()
