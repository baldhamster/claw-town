/* =========================================================
   art-m4.js — 날씨·밤하늘관 8종 (오리지널)
   ========================================================= */

/* 졸린 구름양 — 구름 솜에 둘러싸여 잠든 양 */
ART.cloud_sheep = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var CLOUD = s ? col.top : '#ffffff', CLOUD2 = s ? col.dark : '#e2eaf6';
  var FACE = s ? col.body : '#f2f6fb';
  var E = col.eye;

  /* 구름 몸 — 겹친 원 */
  var puffs = [[0,0.46,0.56],[-0.42,0.36,0.34],[0.42,0.36,0.34],[-0.34,0.72,0.30],[0.34,0.72,0.30],
               [0,0.76,0.34],[-0.58,0.56,0.24],[0.58,0.56,0.24],[-0.20,0.16,0.30],[0.20,0.16,0.30],[0,-0.02,0.30]];
  puffs.forEach(function(p){
    c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.2832);
    c.fillStyle = p[2] > 0.28 ? CLOUD : CLOUD2; c.fill();
  });
  if(!s){
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#fff';
    c.beginPath(); c.arc(-0.26, 0.16, 0.18, 0, 6.2832); c.fill();
    c.beginPath(); c.arc(0.20, 0.12, 0.13, 0, 6.2832); c.fill(); c.restore();
  }
  /* 구름 사이 양 얼굴 */
  c.beginPath(); c.ellipse(0, 0.24, 0.34, 0.30, 0, 0, 6.2832);
  c.fillStyle = FACE; c.fill();
  /* 양 귀 */
  oval(c, -0.30, 0.06, 0.13, 0.08, -0.4, s ? col.dark : '#d9e2f2');
  oval(c,  0.30, 0.06, 0.13, 0.08,  0.4, s ? col.dark : '#d9e2f2');
  /* 잠든 눈 */
  eyeClosed(c, -0.14, 0.24, 0.075, E, 0.032);
  eyeClosed(c,  0.14, 0.24, 0.075, E, 0.032);
  nose(c, 0, 0.34, 0.045, 0.032, s ? col.dark : '#8f9bb0');
  mouthW(c, 0, 0.42, 0.04, s ? null : 'rgba(90,100,120,.55)');
  blushStd(c, col, 0.24, 0.36, s ? 0 : 0.4);
  if(!s){
    /* Zzz — 글자 대신 선으로 (확대해도 안전) */
    c.save(); c.strokeStyle = '#a9c2e8'; c.lineWidth = 0.035; c.lineCap = 'round'; c.lineJoin = 'round';
    c.globalAlpha = 0.9;
    var zed = function(x, y, sz){
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + sz, y);
      c.lineTo(x, y + sz*1.15); c.lineTo(x + sz, y + sz*1.15); c.stroke();
    };
    zed(0.44, -0.14, 0.16); zed(0.62, -0.34, 0.12);
    c.restore();
  }
};

/* 별사탕 유령 — 반투명 보랏빛, 별 지팡이 */
ART.star_ghost = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var E = col.eye;

  /* 유령 몸 — 아래 물결 */
  c.beginPath();
  c.moveTo(-0.56, 0.10);
  c.bezierCurveTo(-0.56, -0.52, -0.26, -0.82, 0, -0.82);
  c.bezierCurveTo(0.26, -0.82, 0.56, -0.52, 0.56, 0.10);
  c.lineTo(0.56, 0.62);
  c.quadraticCurveTo(0.42, 0.86, 0.28, 0.66);
  c.quadraticCurveTo(0.14, 0.46, 0.00, 0.68);
  c.quadraticCurveTo(-0.14, 0.90, -0.28, 0.66);
  c.quadraticCurveTo(-0.42, 0.46, -0.56, 0.62);
  c.closePath();
  var g = c.createRadialGradient(-0.16, -0.36, 0.05, 0, 0.0, 0.95);
  g.addColorStop(0, F[0]); g.addColorStop(0.6, F[1]); g.addColorStop(1, F[2]);
  c.globalAlpha = s ? 1 : 0.94; c.fillStyle = g; c.fill(); c.globalAlpha = 1;
  if(!s){
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(-0.20, -0.44, 0.16, 0.10, -0.4, 0, 6.2832); c.fill(); c.restore();
    /* 별 볼터치 */
    star(c, -0.40, 0.06, 0.075, '#ffb0d8', 0.3);
    star(c,  0.40, 0.06, 0.075, '#ffb0d8', -0.3);
  }
  /* 눈 — 별 */
  if(s){
    eyeBead(c, -0.20, -0.26, 0.075, 0.085, col.eye);
    eyeBead(c,  0.20, -0.26, 0.075, 0.085, col.eye);
  } else {
    eyeStar(c, -0.20, -0.26, 0.115, '#5a4a8a');
    eyeStar(c,  0.20, -0.26, 0.115, '#5a4a8a');
  }
  mouthOpen(c, 0, -0.06, 0.075, 0.065, s ? col.dark : '#6a4a8a', s ? col.dark : '#d8a0e8');
  /* 별사탕 지팡이 */
  c.save(); c.translate(0.48, 0.24); c.rotate(0.18);
  c.strokeStyle = s ? col.dark : '#ffffff'; c.lineWidth = 0.10; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, 0.56); c.lineTo(0, -0.14); c.stroke();
  c.strokeStyle = s ? col.dark : '#c9a6ff'; c.lineWidth = 0.10; c.lineDashOffset = 0;
  c.setLineDash([0.10, 0.09]);
  c.beginPath(); c.moveTo(0, 0.56); c.lineTo(0, -0.14); c.stroke();
  c.setLineDash([]);
  star(c, 0, -0.34, 0.22, s ? col.dark : '#ffd23f', 0.2);
  if(!s) sparkle(c, 0.02, -0.36, 0.09, '#fff8c0');
  c.restore();
  if(!s){ sparkle(c, -0.52, -0.60, 0.06, '#ffffff'); sparkle(c, 0.58, -0.44, 0.045, '#fff0a0'); }
};

/* 반달 고양이 — 노란 반달 목걸이, 별 이마 */
ART.crescent_cat = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var MOON = s ? col.dark : '#f2c14a';

  /* 꼬리 — 반달로 말림 */
  c.beginPath();
  c.moveTo(0.34, 0.62);
  c.bezierCurveTo(0.92, 0.94, 1.24, 0.40, 1.04, 0.02);
  c.bezierCurveTo(0.94, -0.16, 0.74, -0.06, 0.80, 0.12);
  c.bezierCurveTo(0.92, 0.38, 0.76, 0.58, 0.52, 0.46);
  c.closePath(); soft(c, F, 0.88, 0.36, 0.56);

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.98);
  bellyPatch(c, 0, 0.54, 0.30, 0.36, B, 0.95);
  paw(c, -0.30, 0.96, 0.16, 0.085, 0.04, F);
  paw(c,  0.30, 0.96, 0.16, 0.085, -0.04, F);
  paw(c, -0.46, 0.44, 0.12, 0.09, 0.5, F);
  paw(c,  0.46, 0.44, 0.12, 0.09, -0.5, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.34, 0.58, 0.48, 0, 0, 6.2832);
  soft(c, F, 0, -0.40, 0.90);
  cfEar(c, -0.42, -0.70, 0.19, 0.30, -0.28, F[1], s ? col.dark : '#e8b0c8', null);
  cfEar(c,  0.42, -0.70, 0.19, 0.30,  0.28, F[1], s ? col.dark : '#e8b0c8', null);
  /* 이마 별 */
  if(!s) star(c, 0, -0.62, 0.10, '#ffd23f', 0.3);

  /* 반달 목걸이 */
  c.save();
  c.beginPath();
  c.arc(0, 0.02, 0.28, 0.15, Math.PI - 0.15);
  c.strokeStyle = s ? col.dark : '#8a7ab8'; c.lineWidth = 0.035; c.stroke();
  c.restore();
  if(!s){
    c.save();
    c.beginPath();
    c.arc(0, 0.28, 0.22, -1.45, 1.45, false);
    c.arc(0.10, 0.28, 0.18, 1.30, -1.30, true);
    c.closePath(); c.fillStyle = MOON; c.fill();
    hl(c, -0.06, 0.20, 0.06, 0.10, -0.3, 0.5);
    c.restore();
  } else {
    c.beginPath(); c.arc(0, 0.28, 0.20, 0, 6.2832); c.fillStyle = MOON; c.fill();
  }
  /* 눈 — 초승달 웃음 */
  eyeHappy(c, -0.20, -0.34, 0.085, s ? col.dark : '#4a3a6a');
  eyeHappy(c,  0.20, -0.34, 0.085, s ? col.dark : '#4a3a6a');
  nose(c, 0, -0.16, 0.055, 0.042, s ? col.dark : '#b08ab8');
  mouthW(c, 0, -0.06, 0.055, s ? null : 'rgba(80,60,110,.55)');
  blushStd(c, col, 0.42, -0.18, s ? 0 : 0.35);
  if(!s) hl(c, -0.16, -0.60, 0.16, 0.08, -0.35, 0.28);
};

/* 번개 아기용 — 하늘색 비늘, 번개 꼬리 */
ART.thunder_dragon = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var BOLT = s ? col.dark : '#ffd23f';

  /* 꼬리 + 번개 끝 */
  c.beginPath();
  c.moveTo(0.34, 0.58);
  c.bezierCurveTo(0.78, 0.72, 0.92, 0.48, 0.86, 0.24);
  c.lineTo(1.06, 0.12); c.lineTo(0.92, 0.06); c.lineTo(1.02, -0.10);
  c.lineTo(0.76, 0.02); c.bezierCurveTo(0.66, 0.30, 0.50, 0.40, 0.32, 0.38);
  c.closePath(); soft(c, F, 0.72, 0.34, 0.52);

  /* 날개 */
  wing(c, -0.34, 0.18, 0.34, s ? col.body : '#adc8f7', s ? col.dark : '#7fa8e8', 0.5);
  wing(c,  0.34, 0.18, 0.34, s ? col.body : '#adc8f7', s ? col.dark : '#7fa8e8', -0.5);

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.96);
  bellyPatch(c, 0, 0.52, 0.28, 0.36, B, 0.95);
  /* 배 비늘 */
  if(!s){
    c.save(); c.globalAlpha = 0.35; c.strokeStyle = '#c9a83a'; c.lineWidth = 0.016;
    for(var i=0;i<3;i++){ c.beginPath(); c.arc(0, 0.36 + i*0.16, 0.18, 0.3, 2.8); c.stroke(); }
    c.restore();
  }
  paw(c, -0.30, 0.96, 0.16, 0.085, 0.04, F);
  paw(c,  0.30, 0.96, 0.16, 0.085, -0.04, F);
  paw(c, -0.48, 0.48, 0.12, 0.09, 0.5, F);
  paw(c,  0.48, 0.48, 0.12, 0.09, -0.5, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.34, 0.54, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, -0.40, 0.88);
  /* 뿔 */
  c.save();
  c.beginPath(); c.moveTo(-0.30, -0.68); c.quadraticCurveTo(-0.44, -0.92, -0.24, -0.98);
  c.quadraticCurveTo(-0.18, -0.84, -0.16, -0.70); c.closePath();
  c.fillStyle = s ? col.dark : '#e8e0c0'; c.fill();
  c.beginPath(); c.moveTo(0.30, -0.68); c.quadraticCurveTo(0.44, -0.92, 0.24, -0.98);
  c.quadraticCurveTo(0.18, -0.84, 0.16, -0.70); c.closePath(); c.fill();
  c.restore();
  /* 등 번개 돌기 */
  c.save();
  c.beginPath(); c.moveTo(-0.10, -0.80); c.lineTo(0.02, -0.96); c.lineTo(0.08, -0.84);
  c.lineTo(0.20, -0.96); c.lineTo(0.16, -0.72); c.closePath();
  c.fillStyle = BOLT; c.fill(); c.restore();

  /* 얼굴 */
  eyeSpark(c, -0.20, -0.38, 0.078, 0.088, s ? col.dark : '#4a6ac0', s ? col.dark : '#2a3a6a');
  eyeSpark(c,  0.20, -0.38, 0.078, 0.088, s ? col.dark : '#4a6ac0', s ? col.dark : '#2a3a6a');
  /* 콧구멍 */
  oval(c, -0.07, -0.14, 0.022, 0.016, 0, s ? col.dark : '#2a3a5a');
  oval(c,  0.07, -0.14, 0.022, 0.016, 0, s ? col.dark : '#2a3a5a');
  mouthW(c, 0, -0.04, 0.07, s ? null : 'rgba(40,50,90,.6)');
  if(!s){ sparkle(c, -0.42, -0.54, 0.05, '#fff8c0'); }
  blushStd(c, col, 0.38, -0.18, s ? 0 : 0.32);
};

/* 무지개 해파리 — 투명 우산 + 무지개 촉수 */
ART.rainbow_jelly = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark];
  var E = col.eye;
  var RC = s ? [col.body] : ['#ff8ac4', '#ffd23f', '#8ae89a', '#8ac8ff', '#c9a6ff'];

  /* 촉수 — 무지개 리본 */
  if(!s){
    for(var i=0;i<5;i++){
      var x0 = -0.40 + i*0.20;
      c.save(); c.strokeStyle = RC[i]; c.lineWidth = 0.065; c.lineCap = 'round'; c.globalAlpha = 0.9;
      c.beginPath(); c.moveTo(x0, 0.24);
      c.bezierCurveTo(x0 + 0.10, 0.50, x0 - 0.10, 0.68, x0 + 0.04, 0.90);
      c.stroke(); c.restore();
    }
  } else {
    c.save(); c.strokeStyle = col.body; c.lineWidth = 0.30; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.3, 0.24); c.bezierCurveTo(-0.1, 0.6, 0.1, 0.5, 0.2, 0.9); c.stroke();
    c.restore();
  }
  /* 우산 몸 */
  c.beginPath();
  c.moveTo(-0.60, 0.20);
  c.bezierCurveTo(-0.60, -0.44, -0.30, -0.72, 0, -0.72);
  c.bezierCurveTo(0.30, -0.72, 0.60, -0.44, 0.60, 0.20);
  c.quadraticCurveTo(0.40, 0.32, 0.20, 0.20);
  c.quadraticCurveTo(0.00, 0.10, -0.20, 0.20);
  c.quadraticCurveTo(-0.40, 0.32, -0.60, 0.20);
  c.closePath();
  var g = c.createRadialGradient(-0.18, -0.34, 0.05, 0, -0.10, 0.85);
  g.addColorStop(0, F[0]); g.addColorStop(0.6, s ? col.body : 'rgba(200,232,247,.90)');
  g.addColorStop(1, F[2]);
  c.fillStyle = g; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(-0.20, -0.30, 0.16, 0.10, -0.5, 0, 6.2832); c.fill(); c.restore();
    /* 무지개 띠 */
    c.save(); c.globalAlpha = 0.45;
    c.beginPath(); c.moveTo(-0.56, 0.04); c.quadraticCurveTo(0, -0.10, 0.56, 0.04);
    c.quadraticCurveTo(0, 0.14, -0.56, 0.04); c.closePath();
    var rg = c.createLinearGradient(-0.56, 0, 0.56, 0);
    RC.forEach(function(cc, i){ rg.addColorStop(i/4, cc); });
    c.fillStyle = rg; c.fill(); c.restore();
    sparkle(c, -0.34, -0.42, 0.05, '#ffffff');
    sparkle(c, 0.30, -0.52, 0.04, '#fff0ff');
  }
  /* 얼굴 */
  eyeBead(c, -0.18, -0.16, 0.070, 0.082, E);
  eyeBead(c,  0.18, -0.16, 0.070, 0.082, E);
  mouthOpen(c, 0, 0.00, 0.060, 0.050, s ? col.dark : '#8a5a8a', s ? col.dark : '#f0a0c8');
  blushStd(c, col, 0.34, -0.04, s ? 0 : 0.4);
};

/* 오로라 여우 — 하얀 털에 오로라빛 꼬리 */
ART.aurora_fox = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;

  /* 꼬리 — 오로라 그라데이션 */
  c.beginPath();
  c.moveTo(0.30, 0.52);
  c.bezierCurveTo(0.78, 0.94, 1.22, 0.66, 1.20, 0.24);
  c.bezierCurveTo(1.18, -0.10, 0.94, -0.26, 0.80, -0.06);
  c.bezierCurveTo(0.96, 0.10, 0.96, 0.36, 0.80, 0.50);
  c.bezierCurveTo(0.64, 0.64, 0.46, 0.56, 0.30, 0.44);
  c.closePath();
  var g = c.createLinearGradient(0.40, 0.20, 1.16, 0.30);
  g.addColorStop(0, s ? col.body : '#ffffff');
  g.addColorStop(0.35, s ? col.body : '#b8f0e0');
  g.addColorStop(0.65, s ? col.dark : '#c9a6ff');
  g.addColorStop(1, s ? col.dark : '#ffb0d8');
  c.fillStyle = g; c.fill();
  if(!s){ hl(c, 0.92, 0.18, 0.18, 0.06, 0.2, 0.5); }

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.94);
  bellyPatch(c, 0, 0.52, 0.26, 0.34, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c, -0.46, 0.46, 0.11, 0.09, 0.5, F);
  paw(c,  0.46, 0.46, 0.11, 0.09, -0.5, F);

  /* 머리 */
  c.beginPath(); c.ellipse(0, -0.34, 0.54, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, -0.40, 0.88);
  /* 귀 — 오로라 끝 */
  cfEar(c, -0.38, -0.68, 0.20, 0.34, -0.22, F[1], s ? col.dark : '#ffd6ea', s ? col.dark : '#c9a6ff');
  cfEar(c,  0.38, -0.68, 0.20, 0.34,  0.22, F[1], s ? col.dark : '#ffd6ea', s ? col.dark : '#c9a6ff');
  /* 얼굴 크림 */
  if(!s){
    c.save(); c.globalAlpha = 0.95;
    oval(c, 0, -0.14, 0.24, 0.17, 0, '#ffffff');
    oval(c, -0.36, -0.14, 0.14, 0.12, -0.2, '#ffffff');
    oval(c,  0.36, -0.14, 0.14, 0.12,  0.2, '#ffffff');
    c.restore();
  }
  eyeSpark(c, -0.20, -0.38, 0.080, 0.090, s ? col.dark : '#5ad8b8', s ? col.dark : '#2a8a8a');
  eyeSpark(c,  0.20, -0.38, 0.080, 0.090, s ? col.dark : '#5ad8b8', s ? col.dark : '#2a8a8a');
  nose(c, 0, -0.22, 0.060, 0.045, s ? col.dark : '#7a5a7a');
  mouthW(c, 0, -0.10, 0.055, s ? null : 'rgba(90,60,90,.55)');
  /* 별가루 목걸이 */
  if(!s){
    c.save(); c.strokeStyle = 'rgba(160,140,220,.6)'; c.lineWidth = 0.018;
    c.beginPath(); c.arc(0, 0.08, 0.26, 0.2, Math.PI-0.2); c.stroke(); c.restore();
    sparkle(c, -0.16, 0.16, 0.04, '#fff2a0');
    sparkle(c, 0.02, 0.22, 0.035, '#ffffff');
    sparkle(c, 0.18, 0.14, 0.03, '#b8f0e0');
  }
};

/* 눈사람 토끼 — 눈덩이 두 개 + 목도리 */
ART.snow_bunny = function(c, col){
  var s = col.sil;
  var SNOW = s ? col.top : '#ffffff', SNOW2 = s ? col.dark : '#dfe9f5';
  var E = col.eye;

  /* 아래 눈덩이 */
  c.beginPath(); c.arc(0, 0.52, 0.62, 0, 6.2832);
  var g1 = c.createRadialGradient(-0.20, 0.28, 0.05, 0, 0.52, 0.80);
  g1.addColorStop(0, SNOW); g1.addColorStop(0.75, s ? col.body : '#f4f8ff'); g1.addColorStop(1, SNOW2);
  c.fillStyle = g1; c.fill();
  /* 위 눈덩이 */
  c.beginPath(); c.arc(0, -0.34, 0.48, 0, 6.2832);
  var g2 = c.createRadialGradient(-0.16, -0.52, 0.04, 0, -0.34, 0.62);
  g2.addColorStop(0, SNOW); g2.addColorStop(0.75, s ? col.body : '#f4f8ff'); g2.addColorStop(1, SNOW2);
  c.fillStyle = g2; c.fill();
  /* 눈 귀 */
  c.beginPath(); c.moveTo(-0.34, -0.68); c.quadraticCurveTo(-0.42, -1.00, -0.22, -1.04);
  c.quadraticCurveTo(-0.14, -0.86, -0.12, -0.72); c.closePath();
  c.fillStyle = s ? col.body : '#ffffff'; c.fill();
  c.beginPath(); c.moveTo(0.34, -0.68); c.quadraticCurveTo(0.42, -1.00, 0.22, -1.04);
  c.quadraticCurveTo(0.14, -0.86, 0.12, -0.72); c.closePath(); c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.6; c.strokeStyle = '#b8d4ee'; c.lineWidth = 0.02;
    c.beginPath(); c.moveTo(-0.30, -0.82); c.lineTo(-0.24, -0.94); c.stroke();
    c.beginPath(); c.moveTo(0.30, -0.82); c.lineTo(0.24, -0.94); c.stroke(); c.restore();
  }
  /* 목도리 */
  if(!s){
    c.beginPath();
    c.moveTo(-0.44, -0.06); c.quadraticCurveTo(0, 0.08, 0.44, -0.06);
    c.quadraticCurveTo(0.42, 0.14, 0, 0.18); c.quadraticCurveTo(-0.42, 0.14, -0.44, -0.06);
    c.closePath(); c.fillStyle = '#8fc4e8'; c.fill();
    c.beginPath(); c.moveTo(0.26, 0.10); c.lineTo(0.36, 0.40); c.lineTo(0.22, 0.36); c.closePath();
    c.fillStyle = '#7ab0d8'; c.fill();
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = '#c8e8ff'; c.lineWidth = 0.02;
    c.beginPath(); c.moveTo(-0.30, 0.02); c.lineTo(-0.30, 0.12); c.stroke(); c.restore();
  }
  /* 얼굴 */
  eyeBead(c, -0.17, -0.40, 0.062, 0.072, E);
  eyeBead(c,  0.17, -0.40, 0.062, 0.072, E);
  /* 당근 코 */
  c.save();
  c.beginPath(); c.moveTo(0, -0.26); c.lineTo(0.16, -0.21); c.lineTo(0, -0.16); c.closePath();
  c.fillStyle = s ? col.dark : '#f08a5a'; c.fill(); c.restore();
  /* 단추 단추 */
  if(!s){
    oval(c, 0, 0.10, 0.035, 0.035, 0, '#8a9ab0');
    oval(c, 0, 0.34, 0.035, 0.035, 0, '#8a9ab0');
    mouthW(c, 0, -0.12, 0.045, 'rgba(90,110,140,.55)');
    sparkle(c, -0.36, 0.52, 0.04, '#ffffff');
  }
};

/* 태양 사자 — 햇살 갈기 */
ART.sun_lion = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var RAY = s ? col.dark : '#ffd23f';

  /* 햇살 갈기 — 뾰족한 삼각형이 사방으로 */
  c.save();
  for(var i=0;i<12;i++){
    var a = i*Math.PI/6;
    var r1 = 0.52, r2 = (i%2 ? 0.84 : 0.94);
    c.beginPath();
    c.moveTo(Math.cos(a-0.22)*r1, -0.26 + Math.sin(a-0.22)*r1);
    c.lineTo(Math.cos(a)*r2, -0.26 + Math.sin(a)*r2);
    c.lineTo(Math.cos(a+0.22)*r1, -0.26 + Math.sin(a+0.22)*r1);
    c.closePath(); c.fillStyle = RAY; c.globalAlpha = i%2 ? 0.9 : 0.7; c.fill();
  }
  c.restore(); c.globalAlpha = 1;
  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.50, 0.94);
  bellyPatch(c, 0, 0.58, 0.28, 0.34, B, 0.95);
  paw(c, -0.28, 0.98, 0.16, 0.08, 0, F);
  paw(c,  0.28, 0.98, 0.16, 0.08, 0, F);
  paw(c, -0.46, 0.50, 0.12, 0.09, 0.5, F);
  paw(c,  0.46, 0.50, 0.12, 0.09, -0.5, F);
  /* 얼굴 */
  c.beginPath(); c.arc(0, -0.26, 0.50, 0, 6.2832);
  soft(c, F, 0, -0.32, 0.80);
  if(!s) star(c, 0, -0.60, 0.09, '#fff2a0', 0.3);
  eyeHappy(c, -0.19, -0.28, 0.09, s ? col.dark : '#5a3a12');
  eyeHappy(c,  0.19, -0.28, 0.09, s ? col.dark : '#5a3a12');
  nose(c, 0, -0.12, 0.075, 0.055, s ? col.dark : '#a85a2a');
  mouthW(c, 0, 0.02, 0.085, s ? null : 'rgba(110,60,25,.6)');
  if(!s) cfWhiskers(c, -0.04, 0.84, 'rgba(120,70,30,.35)', 0.012);
  blushStd(c, col, 0.36, -0.12, s ? 0 : 0.38);
  if(!s) hl(c, -0.16, -0.42, 0.14, 0.07, -0.4, 0.3);
};
