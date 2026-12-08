/* =========================================================
   art-m6.js — 마을 시크릿·오리지널관 12종 + 고양이관 신작 (오리지널)
   ========================================================= */

/* 황금감자 요정 — 금빛 감자 몸, 꽃잎 날개, 별 왕관 */
ART.golden_potato_fairy = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var GOLD = s ? col.top : '#ffe08a';

  /* 꽃잎 날개 */
  wing(c, -0.40, 0.10, 0.66, s ? col.body : '#fff8d0', s ? col.dark : '#ffc93d', 0.38, s);
  wing(c,  0.40, 0.10, 0.66, s ? col.body : '#fff8d0', s ? col.dark : '#ffc93d', -0.38, s);

  /* 감자 몸 — 울퉁불퉁 */
  c.beginPath();
  c.moveTo(-0.46, 0.06);
  c.bezierCurveTo(-0.66, -0.22, -0.50, -0.58, -0.18, -0.64);
  c.bezierCurveTo(0.02, -0.72, 0.20, -0.56, 0.34, -0.62);
  c.bezierCurveTo(0.60, -0.56, 0.66, -0.16, 0.54, 0.14);
  c.bezierCurveTo(0.44, 0.44, 0.16, 0.58, -0.10, 0.56);
  c.bezierCurveTo(-0.34, 0.54, -0.50, 0.34, -0.46, 0.06);
  c.closePath();
  var g = c.createRadialGradient(-0.20, -0.32, 0.05, 0, 0.0, 0.86);
  g.addColorStop(0, GOLD); g.addColorStop(0.55, s ? col.body : '#e8b83a'); g.addColorStop(1, s ? col.dark : '#b8862a');
  c.fillStyle = g; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.45; c.fillStyle = '#fff8d0';
    c.beginPath(); c.ellipse(-0.22, -0.30, 0.13, 0.08, -0.5, 0, 6.2832); c.fill(); c.restore();
    /* 감자 눈 (싹) */
    c.save(); c.globalAlpha = 0.35; c.fillStyle = '#a06a12';
    [[-0.34,0.28],[0.30,0.34],[-0.10,0.44]].forEach(function(p){
      c.beginPath(); c.ellipse(p[0], p[1], 0.025, 0.016, 0.4, 0, 6.2832); c.fill();
    });
    c.restore();
  }
  /* 별 왕관 */
  star(c, 0, -0.76, 0.16, s ? col.dark : '#fff2a0', 0);
  if(!s){
    star(c, -0.22, -0.74, 0.09, '#ffd23f', -0.2);
    star(c,  0.22, -0.74, 0.09, '#ffd23f', 0.2);
    sparkle(c, 0, -0.76, 0.045, '#fff');
  }
  /* 눈·입 */
  eyeBead(c, -0.17, -0.24, 0.062, 0.074, E);
  eyeBead(c,  0.17, -0.24, 0.062, 0.074, E);
  mouthOpen(c, 0, -0.06, 0.070, 0.055, s ? col.dark : '#8a5a2a', s ? col.dark : '#f2a0a0');
  blushStd(c, col, 0.34, -0.10, s ? 0 : 0.45);
  /* 반짝이 */
  if(!s){
    sparkle(c, -0.52, -0.34, 0.06, '#fff8c0');
    sparkle(c, 0.54, 0.02, 0.045, '#ffffff');
    sparkle(c, -0.44, 0.40, 0.035, '#ffd23f');
  }
};

/* 집게 너구리 사장님 — 조끼·나비넥타이·황금 집게 */
ART.claw_raccoon_boss = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var VEST = s ? col.dark : '#3a3448', VEST2 = s ? col.dark : '#2a2634';
  var GOLD = s ? col.dark : '#d9a441';

  /* 줄무늬 꼬리 */
  c.beginPath();
  c.moveTo(0.34, 0.58);
  c.bezierCurveTo(0.82, 0.90, 1.14, 0.52, 1.04, 0.16);
  c.bezierCurveTo(0.94, -0.10, 0.68, -0.04, 0.68, 0.16);
  c.bezierCurveTo(0.84, 0.24, 0.84, 0.44, 0.70, 0.54);
  c.bezierCurveTo(0.56, 0.64, 0.44, 0.54, 0.32, 0.44);
  c.closePath(); soft(c, F, 0.88, 0.40, 0.60);
  if(!s){
    c.save(); c.beginPath();
    c.moveTo(0.34, 0.58);
    c.bezierCurveTo(0.82, 0.90, 1.14, 0.52, 1.04, 0.16);
    c.bezierCurveTo(0.94, -0.10, 0.68, -0.04, 0.68, 0.16);
    c.bezierCurveTo(0.84, 0.24, 0.84, 0.44, 0.70, 0.54);
    c.bezierCurveTo(0.56, 0.64, 0.44, 0.54, 0.32, 0.44);
    c.closePath(); c.clip();
    c.fillStyle = '#4a4a58';
    for(var i=0;i<3;i++){ c.beginPath(); c.ellipse(0.86, 0.14 + i*0.22, 0.26, 0.075, 0.3, 0, 6.2832); c.fill(); }
    c.restore();
  }
  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 1.0);
  /* 조끼 */
  c.beginPath();
  c.moveTo(-0.44, 0.10);
  c.bezierCurveTo(-0.50, 0.60, -0.34, 0.86, 0, 0.88);
  c.bezierCurveTo(0.34, 0.86, 0.50, 0.60, 0.44, 0.10);
  c.quadraticCurveTo(0, 0.24, -0.44, 0.10);
  c.closePath(); c.fillStyle = VEST; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.3; c.strokeStyle = '#ffffff'; c.lineWidth = 0.014;
    for(var i=0;i<4;i++){ c.beginPath(); c.moveTo(-0.30, 0.24 + i*0.16); c.lineTo(0.30, 0.24 + i*0.16); c.stroke(); }
    c.restore();
    /* 단추 */
    oval(c, 0, 0.34, 0.022, 0.022, 0, GOLD);
    oval(c, 0, 0.54, 0.022, 0.022, 0, GOLD);
    /* 나비넥타이 */
    c.beginPath(); c.moveTo(0, 0.12); c.lineTo(-0.13, 0.04); c.quadraticCurveTo(-0.16, 0.12, -0.13, 0.20); c.closePath(); c.fillStyle = GOLD; c.fill();
    c.beginPath(); c.moveTo(0, 0.12); c.lineTo(0.13, 0.04); c.quadraticCurveTo(0.16, 0.12, 0.13, 0.20); c.closePath(); c.fill();
    oval(c, 0, 0.12, 0.035, 0.035, 0, '#b8862a');
  }
  /* 발 */
  paw(c, -0.34, 0.92, 0.16, 0.075, 0.04, F);
  paw(c,  0.34, 0.92, 0.16, 0.075, -0.04, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.34, 0.56, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, -0.40, 0.88);
  /* 귀 */
  oval(c, -0.46, -0.66, 0.16, 0.18, -0.3, F[1]);
  oval(c,  0.46, -0.66, 0.16, 0.18,  0.3, F[1]);
  if(!s){ oval(c, -0.46, -0.66, 0.08, 0.09, -0.3, '#c9a0a0'); oval(c, 0.46, -0.66, 0.08, 0.09, 0.3, '#c9a0a0'); }
  /* 눈가 마스크 */
  if(!s){
    c.save(); c.fillStyle = '#2a2a34';
    c.beginPath(); c.ellipse(-0.22, -0.34, 0.20, 0.14, -0.15, 0, 6.2832); c.fill();
    c.beginPath(); c.ellipse( 0.22, -0.34, 0.20, 0.14, 0.15, 0, 6.2832); c.fill();
    c.restore();
  }
  /* 눈 — 사장님의 여유 */
  if(s){
    eyeBead(c, -0.21, -0.33, 0.06, 0.07, E);
    eyeBead(c,  0.21, -0.33, 0.06, 0.07, E);
  } else {
    c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 0.030; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.30, -0.32); c.quadraticCurveTo(-0.21, -0.42, -0.12, -0.32); c.stroke();
    c.beginPath(); c.moveTo(0.12, -0.32); c.quadraticCurveTo(0.21, -0.42, 0.30, -0.32); c.stroke();
    c.restore();
  }
  /* 코·입 */
  nose(c, 0, -0.18, 0.065, 0.050, s ? col.dark : '#2a2a34');
  mouthW(c, 0, -0.04, 0.085, s ? null : 'rgba(40,35,45,.7)');
  if(!s){
    /* 수염 */
    cfWhiskers(c, -0.10, 0.82, 'rgba(50,45,60,.35)', 0.011);
    /* 황금 집게 */
    c.save(); c.translate(0.50, 0.34);
    c.strokeStyle = GOLD; c.lineWidth = 0.06; c.lineCap='round';
    c.beginPath(); c.moveTo(0, 0.18); c.lineTo(0.06, -0.04); c.stroke();
    c.beginPath(); c.moveTo(0.06, -0.04); c.quadraticCurveTo(-0.10, -0.20, -0.04, -0.30); c.stroke();
    c.beginPath(); c.moveTo(0.06, -0.04); c.quadraticCurveTo(0.22, -0.20, 0.16, -0.30); c.stroke();
    c.restore();
    /* 동전 */
    c.beginPath(); c.arc(-0.50, 0.40, 0.11, 0, 6.2832); c.fillStyle = GOLD; c.fill();
    c.beginPath(); c.arc(-0.50, 0.40, 0.075, 0, 6.2832); c.strokeStyle = '#b8862a'; c.lineWidth = 0.02; c.stroke();
    hl(c, -0.54, 0.36, 0.03, 0.02, -0.4, 0.5);
    hl(c, -0.20, -0.56, 0.13, 0.06, -0.4, 0.25);
  }
};

/* 왕감자 인형 — 왕관과 망토 */
ART.king_potato = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var CROWN = s ? col.dark : '#f2c14a', CAPE = s ? col.dark : '#c93a3a';

  /* 망토 */
  c.beginPath();
  c.moveTo(-0.44, 0.06);
  c.bezierCurveTo(-0.72, 0.36, -0.70, 0.86, -0.46, 0.98);
  c.lineTo(0.46, 0.98);
  c.bezierCurveTo(0.70, 0.86, 0.72, 0.36, 0.44, 0.06);
  c.closePath(); c.fillStyle = CAPE; c.fill();
  if(!s){ c.save(); c.globalAlpha = 0.4; c.strokeStyle = '#f2c14a'; c.lineWidth = 0.02;
    c.beginPath(); c.moveTo(-0.52, 0.70); c.quadraticCurveTo(0, 0.82, 0.52, 0.70); c.stroke(); c.restore(); }
  /* 감자 몸 — 얼굴이 들어갈 만큼 넉넉하게 */
  c.beginPath();
  c.moveTo(-0.46, -0.28);
  c.bezierCurveTo(-0.64, 0.02, -0.58, 0.62, -0.28, 0.82);
  c.bezierCurveTo(0.02, 0.98, 0.30, 0.94, 0.46, 0.74);
  c.bezierCurveTo(0.62, 0.50, 0.60, 0.00, 0.46, -0.28);
  c.bezierCurveTo(0.30, -0.54, -0.30, -0.54, -0.46, -0.28);
  c.closePath(); soft(c, F, 0, 0.22, 1.02);
  bellyPatch(c, 0, 0.44, 0.26, 0.28, B, 0.95);
  /* 왕관 */
  c.beginPath();
  c.moveTo(-0.34, -0.54); c.lineTo(-0.38, -0.86); c.lineTo(-0.16, -0.72);
  c.lineTo(0, -0.94); c.lineTo(0.16, -0.72); c.lineTo(0.38, -0.86); c.lineTo(0.34, -0.54);
  c.closePath(); c.fillStyle = CROWN; c.fill();
  if(!s){
    c.save(); c.lineWidth = 0.014; c.strokeStyle = '#b8862a';
    c.beginPath(); c.moveTo(-0.34, -0.62); c.lineTo(0.34, -0.62); c.stroke(); c.restore();
    oval(c, 0, -0.70, 0.040, 0.040, 0, '#e8506e');
    oval(c, -0.22, -0.66, 0.028, 0.028, 0, '#3fe6ff');
    oval(c,  0.22, -0.66, 0.028, 0.028, 0, '#3fe6ff');
  }
  /* 얼굴 */
  eyeBead(c, -0.17, -0.22, 0.060, 0.072, E);
  eyeBead(c,  0.17, -0.22, 0.060, 0.072, E);
  /* 콧수염 */
  if(!s){
    c.save(); c.strokeStyle = '#8a5a2a'; c.lineWidth = 0.03; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.02, -0.02); c.quadraticCurveTo(-0.12, -0.08, -0.22, -0.04); c.stroke();
    c.beginPath(); c.moveTo(0.02, -0.02); c.quadraticCurveTo(0.12, -0.08, 0.22, -0.04); c.stroke();
    c.restore();
  }
  nose(c, 0, -0.08, 0.055, 0.042, s ? col.dark : '#8a5a2a');
  mouthW(c, 0, 0.02, 0.075, s ? null : 'rgba(90,55,30,.6)');
  blushStd(c, col, 0.34, -0.04, s ? 0 : 0.4);
  if(!s) hl(c, -0.20, -0.36, 0.13, 0.06, -0.4, 0.3);
};

/* 전광판 꼬마로봇 — 얼굴이 전광판 */
ART.billboard_robot = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var METAL = s ? col.body : '#b8dce8', METAL2 = s ? col.dark : '#6694a8';
  var SCREEN = s ? col.dark : '#122a3a';

  /* 몸 — 둥근 사각 */
  c.beginPath();
  c.moveTo(-0.48, 0.08);
  c.quadraticCurveTo(-0.56, 0.70, -0.34, 0.86);
  c.lineTo(0.34, 0.86);
  c.quadraticCurveTo(0.56, 0.70, 0.48, 0.08);
  c.quadraticCurveTo(0, -0.06, -0.48, 0.08);
  c.closePath(); soft(c, [METAL, METAL, METAL2], 0, 0.44, 0.86);
  /* 몸 전광판 띠 */
  if(!s){
    c.save();
    c.beginPath();
    c.moveTo(-0.44, 0.30); c.lineTo(0.44, 0.24); c.lineTo(0.44, 0.44); c.lineTo(-0.44, 0.50);
    c.closePath(); c.fillStyle = '#0e2230'; c.fill();
    c.fillStyle = '#3fe6ff'; c.globalAlpha = 0.9;
    for(var i=0;i<6;i++){ c.fillRect(-0.38 + i*0.13, 0.33 + i*0.008, 0.09, 0.010); }
    c.globalAlpha = 0.6; c.fillStyle = '#ff8ac4';
    c.fillRect(-0.38, 0.38, 0.50, 0.010);
    c.restore();
  }
  /* 발 */
  paw(c, -0.28, 0.92, 0.15, 0.07, 0, [METAL, METAL, METAL2]);
  paw(c,  0.28, 0.92, 0.15, 0.07, 0, [METAL, METAL, METAL2]);
  /* 팔 */
  limb(c, -0.44, 0.30, -0.60, 0.48, 0.075, [METAL, METAL, METAL2]);
  limb(c,  0.44, 0.30,  0.60, 0.48, 0.075, [METAL, METAL, METAL2]);
  paw(c, -0.62, 0.50, 0.10, 0.08, 0, [METAL, METAL, METAL2]);
  paw(c,  0.62, 0.50, 0.10, 0.08, 0, [METAL, METAL, METAL2]);
  /* 머리 — 네모 전광판 */
  c.beginPath();
  c.roundRect ? c.roundRect(-0.50, -0.78, 1.00, 0.62, 0.16) : c.rect(-0.50, -0.78, 1.00, 0.62);
  soft(c, [METAL, METAL, METAL2], 0, -0.48, 0.72);
  c.beginPath();
  c.roundRect ? c.roundRect(-0.42, -0.71, 0.84, 0.48, 0.10) : c.rect(-0.42, -0.71, 0.84, 0.48);
  c.fillStyle = SCREEN; c.fill();
  /* 화면 스마일 */
  if(!s){
    c.save(); c.strokeStyle = '#3fe6ff'; c.lineWidth = 0.035; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.24, -0.54); c.quadraticCurveTo(-0.18, -0.62, -0.12, -0.54); c.stroke();
    c.beginPath(); c.moveTo(0.12, -0.54); c.quadraticCurveTo(0.18, -0.62, 0.24, -0.54); c.stroke();
    c.beginPath(); c.moveTo(-0.17, -0.38); c.quadraticCurveTo(0, -0.24, 0.17, -0.38); c.stroke();
    c.globalAlpha = 0.25; c.fillStyle = '#3fe6ff';
    c.fillRect(-0.42, -0.71, 0.84, 0.02);
    c.restore();
    /* 안테나 */
    c.strokeStyle = METAL2; c.lineWidth = 0.035; c.lineCap='round';
    c.beginPath(); c.moveTo(0, -0.78); c.lineTo(0, -0.96); c.stroke();
    star(c, 0, -1.02, 0.08, '#ffd23f', 0.2);
  }
  if(!s) hl(c, -0.28, -0.66, 0.16, 0.04, -0.1, 0.25);
};

/* 식당 앞치마 강아지 — 국자와 그릇 */
ART.apron_dog = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var APRON = s ? col.top : '#fffaf2';

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.98);
  /* 앞치마 */
  c.beginPath();
  c.moveTo(-0.40, 0.10);
  c.bezierCurveTo(-0.46, 0.58, -0.30, 0.84, 0, 0.86);
  c.bezierCurveTo(0.30, 0.84, 0.46, 0.58, 0.40, 0.10);
  c.quadraticCurveTo(0, 0.22, -0.40, 0.10);
  c.closePath(); c.fillStyle = APRON; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.3; c.strokeStyle = '#d8c8b0'; c.lineWidth = 0.014;
    c.beginPath(); c.moveTo(-0.30, 0.28); c.quadraticCurveTo(0, 0.36, 0.30, 0.28); c.stroke();
    c.restore();
    /* 주머니 */
    c.beginPath(); c.moveTo(-0.14, 0.46); c.lineTo(0.14, 0.46); c.lineTo(0.12, 0.60); c.lineTo(-0.12, 0.60); c.closePath();
    c.fillStyle = '#f2e8d8'; c.fill();
    /* 빨간 스카프 */
    c.beginPath(); c.moveTo(-0.30, 0.04); c.quadraticCurveTo(0, 0.16, 0.30, 0.04);
    c.quadraticCurveTo(0.28, 0.18, 0, 0.20); c.quadraticCurveTo(-0.28, 0.18, -0.30, 0.04);
    c.closePath(); c.fillStyle = '#e85a5a'; c.fill();
  }
  paw(c, -0.32, 0.92, 0.16, 0.075, 0.04, F);
  paw(c,  0.32, 0.92, 0.16, 0.075, -0.04, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.32, 0.52, 0.44, 0, 0, 6.2832);
  soft(c, F, 0, -0.38, 0.86);
  /* 처진 귀 */
  c.beginPath(); c.ellipse(-0.46, -0.20, 0.16, 0.28, 0.25, 0, 6.2832);
  soft(c, F, -0.46, -0.20, 0.32);
  c.beginPath(); c.ellipse(0.46, -0.20, 0.16, 0.28, -0.25, 0, 6.2832);
  soft(c, F, 0.46, -0.20, 0.32);
  /* 주둥이 */
  if(!s){ c.beginPath(); c.ellipse(0, -0.12, 0.24, 0.17, 0, 0, 6.2832); c.fillStyle = '#fff6e6'; c.fill(); }
  eyeBead(c, -0.18, -0.34, 0.060, 0.072, E);
  eyeBead(c,  0.18, -0.34, 0.060, 0.072, E);
  nose(c, 0, -0.17, 0.062, 0.048, s ? col.dark : '#6a4a3a');
  mouthW(c, 0, -0.06, 0.062, s ? null : 'rgba(90,60,45,.6)');
  blushStd(c, col, 0.36, -0.18, s ? 0 : 0.4);
  /* 국자 */
  if(!s){
    c.save(); c.translate(-0.52, 0.34); c.rotate(0.25);
    c.strokeStyle = '#8a9aa8'; c.lineWidth = 0.045; c.lineCap='round';
    c.beginPath(); c.moveTo(0, 0.34); c.lineTo(0, -0.16); c.stroke();
    c.beginPath(); c.ellipse(0, -0.24, 0.13, 0.09, 0, 0, 6.2832); c.fillStyle = '#adbcc8'; c.fill();
    c.restore();
    /* 그릇 */
    c.save(); c.translate(0.50, 0.50);
    c.beginPath(); c.moveTo(-0.16, -0.06); c.quadraticCurveTo(0, 0.22, 0.16, -0.06); c.closePath();
    c.fillStyle = '#f2f0e8'; c.fill();
    c.beginPath(); c.ellipse(0, -0.06, 0.16, 0.05, 0, 0, 6.2832); c.fillStyle = '#e8e0d0'; c.fill();
    c.globalAlpha = 0.5; c.strokeStyle = '#fff'; c.lineWidth = 0.024; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.04, -0.16); c.quadraticCurveTo(-0.10, -0.28, -0.02, -0.36); c.stroke();
    c.beginPath(); c.moveTo(0.06, -0.18); c.quadraticCurveTo(0.12, -0.30, 0.04, -0.40); c.stroke();
    c.restore();
    hl(c, -0.16, -0.54, 0.13, 0.06, -0.4, 0.3);
  }
};

/* 코인 요정 — 동전 왕관, 반짝이 날개 */
ART.coin_fairy = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var COIN = s ? col.dark : '#ffd23f';

  /* 반짝이 날개 */
  wing(c, -0.34, 0.08, 0.58, s ? col.body : '#fffbe0', s ? col.dark : '#ffcf4a', 0.44, s);
  wing(c,  0.34, 0.08, 0.58, s ? col.body : '#fffbe0', s ? col.dark : '#ffcf4a', -0.44, s);
  /* 몸 */
  c.beginPath(); c.ellipse(0, 0.30, 0.44, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, 0.26, 0.82);
  bellyPatch(c, 0, 0.38, 0.22, 0.24, B, 0.95);
  /* 팔다리 */
  limb(c, -0.30, 0.42, -0.46, 0.62, 0.07, F, true);
  limb(c,  0.30, 0.42,  0.46, 0.62, 0.07, F, true);
  /* 머리 */
  headBall(c, 0, -0.24, 0.46, 0.40, F, { n: 8, col: F[0], len: 0.08, seed: 0.5 });
  /* 동전 왕관 */
  c.beginPath(); c.arc(0, -0.68, 0.16, 0, 6.2832); c.fillStyle = COIN; c.fill();
  if(!s){
    c.beginPath(); c.arc(0, -0.68, 0.11, 0, 6.2832); c.strokeStyle = '#c9a02a'; c.lineWidth = 0.02; c.stroke();
    c.strokeStyle = '#b8862a'; c.lineWidth = 0.02;
    c.beginPath(); c.arc(0, -0.68, 0.105, 0, 6.2832); c.stroke();
    star(c, 0, -0.68, 0.062, '#fff2a0', 0);
  }
  /* 얼굴 */
  eyeSpark(c, -0.16, -0.28, 0.070, 0.080, s ? col.dark : '#8a6a2a', s ? col.dark : '#4a3a1a');
  eyeSpark(c,  0.16, -0.28, 0.070, 0.080, s ? col.dark : '#8a6a2a', s ? col.dark : '#4a3a1a');
  mouthOpen(c, 0, -0.10, 0.060, 0.050, s ? col.dark : '#a06a5a', s ? col.dark : '#f0a0a0');
  blushStd(c, col, 0.32, -0.16, s ? 0 : 0.45);
  /* 가슴의 동전 */
  c.beginPath(); c.arc(0, 0.36, 0.16, 0, 6.2832); c.fillStyle = COIN; c.fill();
  if(!s){
    c.beginPath(); c.arc(0, 0.36, 0.11, 0, 6.2832); c.strokeStyle = '#c9a02a'; c.lineWidth = 0.02; c.stroke();
    star(c, 0, 0.36, 0.055, '#fff2a0', 0);
    sparkle(c, -0.44, -0.34, 0.06, '#fff');
    sparkle(c, 0.48, 0.02, 0.05, '#fff8c0');
    sparkle(c, -0.40, 0.52, 0.04, '#ffd23f');
  }
};

/* 별빛 유니콘 */
ART.starlight_unicorn = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var HORN = s ? col.dark : '#ffd23f';

  /* 무지개 꼬리 */
  c.beginPath();
  c.moveTo(0.30, 0.54);
  c.bezierCurveTo(0.66, 0.92, 1.02, 0.78, 1.10, 0.42);
  c.bezierCurveTo(0.92, 0.50, 0.72, 0.56, 0.54, 0.46);
  c.closePath();
  if(s){ c.fillStyle = col.body; c.fill(); }
  else {
    var g = c.createLinearGradient(0.4, 0.3, 1.1, 0.6);
    ['#ffb0d8','#c9a6ff','#8ac8ff'].forEach(function(cc, i){ g.addColorStop(i/2, cc); });
    c.fillStyle = g; c.fill();
  }
  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.94);
  bellyPatch(c, 0, 0.54, 0.26, 0.32, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);
  /* 머리 */
  headBall(c, 0, -0.34, 0.50, 0.42, F, { n: 8, col: F[0], len: 0.08, seed: 0.7 });
  /* 귀 */
  cfEar(c, -0.36, -0.62, 0.15, 0.26, -0.3, F[1], s ? col.dark : '#f2b0d0', null);
  cfEar(c,  0.36, -0.62, 0.15, 0.26,  0.3, F[1], s ? col.dark : '#f2b0d0', null);
  /* 별 뿔 */
  c.beginPath(); c.moveTo(-0.075, -0.68); c.lineTo(0, -1.06); c.lineTo(0.075, -0.68); c.closePath();
  c.fillStyle = HORN; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.7; c.strokeStyle = '#fff8c0'; c.lineWidth = 0.018;
    c.beginPath(); c.moveTo(-0.075, -0.74); c.lineTo(0.02, -0.98); c.stroke(); c.restore();
    star(c, 0, -1.06, 0.10, '#fff2a0', 0.2);
    sparkle(c, -0.52, -0.50, 0.05, '#fff');
  }
  /* 갈기 — 무지개 */
  if(!s){
    var mg = ['#ffb0d8','#c9a6ff','#8ac8ff','#a8f0d8'];
    for(var i=0;i<4;i++){
      c.beginPath();
      c.moveTo(-0.06 + i*0.08, -0.70);
      c.quadraticCurveTo(-0.16 + i*0.10, -0.52, 0.02 + i*0.08, -0.42);
      c.quadraticCurveTo(0.08 + i*0.08, -0.56, 0.06 + i*0.08, -0.70);
      c.closePath(); c.fillStyle = mg[i]; c.fill();
    }
  }
  /* 얼굴 */
  eyeSpark(c, -0.18, -0.36, 0.070, 0.080, s ? col.dark : '#7a6ac0', s ? col.dark : '#4a3a8a');
  eyeSpark(c,  0.18, -0.36, 0.070, 0.080, s ? col.dark : '#7a6ac0', s ? col.dark : '#4a3a8a');
  nose(c, 0, -0.20, 0.050, 0.038, s ? col.dark : '#c9a0c0');
  mouthW(c, 0, -0.10, 0.050, s ? null : 'rgba(110,80,120,.55)');
  blushStd(c, col, 0.34, -0.20, s ? 0 : 0.45);
  if(!s) hl(c, -0.15, -0.54, 0.13, 0.06, -0.4, 0.3);
};

/* 달빛 토끼 */
ART.moon_rabbit = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var MOON = s ? col.dark : '#ffd23f';

  /* 등 뒤 달 */
  c.beginPath(); c.arc(0.34, -0.02, 0.34, 0, 6.2832); c.fillStyle = MOON; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.45; c.fillStyle = '#fff6c0';
    c.beginPath(); c.arc(0.30, -0.10, 0.24, 0, 6.2832); c.fill(); c.restore();
  }
  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.96);
  bellyPatch(c, 0, 0.54, 0.28, 0.34, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);
  /* 귀 */
  cfEar(c, -0.22, -0.66, 0.15, 0.60, -0.14, F[1], s ? col.dark : '#f4b0c0', s ? col.dark : '#ffd23f');
  cfEar(c,  0.22, -0.66, 0.15, 0.60,  0.14, F[1], s ? col.dark : '#f4b0c0', s ? col.dark : '#ffd23f');
  /* 머리 */
  headBall(c, 0, -0.30, 0.52, 0.44, F, { n: 8, col: F[0], len: 0.07, seed: 0.4 });
  /* 얼굴 */
  eyeClosed(c, -0.18, -0.34, 0.08, E, 0.034);
  eyeClosed(c,  0.18, -0.34, 0.08, E, 0.034);
  nose(c, 0, -0.20, 0.050, 0.038, s ? col.dark : '#e8a0b0');
  mouthW(c, 0, -0.11, 0.052, s ? null : 'rgba(120,80,100,.55)');
  blushStd(c, col, 0.36, -0.20, s ? 0 : 0.45);
  /* 별 목걸이 */
  if(!s){
    c.save(); c.strokeStyle = 'rgba(180,170,220,.6)'; c.lineWidth = 0.018;
    c.beginPath(); c.arc(0, 0.06, 0.26, 0.2, Math.PI-0.2); c.stroke(); c.restore();
    star(c, -0.14, 0.12, 0.055, '#ffd23f', 0.2);
    star(c, 0.14, 0.12, 0.055, '#ffd23f', -0.2);
    sparkle(c, -0.46, -0.44, 0.045, '#fff8c0');
    hl(c, -0.15, -0.52, 0.13, 0.06, -0.4, 0.3);
  }
};

/* 모찌 아기곰 — 말랑 납작 */
ART.mochi_bear = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;

  /* 납작한 몸 */
  c.beginPath(); c.ellipse(0, 0.44, 0.64, 0.50, 0, 0, 6.2832);
  soft(c, F, 0, 0.40, 1.0);
  if(!s){
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(-0.22, 0.22, 0.18, 0.10, -0.4, 0, 6.2832); c.fill(); c.restore();
    stitchArc(c, 0, 0.60, 0.34, 0.22, 'rgba(150,100,80,.18)');
  }
  /* 짧은 팔다리 */
  paw(c, -0.52, 0.62, 0.13, 0.09, 0.35, F);
  paw(c,  0.52, 0.62, 0.13, 0.09, -0.35, F);
  paw(c, -0.26, 0.88, 0.15, 0.07, 0.04, F);
  paw(c,  0.26, 0.88, 0.15, 0.07, -0.04, F);
  /* 머리 — 넓고 납작 */
  c.beginPath(); c.ellipse(0, -0.20, 0.60, 0.44, 0, 0, 6.2832);
  soft(c, F, 0, -0.26, 0.88);
  c.beginPath(); c.arc(-0.40, -0.50, 0.17, 0, 6.2832); c.fillStyle = F[1]; c.fill();
  c.beginPath(); c.arc( 0.40, -0.50, 0.17, 0, 6.2832); c.fillStyle = F[1]; c.fill();
  if(!s){
    oval(c, -0.40, -0.50, 0.09, 0.08, 0, '#f2c9c0');
    oval(c,  0.40, -0.50, 0.09, 0.08, 0, '#f2c9c0');
  }
  /* 얼굴 */
  eyeBead(c, -0.16, -0.26, 0.052, 0.062, E);
  eyeBead(c,  0.16, -0.26, 0.052, 0.062, E);
  nose(c, 0, -0.14, 0.048, 0.036, s ? col.dark : '#c98a6a');
  mouthW(c, 0, -0.06, 0.048, s ? null : 'rgba(130,90,70,.55)');
  blushStd(c, col, 0.36, -0.14, s ? 0 : 0.45);
  if(!s) hl(c, -0.18, -0.42, 0.15, 0.07, -0.35, 0.3);
};

/* 딸기우유 고양이 */
ART.strawberry_cat = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var PACK = s ? col.top : '#ffffff', PINK = s ? col.dark : '#f08ab0';

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.94);
  bellyPatch(c, 0, 0.54, 0.26, 0.32, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);
  /* 꼬리 */
  c.beginPath();
  c.moveTo(0.40, 0.70);
  c.bezierCurveTo(0.82, 0.90, 0.98, 0.66, 0.92, 0.44);
  c.bezierCurveTo(0.80, 0.52, 0.64, 0.58, 0.50, 0.52);
  c.closePath(); soft(c, F, 0.76, 0.56, 0.44);
  /* 머리 */
  headBall(c, 0, -0.34, 0.52, 0.44, F, { n: 8, col: F[0], len: 0.07, seed: 0.8 });
  cfEar(c, -0.38, -0.66, 0.17, 0.28, -0.25, F[1], s ? col.dark : '#f4a3b7', null);
  cfEar(c,  0.38, -0.66, 0.17, 0.28,  0.25, F[1], s ? col.dark : '#f4a3b7', null);
  /* 이마 줄무늬 */
  if(!s){
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#e8506e'; c.lineWidth = 0.035; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.10, -0.62); c.quadraticCurveTo(-0.06, -0.52, -0.02, -0.60); c.stroke();
    c.beginPath(); c.moveTo(0.02, -0.62); c.quadraticCurveTo(0.06, -0.52, 0.10, -0.60); c.stroke();
    c.restore();
  }
  /* 얼굴 */
  eyeBead(c, -0.18, -0.36, 0.066, 0.078, E);
  eyeBead(c,  0.18, -0.36, 0.066, 0.078, E);
  nose(c, 0, -0.22, 0.052, 0.040, s ? col.dark : '#e88aa0');
  mouthW(c, 0, -0.12, 0.055, s ? null : 'rgba(130,80,95,.55)');
  blushStd(c, col, 0.36, -0.20, s ? 0 : 0.45);
  /* 딸기 방울 */
  if(!s){
    c.save(); c.strokeStyle = '#c9a0a8'; c.lineWidth = 0.018;
    c.beginPath(); c.arc(0, 0.10, 0.26, 0.2, Math.PI-0.2); c.stroke(); c.restore();
    heart(c, 0, 0.18, 0.055, '#e8506e');
  }
  /* 딸기우유 팩 */
  c.save(); c.translate(0, 0.36);
  c.beginPath(); c.moveTo(-0.22, -0.24); c.lineTo(0.22, -0.24); c.lineTo(0.22, 0.26); c.lineTo(-0.22, 0.26); c.closePath();
  c.fillStyle = PACK; c.fill();
  if(!s){
    c.beginPath(); c.moveTo(-0.22, -0.24); c.lineTo(0, -0.36); c.lineTo(0.22, -0.24); c.closePath();
    c.fillStyle = '#f7f0f0'; c.fill();
    c.fillStyle = PINK; c.fillRect(-0.22, 0.02, 0.44, 0.16);
    c.beginPath(); c.moveTo(0, -0.10); c.bezierCurveTo(0.10, -0.10, 0.12, 0.02, 0.06, 0.06);
    c.lineTo(-0.06, 0.06); c.bezierCurveTo(-0.12, 0.02, -0.10, -0.10, 0, -0.10);
    c.closePath(); c.fillStyle = '#e8506e'; c.fill();
    leaf(c, 0, -0.12, 0.04, 0.07, 0, '#5aa84a');
    c.strokeStyle = PINK; c.lineWidth = 0.02;
    c.beginPath(); c.moveTo(-0.18, 0.20); c.lineTo(0.18, 0.20); c.stroke();
  }
  c.restore();
  paw(c, -0.28, 0.36, 0.12, 0.09, 0.5, F);
  paw(c,  0.28, 0.36, 0.12, 0.09, -0.5, F);
  if(!s) hl(c, -0.16, -0.54, 0.13, 0.06, -0.4, 0.3);
};

/* 꿀벌 코기 */
ART.honeybee_corgi = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var STRIPE = s ? col.dark : '#6a4a2a';

  /* 꿀벌 날개 */
  wing(c, -0.30, 0.06, 0.50, s ? col.body : '#f2fbff', s ? col.dark : '#a8dcf8', 0.50, s);
  wing(c,  0.30, 0.06, 0.50, s ? col.body : '#f2fbff', s ? col.dark : '#a8dcf8', -0.50, s);
  /* 코기 몸 */
  c.beginPath();
  c.moveTo(-0.46, 0.20);
  c.bezierCurveTo(-0.58, 0.56, -0.36, 0.86, 0, 0.88);
  c.bezierCurveTo(0.36, 0.86, 0.58, 0.56, 0.46, 0.20);
  c.closePath(); soft(c, F, 0, 0.52, 0.94);
  /* 줄무늬 */
  if(!s){
    c.save(); c.beginPath();
    c.moveTo(-0.46, 0.20);
    c.bezierCurveTo(-0.58, 0.56, -0.36, 0.86, 0, 0.88);
    c.bezierCurveTo(0.36, 0.86, 0.58, 0.56, 0.46, 0.20);
    c.closePath(); c.clip();
    c.fillStyle = STRIPE; c.globalAlpha = 0.55;
    c.fillRect(-0.60, 0.42, 1.20, 0.10);
    c.fillRect(-0.60, 0.66, 1.20, 0.10);
    c.restore();
  }
  bellyPatch(c, 0, 0.56, 0.24, 0.26, B, 0.9);
  paw(c, -0.30, 0.94, 0.15, 0.075, 0.04, F);
  paw(c,  0.30, 0.94, 0.15, 0.075, -0.04, F);
  /* 머리 */
  headBall(c, 0, -0.30, 0.50, 0.42, F, { n: 7, col: F[0], len: 0.07, seed: 0.2 });
  /* 코기 귀 */
  cfEar(c, -0.34, -0.62, 0.15, 0.28, -0.3, F[1], s ? col.dark : '#f4c0a8', null);
  cfEar(c,  0.34, -0.62, 0.15, 0.28,  0.3, F[1], s ? col.dark : '#f4c0a8', null);
  /* 코기 특유의 흰 블레이즈 */
  if(!s){
    c.save(); c.globalAlpha = 0.95; c.fillStyle = '#fff6e0';
    c.beginPath(); c.ellipse(0, -0.48, 0.085, 0.15, 0, 0, 6.2832); c.fill();
    oval(c, -0.30, -0.18, 0.115, 0.095, 0, '#fff6e0');
    oval(c,  0.30, -0.18, 0.115, 0.095, 0, '#fff6e0');
    c.restore();
  }
  /* 얼굴 */
  eyeBead(c, -0.17, -0.32, 0.060, 0.072, E);
  eyeBead(c,  0.17, -0.32, 0.060, 0.072, E);
  nose(c, 0, -0.18, 0.062, 0.048, s ? col.dark : '#4a3a2a');
  mouthOpen(c, 0, -0.06, 0.070, 0.055, s ? col.dark : '#8a4a4a', s ? col.dark : '#f28a8a');
  blushStd(c, col, 0.34, -0.18, s ? 0 : 0.42);
  /* 꿀단지 목걸이 */
  if(!s){
    c.beginPath(); c.arc(0, 0.14, 0.11, 0, 6.2832); c.fillStyle = '#f2b04a'; c.fill();
    c.fillStyle = '#8a5a2a'; c.fillRect(-0.11, 0.06, 0.22, 0.05);
    heart(c, 0, 0.20, 0.045, '#fff2a0');
    hl(c, -0.16, -0.50, 0.12, 0.06, -0.4, 0.3);
  }
};

/* 무지개 알파카 */
ART.rainbow_alpaca = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var RB = s ? [col.body] : ['#ffb0d8', '#ffd23f', '#a8e8a0', '#8ac8ff', '#c9a6ff'];

  /* 몸 */
  c.beginPath(); c.ellipse(0, 0.54, 0.58, 0.44, 0, 0, 6.2832);
  soft(c, F, 0, 0.50, 0.96);
  bellyPatch(c, 0, 0.60, 0.24, 0.26, B, 0.95);
  /* 목 */
  c.beginPath();
  c.moveTo(-0.24, 0.28); c.bezierCurveTo(-0.22, 0.00, -0.20, -0.24, -0.18, -0.38);
  c.lineTo(0.18, -0.38); c.bezierCurveTo(0.20, -0.24, 0.22, 0.00, 0.24, 0.28);
  c.closePath(); soft(c, F, 0, -0.02, 0.50);
  /* 다리 */
  limb(c, -0.26, 0.74, -0.28, 0.98, 0.09, F, true);
  limb(c,  0.26, 0.74,  0.28, 0.98, 0.09, F, true);
  /* 무지개 털 다발 — 몸 */
  if(!s){
    for(var i=0;i<5;i++){
      c.beginPath();
      c.moveTo(-0.52 + i*0.26, 0.30);
      c.quadraticCurveTo(-0.62 + i*0.26, 0.62, -0.46 + i*0.26, 0.76);
      c.quadraticCurveTo(-0.34 + i*0.26, 0.56, -0.36 + i*0.26, 0.30);
      c.closePath(); c.fillStyle = RB[i]; c.globalAlpha = 0.75; c.fill();
    }
    c.globalAlpha = 1;
  }
  /* 머리 */
  headBall(c, 0, -0.54, 0.42, 0.36, F, { n: 10, col: F[0], len: 0.11, seed: 0.2 });
  /* 무지개 앞머리 */
  if(!s){
    for(var j=0;j<5;j++){
      c.beginPath();
      c.moveTo(-0.30 + j*0.15, -0.72);
      c.quadraticCurveTo(-0.36 + j*0.15, -0.96, -0.22 + j*0.15, -1.02);
      c.quadraticCurveTo(-0.12 + j*0.15, -0.86, -0.16 + j*0.15, -0.70);
      c.closePath(); c.fillStyle = RB[j]; c.globalAlpha = 0.85; c.fill();
    }
    c.globalAlpha = 1;
  }
  /* 귀 */
  c.beginPath(); c.moveTo(-0.28, -0.78); c.quadraticCurveTo(-0.44, -0.96, -0.34, -1.06);
  c.quadraticCurveTo(-0.20, -0.98, -0.18, -0.82); c.closePath(); c.fillStyle = F[1]; c.fill();
  c.beginPath(); c.moveTo(0.28, -0.78); c.quadraticCurveTo(0.44, -0.96, 0.34, -1.06);
  c.quadraticCurveTo(0.20, -0.98, 0.18, -0.82); c.closePath(); c.fill();
  /* 얼굴 */
  if(s){
    eyeBead(c, -0.16, -0.56, 0.06, 0.07, E);
    eyeBead(c,  0.16, -0.56, 0.06, 0.07, E);
  } else {
    eyeStar(c, -0.16, -0.56, 0.10, '#5a4a6a');
    eyeStar(c,  0.16, -0.56, 0.10, '#5a4a6a');
  }
  nose(c, 0, -0.42, 0.048, 0.036, s ? col.dark : '#f2a0b0');
  mouthW(c, 0, -0.34, 0.048, s ? null : 'rgba(130,90,110,.55)');
  blushStd(c, col, 0.30, -0.44, s ? 0 : 0.45);
  /* 구름 목걸이 */
  if(!s){
    c.beginPath(); c.arc(-0.12, -0.24, 0.09, 0, 6.2832); c.fillStyle = '#ffffff'; c.fill();
    c.beginPath(); c.arc(0.02, -0.26, 0.10, 0, 6.2832); c.fill();
    c.beginPath(); c.arc(0.15, -0.23, 0.08, 0, 6.2832); c.fill();
    sparkle(c, -0.44, -0.60, 0.04, '#fff');
  }
};

/* 삼색고양이 모냥 — 고양이관 신작 */
ART.calico_orig = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var ORANGE = s ? col.body : '#e08a3c', INK = s ? col.dark : '#4a3a3a';

  /* 꼬리 */
  c.beginPath();
  c.moveTo(0.38, 0.66);
  c.bezierCurveTo(0.82, 0.86, 1.00, 0.56, 0.94, 0.30);
  c.bezierCurveTo(0.82, 0.40, 0.64, 0.50, 0.48, 0.46);
  c.closePath(); soft(c, F, 0.78, 0.50, 0.48);
  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.48, 0.96);
  bellyPatch(c, 0, 0.56, 0.30, 0.34, B, 0.95);
  /* 몸 얼룩 */
  if(!s){
    c.save(); c.globalAlpha = 0.95;
    c.beginPath(); c.ellipse(-0.34, 0.34, 0.18, 0.14, -0.4, 0, 6.2832); c.fillStyle = ORANGE; c.fill();
    c.beginPath(); c.ellipse(0.30, 0.60, 0.20, 0.16, 0.3, 0, 6.2832); c.fillStyle = INK; c.fill();
    c.restore();
  }
  /* 발 = 하얀 양말 */
  paw(c, -0.28, 0.98, 0.15, 0.08, 0, [B, B, F[2]]);
  paw(c,  0.28, 0.98, 0.15, 0.08, 0, [B, B, F[2]]);
  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.32, 0.56, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, -0.38, 0.90);
  /* 얼룩 — 한쪽 주황, 한쪽 먹 */
  if(!s){
    c.save(); c.beginPath(); c.ellipse(0, -0.32, 0.56, 0.46, 0, 0, 6.2832); c.clip();
    c.fillStyle = ORANGE;
    c.beginPath(); c.ellipse(-0.46, -0.48, 0.26, 0.30, 0.2, 0, 6.2832); c.fill();
    c.fillStyle = INK;
    c.beginPath(); c.ellipse(0.48, -0.50, 0.24, 0.28, -0.2, 0, 6.2832); c.fill();
    c.restore();
  }
  /* 귀 — 좌 주황 / 우 먹 */
  cfEar(c, -0.38, -0.66, 0.17, 0.28, -0.25, s ? col.body : ORANGE, s ? col.dark : '#ffd6c0', null);
  cfEar(c,  0.38, -0.66, 0.17, 0.28,  0.25, s ? col.dark : INK, s ? col.dark : '#e8b0b0', null);
  /* 얼굴 */
  eyeSpark(c, -0.19, -0.34, 0.075, 0.085, s ? col.dark : '#6aa84a', s ? col.dark : '#3a6a2a');
  eyeSpark(c,  0.19, -0.34, 0.075, 0.085, s ? col.dark : '#6aa84a', s ? col.dark : '#3a6a2a');
  /* 하트 코 */
  heart(c, 0, -0.17, 0.055, s ? col.dark : '#f08a8a');
  mouthW(c, 0, -0.06, 0.055, s ? null : 'rgba(110,70,60,.55)');
  blushStd(c, col, 0.38, -0.16, s ? 0 : 0.42);
  if(!s) cfWhiskers(c, -0.10, 0.82, 'rgba(100,90,90,.35)', 0.011);
  /* 빨간 리본 */
  if(!s){
    c.save(); c.translate(0, 0.10);
    c.beginPath(); c.moveTo(0, 0); c.lineTo(-0.16, -0.09); c.quadraticCurveTo(-0.21, 0, -0.16, 0.09); c.closePath();
    c.fillStyle = '#e8506e'; c.fill();
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0.16, -0.09); c.quadraticCurveTo(0.21, 0, 0.16, 0.09); c.closePath(); c.fill();
    oval(c, 0, 0, 0.045, 0.045, 0, '#b8304e');
    c.restore();
    hl(c, -0.15, -0.52, 0.14, 0.07, -0.4, 0.3);
  }
};
