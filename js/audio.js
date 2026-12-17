(function(){
  'use strict';

  /* =========================================================
     audio.js — 클로 타운 소리 (효과음 + 배경음악)
     · 효과음은 외부 음원 파일 없이 WebAudio 파형으로 합성한다.
       (저작권 0% · 상업 이용 가능 · 추가 다운로드 없음)
     · 효과음: 크레인 모터/집게/출구, 푸쉬 장력/톡/툭/퐁, 등급별 획득
     · 배경음악: 시은 님의 오르골 녹음(assets/audio/bgm-orgel.mp3)을 루프한다.
     · 모바일 자동재생 정책: 첫 터치·클릭·키 입력에서 컨텍스트를 연다.
     · 음소거: master(효과음+배경음악) / bgm(배경음악만) 두 겹.
     · NPC 대사(js/voice.js)가 나오는 동안 배경음악을 살짝 낮춘다(duck).
     ========================================================= */

  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, sfxBus = null, bgmBus = null, comp = null;
  var enabled = true, bgmOn = true, unlocked = false;
  var masterLevel = 0.95, sfxLevel = 0.85;
  var noiseBuf = null;
  var motor = null, tension = null;

  function now(){ return ctx ? ctx.currentTime : 0; }
  function gainNode(v){
    var g = ctx.createGain(); g.gain.value = v; return g;
  }
  function makeNoise(seconds){
    var len = Math.max(1, Math.floor((ctx.sampleRate || 44100) * seconds));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate || 44100);
    var d = buf.getChannelData(0);
    for(var i=0;i<len;i++) d[i] = Math.random()*2 - 1;
    return buf;
  }
  function ensure(){
    if(ctx) return ctx;
    if(!AC) return null;
    try { ctx = new AC(); } catch(e){ return null; }
    try {
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 26; comp.ratio.value = 3;
      comp.attack.value = 0.004; comp.release.value = 0.25;
    } catch(e){ comp = null; }
    master = gainNode(masterLevel);
    sfxBus = gainNode(sfxLevel);
    bgmBus = gainNode(0);
    sfxBus.connect(master);
    bgmBus.connect(master);
    if(comp){ master.connect(comp); comp.connect(ctx.destination); }
    else master.connect(ctx.destination);
    try { noiseBuf = makeNoise(1.0); } catch(e){ noiseBuf = null; }
    return ctx;
  }
  function gate(){
    if(!enabled) return null;
    var c = ensure();
    if(!c) return null;
    if(c.state === 'suspended'){ try { c.resume(); } catch(e){} }
    return c;
  }
  function unlock(){
    var c = ensure();
    if(!c) return null;
    unlocked = true;
    if(c.state !== 'running'){ try { c.resume(); } catch(e){} }
    if(bgmOn && enabled) startBgm();
    return c;
  }

  /* ---------- 기본 음원 조각 ---------- */
  function tone(opt){
    var c = gate(); if(!c || !sfxBus) return;
    var t = now() + (opt.delay || 0);
    var dur = Math.max(0.02, opt.dur || 0.12);
    var o = c.createOscillator(), g = c.createGain();
    o.type = opt.type || 'sine';
    o.frequency.setValueAtTime(opt.freq, t);
    if(opt.to && opt.to !== opt.freq){
      o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t + dur * (opt.glide || 1));
    }
    var peak = opt.gain == null ? 0.05 : opt.gain;
    var atk = opt.attack == null ? 0.008 : opt.attack;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + atk);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var out = g;
    if(opt.lp){
      var f = c.createBiquadFilter(); f.type = 'lowpass';
      f.frequency.setValueAtTime(opt.lp, t);
      if(opt.lpTo) f.frequency.exponentialRampToValueAtTime(opt.lpTo, t + dur);
      g.connect(f); out = f;
    }
    o.connect(g); out.connect(sfxBus);
    o.start(t); o.stop(t + dur + 0.05);
  }
  function ping(freq, delay, gain, dur, type){
    tone({ freq:freq, type:type || 'sine', dur:dur || 0.16, gain:gain == null ? 0.05 : gain, delay:delay || 0 });
  }
  function noise(opt){
    var c = gate(); if(!c || !sfxBus || !noiseBuf) return;
    var t = now() + (opt.delay || 0);
    var dur = Math.max(0.02, opt.dur || 0.08);
    var src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = noiseBuf;
    f.type = opt.filter || 'bandpass';
    f.frequency.setValueAtTime(opt.freq || 1200, t);
    if(opt.to) f.frequency.exponentialRampToValueAtTime(Math.max(60, opt.to), t + dur);
    f.Q.value = opt.q == null ? 1.2 : opt.q;
    var peak = opt.gain == null ? 0.04 : opt.gain;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus);
    src.start(t); src.stop(t + dur + 0.03);
  }
  /* 음계 이름 → 주파수 */
  var STEP = { C:0, 'C#':1, D:2, 'D#':3, E:4, F:5, 'F#':6, G:7, 'G#':8, A:9, 'A#':10, B:11 };
  function hz(name, oct){
    if(typeof name === 'number') return name;
    var m = /^([A-G]#?)(-?\d)?$/.exec(String(name));
    if(!m) return 440;
    var o = m[2] != null ? parseInt(m[2], 10) : (oct == null ? 4 : oct);
    return 440 * Math.pow(2, (STEP[m[1]] + (o + 1) * 12 - 69) / 12);
  }
  /* 맑은 종소리 — 배음 여러 개를 한 번에 */
  var CHIME = [[1, .05, 1.0], [2.01, .026, .78], [3.02, .016, .58], [4.18, .011, .44], [5.46, .007, .34]];
  function chime(freq, delay, boost){
    var k = boost || 1;
    for(var i=0;i<CHIME.length;i++){
      tone({ freq:freq * CHIME[i][0], type:'sine', dur:CHIME[i][2] * 1.05,
             gain:CHIME[i][1] * k, delay:(delay || 0) + i * 0.004, attack:0.005 });
    }
  }
  /* 오르골/마림바 한 음 — 부드러운 어택과 긴 배출 */
  function box(freq, delay, gain, dur, type){
    tone({ freq:freq, type:type || 'triangle', dur:dur || 0.55, gain:gain == null ? 0.05 : gain,
           delay:delay || 0, attack:0.006 });
    tone({ freq:freq * 2.002, type:'sine', dur:(dur || 0.55) * 0.55,
           gain:(gain == null ? 0.05 : gain) * 0.36, delay:(delay || 0) + 0.004, attack:0.004 });
  }

  /* ---------- 효과음 ---------- */
  function sfx(name, opt){
    opt = opt || {};
    if(!gate()) return;
    var d = opt.delay || 0;
    switch(name){
      /* 크레인 */
      case 'motor': motorStart(); break;
      case 'motorStop': motorStop(); break;
      case 'grab':                                   /* 인형을 잡는 순간 — 경쾌한 딱 */
        noise({ freq:2600, filter:'highpass', dur:0.035, gain:0.055, q:0.8, delay:d });
        tone({ freq:1150, to:640, type:'sine', dur:0.07, gain:0.06, delay:d });
        break;
      case 'clawMiss':                               /* 빈 집게 — 아주 작은 딸깍 */
        noise({ freq:1800, filter:'highpass', dur:0.028, gain:0.022, delay:d });
        tone({ freq:520, to:420, type:'triangle', dur:0.06, gain:0.018, delay:d });
        break;
      case 'chute':                                  /* 출구로 떨어질 때 — 폭신한 퐁 */
      case 'pong':
        tone({ freq:430, to:150, type:'sine', dur:0.26, gain:0.085, delay:d, glide:0.75, attack:0.012 });
        tone({ freq:160, to:96, type:'triangle', dur:0.30, gain:0.035, delay:d, glide:0.9 });
        noise({ freq:520, to:200, filter:'lowpass', dur:0.12, gain:0.02, delay:d });
        break;
      /* 푸쉬 */
      case 'rod':                                    /* 막대가 뻗는 소리 (빗맞아도 이것만) */
        noise({ freq:700, to:2100, filter:'bandpass', dur:0.15, gain:0.05, q:1.1, delay:d });
        tone({ freq:210, to:150, type:'triangle', dur:0.14, gain:0.024, delay:d });
        break;
      case 'tok':                                    /* 막대가 인형에 닿음 */
        tone({ freq:640, to:560, type:'triangle', dur:0.075, gain:0.062, delay:d });
        noise({ freq:1500, filter:'bandpass', dur:0.045, gain:0.03, q:2.2, delay:d });
        break;
      case 'tuk':                                    /* 턱·가장자리에 걸림 — 더 낮고 둔탁하게 */
        tone({ freq:190, to:118, type:'triangle', dur:0.15, gain:0.075, delay:d, glide:0.7 });
        noise({ freq:380, to:180, filter:'lowpass', dur:0.10, gain:0.035, delay:d });
        break;
      /* 광산 — 칸 종류별 타격음 (js/mine.js 가 칸에 따라 골라 부른다) */
      case 'digDirt':                                /* 흙 — 짧고 둔탁한 툭 */
        noise({ freq:820, to:240, filter:'lowpass', dur:0.085, gain:0.05, q:0.8, delay:d });
        tone({ freq:150, to:96, type:'sine', dur:0.10, gain:0.055, delay:d, glide:0.9 });
        break;
      case 'digStone':                               /* 돌 — 단단하게 딱 */
        noise({ freq:1500, to:520, filter:'bandpass', dur:0.07, gain:0.045, q:1.6, delay:d });
        tone({ freq:230, to:132, type:'triangle', dur:0.10, gain:0.06, delay:d, glide:0.8 });
        break;
      case 'digRock':                                /* 암석·용암 — 묵직한 쿵 */
        tone({ freq:104, to:58, type:'sine', dur:0.17, gain:0.075, delay:d, glide:0.7 });
        noise({ freq:420, to:150, filter:'lowpass', dur:0.14, gain:0.045, q:0.9, delay:d });
        break;
      case 'digGem':                                 /* 보석 — 경쾌한 팅! */
        chime(hz('E6'), d, 0.9);
        chime(hz('B6'), d + 0.055, 0.45);
        noise({ freq:5200, filter:'highpass', dur:0.05, gain:0.016, delay:d });
        break;
      case 'digRainbow':                             /* 무지개 원석 — 반짝 오르는 세 음 */
        chime(hz('G6'), d, 0.7);
        chime(hz('C7'), d + 0.06, 0.5);
        chime(hz('E7'), d + 0.12, 0.3);
        break;
      case 'digRelic':                               /* 유물·수상한 알 — 작은 팡파르 */
        box(hz('G5'), d, 0.05, 0.4);
        box(hz('C6'), d + 0.09, 0.05, 0.45);
        chime(hz('G6'), d + 0.20, 0.55);
        break;
      case 'digBomb':                                /* 폭탄·균열 — 펑 */
        noise({ freq:1600, to:120, filter:'lowpass', dur:0.24, gain:0.085, q:0.7, delay:d });
        tone({ freq:180, to:48, type:'sine', dur:0.30, gain:0.08, delay:d, glide:0.6 });
        break;
      case 'digHeal':                                /* 버섯·에너지 결정 — 포근한 회복 */
        tone({ freq:440, to:700, type:'sine', dur:0.18, gain:0.045, delay:d, glide:1 });
        tone({ freq:880, to:1180, type:'sine', dur:0.12, gain:0.02, delay:d + 0.02 });
        break;
      case 'digChest':                               /* 보물상자 — 나무 딱 + 종 */
        tone({ freq:300, to:196, type:'triangle', dur:0.09, gain:0.05, delay:d });
        noise({ freq:900, filter:'bandpass', dur:0.05, gain:0.035, q:2, delay:d });
        chime(hz('G6'), d + 0.07, 0.5);
        break;
      case 'digBoost':                               /* 모래시계·자석 — 짧은 반짝 */
        box(hz('A5'), d, 0.04, 0.3, 'sine');
        chime(hz('E6'), d + 0.06, 0.4);
        break;
      /* 재능 컷인 — 슝- 하고 지나가는 스피드 + 묵직한 타격 + 반짝 */
      case 'skillCut':
        (function(){
          var k = opt.k == null ? 0 : Math.max(0, Math.min(11, opt.k));
          var scale = ['C6','D6','E6','G6','A6'];
          noise({ freq:300, to:4600, filter:'bandpass', dur:0.21, gain:0.05, q:0.9, delay:d });
          tone({ freq:172, to:54, type:'sine', dur:0.26, gain:0.085, delay:d + 0.03, glide:0.6 });
          noise({ freq:1100, to:180, filter:'lowpass', dur:0.13, gain:0.045, q:0.8, delay:d + 0.03 });
          box(hz(scale[k % 5]), d + 0.13, 0.05, 0.45, 'triangle');
          chime(hz(scale[(k + 2) % 5]), d + 0.21, 0.55);
        })();
        break;
      case 'mineSettle':                             /* 탐험 정산 — 성취감 있는 팡파르 */
        (function(){
          var arp = ['C5','E5','G5','C6'];
          for(var i=0;i<arp.length;i++) box(hz(arp[i]), d + i * 0.09, 0.05, 0.55, 'triangle');
          chime(hz('E6'), d + 0.40, 0.6);
          chime(hz('G6'), d + 0.50, 0.4);
          tone({ freq:hz('C4'), type:'sine', dur:1.0, gain:0.028, delay:d + 0.05, attack:0.1 });
        })();
        break;
      /* 알까기 */
      case 'sling':                                  /* 고무줄을 놓는 순간 — 팡 */
        (function(){
          var k = opt.g == null ? 1 : Math.max(.4, Math.min(1.3, opt.g));
          noise({ freq:520, to:2600, filter:'bandpass', dur:0.16, gain:0.072*k, q:0.85, delay:d });
          tone({ freq:168, to:64, type:'sine', dur:0.19, gain:0.075*k, delay:d, glide:0.55 });
          tone({ freq:940, to:320, type:'triangle', dur:0.10, gain:0.030*k, delay:d });
        })();
        break;
      case 'bump':                                   /* 인형끼리 부딪힘 — 포근한 툭 */
        (function(){
          var k = opt.g == null ? 1 : Math.max(.35, Math.min(1.2, opt.g));
          tone({ freq:320, to:190, type:'sine', dur:0.12, gain:0.052*k, delay:d, glide:0.8 });
          noise({ freq:900, filter:'bandpass', dur:0.05, gain:0.024*k, q:1.5, delay:d });
        })();
        break;
      case 'wall':                                   /* 벽·바닥에 부딪힘 — 낮은 툭 */
        (function(){
          var k = opt.g == null ? 1 : Math.max(.3, Math.min(1.1, opt.g));
          tone({ freq:232, to:132, type:'sine', dur:0.13, gain:0.048*k, delay:d, glide:0.7 });
          noise({ freq:300, to:170, filter:'lowpass', dur:0.09, gain:0.030*k, delay:d });
        })();
        break;
      /* 획득 */
      case 'gotCommon':                              /* ★·★★ — 짧은 두 음 */
        box(hz('E6'), d, 0.055, 0.34);
        box(hz('G6'), d + 0.105, 0.048, 0.42);
        break;
      case 'gotRare':                                /* ★★★ — 맑은 종소리 */
        chime(hz('E6'), d, 1);
        chime(hz('B6'), d + 0.10, 0.55);
        break;
      case 'gotSecret':                              /* ★★★★ — 한 박자 쉬고 작은 팡파르 */
        (function(){
          var arp = ['C5','E5','G5','C6','E6'];
          for(var i=0;i<arp.length;i++){
            box(hz(arp[i]), d + 0.20 + i * 0.085, 0.05, 0.5, 'triangle');
          }
          chime(hz('G6'), d + 0.60, 0.7);
          chime(hz('C7'), d + 0.72, 0.45);
          tone({ freq:hz('C4'), type:'sine', dur:0.9, gain:0.03, delay:d + 0.20, attack:0.08 });
        })();
        break;
      /* 기타 */
      case 'win':                                    /* 호환 — 작은 차임 */
        box(hz('G5'), d, 0.045, 0.3);
        chime(hz('C6'), d + 0.09, 0.6);
        break;
      case 'drop':                                   /* 호환 — 가구 배치 등 가벼운 퐁 */
        tone({ freq:380, to:170, type:'sine', dur:0.17, gain:0.05, delay:d, glide:0.8 });
        break;
      case 'slip':                                   /* 놓침 — 조용히 내려앉는 두 음 */
        box(hz('A4'), d, 0.035, 0.3, 'sine');
        box(hz('F4'), d + 0.12, 0.03, 0.36, 'sine');
        break;
      case 'tap':
        tone({ freq:1180, type:'sine', dur:0.045, gain:0.022, delay:d, attack:0.004 });
        break;
      case 'ticket':
        tone({ freq:900, type:'square', dur:0.07, gain:0.018, delay:d });
        tone({ freq:1240, type:'square', dur:0.09, gain:0.015, delay:d + 0.07 });
        break;
      case 'tension': setTension(opt.power || 0); break;
      default: break;
    }
  }

  /* ---------- 크레인 모터 (내려가는 동안만) ---------- */
  function motorStart(){
    var c = gate(); if(!c) return;
    motorStop(0.05);
    try {
      var t = now();
      var o1 = c.createOscillator(), o2 = c.createOscillator();
      var lfo = c.createOscillator(), lfoGain = c.createGain();
      var f = c.createBiquadFilter(), g = c.createGain();
      o1.type = 'sawtooth'; o1.frequency.value = 58;
      o2.type = 'triangle'; o2.frequency.value = 92;
      lfo.type = 'sine'; lfo.frequency.value = 23;
      lfoGain.gain.value = 6;                    /* 살짝 흔들리는 톱니 결 */
      lfo.connect(lfoGain); lfoGain.connect(o1.frequency);
      f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 0.9;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.034, t + 0.06);
      o1.connect(f); o2.connect(f); f.connect(g); g.connect(sfxBus);
      o1.start(t); o2.start(t); lfo.start(t);
      motor = { o1:o1, o2:o2, lfo:lfo, g:g };
    } catch(e){ motor = null; }
  }
  function motorStop(fade){
    var m = motor; if(!m) return;
    motor = null;
    try {
      var t = now(), d = fade == null ? 0.12 : fade;
      m.g.gain.cancelScheduledValues(t);
      m.g.gain.setValueAtTime(Math.max(0.0001, m.g.gain.value), t);
      m.g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      m.o1.stop(t + d + 0.02); m.o2.stop(t + d + 0.02); m.lfo.stop(t + d + 0.02);
    } catch(e){}
  }

  /* ---------- 푸쉬 장력음 (당길수록 살짝 올라간다) ---------- */
  function setTension(power){
    var p = Math.max(0, Math.min(1, power || 0));
    if(p < 0.04){ tensionStop(); return; }
    var c = gate(); if(!c) return;
    var t = now();
    if(!tension){
      try {
        var o = c.createOscillator(), sub = c.createOscillator();
        var vib = c.createOscillator(), vibGain = c.createGain();
        var f = c.createBiquadFilter(), g = c.createGain();
        o.type = 'triangle'; sub.type = 'sine'; sub.frequency.value = 55;
        vib.type = 'sine'; vib.frequency.value = 5.6; vibGain.gain.value = 3.2;
        vib.connect(vibGain); vibGain.connect(o.frequency);
        f.type = 'lowpass'; f.frequency.value = 1100; f.Q.value = 1.4;
        g.gain.setValueAtTime(0.0001, t);
        o.connect(f); sub.connect(f); f.connect(g); g.connect(sfxBus);
        o.start(t); sub.start(t); vib.start(t);
        tension = { o:o, sub:sub, vib:vib, g:g, power:-1 };
      } catch(e){ tension = null; return; }
    }
    try {
      var base = 104 + 128 * p;
      tension.o.frequency.setTargetAtTime(base, t, 0.045);
      tension.sub.frequency.setTargetAtTime(55 + 22 * p, t, 0.08);
      var level = 0.010 + 0.014 * p;
      tension.g.gain.setTargetAtTime(level, t, 0.05);
      tension.power = p;
    } catch(e){}
  }
  function tensionStop(fade){
    var n = tension; if(!n) return;
    tension = null;
    try {
      var t = now(), d = fade == null ? 0.10 : fade;
      n.g.gain.cancelScheduledValues(t);
      n.g.gain.setValueAtTime(Math.max(0.0001, n.g.gain.value), t);
      n.g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      n.o.stop(t + d + 0.02); n.sub.stop(t + d + 0.02); n.vib.stop(t + d + 0.02);
    } catch(e){}
  }

  /* =========================================================
     배경음악 — 오르골 녹음 파일(assets/audio/bgm-orgel.mp3) 루프
     · 예전 WebAudio 합성 루프(마을/뽑기방/푸쉬)를 이 한 곡이 대신한다.
     · <audio> 요소를 만들 수 있으면 bgmBus 에 물려 볼륨·페이드·덕킹을
       WebAudio 쪽에서 처리하고, 물리지 못하는 환경에서는 요소 볼륨으로 대신한다.
     · 모바일 자동재생 정책: 첫 제스처(unlock) 전에는 만들지도 재생하지도 않는다.
     ========================================================= */
  var BGM_URL = 'assets/audio/bgm-orgel.mp3';
  var BG_ON_LEVEL = 0.52;          /* 평소 배경음악 볼륨 */
  var BG_DUCK_LEVEL = 0.20;        /* NPC 대사가 나오는 동안 */
  var TRACK_SCENES = ['town', 'room', 'push'];
  var scene = 'town', bgmEl = null, bgmRouted = false, bgmStopTimer = null;
  var ducked = false, bgmOut = 0;

  function bgmTarget(){ return ducked ? BG_DUCK_LEVEL : BG_ON_LEVEL; }

  /* 오디오 요소를 한 번만 만들고, 가능하면 bgmBus 에 물린다.
     물리면 볼륨·페이드·음소거가 효과음과 같은 마스터 게인을 타므로
     iOS 처럼 element.volume 을 무시하는 브라우저에서도 똑같이 동작한다. */
  function bgmElement(){
    if(bgmEl) return bgmEl;
    var el;
    try { el = new Audio(); } catch(e){ return null; }
    el.loop = true;
    el.preload = 'auto';
    try { el.setAttribute('playsinline', ''); } catch(e){}
    try { el.src = BGM_URL; } catch(e){ return null; }
    bgmEl = el;
    bgmRouted = false;
    if(ctx && bgmBus){
      try {
        var src = ctx.createMediaElementSource(el);
        src.connect(bgmBus);
        bgmRouted = true;
      } catch(e){ bgmRouted = false; }
    }
    if(!bgmRouted){ try { el.volume = 0; } catch(e){} }
    return el;
  }

  function setBgmOutput(level, fade){
    var v = Math.max(0.0001, Math.min(1, level));
    bgmOut = level <= 0.0005 ? 0 : v;
    var f = fade == null ? 0.35 : fade;
    if(bgmRouted && bgmBus){
      try {
        var t = now();
        var cur = Math.max(0.0001, bgmBus.gain.value);
        bgmBus.gain.cancelScheduledValues(t);
        bgmBus.gain.setValueAtTime(cur, t);
        bgmBus.gain.exponentialRampToValueAtTime(v, t + f);
        return;
      } catch(e){}
    }
    if(bgmEl){ try { bgmEl.volume = v; } catch(e){} }
  }

  function startBgm(){
    if(!bgmOn || !enabled) return;
    if(!unlocked) return;                 /* 첫 제스처 전에는 시도하지 않는다 */
    var c = ensure(); if(!c) return;
    if(c.state !== 'running'){ try { c.resume(); } catch(e){} }
    var el = bgmElement(); if(!el) return;
    if(bgmStopTimer){ clearTimeout(bgmStopTimer); bgmStopTimer = null; }
    if(el.paused || Math.abs(bgmOut - bgmTarget()) > 0.01) setBgmOutput(bgmTarget(), 0.6);
    if(!el.paused) return;
    try {
      var p = el.play();
      if(p && typeof p.then === 'function'){
        p.then(function(){
          /* 차단됐다가 풀린 경우 — 그 사이 꺼졌으면 다시 멈춘다 */
          if(!bgmOn || !enabled) stopBgm(0.25);
        }, function(){
          /* 자동재생 차단 — 다음 제스처·화면 전환에서 다시 시도한다 */
          setBgmOutput(0, 0.05);
        });
      }
    } catch(e){}
  }

  function stopBgm(fade){
    var el = bgmEl;
    if(bgmStopTimer){ clearTimeout(bgmStopTimer); bgmStopTimer = null; }
    if(!el) return;
    var d = fade == null ? 0.4 : fade;
    setBgmOutput(0, d);
    /* 페이드가 끝난 뒤 실제로 멈춘다. 그 사이 다시 켜지면 멈추지 않는다. */
    bgmStopTimer = setTimeout(function(){
      bgmStopTimer = null;
      try { if(!bgmOn || !enabled || document.hidden) el.pause(); } catch(e){}
    }, d * 1000 + 80);
  }

  function setScene(name){
    /* 녹음 한 곡을 모든 화면에서 같은 볼륨으로 쓴다. 화면 이름만 기억한다. */
    scene = TRACK_SCENES.indexOf(name) >= 0 ? name : 'town';
  }

  /* NPC 대사(js/voice.js)가 시작·종료될 때 부른다 — 배경음악을 살짝 낮춘다. */
  function setDuck(on){
    on = !!on;
    if(ducked === on) return;
    ducked = on;
    if(bgmEl && !bgmEl.paused) setBgmOutput(bgmTarget(), on ? 0.18 : 0.5);
  }

  /* ---------- 전체 설정 ---------- */
  function applyMaster(){
    if(!master) return;
    try { master.gain.setTargetAtTime(enabled ? masterLevel : 0.0001, now(), 0.05); } catch(e){}
  }
  function setMaster(v){
    enabled = !!v;
    applyMaster();
    if(enabled){ if(bgmOn) startBgm(); }
    else { tensionStop(0.05); motorStop(0.05); stopBgm(0.25); }
  }
  function setBgm(v){
    bgmOn = !!v;
    if(bgmOn && enabled) startBgm();
    else stopBgm(0.3);
  }
  function init(opt){
    opt = opt || {};
    if(typeof opt.master === 'boolean') enabled = opt.master;
    if(typeof opt.bgm === 'boolean') bgmOn = opt.bgm;
    if(ctx){ applyMaster(); if(bgmOn && enabled) startBgm(); }
  }

  /* 첫 사용자 제스처에서 오디오를 연다 (모바일 자동재생 정책) */
  ['pointerdown','touchstart','keydown','mousedown'].forEach(function(type){
    document.addEventListener(type, unlock, { capture:true, passive:true });
  });
  document.addEventListener('visibilitychange', function(){
    if(!ctx) return;
    if(document.hidden){ stopBgm(0.25); }
    else if(bgmOn && enabled){ try { ctx.resume(); } catch(e){} startBgm(); }
  });

  window.ClawAudio = {
    init: init, unlock: unlock, sfx: sfx,
    setMaster: setMaster, setBgm: setBgm, setScene: setScene,
    setTension: setTension, motor: motorStart, motorStop: motorStop,
    chime: chime, box: box,
    duck: setDuck,                       /* js/voice.js 대사 재생 동안 BGM 낮추기 */
    get enabled(){ return enabled; },
    get bgmEnabled(){ return bgmOn; },
    get state(){ return ctx ? ctx.state : 'none'; },
    get scene(){ return scene; },
    get track(){ return bgmEl ? 'orgel' : null; },
    get bgmPlaying(){ return !!(bgmEl && !bgmEl.paused); },
    get bgmLevel(){ return bgmOut; },
    get bgmSrc(){ return bgmEl ? bgmEl.currentSrc || bgmEl.src : null; },
    /* 검수용 — <audio> 요소 자체(loop·currentTime·readyState)를 본다 */
    get bgmElement(){ return bgmEl; },
    get ctx(){ return ctx; },
    /* 검수용 — 실제로 소리가 흐르는지 분석기로 재볼 수 있게 버스만 내준다 */
    get bus(){ return { master:master, sfx:sfxBus, bgm:bgmBus }; }
  };
})();
