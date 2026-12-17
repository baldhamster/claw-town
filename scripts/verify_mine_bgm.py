"""로컬/라이브 검수 — 새싹 광산 배경음악(bgm-mine.mp3)과 화면별 전환

390x844 모바일 뷰포트(한국어).
  1) 첫 터치 전에는 음원 요청·재생이 없다 (모바일 자동재생 정책)
  2) 첫 터치 뒤 마이룸: bgm-orgel.mp3 200 · loop=true · 재생
  3) 광산 입구(#mrMineEntry / data-go="mine") → bgm-mine.mp3 200/206 · loop=true ·
     광산 곡 재생 시작 · 오르골은 크로스페이드 뒤 정지 · 실제 소리(RMS)
  4) 광산 → 마이룸: 오르골로 되돌아오고 광산 곡은 정지
  5) 음소거 중에는 광산에 들어가도 소리가 없다 → 음소거를 풀면 광산 곡이 켜진다
  6) 배경음악 토글(#btnBgm)을 광산에서 껐다 켜면 광산 곡이 정지·재개
  7) NPC 대사(ClawAudio.duck / js/voice.js)가 나는 동안 광산 곡도 0.20으로 낮아진다
  8) 광산 곡 반복(끝으로 보내면 처음으로 돌아와 계속 재생)
  9) 콘솔·페이지 에러 0건, 4xx/5xx 0건

실행:
  python3 scripts/verify_mine_bgm.py                 # repos/claw-town 로컬 서빙
  python3 scripts/verify_mine_bgm.py --base URL      # 라이브
"""
import os, re, sys, json, threading, functools, http.server, socketserver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'screenshots', 'mine_bgm')
os.makedirs(OUT, exist_ok=True)


class RangeHandler(http.server.SimpleHTTPRequestHandler):
    """음원 탐색(Range)까지 되는 정적 서버."""

    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        rng = self.headers.get('Range')
        path = self.translate_path(self.path)
        if not rng or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        m = re.match(r'bytes=(\d*)-(\d*)', rng)
        if not m:
            return super().send_head()
        start = int(m.group(1)) if m.group(1) else 0
        end = int(m.group(2)) if m.group(2) else size - 1
        end = min(end, size - 1)
        if start > end:
            self.send_response(416)
            self.send_header('Content-Range', 'bytes */%d' % size)
            self.end_headers()
            return None
        f = open(path, 'rb')
        f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', 'bytes %d-%d/%d' % (start, end, size))
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        return _Slice(f, end - start + 1)

    def log_message(self, *a):
        pass


class _Slice:
    def __init__(self, f, n):
        self.f, self.n = f, n

    def read(self, k=-1):
        if self.n <= 0:
            return b''
        k = self.n if k < 0 else min(k, self.n)
        data = self.f.read(k)
        self.n -= len(data)
        return data

    def close(self):
        self.f.close()


def serve():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(
        ('127.0.0.1', 8087), functools.partial(RangeHandler, directory=ROOT))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


STATE = """() => {
  const A = window.ClawAudio;
  if(!A) return null;
  const info = (n) => {
    const el = A.trackElement(n);
    if(!el) return null;
    return { paused: el.paused, t: +el.currentTime.toFixed(2), dur: +(el.duration || 0).toFixed(2),
             loop: el.loop, ready: el.readyState, mix: A.trackMix(n),
             src: (el.currentSrc || el.src || '').split('/').pop() };
  };
  return { scene: A.scene, track: A.track, playing: A.bgmPlaying,
           level: +A.bgmLevel.toFixed(3), enabled: A.enabled, bgmOn: A.bgmEnabled,
           src: (A.bgmSrc || '').split('/').pop(),
           orgel: info('orgel'), mine: info('mine') };
}"""

RMS = """() => new Promise(res => {
  const A = window.ClawAudio;
  if(!A || !A.ctx || !A.bus || !A.bus.master) return res(null);
  const c = A.ctx;
  if(!c.__an){ c.__an = c.createAnalyser(); c.__an.fftSize = 2048; A.bus.master.connect(c.__an); }
  const an = c.__an, buf = new Float32Array(an.fftSize);
  an.getFloatTimeDomainData(buf);
  let s = 0; for(let i = 0; i < buf.length; i++) s += buf[i] * buf[i];
  res(+Math.sqrt(s / buf.length).toFixed(5));
})"""


def measure(page):
    return page.evaluate(STATE)


def rms(page, n=6):
    vals = []
    for _ in range(n):
        page.wait_for_timeout(160)
        v = page.evaluate(RMS)
        if v is not None:
            vals.append(v)
    return round(max(vals), 5) if vals else None


def close_dialogs(page):
    """광산 안내 패널 같은 모달을 닫는다 — 모달이 열려 있으면 상단 사운드 버튼을 누를 수 없다."""
    page.evaluate("""() => {
      document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch(e){} });
    }""")
    page.wait_for_timeout(250)


def dismiss_overlays(page):
    """신규 주민 튜토리얼·안내 모달을 걷어 낸다(검수 중 화면을 막지 않도록)."""
    for _ in range(4):
        skip = page.query_selector('.rt-skip')
        if skip and skip.is_visible():
            try:
                skip.click(timeout=3000)
            except Exception:
                page.evaluate("() => { const b=document.querySelector('.rt-skip'); if(b) b.click(); }")
            page.wait_for_timeout(450)
            continue
        close_dialogs(page)
        return


def click_ui(page, sel):
    """화면을 가리는 안내를 걷어 내고 실제로 누른다. 계속 가리면 JS click 으로 대신한다."""
    dismiss_overlays(page)
    el = page.query_selector(sel)
    if not el:
        return False
    try:
        el.click(timeout=4000)
    except Exception:
        page.evaluate("(s) => { const e = document.querySelector(s); if(e) e.click(); }", sel)
    return True


def enter_mine(page):
    """광산 입구를 실제로 누른다(버튼이 없으면 화면 전환으로 대신)."""
    btn = page.query_selector('[data-go="mine"]')
    if btn and btn.is_visible():
        btn.click()
        return 'button'
    page.evaluate("() => window.ClawTown.game.showScreen('mine')")
    return 'showScreen'


def run(browser, base):
    ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
                             device_scale_factor=2, has_touch=True, locale='ko-KR',
                             timezone_id='Asia/Seoul')
    page = ctx.new_page()
    errors, bad, audio_reqs = [], [], []
    page.on('pageerror', lambda e: errors.append('pageerror: ' + str(e)))
    page.on('console', lambda m: errors.append('console.error: ' + m.text) if m.type == 'error' else None)
    page.on('response', lambda r: bad.append('%d %s' % (r.status, r.url)) if r.status >= 400 else None)
    page.on('response', lambda r: audio_reqs.append('%d %s' % (r.status, r.url.rsplit('/', 1)[-1]))
            if '/assets/audio/' in r.url else None)

    page.goto(base, wait_until='networkidle')
    page.wait_for_timeout(1200)
    r = {'before_touch': measure(page), 'audio_reqs_before_touch': list(audio_reqs)}

    # 1) 첫 터치
    page.mouse.click(195, 420)
    page.wait_for_timeout(1800)
    r['room'] = measure(page)
    r['audio_reqs_after_touch'] = list(audio_reqs)
    r['rms_room'] = rms(page)
    r['shot_room'] = os.path.join(OUT, 'room_orgel.png')
    page.screenshot(path=r['shot_room'])

    # 2) 광산 입구 → 광산 곡
    r['enter_via'] = enter_mine(page)
    page.wait_for_timeout(400)
    r['mine_early'] = measure(page)          # 크로스페이드 중
    page.wait_for_timeout(1600)
    r['mine'] = measure(page)
    r['rms_mine'] = rms(page)
    r['audio_reqs_at_mine'] = list(audio_reqs)
    r['shot_mine'] = os.path.join(OUT, 'mine_bgm.png')
    page.screenshot(path=r['shot_mine'])

    # 3) 광산 곡 반복
    r['mine_loop'] = page.evaluate("""() => new Promise(res => {
      const el = window.ClawAudio.trackElement('mine'); if(!el) return res(null);
      const dur = el.duration || 63.75;
      el.currentTime = Math.max(0, dur - 1.0);
      setTimeout(() => res({ before: +(dur - 1.0).toFixed(2), after: +el.currentTime.toFixed(2),
                             paused: el.paused, loop: el.loop, dur: +dur.toFixed(2) }), 2200);
    })""")
    r['rms_after_loop'] = rms(page)

    # 4) NPC 대사 덕킹 — 광산 곡에도 걸리는지
    r['duck_before'] = measure(page)
    page.evaluate("() => window.ClawVoice.playSrc('assets/audio/bgm-mine.mp3', 'rina_01')")
    page.wait_for_timeout(700)
    r['duck_during'] = measure(page)
    page.evaluate("() => window.ClawVoice.stop()")
    page.wait_for_timeout(800)
    r['duck_after'] = measure(page)

    # 5) 배경음악 토글 — 광산에서 끄고 켜기
    r['btnBgm_visible'] = click_ui(page, '#btnBgm')
    page.wait_for_timeout(900)
    r['bgm_off'] = measure(page)
    r['rms_bgm_off'] = rms(page, 4)
    click_ui(page, '#btnBgm')
    page.wait_for_timeout(1400)
    r['bgm_on'] = measure(page)
    r['rms_bgm_on'] = rms(page)

    # 6) 전체 음소거 — 광산에서 음소거한 채로 마이룸에 나갔다가 다시 들어오기
    r['btnSound_visible'] = click_ui(page, '#btnSound')
    page.wait_for_timeout(1000)
    r['muted_mine'] = measure(page)
    r['rms_muted_mine'] = rms(page, 4)
    page.evaluate("() => window.ClawTown.game.showScreen('myroom')")
    page.wait_for_timeout(1400)
    r['muted_room'] = measure(page)
    page.evaluate("() => window.ClawTown.game.showScreen('mine')")
    page.wait_for_timeout(1400)
    r['muted_mine_again'] = measure(page)
    r['rms_muted_mine_again'] = rms(page, 4)
    click_ui(page, '#btnSound')
    page.wait_for_timeout(1500)
    r['unmuted_should_be_mine'] = measure(page)
    r['rms_unmuted_mine'] = rms(page)

    # 7) 마이룸 복귀 → 오르골로
    page.evaluate("() => window.ClawTown.game.showScreen('myroom')")
    page.wait_for_timeout(2000)
    r['room_again'] = measure(page)
    r['rms_room_again'] = rms(page)
    r['shot_room_again'] = os.path.join(OUT, 'room_orgel_again.png')
    page.screenshot(path=r['shot_room_again'])

    # 8) 다른 화면(마을·뽑기방)에서도 오르골 그대로
    scene_log = []
    for scene in ('town', 'lobby', 'dex', 'workshop', 'garden', 'myroom'):
        page.evaluate("(n) => window.ClawTown.game.showScreen(n)", scene)
        page.wait_for_timeout(500)
        s = measure(page)
        scene_log.append({scene: {'track': s['track'], 'playing': s['playing'],
                                  'mine_paused': s['mine']['paused'] if s['mine'] else None}})
    r['scene_log'] = scene_log

    r['audio_requests'] = audio_reqs
    r['errors'] = errors
    r['bad'] = bad
    return r


def main():
    base = None
    if '--base' in sys.argv:
        base = sys.argv[sys.argv.index('--base') + 1]
    httpd = None
    if not base:
        httpd = serve()
        base = 'http://127.0.0.1:8087/index.html'
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=user-gesture-required'])
        try:
            out = run(b, base)
        finally:
            b.close()
    if httpd:
        httpd.shutdown()
    print(json.dumps({'base': base, **out}, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    main()
