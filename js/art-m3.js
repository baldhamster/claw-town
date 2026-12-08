/* =========================================================
   art-m3.js — 분식·디저트 요정관 8종 (오리지널)
   ========================================================= */

/* 슈크림 붕어빵 — 배가 갈라져 크림이 몽글 */
ART.choux_fish = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var CREAM = s ? col.top : '#fff6e2', CREAM2 = s ? col.dark : '#f2dfb8';

  /* 꼬리 */
  c.beginPath();
  c.moveTo(-0.66, 0.30);
  c.lineTo(-0.96, 0.02); c.lineTo(-0.86, 0.34); c.lineTo(-1.00, 0.62); c.lineTo(-0.62, 0.56);
  c.closePath(); soft(c, F, -0.82, 0.34, 0.40);

  /* 몸통 — 붕어빵 */
  c.beginPath();
  c.moveTo(-0.68, 0.16);
  c.bezierCurveTo(-0.66, -0.46, -0.20, -0.72, 0.26, -0.62);
  c.bezierCurveTo(0.74, -0.50, 0.92, -0.06, 0.78, 0.34);
  c.bezierCurveTo(0.64, 0.72, 0.16, 0.84, -0.22, 0.68);
  c.bezierCurveTo(-0.48, 0.56, -0.68, 0.44, -0.68, 0.16);
  c.closePath(); soft(c, F, 0, 0.06, 1.06);
  /* 지느러미 */
  c.beginPath(); c.moveTo(0.10, 0.66); c.quadraticCurveTo(0.18, 0.92, 0.38, 0.82);
  c.quadraticCurveTo(0.36, 0.64, 0.24, 0.58); c.closePath(); c.fillStyle = F[2]; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.30; c.strokeStyle = F[2]; c.lineWidth = 0.020; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.44, 0.10); c.quadraticCurveTo(0.10, 0.26, 0.56, 0.02); c.stroke();
    c.beginPath(); c.moveTo(-0.42, 0.34); c.quadraticCurveTo(0.06, 0.48, 0.50, 0.26); c.stroke();
    c.restore();
    /* 갈라진 배 — 슈크림 */
    c.beginPath();
    c.moveTo(-0.24, 0.30);
    c.bezierCurveTo(-0.06, 0.20, 0.24, 0.26, 0.38, 0.42);
    c.bezierCurveTo(0.22, 0.58, -0.04, 0.58, -0.24, 0.44);
    c.closePath(); c.fillStyle = CREAM2; c.fill();
    c.beginPath(); c.ellipse(-0.02, 0.40, 0.18, 0.10, 0.1, 0, 6.2832);
    c.fillStyle = CREAM; c.fill();
    c.beginPath(); c.arc(-0.14, 0.36, 0.07, 0, 6.2832); c.fillStyle = CREAM; c.fill();
    c.beginPath(); c.arc(0.10, 0.38, 0.08, 0, 6.2832); c.fillStyle = CREAM; c.fill();
    c.beginPath(); c.arc(0.24, 0.44, 0.05, 0, 6.2832); c.fillStyle = CREAM; c.fill();
  }
  /* 얼굴 */
  eyeBead(c, -0.30, -0.18, 0.070, 0.080, E);
  eyeBead(c,  0.06, -0.24, 0.070, 0.080, E);
  nose(c, -0.12, -0.02, 0.055, 0.042, s ? col.dark : '#c98a3a');
  mouthW(c, -0.12, 0.06, 0.055, s ? null : 'rgba(120,70,30,.6)');
  if(!s) hl(c, 0.28, -0.42, 0.16, 0.08, -0.4, 0.28);
};

/* 팥 붕어빵 — 진한 팥 앙금 */
ART.redbean_fish = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var E = col.eye;
  var BEAN = s ? col.dark : '#6a2420', BEAN2 = s ? col.dark : '#8a3430';

  /* 꼬리 */
  c.beginPath();
  c.moveTo(-0.64, 0.32); c.lineTo(-0.98, 0.04); c.lineTo(-0.88, 0.36);
  c.lineTo(-1.02, 0.64); c.lineTo(-0.60, 0.58); c.closePath();
  soft(c, F, -0.82, 0.36, 0.40);

  /* 몸통 */
  c.beginPath();
  c.moveTo(-0.66, 0.18);
  c.bezierCurveTo(-0.64, -0.44, -0.18, -0.72, 0.28, -0.62);
  c.bezierCurveTo(0.76, -0.50, 0.94, -0.06, 0.80, 0.34);
  c.bezierCurveTo(0.66, 0.72, 0.18, 0.84, -0.20, 0.68);
  c.bezierCurveTo(-0.46, 0.56, -0.66, 0.46, -0.66, 0.18);
  c.closePath(); soft(c, F, 0, 0.06, 1.06);
  if(!s){
    c.save(); c.globalAlpha = 0.22; c.strokeStyle = F[2]; c.lineWidth = 0.022; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.42, 0.12); c.quadraticCurveTo(0.08, 0.28, 0.56, 0.04); c.stroke();
    c.beginPath(); c.moveTo(-0.40, 0.36); c.quadraticCurveTo(0.04, 0.50, 0.48, 0.28); c.stroke();
    c.restore();
    /* 벌어진 배 — 팥 앙금 */
    c.beginPath();
    c.moveTo(-0.26, 0.32);
    c.bezierCurveTo(-0.06, 0.18, 0.26, 0.24, 0.40, 0.44);
    c.bezierCurveTo(0.22, 0.60, -0.06, 0.60, -0.26, 0.46);
    c.closePath(); c.fillStyle = BEAN; c.fill();
    c.fillStyle = BEAN2;
    c.beginPath(); c.arc(-0.10, 0.40, 0.05, 0, 6.2832); c.fill();
    c.beginPath(); c.arc(0.06, 0.44, 0.045, 0, 6.2832); c.fill();
    c.beginPath(); c.arc(0.18, 0.38, 0.035, 0, 6.2832); c.fill();
    /* 김 */
    c.save(); c.globalAlpha = 0.45; c.strokeStyle = '#ffffff'; c.lineWidth = 0.026; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.32, -0.70); c.quadraticCurveTo(-0.42, -0.86, -0.30, -0.98); c.stroke();
    c.beginPath(); c.moveTo(-0.16, -0.76); c.quadraticCurveTo(-0.26, -0.92, -0.14, -1.06); c.stroke();
    c.restore();
  }
  /* 얼굴 */
  eyeBead(c, -0.28, -0.16, 0.065, 0.072, E);
  eyeBead(c,  0.06, -0.22, 0.065, 0.072, E);
  nose(c, -0.12, -0.02, 0.052, 0.040, s ? col.dark : '#c07a3a');
  mouthW(c, -0.12, 0.06, 0.052, s ? null : 'rgba(100,50,25,.6)');
  if(!s) hl(c, 0.30, -0.42, 0.15, 0.075, -0.4, 0.24);
};

/* 삼각김밥 병아리 */
ART.kimbap_chick = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var RICE = s ? col.top : '#ffffff', RICE2 = s ? col.dark : '#e6e9e2';
  var NORI = s ? col.accent2 : '#26332b';
  var E = col.eye;
  var Y = s ? col.body : '#f2c14a';

  /* 삼각 몸 */
  c.beginPath();
  c.moveTo(0, -0.72);
  c.quadraticCurveTo(0.30, -0.40, 0.68, 0.44);
  c.quadraticCurveTo(0, 0.74, -0.68, 0.44);
  c.quadraticCurveTo(-0.30, -0.40, 0, -0.72);
  c.closePath();
  var g = c.createRadialGradient(-0.18, -0.30, 0.05, 0, 0.0, 1.0);
  g.addColorStop(0, RICE); g.addColorStop(0.7, RICE2); g.addColorStop(1, s ? col.dark : '#c9cec4');
  c.fillStyle = g; c.fill();
  /* 밥알 질감 */
  if(!s){
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#f4f6f0';
    for(var i=0;i<14;i++){
      var a = i*1.7, rr = 0.18 + (i%4)*0.10;
      c.beginPath(); c.ellipse(Math.cos(a)*rr*0.9, -0.10 + Math.sin(a)*rr*0.7, 0.035, 0.022, a, 0, 6.2832); c.fill();
    }
    c.restore();
  }
  /* 김 */
  c.beginPath();
  c.moveTo(-0.52, 0.16); c.lineTo(-0.40, 0.52);
  c.quadraticCurveTo(0, 0.76, 0.40, 0.52); c.lineTo(0.52, 0.16);
  c.quadraticCurveTo(0, 0.36, -0.52, 0.16); c.closePath();
  c.fillStyle = NORI; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.25; c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(-0.30, 0.30); c.quadraticCurveTo(-0.10, 0.42, 0.10, 0.34);
    c.quadraticCurveTo(-0.06, 0.28, -0.30, 0.30); c.fill(); c.restore();
  }
  /* 병아리 얼굴 */
  eyeBead(c, -0.20, -0.20, 0.070, 0.082, E);
  eyeBead(c,  0.20, -0.20, 0.070, 0.082, E);
  /* 부리 */
  c.beginPath(); c.moveTo(-0.065, -0.06); c.lineTo(0.065, -0.06); c.lineTo(0, 0.06);
  c.closePath(); c.fillStyle = s ? col.dark : '#f2a03a'; c.fill();
  blushStd(c, col, 0.40, -0.05, s ? 0 : 0.45);
  if(!s){
    /* 참깨 */
    oval(c, -0.24, 0.10, 0.020, 0.014, 0.4, '#3a3a32');
    oval(c,  0.26, 0.06, 0.018, 0.013, -0.3, '#3a3a32');
    hl(c, -0.18, -0.42, 0.12, 0.06, -0.5, 0.45);
  }
};

/* 딸기생크림 케이크 곰 */
ART.cake_bear = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var CREAM = s ? col.top : '#fffaf6', CREAM2 = s ? col.dark : '#f2dce2';
  var SPONGE = s ? col.body : '#f7d48a', SPONGE2 = s ? col.dark : '#e0b463';
  var E = col.eye, ST = s ? col.dark : '#e8506e';

  /* 케이크 몸 — 조각 케이크 */
  c.beginPath();
  c.moveTo(-0.52, -0.02);
  c.quadraticCurveTo(-0.56, 0.62, -0.34, 0.88);
  c.lineTo(0.34, 0.88);
  c.quadraticCurveTo(0.56, 0.62, 0.52, -0.02);
  c.closePath();
  c.fillStyle = CREAM2; c.fill();
  if(!s){
    /* 시트 층 */
    c.save(); c.beginPath();
    c.moveTo(-0.52, -0.02); c.quadraticCurveTo(-0.56, 0.62, -0.34, 0.88);
    c.lineTo(0.34, 0.88); c.quadraticCurveTo(0.56, 0.62, 0.52, -0.02);
    c.closePath(); c.clip();
    c.fillStyle = SPONGE;
    c.fillRect(-0.60, 0.26, 1.20, 0.20);
    c.fillRect(-0.60, 0.58, 1.20, 0.16);
    c.fillStyle = s ? col.dark : '#e88a9a';
    c.fillRect(-0.60, 0.42, 1.20, 0.045);
    c.restore();
    /* 생크림 물결 */
    c.beginPath();
    c.moveTo(-0.56, 0.02);
    c.quadraticCurveTo(-0.30, 0.20, -0.10, 0.04);
    c.quadraticCurveTo(0.10, -0.12, 0.30, 0.06);
    c.quadraticCurveTo(0.46, 0.18, 0.56, 0.02);
    c.lineTo(0.52, -0.10); c.lineTo(-0.52, -0.10);
    c.closePath(); c.fillStyle = CREAM; c.fill();
  }

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.38, 0.52, 0.42, 0, 0, 6.2832);
  soft(c, [CREAM, CREAM, CREAM2], 0, -0.44, 0.84);
  /* 곰 귀 */
  c.beginPath(); c.arc(-0.42, -0.66, 0.17, 0, 6.2832); c.fillStyle = CREAM; c.fill();
  c.beginPath(); c.arc( 0.42, -0.66, 0.17, 0, 6.2832); c.fillStyle = CREAM; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.5; oval(c, -0.42, -0.66, 0.09, 0.08, 0, '#f2c9d2');
    oval(c, 0.42, -0.66, 0.09, 0.08, 0, '#f2c9d2'); c.restore();
    /* 머리 위 생크림 */
    c.beginPath();
    c.moveTo(-0.50, -0.46);
    c.quadraticCurveTo(-0.40, -0.66, -0.28, -0.52);
    c.quadraticCurveTo(-0.14, -0.74, 0.00, -0.56);
    c.quadraticCurveTo(0.16, -0.76, 0.28, -0.54);
    c.quadraticCurveTo(0.42, -0.68, 0.50, -0.46);
    c.quadraticCurveTo(0, -0.30, -0.50, -0.46);
    c.closePath(); c.fillStyle = CREAM; c.fill();
  }
  /* 얼굴 */
  eyeBead(c, -0.18, -0.40, 0.066, 0.078, E);
  eyeBead(c,  0.18, -0.40, 0.066, 0.078, E);
  nose(c, 0, -0.25, 0.060, 0.046, s ? col.dark : '#c98a8a');
  mouthW(c, 0, -0.14, 0.062, s ? null : 'rgba(120,70,80,.55)');
  blushStd(c, col, 0.34, -0.26, s ? 0 : 0.45);
  /* 딸기 */
  if(!s){
    c.beginPath();
    c.moveTo(0, -0.96);
    c.bezierCurveTo(0.14, -0.94, 0.19, -0.80, 0.10, -0.70);
    c.bezierCurveTo(0.02, -0.62, -0.02, -0.62, -0.10, -0.70);
    c.bezierCurveTo(-0.19, -0.80, -0.14, -0.94, 0, -0.96);
    c.closePath(); c.fillStyle = ST; c.fill();
    c.fillStyle = '#fff2b0';
    for(var i=0;i<5;i++){ c.beginPath(); c.arc(-0.06 + i*0.03, -0.84 + (i%2)*0.06, 0.012, 0, 6.2832); c.fill(); }
    leaf(c, 0, -0.98, 0.07, 0.10, 0, '#5aa84a');
    hl(c, -0.06, -0.88, 0.03, 0.05, -0.3, 0.5);
  }
};

/* 떡꼬치 — 세로로 길쭉, 빨간 양념 */
ART.tteokbokki = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var SAUCE = s ? col.dark : '#e2462e', SAUCE2 = s ? col.dark : '#b8301c';
  var E = col.eye;

  /* 나무 꼬치 */
  c.save();
  c.strokeStyle = s ? col.dark : '#c9a06a'; c.lineWidth = 0.075; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0.02, -1.02); c.lineTo(-0.02, 1.02); c.stroke();
  c.restore();

  /* 떡 세 알 */
  var ys = [-0.66, -0.06, 0.54];
  for(var i=0;i<3;i++){
    var y = ys[i], rx = i === 1 ? 0.27 : 0.24;
    c.save(); c.translate(0, y); c.rotate(-0.04 + i*0.04);
    c.beginPath(); c.ellipse(0, 0, rx, 0.28, 0, 0, 6.2832);
    soft(c, F, 0, 0, 0.40);
    c.restore();
  }
  /* 양념은 떡 위에 따로 그린다 */
  if(!s){
    ys.forEach(function(y, i){
      var rx = i === 1 ? 0.27 : 0.24;
      c.save(); c.globalAlpha = 0.92;
      c.beginPath(); c.ellipse(0, y - 0.04, rx*0.94, 0.22, 0, 0, 6.2832);
      c.fillStyle = SAUCE; c.fill();
      c.globalAlpha = 0.5; c.strokeStyle = SAUCE2; c.lineWidth = 0.02;
      c.beginPath(); c.arc(0, y - 0.06, rx*0.62, 0.4, 2.6); c.stroke();
      c.restore();
      hl(c, -0.06, y - 0.14, 0.10, 0.05, -0.4, 0.45);
    });
  }
  /* 맨 위 떡 얼굴 */
  eyeBead(c, -0.09, -0.70, 0.048, 0.055, E);
  eyeBead(c,  0.09, -0.70, 0.048, 0.055, E);
  mouthW(c, 0, -0.58, 0.045, s ? null : 'rgba(90,30,20,.75)');
  blushStd(c, col, 0.20, -0.61, s ? 0 : 0.5);
  if(!s){
    /* 김 */
    c.save(); c.globalAlpha = 0.4; c.strokeStyle = '#fff'; c.lineWidth = 0.024; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.36, -0.86); c.quadraticCurveTo(-0.48, -1.00, -0.36, -1.12); c.stroke();
    c.beginPath(); c.moveTo(0.36, -0.80); c.quadraticCurveTo(0.46, -0.96, 0.34, -1.08); c.stroke();
    c.restore();
  }
};

/* 메론소다 개구리 — 소다 잔을 끌어안음 */
ART.melon_frog = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var GLASS = s ? col.top : 'rgba(220,245,250,.55)';
  var SODA = s ? col.dark : '#7ed87e', SODA2 = s ? col.dark : '#4ab86a';

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.44, 0.94);
  bellyPatch(c, 0, 0.52, 0.30, 0.34, B, 0.9);
  /* 발 */
  paw(c, -0.34, 0.94, 0.16, 0.09, 0.04, F);
  paw(c,  0.34, 0.94, 0.16, 0.09, -0.04, F);

  /* 머리 — 개구리 넓은 머리 */
  c.beginPath(); c.ellipse(0, -0.38, 0.60, 0.44, 0, 0, 6.2832);
  soft(c, F, 0, -0.44, 0.86);
  /* 볼록 눈두덩 */
  oval(c, -0.28, -0.70, 0.20, 0.18, 0, F[1]);
  oval(c,  0.28, -0.70, 0.20, 0.18, 0, F[1]);
  if(!s){
    oval(c, -0.28, -0.70, 0.13, 0.12, 0, '#ffffff');
    oval(c,  0.28, -0.70, 0.13, 0.12, 0, '#ffffff');
  }
  eyeBead(c, -0.28, -0.70, 0.075, 0.085, E);
  eyeBead(c,  0.28, -0.70, 0.075, 0.085, E);
  /* 입 — 넓게 웃음 */
  c.save(); c.strokeStyle = s ? col.dark : 'rgba(50,80,45,.7)'; c.lineWidth = 0.030; c.lineCap='round';
  c.beginPath(); c.moveTo(-0.20, -0.30); c.quadraticCurveTo(0, -0.16, 0.20, -0.30); c.stroke(); c.restore();
  blushStd(c, col, 0.46, -0.30, s ? 0 : 0.42);

  /* 소다 잔 */
  c.save(); c.translate(0, 0.30);
  c.beginPath();
  c.moveTo(-0.34, -0.36); c.lineTo(-0.26, 0.38);
  c.quadraticCurveTo(0, 0.48, 0.26, 0.38); c.lineTo(0.34, -0.36);
  c.closePath();
  c.fillStyle = SODA; c.fill();
  if(!s){
    c.save(); c.beginPath();
    c.moveTo(-0.34, -0.36); c.lineTo(-0.26, 0.38);
    c.quadraticCurveTo(0, 0.48, 0.26, 0.38); c.lineTo(0.34, -0.36); c.closePath(); c.clip();
    c.fillStyle = 'rgba(255,255,255,.45)';
    c.fillRect(-0.40, -0.40, 0.13, 0.90);
    c.restore();
    /* 탄산 방울 */
    c.fillStyle = 'rgba(255,255,255,.75)';
    [[-0.14,-0.14],[-0.02,-0.02],[0.12,-0.20],[-0.10,0.16],[0.08,0.24],[0.18,0.02]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], 0.035 + (Math.abs(p[0])*0.2), 0, 6.2832); c.fill();
    });
    /* 레몬 */
    c.save(); c.translate(0.24, -0.34); c.rotate(-0.4);
    c.beginPath(); c.arc(0, 0, 0.15, 0, 6.2832); c.fillStyle = '#ffd23f'; c.fill();
    c.beginPath(); c.arc(0, 0, 0.10, 0, 6.2832); c.fillStyle = '#fff2a0'; c.fill();
    c.restore();
    /* 빨대 */
    c.save(); c.strokeStyle = '#f08aa8'; c.lineWidth = 0.055; c.lineCap='round';
    c.beginPath(); c.moveTo(0.10, 0.30); c.lineTo(0.16, -0.40); c.stroke(); c.restore();
    /* 잔 테두리 */
    c.strokeStyle = GLASS; c.lineWidth = 0.03;
    c.beginPath(); c.ellipse(0, -0.36, 0.34, 0.09, 0, 0, 6.2832); c.stroke();
  }
  c.restore();

  /* 잔을 감싼 앞발 */
  paw(c, -0.36, 0.30, 0.13, 0.10, 0.5, F);
  paw(c,  0.36, 0.30, 0.13, 0.10, -0.5, F);
  if(!s) hl(c, -0.18, -0.56, 0.16, 0.08, -0.35, 0.28);
};

/* 계란말이 강아지 — 나선 계란 층 */
ART.eggroll_puppy = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var EGG = s ? col.top : '#ffefa0', EGG2 = s ? col.dark : '#e8c04a';
  var E = col.eye;

  /* 몸 — 계란말이 롤 */
  c.beginPath();
  c.moveTo(-0.54, 0.10);
  c.bezierCurveTo(-0.60, 0.62, -0.36, 0.90, 0, 0.90);
  c.bezierCurveTo(0.36, 0.90, 0.60, 0.62, 0.54, 0.10);
  c.bezierCurveTo(0.50, -0.16, 0.34, -0.26, 0, -0.26);
  c.bezierCurveTo(-0.34, -0.26, -0.50, -0.16, -0.54, 0.10);
  c.closePath();
  var g = c.createRadialGradient(-0.18, 0.22, 0.05, 0, 0.36, 0.9);
  g.addColorStop(0, EGG); g.addColorStop(0.7, s ? col.body : '#f7d04c'); g.addColorStop(1, EGG2);
  c.fillStyle = g; c.fill();
  if(!s){
    /* 나선 계란 층 */
    c.save(); c.strokeStyle = EGG2; c.globalAlpha = 0.7; c.lineWidth = 0.035; c.lineCap='round';
    c.beginPath(); c.ellipse(0, 0.40, 0.46, 0.34, 0.1, -0.6, 3.4); c.stroke();
    c.beginPath(); c.ellipse(0, 0.44, 0.30, 0.22, 0.1, -0.3, 3.1); c.stroke();
    c.globalAlpha = 0.45; c.strokeStyle = '#fff8d0'; c.lineWidth = 0.05;
    c.beginPath(); c.ellipse(-0.10, 0.24, 0.30, 0.16, -0.4, 2.0, 4.4); c.stroke();
    c.restore();
    hl(c, -0.16, 0.20, 0.20, 0.10, -0.4, 0.35);
  }

  /* 강아지 머리 */
  c.beginPath(); c.ellipse(0, -0.30, 0.50, 0.40, 0, 0, 6.2832);
  soft(c, F, 0, -0.36, 0.82);
  /* 처진 귀 */
  c.beginPath(); c.ellipse(-0.48, -0.24, 0.17, 0.30, 0.30, 0, 6.2832);
  soft(c, F, -0.48, -0.24, 0.34);
  c.beginPath(); c.ellipse(0.48, -0.24, 0.17, 0.30, -0.30, 0, 6.2832);
  soft(c, F, 0.48, -0.24, 0.34);
  /* 주둥이 */
  if(!s){
    c.beginPath(); c.ellipse(0, -0.12, 0.24, 0.17, 0, 0, 6.2832);
    c.fillStyle = '#fff6cf'; c.fill();
  }
  eyeBead(c, -0.19, -0.36, 0.062, 0.074, E);
  eyeBead(c,  0.19, -0.36, 0.062, 0.074, E);
  nose(c, 0, -0.18, 0.065, 0.050, s ? col.dark : '#8a5a4a');
  mouthW(c, 0, -0.06, 0.065, s ? null : 'rgba(100,60,50,.6)');
  blushStd(c, col, 0.36, -0.20, s ? 0 : 0.42);
  if(!s) hl(c, -0.14, -0.54, 0.14, 0.07, -0.4, 0.35);
};

/* 타코야끼 문어 — 둥근 공 + 다리 */
ART.takoyaki_octo = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var SAUCE = s ? col.dark : '#8a3a1c', MAYO = s ? col.top : '#fff6e2';
  var E = col.eye;

  /* 문어 다리 */
  c.save();
  c.strokeStyle = s ? col.accent2 : '#c86a4a'; c.lineWidth = 0.10; c.lineCap = 'round';
  var legs = [[-0.47,0.50,-0.74,0.72,-0.80,0.96],[0.47,0.50,0.74,0.72,0.80,0.96],
              [-0.30,0.64,-0.44,0.92,-0.36,1.04],[0.30,0.64,0.44,0.92,0.36,1.04]];
  legs.forEach(function(l){
    c.beginPath(); c.moveTo(l[0], l[1]);
    c.quadraticCurveTo(l[2], l[3], l[4], l[5]); c.stroke();
  });
  c.restore();

  /* 공 */
  c.beginPath(); c.arc(0, 0.10, 0.66, 0, 6.2832);
  var g = c.createRadialGradient(-0.18, -0.14, 0.05, 0, 0.10, 0.82);
  g.addColorStop(0, F[0]); g.addColorStop(0.62, F[1]); g.addColorStop(1, F[2]);
  c.fillStyle = g; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.55;
    /* 가쓰오부시 */
    c.fillStyle = '#f2d9a8';
    for(var i=0;i<9;i++){
      var a = i*0.8 + 0.3;
      c.save(); c.translate(Math.cos(a)*0.34, -0.32 + Math.sin(a)*0.14); c.rotate(a);
      c.beginPath(); c.ellipse(0, 0, 0.09, 0.035, 0, 0, 6.2832); c.fill(); c.restore();
    }
    c.restore();
    /* 소스 지그재그 */
    c.save(); c.strokeStyle = SAUCE; c.lineWidth = 0.055; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.42, -0.14); c.quadraticCurveTo(-0.20, -0.34, 0.02, -0.16);
    c.quadraticCurveTo(0.24, 0.02, 0.44, -0.16); c.stroke();
    c.beginPath(); c.moveTo(-0.40, 0.06); c.quadraticCurveTo(-0.16, -0.12, 0.06, 0.06);
    c.quadraticCurveTo(0.28, 0.22, 0.44, 0.06); c.stroke();
    c.strokeStyle = MAYO; c.lineWidth = 0.032;
    c.beginPath(); c.moveTo(-0.38, 0.20); c.quadraticCurveTo(-0.10, 0.02, 0.20, 0.18);
    c.quadraticCurveTo(0.34, 0.26, 0.42, 0.18); c.stroke();
    c.restore();
  }
  /* 문어 얼굴 */
  eyeBead(c, -0.17, 0.24, 0.070, 0.080, E);
  eyeBead(c,  0.17, 0.24, 0.070, 0.080, E);
  mouthOpen(c, 0, 0.40, 0.075, 0.055, s ? col.dark : '#7a2a1a', s ? col.dark : '#e88a7a');
  blushStd(c, col, 0.36, 0.34, s ? 0 : 0.4);
  if(!s) hl(c, -0.20, -0.20, 0.18, 0.09, -0.4, 0.35);
};
