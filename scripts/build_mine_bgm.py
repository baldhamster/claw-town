"""새싹 광산 BGM 루프 가공.

원본(64.000초, 44.1kHz 스테레오)은 앞뒤 무음이 없다.
끝을 5ms 단위로 재 보면 63.50~63.75초는 -38~-48dB 로 자연 감쇠하고,
63.755초에 다음 마디 첫 소리(-28dB)가 다시 시작된다(렌더에 한 바퀴 더 들어간 부분).
그래서 **63.75초에서 자르고** 남은 40ms 를 처음 40ms 와 크로스페이드해
한 바퀴가 끝나면 조용히 다음 마디 첫 어택으로 넘어가게 만든다.
(마지막 0.25초의 겹친 어택은 잘라 낸다 — 그대로 두면 어택이 두 번 들린다.)
"""
import wave, sys
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else 'mine_src.wav'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'bgm-mine.wav'
L_SEC = 63.75   # 자를 지점 (조용한 구간 끝)
XF = 0.04       # 크로스페이드 40ms


def load(path):
    w = wave.open(path)
    n, sr, ch = w.getnframes(), w.getframerate(), w.getnchannels()
    d = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32).reshape(-1, ch) / 32768.0
    w.close()
    assert ch == 2 and sr == 44100, (ch, sr)
    return d, sr


def save(path, d, sr):
    w = wave.open(path, 'wb')
    w.setnchannels(d.shape[1]); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(d, -1, 1) * 32767.0).astype(np.int16).tobytes())
    w.close()


def env_db(x, sr, step):
    fl = max(1, int(sr * step))
    fr = x[:len(x) // fl * fl].reshape(-1, fl)
    return 20 * np.log10(np.sqrt((fr ** 2).mean(axis=1)) + 1e-12)


def main():
    d, sr = load(SRC)
    L = int(sr * L_SEC)
    xf = int(sr * XF)
    out = d[:L].copy()
    t = np.linspace(0.0, 1.0, xf, endpoint=False, dtype=np.float32)[:, None]
    # out(0) = 원본 L 지점(거의 무음) → out(XF) = 원본 0 지점(첫 어택)
    out[:xf] = d[:xf] * t + d[L - xf:L, :] * (1.0 - t)
    save(OUT, out, sr)

    m = out.mean(axis=1)
    looped = np.concatenate([out, out])
    lm = looped.mean(axis=1)
    seam = int(L / sr / 0.02)
    print('in %.3fs -> out %.3fs (cut %.2fs, xf %.0fms)' % (len(d) / sr, L / sr, L_SEC, XF * 1000))
    print('seam |sample| jump: %.6f' % abs(float(out[-1].mean()) - float(out[0].mean())))
    print('level 300ms around seam (20ms):', np.round(env_db(lm, sr, 0.02)[seam - 15:seam + 15], 1).tolist())
    print('head 300ms (20ms):', np.round(env_db(m, sr, 0.02)[:15], 1).tolist())
    print('tail 300ms (20ms):', np.round(env_db(m, sr, 0.02)[-15:], 1).tolist())
    # 클릭 검사 — 이음매에서 이웃 샘플 차이가 원본 최대치를 넘지 않는지
    diff = np.abs(np.diff(looped[:, 0]))
    print('max |delta| 전체 %.4f / 이음매 ±2ms %.4f' % (diff.max(), diff[seam * 882 - 88: seam * 882 + 88].max()))


if __name__ == '__main__':
    main()
