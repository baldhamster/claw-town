/* =========================================================
   art-m2.js — 아기 동물원관 8종 (오리지널)
   ========================================================= */

/* 유자 올린 카피바라 — 넓적한 몸, 반쯤 감긴 눈, 유자 한 알 */
ART.capybara_yuzu = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;
  var P = s ? col.body : '#f6b93b', PL = s ? col.body : '#ffe07a';

  /* 엉덩이 그늘 */
  c.save(); c.globalAlpha = 0.18; c.fillStyle = F[2];
  c.beginPath(); c.ellipse(0, 0.86, 0.62, 0.16, 0, 0, 6.2832); c.fill(); c.restore();

  /* 몸통 — 넓고 네모난 카피바라 체형 */
  c.beginPath();
  c.moveTo(-0.52, -0.18);
  c.bezierCurveTo(-0.76, 0.06, -0.80, 0.76, -0.46, 0.94);
  c.bezierCurveTo(-0.20, 1.06, 0.20, 1.06, 0.46, 0.94);
  c.bezierCurveTo(0.80, 0.76, 0.76, 0.06, 0.52, -0.18);
  c.bezierCurveTo(0.34, -0.36, -0.34, -0.36, -0.52, -0.18);
  c.closePath(); soft(c, F, 0, 0.46, 1.06);
  bellyPatch(c, 0, 0.56, 0.40, 0.40, B, 0.95);
  if(!s) stitch(c, -0.30, 0.34, -0.30, 0.82, 'rgba(90,60,30,.20)');

  /* 뒤 발 */
  paw(c, -0.36, 0.93, 0.18, 0.10, 0.05, F);
  paw(c,  0.36, 0.93, 0.18, 0.10, -0.05, F);

  /* 머리 — 몸에 붙은 둥근 네모 */
  c.beginPath();
  c.moveTo(-0.54, -0.46);
  c.bezierCurveTo(-0.62, -0.78, -0.30, -0.96, 0.00, -0.96);
  c.bezierCurveTo(0.30, -0.96, 0.62, -0.78, 0.54, -0.46);
  c.bezierCurveTo(0.50, -0.14, 0.30, -0.04, 0.00, -0.04);
  c.bezierCurveTo(-0.30, -0.04, -0.50, -0.14, -0.54, -0.46);
  c.closePath(); soft(c, F, 0, -0.50, 0.94);
  if(!s){ hl(c, -0.22, -0.78, 0.24, 0.12, -0.35, 0.20); }

  /* 작은 귀 */
  oval(c, -0.46, -0.86, 0.13, 0.11, -0.35, F[2]);
  oval(c,  0.46, -0.86, 0.13, 0.11,  0.35, F[2]);
  if(!s){
    c.save(); c.globalAlpha = 0.55;
    oval(c, -0.46, -0.86, 0.075, 0.06, -0.35, A);
    oval(c,  0.46, -0.86, 0.075, 0.06,  0.35, A);
    c.restore();
  }

  /* 눈 — 반쯤 감긴 느긋한 눈 */
  eyeSleepy(c, -0.25, -0.52, 0.085, 0.075, E);
  eyeSleepy(c,  0.25, -0.52, 0.085, 0.075, E);
  /* 넓적한 코 */
  c.beginPath(); c.ellipse(0, -0.22, 0.20, 0.12, 0, 0, 6.2832);
  c.fillStyle = s ? col.dark : '#6b4a2c'; c.fill();
  if(!s){ hl(c, -0.06, -0.26, 0.08, 0.035, -0.2, 0.22); }
  mouthW(c, 0, -0.08, 0.09, s ? null : 'rgba(80,50,30,.65)');
  if(!s) cfWhiskers(c, -0.13, 0.80, 'rgba(80,55,35,.38)', 0.013);
  blushStd(c, col, 0.42, -0.24, s ? 0 : 0.30);

  /* 앞발 */
  paw(c, -0.44, 0.72, 0.14, 0.09, 0.30, F);
  paw(c,  0.44, 0.72, 0.14, 0.09, -0.30, F);

  /* 머리 위 유자 */
  if(!s){
    c.save(); c.globalAlpha = 0.22; c.fillStyle = '#000';
    c.beginPath(); c.ellipse(0, -0.94, 0.26, 0.08, 0, 0, 6.2832); c.fill(); c.restore();
  }
  var g = c.createRadialGradient(-0.08, -1.10, 0.02, 0, -1.02, 0.30);
  g.addColorStop(0, PL); g.addColorStop(0.6, P); g.addColorStop(1, s ? col.dark : '#d99a1a');
  c.beginPath(); c.arc(0, -1.02, 0.255, 0, 6.2832); c.fillStyle = g; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#c9860a'; c.lineWidth = 0.012;
    for(var i=0;i<7;i++){ var a = i*0.9;
      c.beginPath(); c.arc(0, -1.02, 0.22, a, a+0.3); c.stroke(); }
    c.restore();
    leaf(c, 0.03, -1.24, 0.10, 0.16, 0.5, '#5a9a3a');
    hl(c, -0.09, -1.10, 0.07, 0.045, -0.4, 0.45);
  }
};

/* 아기 수달 — 배 위에 누워 조개를 안고 웃는 */
ART.otter_baby = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;
  var SHELL = s ? col.body : '#f2c9c0', SHELL2 = s ? col.dark : '#d99a92';

  /* 꼬리 — 오른쪽으로 길게 */
  c.beginPath();
  c.moveTo(0.35, 0.52);
  c.bezierCurveTo(0.78, 0.72, 1.10, 0.52, 1.12, 0.24);
  c.bezierCurveTo(0.96, 0.36, 0.72, 0.36, 0.52, 0.26);
  c.closePath(); soft(c, F, 0.78, 0.46, 0.62);

  /* 누운 몸통 */
  c.beginPath(); c.ellipse(0, 0.44, 0.72, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, 0.40, 1.02);
  /* 크림색 얼굴·배 */
  c.beginPath(); c.ellipse(0, 0.50, 0.50, 0.34, 0, 0, 6.2832);
  c.fillStyle = B; c.fill();
  if(!s) stitchArc(c, 0, 0.30, 0.42, 0.30, 'rgba(90,60,40,.22)');

  /* 뒤 발 (위로 살짝 든) */
  paw(c, -0.46, 0.16, 0.15, 0.11, 0.9, F);
  paw(c,  0.46, 0.16, 0.15, 0.11, -0.9, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.34, 0.55, 0.50, 0, 0, 6.2832);
  soft(c, F, 0, -0.40, 0.90);
  /* 얼굴 크림 패치 */
  c.beginPath(); c.ellipse(0, -0.20, 0.36, 0.28, 0, 0, 6.2832);
  c.fillStyle = B; c.fill();

  /* 귀 */
  oval(c, -0.44, -0.66, 0.15, 0.14, -0.4, F[2]);
  oval(c,  0.44, -0.66, 0.15, 0.14,  0.4, F[2]);
  if(!s){ c.save(); c.globalAlpha = 0.5;
    oval(c, -0.44, -0.66, 0.075, 0.07, -0.4, A);
    oval(c,  0.44, -0.66, 0.075, 0.07,  0.4, A); c.restore(); }

  /* 눈·코·입 */
  eyeBead(c, -0.22, -0.40, 0.080, 0.090, E);
  eyeBead(c,  0.22, -0.40, 0.080, 0.090, E);
  nose(c, 0, -0.20, 0.075, 0.060, s ? col.dark : '#3a2618');
  mouthOpen(c, 0, -0.05, 0.10, 0.085, s ? col.dark : '#8a4a48', s ? col.dark : '#f28a8a');
  if(!s){ cfWhiskers(c, -0.16, 0.84, 'rgba(60,40,25,.40)', 0.012);
    hl(c, -0.20, -0.62, 0.16, 0.08, -0.4, 0.22); }

  /* 조개 껍데기 */
  c.save(); c.translate(0, 0.30); c.rotate(-0.08);
  c.beginPath(); c.ellipse(0, 0, 0.30, 0.24, 0, 0, 6.2832);
  c.fillStyle = SHELL; c.fill();
  if(!s){
    c.strokeStyle = SHELL2; c.lineWidth = 0.018; c.lineCap = 'round';
    for(var i=-2;i<=2;i++){
      c.beginPath(); c.moveTo(0, 0.20); c.quadraticCurveTo(i*0.10, 0.02, i*0.13, -0.19); c.stroke();
    }
    c.beginPath(); c.ellipse(0, 0.08, 0.20, 0.06, 0, 0, 6.2832);
    c.globalAlpha = 0.35; c.fillStyle = '#fff'; c.fill();
  }
  c.restore();

  /* 조개를 감싼 앞발 */
  paw(c, -0.28, 0.24, 0.13, 0.10, 0.5, F);
  paw(c,  0.28, 0.24, 0.13, 0.10, -0.5, F);
  if(!s) hl(c, -0.05, -0.70, 0.18, 0.09, -0.35, 0.20);
};

/* 리본 생쥐 — 새하얀 털, 동그란 귀, 빨간 리본 */
ART.bichon = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;
  var PUFF = s ? col.body : '#ffffff', PUFF2 = s ? col.dark : '#efe8e0';

  function puff(x, y, r, tone){
    c.beginPath(); c.arc(x, y, r, 0, 6.2832);
    c.fillStyle = tone || PUFF; c.fill();
  }
  /* 몸 구름 */
  puff(0, 0.55, 0.52);
  puff(-0.38, 0.48, 0.32);
  puff( 0.38, 0.48, 0.32);
  puff(-0.30, 0.80, 0.28);
  puff( 0.30, 0.80, 0.28);
  puff(0, 0.86, 0.30, PUFF2);
  if(!s){
    c.save(); c.globalAlpha = 0.35; c.fillStyle = F[2];
    c.beginPath(); c.ellipse(0, 0.92, 0.40, 0.10, 0, 0, 6.2832); c.fill(); c.restore();
  }
  /* 배 */
  bellyPatch(c, 0, 0.56, 0.28, 0.28, B, 0.9);

  /* 머리 구름 */
  puff(0, -0.34, 0.46);
  puff(-0.36, -0.28, 0.28);
  puff( 0.36, -0.28, 0.28);
  puff(-0.26, -0.62, 0.24);
  puff( 0.26, -0.62, 0.24);
  puff(0, -0.72, 0.26);
  puff(-0.46, -0.50, 0.20);
  puff( 0.46, -0.50, 0.20);
  /* 귀 — 구름 덩어리처럼 처진 귀 */
  puff(-0.50, -0.18, 0.20, PUFF2);
  puff( 0.50, -0.18, 0.20, PUFF2);

  if(!s){
    /* 곱슬 결 */
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#e3dad0'; c.lineWidth = 0.014; c.lineCap = 'round';
    [[-0.20,0.40],[0.22,0.44],[-0.10,0.66],[0.14,0.70],[-0.24,-0.42],[0.24,-0.44],[0,-0.58],[-0.38,-0.16],[0.38,-0.16]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], 0.075, 0.4, 3.6); c.stroke();
    });
    c.restore();
  }

  /* 얼굴 — 털 사이로 콕 */
  eyeBead(c, -0.18, -0.34, 0.070, 0.082, E);
  eyeBead(c,  0.18, -0.34, 0.070, 0.082, E);
  nose(c, 0, -0.17, 0.068, 0.052, s ? col.dark : '#3a3038');
  mouthW(c, 0, -0.05, 0.07, s ? null : 'rgba(60,45,50,.60)');
  blushStd(c, col, 0.33, -0.18, s ? 0 : 0.35);
  /* 리본 */
  if(!s){
    var R = '#f08aa8', R2 = '#d96a8a';
    c.save(); c.translate(0, 0.06);
    c.beginPath(); c.moveTo(-0.02, 0); c.lineTo(-0.20, -0.10); c.quadraticCurveTo(-0.26, 0, -0.20, 0.10); c.closePath(); c.fillStyle = R; c.fill();
    c.beginPath(); c.moveTo(0.02, 0); c.lineTo(0.20, -0.10); c.quadraticCurveTo(0.26, 0, 0.20, 0.10); c.closePath(); c.fill();
    c.beginPath(); c.arc(0, 0, 0.055, 0, 6.2832); c.fillStyle = R2; c.fill();
    c.restore();
  }
  if(!s) hl(c, -0.20, -0.60, 0.14, 0.07, -0.3, 0.55);
};

/* 레서판다 — 하얀 얼굴 마스크, 줄무늬 꼬리 */
ART.redpanda = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye, W = s ? col.top : '#f4e3cc';

  /* 줄무늬 꼬리 — 앞으로 감김 */
  c.beginPath();
  c.moveTo(0.34, 0.72);
  c.bezierCurveTo(0.86, 1.04, 1.24, 0.52, 1.02, 0.10);
  c.bezierCurveTo(0.90, -0.10, 0.62, -0.06, 0.56, 0.14);
  c.bezierCurveTo(0.72, 0.16, 0.80, 0.36, 0.70, 0.50);
  c.bezierCurveTo(0.60, 0.62, 0.46, 0.60, 0.30, 0.52);
  c.closePath(); soft(c, F, 0.86, 0.44, 0.66);
  if(!s){
    c.save(); c.beginPath();
    c.moveTo(0.34, 0.72);
    c.bezierCurveTo(0.86, 1.04, 1.24, 0.52, 1.02, 0.10);
    c.bezierCurveTo(0.90, -0.10, 0.62, -0.06, 0.56, 0.14);
    c.bezierCurveTo(0.72, 0.16, 0.80, 0.36, 0.70, 0.50);
    c.bezierCurveTo(0.60, 0.62, 0.46, 0.60, 0.30, 0.52);
    c.closePath(); c.clip();
    c.globalAlpha = 0.55; c.fillStyle = '#7a3a1c';
    for(var i=0;i<4;i++){ c.beginPath(); c.ellipse(0.86, 0.16 + i*0.20, 0.28, 0.070, 0.25, 0, 6.2832); c.fill(); }
    c.restore();
  }

  /* 몸 */
  c.beginPath();
  c.moveTo(-0.44, 0.02);
  c.bezierCurveTo(-0.72, 0.30, -0.74, 0.78, -0.38, 0.94);
  c.bezierCurveTo(-0.12, 1.04, 0.12, 1.04, 0.38, 0.94);
  c.bezierCurveTo(0.74, 0.78, 0.72, 0.30, 0.44, 0.02);
  c.closePath(); soft(c, F, 0, 0.46, 1.02);
  bellyPatch(c, 0, 0.52, 0.30, 0.40, '#4a2a1c', 0.55);

  /* 발 */
  paw(c, -0.32, 0.94, 0.17, 0.09, 0.04, F);
  paw(c,  0.32, 0.94, 0.17, 0.09, -0.04, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.32, 0.58, 0.52, 0, 0, 6.2832);
  soft(c, F, 0, -0.38, 0.92);

  /* 귀 */
  cfEar(c, -0.44, -0.74, 0.17, 0.26, -0.28, F[2], s ? col.dark : '#f4e3cc', null);
  cfEar(c,  0.44, -0.74, 0.17, 0.26,  0.28, F[2], s ? col.dark : '#f4e3cc', null);

  /* 하얀 얼굴 마스크 */
  if(!s){
    c.beginPath();
    c.moveTo(-0.58, -0.40);
    c.bezierCurveTo(-0.50, -0.72, -0.16, -0.82, 0, -0.62);
    c.bezierCurveTo(0.16, -0.82, 0.50, -0.72, 0.58, -0.40);
    c.bezierCurveTo(0.48, 0.04, 0.20, 0.14, 0, 0.10);
    c.bezierCurveTo(-0.20, 0.14, -0.48, 0.04, -0.58, -0.40);
    c.closePath(); c.fillStyle = W; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
    /* 볼의 하얀 점 */
    oval(c, -0.46, -0.08, 0.055, 0.045, 0, '#fff');
    oval(c,  0.46, -0.08, 0.055, 0.045, 0, '#fff');
  }
  /* 눈가 붉은 줄무늬 */
  if(!s){
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#8a3218'; c.lineWidth = 0.05; c.lineCap = 'round';
    c.beginPath(); c.moveTo(-0.44, -0.48); c.quadraticCurveTo(-0.32, -0.54, -0.22, -0.48); c.stroke();
    c.beginPath(); c.moveTo(0.44, -0.48); c.quadraticCurveTo(0.32, -0.54, 0.22, -0.48); c.stroke();
    c.restore();
  }
  /* 눈 — 웃는 반달 */
  eyeHappy(c, -0.24, -0.38, 0.09, s ? col.dark : '#2a1a12');
  eyeHappy(c,  0.24, -0.38, 0.09, s ? col.dark : '#2a1a12');
  nose(c, 0, -0.20, 0.070, 0.055, s ? col.dark : '#3a2118');
  mouthW(c, 0, -0.07, 0.075, s ? null : 'rgba(60,30,20,.65)');
  if(!s) hl(c, -0.18, -0.64, 0.16, 0.08, -0.35, 0.25);
};

/* 아기 알파카 — 긴 목, 새침한 표정 */
ART.alpaca_baby = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;

  /* 몸 */
  c.beginPath(); c.ellipse(0, 0.52, 0.60, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, 0.48, 0.98);
  bellyPatch(c, 0, 0.56, 0.28, 0.30, B, 0.95);
  /* 다리 */
  limb(c, -0.28, 0.72, -0.30, 0.98, 0.10, F, true);
  limb(c,  0.28, 0.72,  0.30, 0.98, 0.10, F, true);
  paw(c, -0.30, 1.00, 0.12, 0.06, 0, F);
  paw(c,  0.30, 1.00, 0.12, 0.06, 0, F);

  /* 목 */
  c.beginPath();
  c.moveTo(-0.22, 0.26);
  c.bezierCurveTo(-0.22, 0.00, -0.20, -0.24, -0.18, -0.40);
  c.lineTo(0.18, -0.40);
  c.bezierCurveTo(0.20, -0.24, 0.22, 0.00, 0.22, 0.26);
  c.closePath(); soft(c, F, 0, -0.06, 0.50);

  /* 머리 — 작고 둥근 */
  headBall(c, 0, -0.56, 0.42, 0.36, F, { n: 9, col: F[0], len: 0.12, seed: 0.4 });
  /* 머리 위 복슬털 */
  if(!s){
    c.save();
    cfTuft(c, 0, -0.86, 0.10, 0.18, 0, F[0]);
    cfTuft(c, -0.14, -0.85, 0.08, 0.15, -0.5, F[0]);
    cfTuft(c,  0.14, -0.85, 0.08, 0.15, 0.5, F[0]);
    c.restore();
  }
  /* 귀 — 잎사귀 모양 */
  c.save();
  c.beginPath(); c.moveTo(-0.26, -0.78); c.quadraticCurveTo(-0.44, -0.96, -0.36, -1.06);
  c.quadraticCurveTo(-0.20, -0.98, -0.18, -0.80); c.closePath();
  c.fillStyle = F[2]; c.fill();
  c.beginPath(); c.moveTo(0.26, -0.78); c.quadraticCurveTo(0.44, -0.96, 0.36, -1.06);
  c.quadraticCurveTo(0.20, -0.98, 0.18, -0.80); c.closePath();
  c.fillStyle = F[2]; c.fill();
  c.restore();

  /* 얼굴 */
  eyeBead(c, -0.16, -0.60, 0.065, 0.078, E);
  eyeBead(c,  0.16, -0.60, 0.065, 0.078, E);
  c.beginPath(); c.ellipse(0, -0.44, 0.14, 0.09, 0, 0, 6.2832);
  c.fillStyle = s ? col.dark : '#f7e2d2'; c.fill();
  nose(c, 0, -0.46, 0.050, 0.038, s ? col.dark : '#b98a72');
  mouthW(c, 0, -0.35, 0.055, s ? null : 'rgba(120,80,70,.6)');

  /* 분홍 목도리 */
  if(!s){
    c.save();
    c.beginPath();
    c.moveTo(-0.26, -0.18); c.quadraticCurveTo(0, -0.06, 0.26, -0.18);
    c.quadraticCurveTo(0.24, 0.02, 0, 0.04); c.quadraticCurveTo(-0.24, 0.02, -0.26, -0.18);
    c.closePath(); c.fillStyle = '#e9a7a0'; c.fill();
    c.beginPath(); c.moveTo(0.16, -0.02); c.lineTo(0.26, 0.16); c.lineTo(0.14, 0.14); c.closePath();
    c.fillStyle = '#d98f88'; c.fill();
    c.restore();
  }
  if(!s) hl(c, -0.12, -0.74, 0.12, 0.06, -0.4, 0.30);
};

/* 쿼카 — 세상에서 제일 웃는 얼굴 */
ART.quokka = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.42, 1.0);
  bellyPatch(c, 0, 0.50, 0.34, 0.38, B, 0.95);
  /* 발 */
  paw(c, -0.30, 0.94, 0.17, 0.09, 0.04, F);
  paw(c,  0.30, 0.94, 0.17, 0.09, -0.04, F);

  /* 머리 — 넓고 볼이 통통 */
  c.beginPath();
  c.ellipse(0, -0.34, 0.60, 0.52, 0, 0, 6.2832);
  soft(c, F, 0, -0.40, 0.94);
  /* 귀 — 동그란 귀 */
  oval(c, -0.48, -0.70, 0.18, 0.17, -0.3, F[1]);
  oval(c,  0.48, -0.70, 0.18, 0.17,  0.3, F[1]);
  if(!s){
    oval(c, -0.48, -0.70, 0.10, 0.09, -0.3, A);
    oval(c,  0.48, -0.70, 0.10, 0.09,  0.3, A);
  }
  /* 통통 볼 */
  if(!s){
    c.save(); c.globalAlpha = 0.5; oval(c, -0.36, -0.16, 0.20, 0.16, 0, B);
    oval(c, 0.36, -0.16, 0.20, 0.16, 0, B); c.restore();
  }
  /* 눈 */
  eyeBead(c, -0.23, -0.46, 0.080, 0.090, E);
  eyeBead(c,  0.23, -0.46, 0.080, 0.090, E);
  /* 코 */
  nose(c, 0, -0.26, 0.075, 0.058, s ? col.dark : '#4a3120');
  /* 큰 웃는 입 */
  if(!s){
    c.beginPath();
    c.moveTo(-0.20, -0.12);
    c.quadraticCurveTo(0, 0.10, 0.20, -0.12);
    c.quadraticCurveTo(0, 0.02, -0.20, -0.12);
    c.closePath(); c.fillStyle = '#8a4650'; c.fill();
    c.beginPath(); c.ellipse(0, -0.02, 0.055, 0.030, 0, 0, 6.2832); c.fillStyle = '#f28a8a'; c.fill();
  } else { mouthW(c, -0.10, 0.20, col.dark); }
  blushStd(c, col, 0.46, -0.20, s ? 0 : 0.40);

  /* 앞발에 든 잎 */
  paw(c, -0.36, 0.30, 0.13, 0.10, 0.5, F);
  paw(c,  0.36, 0.30, 0.13, 0.10, -0.5, F);
  if(!s){
    leaf(c, 0.02, 0.24, 0.10, 0.22, -0.25, '#6ab04a');
    leaf(c, -0.06, 0.24, 0.08, 0.18, 0.35, '#8fd06a');
  }
  if(!s) hl(c, -0.18, -0.68, 0.18, 0.09, -0.35, 0.24);
};

/* 사막여우 — 몸집 절반이 귀 */
ART.fennec = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;

  /* 꼬리 — 크게 말린 흰 끝 */
  c.beginPath();
  c.moveTo(0.36, 0.52);
  c.bezierCurveTo(0.86, 0.86, 1.18, 0.44, 1.06, 0.02);
  c.bezierCurveTo(0.96, -0.24, 0.66, -0.18, 0.66, 0.06);
  c.bezierCurveTo(0.82, 0.14, 0.86, 0.34, 0.76, 0.46);
  c.bezierCurveTo(0.62, 0.58, 0.46, 0.50, 0.34, 0.38);
  c.closePath(); soft(c, F, 0.90, 0.38, 0.64);
  if(!s){
    c.save(); c.beginPath();
    c.moveTo(0.36, 0.52);
    c.bezierCurveTo(0.86, 0.86, 1.18, 0.44, 1.06, 0.02);
    c.bezierCurveTo(0.96, -0.24, 0.66, -0.18, 0.66, 0.06);
    c.bezierCurveTo(0.82, 0.14, 0.86, 0.34, 0.76, 0.46);
    c.bezierCurveTo(0.62, 0.58, 0.46, 0.50, 0.34, 0.38);
    c.closePath(); c.clip();
    c.fillStyle = '#fffaf0';
    c.beginPath(); c.ellipse(1.02, 0.10, 0.30, 0.26, 0.4, 0, 6.2832); c.fill();
    c.restore();
  }

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.48, 0.96);
  bellyPatch(c, 0, 0.56, 0.28, 0.34, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);

  /* 거대한 귀 — 몸집 절반 */
  cfEar(c, -0.34, -0.70, 0.26, 0.56, -0.18, F[2], s ? col.dark : '#f6c9b0', null);
  cfEar(c,  0.34, -0.70, 0.26, 0.56,  0.18, F[2], s ? col.dark : '#f6c9b0', null);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.38, 0.56, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, -0.42, 0.88);
  /* 하얀 볼·주둥이 */
  if(!s){
    c.save(); c.globalAlpha = 0.95;
    oval(c, 0, -0.16, 0.26, 0.18, 0, '#fffaf0');
    oval(c, -0.40, -0.20, 0.16, 0.13, -0.2, '#fffaf0');
    oval(c,  0.40, -0.20, 0.16, 0.13,  0.2, '#fffaf0');
    c.restore();
  }
  /* 눈 — 큰 초롱눈 */
  eyeSpark(c, -0.22, -0.42, 0.088, 0.098, s ? col.dark : '#4a3020', s ? col.dark : '#2a1a10');
  eyeSpark(c,  0.22, -0.42, 0.088, 0.098, s ? col.dark : '#4a3020', s ? col.dark : '#2a1a10');
  nose(c, 0, -0.26, 0.070, 0.052, s ? col.dark : '#5a3a24');
  mouthW(c, 0, -0.12, 0.070, s ? null : 'rgba(70,45,30,.6)');
  blushStd(c, col, 0.44, -0.22, s ? 0 : 0.32);
  if(!s) hl(c, -0.16, -0.66, 0.16, 0.08, -0.35, 0.28);
};

/* 아기 물범 — 새하얀 솜털, 물고기 꼬리 */
ART.baby_seal = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var A = col.accent, E = col.eye;

  /* 꼬리 지느러미 */
  c.beginPath();
  c.moveTo(0.58, 0.42);
  c.bezierCurveTo(0.94, 0.58, 1.16, 0.92, 1.00, 1.02);
  c.bezierCurveTo(0.92, 0.88, 0.80, 0.82, 0.70, 0.84);
  c.bezierCurveTo(0.76, 0.96, 0.66, 1.06, 0.56, 1.02);
  c.bezierCurveTo(0.44, 0.84, 0.46, 0.60, 0.58, 0.42);
  c.closePath(); soft(c, F, 0.82, 0.78, 0.50);

  /* 누운 몸 */
  c.beginPath(); c.ellipse(0, 0.46, 0.74, 0.44, 0, 0, 6.2832);
  soft(c, F, 0, 0.40, 1.04);
  /* 배 */
  bellyPatch(c, 0, 0.54, 0.46, 0.28, '#ffffff', 0.95);
  /* 옆 지느러미 */
  c.beginPath(); c.ellipse(-0.60, 0.62, 0.22, 0.10, 0.45, 0, 6.2832);
  soft(c, F, -0.60, 0.58, 0.28);
  c.beginPath(); c.ellipse(0.60, 0.62, 0.22, 0.10, -0.45, 0, 6.2832);
  soft(c, F, 0.60, 0.58, 0.28);

  /* 머리 — 몸과 이어지는 둥근 머리 */
  c.beginPath(); c.ellipse(0, -0.26, 0.54, 0.48, 0, 0, 6.2832);
  soft(c, F, 0, -0.32, 0.92);
  if(!s) hl(c, 0, -0.52, 0.30, 0.14, 0, 0.28);

  /* 얼굴 */
  eyeSpark(c, -0.21, -0.34, 0.095, 0.105, s ? col.dark : '#26323c', s ? col.dark : '#121a20');
  eyeSpark(c,  0.21, -0.34, 0.095, 0.105, s ? col.dark : '#26323c', s ? col.dark : '#121a20');
  /* 코 — 작은 물방울 */
  nose(c, 0, -0.08, 0.065, 0.050, s ? col.dark : '#3a4650');
  mouthW(c, 0, 0.02, 0.060, s ? null : 'rgba(50,60,70,.55)');
  if(!s){
    cfWhiskers(c, -0.02, 0.78, 'rgba(120,140,155,.55)', 0.011);
    c.save(); c.globalAlpha = 0.4; oval(c, -0.42, -0.10, 0.13, 0.075, 0, col.blush);
    oval(c, 0.42, -0.10, 0.13, 0.075, 0, col.blush); c.restore();
  }
};
