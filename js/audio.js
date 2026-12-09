(function(){
  'use strict';

  /* =========================================================
     audio.js — 클로 타운 소리 (효과음 + 배경음악)
     · 외부 음원 파일을 쓰지 않고 WebAudio 파형만으로 합성한다.
       (저작권 0% · 상업 이용 가능 · 추가 다운로드 없음)
     · 효과음: 크레인 모터/집게/출구, 푸쉬 장력/톡/툭/퐁, 등급별 획득
     · 배경음악: 오르골 + 파스텔 패드 루프 (마을 / 뽑기방 / 푸쉬)
     · 모바일 자동재생 정책: 첫 터치·클릭·키 입력에서 컨텍스트를 연다.
     · 음소거: master(효과음+배경음악) / bgm(배경음악만) 두 겹.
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
    if(bgmOn && !schedTimer) startBgm();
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
     배경음악 — 오르골 + 파스텔 패드 루프
     ========================================================= */
  var TRACKS = {
    /* 마을 — 밝고 포근한 C 장조 4바 */
    town: { bpm:74, pattern:[0,2,1,3,2,1,3,2], boxGain:0.042, padGain:0.035, sparkle:0.5,
      bars:[ ['C4','E4','G4','B4'], ['A3','C4','E4','G4'], ['F3','A3','C4','E4'], ['G3','B3','D4','G4'] ] },
    /* 뽑기방 — 조금 느리고 몽글몽글한 F 장조 */
    room: { bpm:68, pattern:[0,-1,2,1,3,-1,2,1], boxGain:0.038, padGain:0.04, sparkle:0.35,
      bars:[ ['F3','A3','C4','E4'], ['D4','F4','A4','C5'], ['B3','D4','F4','A4'], ['C4','E4','G4','B4'] ] },
    /* 푸쉬 — 성긴 음, 낮은 패드 */
    push: { bpm:60, pattern:[0,-1,-1,2,-1,1,-1,-1], boxGain:0.036, padGain:0.045, sparkle:0.22,
      bars:[ ['D4','F4','A4','C5'], ['B3','D4','F4','A4'], ['G3','B3','D4','F4'], ['A3','C4','E4','G4'] ] }
  };
  var BG_ON_LEVEL = 0.5;
  var scene = 'town', trackName = null, schedTimer = null, nextStepTime = 0, stepIndex = 0;

  function startBgm(){
    if(!bgmOn || !enabled) return;
    if(!ctx && !unlocked) return;      /* 첫 제스처 전에는 컨텍스트를 만들지 않는다 */
    var c = ensure(); if(!c) return;
    if(c.state !== 'running'){ try { c.resume(); } catch(e){} }
    useTrack(scene);
    if(schedTimer) return;
    nextStepTime = now() + 0.08;
    stepIndex = 0;
    schedTimer = setInterval(tick, 220);
    if(bgmBus) bgmBus.gain.setTargetAtTime(BG_ON_LEVEL, now(), 0.5);
  }
  function stopBgm(fade){
    if(schedTimer){ clearInterval(schedTimer); schedTimer = null; }
    if(bgmBus){
      try {
        var t = now();
        bgmBus.gain.cancelScheduledValues(t);
        bgmBus.gain.setValueAtTime(Math.max(0.0001, bgmBus.gain.value), t);
        bgmBus.gain.exponentialRampToValueAtTime(0.0001, t + (fade == null ? 0.4 : fade));
      } catch(e){}
    }
    trackName = null;
  }
  function useTrack(name){
    if(trackName === name) return;
    trackName = name;
  }
  function setScene(name){
    var next = TRACKS[name] ? name : 'town';
    if(next === scene) return;
    scene = next;
    if(!bgmOn || !enabled) return;
    if(!schedTimer){ startBgm(); return; }
    /* 부드럽게 갈아탄다 — 예약된 음은 두고 곡만 바꾼다 */
    useTrack(scene);
    stepIndex = 0;
    nextStepTime = Math.max(nextStepTime, now() + 0.12);
  }

  function pad(chordNotes, t, barDur, tr){
    var c = ctx, i;
    for(i=0;i<chordNotes.length;i++){
      (function(freq){
        var o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
        o.type = 'sine'; o.frequency.value = freq;
        o2.type = 'triangle'; o2.frequency.value = freq * 1.0035;
        f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 0.4;
        var peak = tr.padGain / Math.sqrt(chordNotes.length);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(peak, t + barDur * 0.35);
        g.gain.exponentialRampToValueAtTime(0.0001, t + barDur * 1.02);
        o.connect(f); o2.connect(f); f.connect(g); g.connect(bgmBus);
        o.start(t); o2.start(t);
        o.stop(t + barDur * 1.05); o2.stop(t + barDur * 1.05);
      })(hz(chordNotes[i]) / 2);
    }
  }
  function bgmBox(freq, t, gain, dur){
    var c = ctx, o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), g2 = c.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2.004;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(gain * 0.28, t + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.exponentialRampToValueAtTime(gain * 0.30, t + 0.006);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.45);
    o.connect(g); o2.connect(g2); g.connect(bgmBus); g2.connect(bgmBus);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  }
  function tick(){
    if(!ctx || !bgmOn || !enabled){ return; }
    var tr = TRACKS[trackName] || TRACKS.town;
    var eighth = 30 / tr.bpm;            /* 8분음표 길이(초) */
    var horizon = now() + 0.55;
    var guard = 0;
    while(nextStepTime < horizon && guard++ < 16){
      var st = stepIndex % 8;
      var bar = Math.floor(stepIndex / 8) % tr.bars.length;
      var chord = tr.bars[bar];
      if(st === 0) pad(chord, nextStepTime, eighth * 8, tr);
      var pick = tr.pattern[st];
      if(pick >= 0 && chord[pick]){
        var f = hz(chord[pick]) * (pick >= 3 ? 2 : 1);
        bgmBox(f, nextStepTime, tr.boxGain, 0.9 + Math.random() * 0.4);
        if(Math.random() < tr.sparkle * 0.5){
          bgmBox(f * 2, nextStepTime + eighth * 0.5, tr.boxGain * 0.35, 0.7);
        }
      }
      nextStepTime += eighth;
      stepIndex++;
    }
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
    get enabled(){ return enabled; },
    get bgmEnabled(){ return bgmOn; },
    get state(){ return ctx ? ctx.state : 'none'; },
    get scene(){ return scene; },
    get track(){ return trackName; },
    get ctx(){ return ctx; },
    /* 검수용 — 실제로 소리가 흐르는지 분석기로 재볼 수 있게 버스만 내준다 */
    get bus(){ return { master:master, sfx:sfxBus, bgm:bgmBus }; }
  };
})();
