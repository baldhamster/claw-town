"""로컬 검수 — 오르골 배경음악(assets/audio/bgm-orgel.mp3) 적용 확인

390x844 모바일 뷰포트, 한국어/영어 두 번.
  1) 첫 터치 전에는 음원 요청·재생이 없다 (모바일 자동재생 정책)
  2) 첫 터치 뒤 음원 HTTP 200 · loop=true · currentTime 진행 · 실제 소리 에너지(RMS)
  3) 배경음악 토글(ClawAudio.setBgm / #btnBgm) 정지·재개
  4) 전체 음소거(#btnSound) 정지·재개
  5) NPC 대사(js/voice.js) 재생 동안 BGM 덕킹, 끝나면 복귀
  6) 화면 전환(setScene)으로 소리가 끊기지 않는다
  7) 탭 전환(document.hidden)에서 멈추고 돌아오면 재개
  8) 콘솔·페이지 에러 0건, 4xx/5xx 0건

실행: python3 scripts/verify_orgel_bgm.py [--base URL]
--base 를 주면 그 주소(라이브)를, 없으면 repos/claw-town 을 로컬 서빙해서 본다.
"""
import os, re, sys, json, time, threading, functools, http.server, socketserver

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'screenshots', 'orgel_bgm')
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
        ('127.0.0.1', 8086), functools.partial(RangeHandler, directory=ROOT))
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


STATE = """() => {
  const A = window.ClawAudio;
  const el = A ? A.bgmElProbe || null : null;
  return {
    state: A ? A.state : null,
    enabled: A ? A.enabled : null,
    bgmOn: A ? A.bgmEnabled : null,
    playing: A ? A.bgmPlaying : null,
    level: A ? +A.bgmLevel.toFixed(3) : null,
    src: A ? A.bgmSrc : null,
    scene: A ? A.scene : null,
  };
}"""

PROBE = """() => {
  /* BGM 요소를 직접 꺼내 loop/currentTime/networkState 를 본다 */
  const A = window.ClawAudio;
  if(!A) return null;
  const el = document.querySelector('audio.__probe') || null;
  return null;
}"""

RMS = """() => new Promise(res => {
  const A = window.ClawAudio;
  if(!A || !A.ctx || !A.bus || !A.bus.master) return res(null);
  const c = A.ctx;
  if(!c.__an){ c.__an = c.createAnalyser(); c.__an.fftSize = 2048; A.bus.master.connect(c.__an); }
  const an = c.__an, buf = new Float32Array(an.fftSize);
  an.getFloatTimeDomainData(buf);
  let s = 0; for(let i=0;i<buf.length;i++) s += buf[i]*buf[i];
  res(+Math.sqrt(s / buf.length).toFixed(5));
})"""


def measure(page):
    return page.evaluate(STATE)


def rms(page):
    vals = []
    for _ in range(6):
        page.wait_for_timeout(160)
        v = page.evaluate(RMS)
        if v is not None:
            vals.append(v)
    return round(max(vals), 5) if vals else None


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

    r = {'ko_before_touch': measure(page), 'audio_reqs_before_touch': list(audio_reqs)}

    # 1) 첫 터치 — 모바일 자동재생 정책
    page.mouse.click(195, 420)
    page.wait_for_timeout(1500)
    r['after_touch'] = measure(page)
    r['audio_reqs_after_touch'] = list(audio_reqs)
    r['rms_playing'] = rms(page)
    r['element'] = page.evaluate("""() => {
      const el = window.ClawAudio.bgmElement;
      if(!el) return null;
      return {loop: el.loop, paused: el.paused, t: +el.currentTime.toFixed(2),
              duration: +(el.duration||0).toFixed(2), readyState: el.readyState,
              src: (el.currentSrc||el.src).split('/').slice(-2).join('/')};
    }""")
    # 반복(loop) — 끝자락으로 보내면 처음으로 돌아가 계속 재생돼야 한다
    r['loop'] = page.evaluate("""() => new Promise(res => {
      const el = window.ClawAudio.bgmElement; if(!el) return res(null);
      const dur = el.duration || 154.15;
      el.currentTime = Math.max(0, dur - 1.2);
      setTimeout(() => res({before: dur - 1.2, after: +el.currentTime.toFixed(2),
                            paused: el.paused, loop: el.loop, duration: +dur.toFixed(2)}), 2200);
    })""")
    r['rms_after_loop'] = rms(page)
    r['shot_playing'] = os.path.join(OUT, 'ko_playing.png')
    page.screenshot(path=r['shot_playing'])

    # 2) 화면 전환(마을 → 뽑기방 → 푸쉬)에서 끊기지 않는지
    scene_log = []
    for scene in ('room', 'push', 'town'):
        page.evaluate("(n) => window.ClawAudio.setScene(n)", scene)
        page.wait_for_timeout(350)
        s = measure(page)
        scene_log.append({scene: {'playing': s['playing'], 'scene': s['scene']}})
    r['scene_switch'] = scene_log
    r['rms_after_scene'] = rms(page)

    # 3) 배경음악 토글 — UI 버튼(#btnBgm)이 있으면 눌러 본다
    btn = page.query_selector('#btnBgm')
    r['btnBgm_visible'] = bool(btn and btn.is_visible())
    if r['btnBgm_visible']:
        btn.click()
    else:
        page.evaluate("() => window.ClawAudio.setBgm(false)")
    page.wait_for_timeout(900)
    r['bgm_off'] = measure(page)
    r['bgm_off_element_paused'] = page.evaluate("""() => {
      const el = window.ClawAudio.bgmElement;
      return el ? {paused: el.paused, t: +el.currentTime.toFixed(2)} : null;
    }""")
    r['rms_bgm_off'] = rms(page)
    if r['btnBgm_visible']:
        page.query_selector('#btnBgm').click()
    else:
        page.evaluate("() => window.ClawAudio.setBgm(true)")
    page.wait_for_timeout(1200)
    r['bgm_back_on'] = measure(page)
    r['rms_bgm_on'] = rms(page)

    # 4) 전체 음소거 — #btnSound
    snd = page.query_selector('#btnSound')
    r['btnSound_visible'] = bool(snd and snd.is_visible())
    if r['btnSound_visible']:
        snd.click()
    else:
        page.evaluate("() => window.ClawAudio.setMaster(false)")
    page.wait_for_timeout(900)
    r['muted'] = measure(page)
    r['muted_element_paused'] = page.evaluate("""() => {
      const el = window.ClawAudio.bgmElement;
      return el ? el.paused : null;
    }""")
    r['rms_muted'] = rms(page)
    if r['btnSound_visible']:
        page.query_selector('#btnSound').click()
    else:
        page.evaluate("() => window.ClawAudio.setMaster(true)")
    page.wait_for_timeout(1200)
    r['unmuted'] = measure(page)
    r['rms_unmuted'] = rms(page)

    # 5) NPC 대사 덕킹 — 실제 voice.js 경로(playSrc)로 재생, 끝나면 복귀
    r['duck_before'] = measure(page)
    played = page.evaluate("() => window.ClawVoice.playSrc('assets/audio/bgm-orgel.mp3', 'rina_01')")
    page.wait_for_timeout(600)
    r['duck_played'] = played
    r['duck_during'] = measure(page)
    r['rms_duck_during'] = rms(page)
    r['voice_playing'] = page.evaluate("() => window.ClawVoice.playing")
    page.evaluate("() => window.ClawVoice.stop()")
    page.wait_for_timeout(700)
    r['duck_after'] = measure(page)
    r['rms_duck_after'] = rms(page)

    # 6) 탭 전환 — document.hidden 동안 멈추고, 돌아오면 이어서 재생
    page.evaluate("""() => {
      Object.defineProperty(document, 'hidden', {configurable:true, get: () => true});
      Object.defineProperty(document, 'visibilityState', {configurable:true, get: () => 'hidden'});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    page.wait_for_timeout(900)
    r['hidden'] = measure(page)
    page.evaluate("""() => {
      Object.defineProperty(document, 'hidden', {configurable:true, get: () => false});
      Object.defineProperty(document, 'visibilityState', {configurable:true, get: () => 'visible'});
      document.dispatchEvent(new Event('visibilitychange'));
    }""")
    page.wait_for_timeout(1500)
    r['visible_again'] = measure(page)
    r['rms_visible_again'] = rms(page)

    # 7) 효과음은 그대로 (합성) — 예외 없이 돌아가는지
    page.evaluate("""() => {
      ['gotCommon','gotRare','gotSecret','motor','motorStop','chuck','tok','gotCommon'].forEach(n => {
        try { window.ClawAudio.sfx(n); } catch(e) { window.__sfxErr = String(e); }
      });
      window.ClawAudio.setTension(0.6); window.ClawAudio.setTension(0);
    }""")
    page.wait_for_timeout(300)
    r['sfx_error'] = page.evaluate("() => window.__sfxErr || null")
    r['rms_after_sfx'] = rms(page)

    # 8) 언어 전환(영어) 화면에서도 그대로
    page.evaluate("() => { const b = document.getElementById('langSheetBtn'); if(b) b.click(); }")
    page.wait_for_timeout(600)
    page.evaluate("""() => {
      const en = [...document.querySelectorAll('button')].find(b => /English/.test(b.textContent));
      if(en) en.click();
    }""")
    page.wait_for_timeout(1500)
    r['en'] = measure(page)
    r['shot_en'] = os.path.join(OUT, 'en_playing.png')
    page.screenshot(path=r['shot_en'])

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
        base = 'http://127.0.0.1:8086/index.html'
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
