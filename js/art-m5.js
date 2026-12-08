/* =========================================================
   art-m5.js — 화분·숲속관 8종 (오리지널)
   ========================================================= */

/* 선인장 곰돌이 — 화분에 심긴 초록 곰 */
ART.cactus_bear = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var POT = s ? col.dark : '#c98a5a', POT2 = s ? col.dark : '#a86a3a';

  /* 화분 */
  c.beginPath();
  c.moveTo(-0.46, 0.58); c.lineTo(0.46, 0.58); c.lineTo(0.36, 0.92);
  c.quadraticCurveTo(0, 1.02, -0.36, 0.92); c.closePath();
  c.fillStyle = POT; c.fill();
  if(!s){
    c.fillStyle = POT2;
    c.fillRect(-0.48, 0.54, 0.96, 0.10);
    c.save(); c.globalAlpha = 0.35; c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(-0.36, 0.66); c.lineTo(-0.30, 0.90); c.lineTo(-0.20, 0.92);
    c.lineTo(-0.26, 0.66); c.closePath(); c.fill(); c.restore();
    /* 흙 */
    c.beginPath(); c.ellipse(0, 0.56, 0.40, 0.10, 0, 0, 6.2832);
    c.fillStyle = '#6a4a32'; c.fill();
  }
  /* 선인장 몸 */
  c.beginPath();
  c.moveTo(-0.42, 0.56);
  c.bezierCurveTo(-0.58, 0.28, -0.56, -0.26, -0.28, -0.44);
  c.bezierCurveTo(-0.10, -0.56, 0.10, -0.56, 0.28, -0.44);
  c.bezierCurveTo(0.56, -0.26, 0.58, 0.28, 0.42, 0.56);
  c.closePath(); soft(c, F, 0, 0.06, 1.0);
  /* 곰 귀 */
  c.beginPath(); c.arc(-0.32, -0.44, 0.15, 0, 6.2832); c.fillStyle = F[1]; c.fill();
  c.beginPath(); c.arc( 0.32, -0.44, 0.15, 0, 6.2832); c.fillStyle = F[1]; c.fill();
  /* 선인장 팔 */
  c.save(); c.lineCap='round'; c.strokeStyle = F[1]; c.lineWidth = 0.20;
  c.beginPath(); c.moveTo(-0.42, 0.24); c.quadraticCurveTo(-0.62, 0.18, -0.58, 0.00); c.stroke();
  c.beginPath(); c.moveTo(0.42, 0.24); c.quadraticCurveTo(0.62, 0.18, 0.58, 0.00); c.stroke();
  c.restore();
  if(!s){
    /* 세로 골 */
    c.save(); c.globalAlpha = 0.22; c.strokeStyle = F[2]; c.lineWidth = 0.020;
    [-0.26,0,0.26].forEach(function(x){
      c.beginPath(); c.moveTo(x, -0.40); c.quadraticCurveTo(x + 0.05, 0.10, x*0.7, 0.50); c.stroke();
    });
    c.restore();
    /* 솜 방울 가시 */
    c.fillStyle = '#f2f7e8';
    [[-0.30,-0.20],[-0.42,0.06],[-0.26,0.34],[0.30,-0.20],[0.42,0.06],[0.26,0.34],[0.05,-0.38]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], 0.020, 0, 6.2832); c.fill();
    });
    /* 얼굴 */
    eyeBead(c, -0.16, -0.16, 0.058, 0.068, E);
    eyeBead(c,  0.16, -0.16, 0.058, 0.068, E);
    nose(c, 0, -0.04, 0.052, 0.038, '#5a8a4a');
    mouthW(c, 0, 0.05, 0.052, 'rgba(45,70,35,.6)');
    blushStd(c, col, 0.30, -0.02, 0.38);
    /* 이마 꽃 */
    flower(c, 0, -0.62, 0.13, '#f2a0b8', '#ffd23f');
    leaf(c, -0.10, -0.56, 0.05, 0.10, -0.6, '#5aa84a');
    hl(c, -0.18, -0.34, 0.10, 0.05, -0.4, 0.35);
  }
};

/* 버섯 모자 고슴도치 */
ART.mushroom_hedgehog = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var CAP = s ? col.dark : '#e85a5a', CAP2 = s ? col.dark : '#b83a3a';

  /* 등 가시 — 부드러운 털 뭉치 */
  c.save();
  for(var i=0;i<9;i++){
    var a = Math.PI*0.95 + i*0.16;
    var x = Math.cos(a)*0.50, y = 0.18 + Math.sin(a)*0.56;
    cfTuft(c, x, y, 0.10, 0.16, a + 1.6, i % 2 ? F[2] : F[1]);
  }
  c.restore();

  /* 몸 */
  c.beginPath(); c.ellipse(0, 0.38, 0.58, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, 0.34, 0.94);
  bellyPatch(c, 0, 0.50, 0.30, 0.28, B, 0.95);
  paw(c, -0.28, 0.80, 0.13, 0.07, 0, F);
  paw(c,  0.28, 0.80, 0.13, 0.07, 0, F);

  /* 얼굴 — 뾰족 주둥이 */
  c.beginPath(); c.ellipse(0, 0.14, 0.40, 0.34, 0, 0, 6.2832);
  soft(c, F, 0, 0.10, 0.66);
  c.beginPath(); c.moveTo(-0.16, 0.26); c.quadraticCurveTo(0, 0.42, 0.16, 0.26);
  c.quadraticCurveTo(0, 0.34, -0.16, 0.26); c.closePath();
  c.fillStyle = s ? col.dark : '#3a2a1e'; c.fill();

  /* 버섯 모자 */
  c.beginPath();
  c.moveTo(-0.62, -0.06);
  c.bezierCurveTo(-0.62, -0.56, -0.28, -0.80, 0, -0.80);
  c.bezierCurveTo(0.28, -0.80, 0.62, -0.56, 0.62, -0.06);
  c.quadraticCurveTo(0.30, 0.06, 0, -0.02);
  c.quadraticCurveTo(-0.30, 0.06, -0.62, -0.06);
  c.closePath();
  c.fillStyle = CAP; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.9; c.fillStyle = '#fff6e8';
    [[-0.30,-0.34,0.075],[0.10,-0.52,0.065],[0.36,-0.24,0.055],[-0.06,-0.20,0.045],[0.24,-0.42,0.04],[-0.44,-0.12,0.035]].forEach(function(p){
      c.beginPath(); c.ellipse(p[0], p[1], p[2], p[2]*0.82, 0.2, 0, 6.2832); c.fill();
    });
    c.restore();
    /* 모자 밑 그늘 */
    c.save(); c.globalAlpha = 0.25; c.fillStyle = CAP2;
    c.beginPath(); c.ellipse(0, -0.06, 0.50, 0.10, 0, 0, 6.2832); c.fill(); c.restore();
  }
  /* 얼굴 */
  eyeBead(c, -0.17, 0.12, 0.058, 0.066, E);
  eyeBead(c,  0.17, 0.12, 0.058, 0.066, E);
  nose(c, 0, 0.24, 0.045, 0.032, s ? col.dark : '#4a3020');
  blushStd(c, col, 0.30, 0.20, s ? 0 : 0.4);
  if(!s) hl(c, -0.20, -0.44, 0.16, 0.075, -0.3, 0.28);
};

/* 네잎클로버 토끼 */
ART.clover_rabbit = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.44, 0.96);
  bellyPatch(c, 0, 0.52, 0.28, 0.34, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);

  /* 긴 귀 */
  cfEar(c, -0.22, -0.66, 0.15, 0.62, -0.14, F[1], s ? col.dark : '#f4b0bc', null);
  cfEar(c,  0.22, -0.66, 0.15, 0.62,  0.14, F[1], s ? col.dark : '#f4b0bc', null);
  /* 머리 */
  headBall(c, 0, -0.30, 0.52, 0.44, F, { n: 8, col: F[0], len: 0.08, seed: 0.2 });
  /* 얼굴 */
  eyeBead(c, -0.18, -0.34, 0.070, 0.082, E);
  eyeBead(c,  0.18, -0.34, 0.070, 0.082, E);
  nose(c, 0, -0.20, 0.055, 0.042, s ? col.dark : '#e8a0b0');
  mouthW(c, 0, -0.10, 0.060, s ? null : 'rgba(120,80,90,.55)');
  /* 앞니 */
  if(!s){
    c.fillStyle = '#ffffff';
    c.fillRect(-0.045, -0.055, 0.038, 0.060);
    c.fillRect(0.007, -0.055, 0.038, 0.060);
  }
  blushStd(c, col, 0.38, -0.18, s ? 0 : 0.4);
  /* 클로버 다발 */
  c.save(); c.translate(0, 0.30);
  if(!s){
    c.strokeStyle = '#5aa84a'; c.lineWidth = 0.035; c.lineCap='round';
    c.beginPath(); c.moveTo(0, 0.16); c.lineTo(-0.02, -0.10); c.stroke();
    c.beginPath(); c.moveTo(0, 0.10); c.lineTo(0.10, -0.04); c.stroke();
  }
  clover(c, -0.02, -0.20, 0.22, s ? col.dark : '#5ab84a', s ? col.dark : '#a8e88a');
  if(!s) hl(c, -0.10, -0.30, 0.05, 0.03, -0.4, 0.5);
  c.restore();
  /* 클로버를 감싼 앞발 */
  paw(c, -0.28, 0.34, 0.13, 0.10, 0.5, F);
  paw(c,  0.28, 0.34, 0.13, 0.10, -0.5, F);
  if(!s) hl(c, -0.16, -0.54, 0.14, 0.07, -0.35, 0.3);
};

/* 튤립 오리 */
ART.tulip_duck = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var PET = s ? col.dark : '#f08aa8', PET2 = s ? col.dark : '#d86a8a';

  /* 몸 */
  c.beginPath(); c.ellipse(0, 0.46, 0.58, 0.46, 0, 0, 6.2832);
  soft(c, F, 0, 0.42, 0.94);
  bellyPatch(c, 0, 0.54, 0.30, 0.28, B, 0.95);
  /* 날개 */
  c.beginPath(); c.ellipse(-0.44, 0.46, 0.16, 0.24, 0.3, 0, 6.2832);
  soft(c, F, -0.44, 0.42, 0.26);
  c.beginPath(); c.ellipse(0.44, 0.46, 0.16, 0.24, -0.3, 0, 6.2832);
  soft(c, F, 0.44, 0.42, 0.26);
  /* 물갈퀴 발 */
  if(!s){
    c.fillStyle = '#f2a04a';
    c.beginPath(); c.ellipse(-0.22, 0.94, 0.14, 0.06, 0, 0, 6.2832); c.fill();
    c.beginPath(); c.ellipse(0.22, 0.94, 0.14, 0.06, 0, 0, 6.2832); c.fill();
  }
  /* 머리 */
  headBall(c, 0, -0.26, 0.44, 0.38, F, { n: 7, col: F[0], len: 0.07, seed: 0.6 });
  /* 부리 */
  c.beginPath(); c.moveTo(-0.14, -0.10); c.quadraticCurveTo(0, -0.02, 0.14, -0.10);
  c.quadraticCurveTo(0.10, -0.18, -0.14, -0.10); c.closePath();
  c.fillStyle = s ? col.dark : '#f28a4a'; c.fill();
  /* 튤립 꽃잎 모자 */
  c.beginPath();
  c.moveTo(-0.46, -0.46);
  c.bezierCurveTo(-0.54, -0.94, -0.30, -1.12, -0.14, -0.92);
  c.bezierCurveTo(-0.02, -1.16, 0.22, -1.10, 0.20, -0.86);
  c.bezierCurveTo(0.46, -1.02, 0.58, -0.76, 0.46, -0.46);
  c.quadraticCurveTo(0, -0.32, -0.46, -0.46);
  c.closePath(); c.fillStyle = PET; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.4; c.fillStyle = PET2;
    c.beginPath(); c.moveTo(-0.06, -0.44); c.quadraticCurveTo(-0.04, -0.86, 0.10, -0.96);
    c.quadraticCurveTo(0.16, -0.70, 0.06, -0.44); c.fill();
    c.beginPath(); c.moveTo(0.24, -0.44); c.quadraticCurveTo(0.36, -0.74, 0.46, -0.78);
    c.quadraticCurveTo(0.40, -0.56, 0.34, -0.44); c.fill(); c.restore();
    hl(c, -0.24, -0.72, 0.09, 0.16, -0.4, 0.35);
  }
  /* 얼굴 */
  eyeBead(c, -0.16, -0.28, 0.062, 0.074, E);
  eyeBead(c,  0.16, -0.28, 0.062, 0.074, E);
  blushStd(c, col, 0.32, -0.16, s ? 0 : 0.4);
  /* 초록 잎 스카프 */
  if(!s){
    c.save();
    c.beginPath(); c.moveTo(-0.30, -0.02); c.quadraticCurveTo(0, 0.10, 0.30, -0.02);
    c.quadraticCurveTo(0.28, 0.14, 0, 0.16); c.quadraticCurveTo(-0.28, 0.14, -0.30, -0.02);
    c.closePath(); c.fillStyle = '#7ab85a'; c.fill();
    leaf(c, 0.22, 0.08, 0.07, 0.16, -0.9, '#5aa84a');
    c.restore();
  }
};

/* 도토리 다람쥐 */
ART.acorn_squirrel = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var CAP = s ? col.dark : '#8a5a2a', CAP2 = s ? col.dark : '#6a421e';

  /* 복슬 꼬리 */
  c.beginPath();
  c.moveTo(0.30, 0.62);
  c.bezierCurveTo(0.72, 0.98, 1.16, 0.86, 1.14, 0.40);
  c.bezierCurveTo(1.12, 0.02, 0.86, -0.10, 0.72, 0.12);
  c.bezierCurveTo(0.88, 0.22, 0.94, 0.48, 0.80, 0.64);
  c.bezierCurveTo(0.64, 0.80, 0.44, 0.72, 0.28, 0.54);
  c.closePath(); soft(c, F, 0.86, 0.44, 0.66);
  if(!s){
    c.save(); c.beginPath();
    c.moveTo(0.30, 0.62);
    c.bezierCurveTo(0.72, 0.98, 1.16, 0.86, 1.14, 0.40);
    c.bezierCurveTo(1.12, 0.02, 0.86, -0.10, 0.72, 0.12);
    c.bezierCurveTo(0.88, 0.22, 0.94, 0.48, 0.80, 0.64);
    c.bezierCurveTo(0.64, 0.80, 0.44, 0.72, 0.28, 0.54);
    c.closePath();
    c.globalAlpha = 0.3; c.fillStyle = '#6a4a2a';
    for(var i=0;i<3;i++){ c.beginPath(); c.ellipse(0.82, 0.22 + i*0.20, 0.26, 0.06, 0.3, 0, 6.2832); c.fill(); }
    c.restore();
  }
  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.46, 0.94);
  bellyPatch(c, 0, 0.54, 0.26, 0.34, B, 0.95);
  paw(c, -0.28, 0.96, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.96, 0.15, 0.08, 0, F);
  /* 머리 */
  headBall(c, 0, -0.30, 0.50, 0.42, F, { n: 8, col: F[0], len: 0.07, seed: 0.9 });
  /* 귀 */
  c.beginPath(); c.moveTo(-0.36, -0.58); c.quadraticCurveTo(-0.46, -0.86, -0.26, -0.90);
  c.quadraticCurveTo(-0.18, -0.74, -0.18, -0.60); c.closePath(); c.fillStyle = F[1]; c.fill();
  c.beginPath(); c.moveTo(0.36, -0.58); c.quadraticCurveTo(0.46, -0.86, 0.26, -0.90);
  c.quadraticCurveTo(0.18, -0.74, 0.18, -0.60); c.closePath(); c.fill();
  /* 도토리 모자 */
  c.beginPath();
  c.moveTo(-0.46, -0.50);
  c.bezierCurveTo(-0.42, -0.74, -0.16, -0.84, 0, -0.84);
  c.bezierCurveTo(0.16, -0.84, 0.42, -0.74, 0.46, -0.50);
  c.quadraticCurveTo(0, -0.40, -0.46, -0.50);
  c.closePath(); c.fillStyle = CAP; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.55; c.strokeStyle = CAP2; c.lineWidth = 0.018;
    for(var i=-2;i<=2;i++){ c.beginPath(); c.moveTo(i*0.16, -0.80); c.quadraticCurveTo(i*0.20, -0.62, i*0.16, -0.48); c.stroke(); }
    c.restore();
    /* 꼭지 */
    c.strokeStyle = CAP2; c.lineWidth = 0.035; c.lineCap='round';
    c.beginPath(); c.moveTo(0, -0.84); c.lineTo(0.02, -0.94); c.stroke();
  }
  /* 얼굴 */
  eyeBead(c, -0.17, -0.28, 0.062, 0.074, E);
  eyeBead(c,  0.17, -0.28, 0.062, 0.074, E);
  nose(c, 0, -0.13, 0.048, 0.036, s ? col.dark : '#6a4a2a');
  mouthW(c, 0, -0.04, 0.050, s ? null : 'rgba(90,60,35,.6)');
  /* 앞니 */
  if(!s){ c.fillStyle = '#fff'; c.fillRect(-0.032, 0.02, 0.028, 0.045); c.fillRect(0.004, 0.02, 0.028, 0.045); }
  blushStd(c, col, 0.36, -0.14, s ? 0 : 0.4);
  /* 도토리 */
  if(!s){
    c.save(); c.translate(0, 0.30);
    c.beginPath(); c.ellipse(0, 0, 0.12, 0.15, 0, 0, 6.2832); c.fillStyle = '#b87a3a'; c.fill();
    c.beginPath(); c.ellipse(0, -0.10, 0.13, 0.07, 0, 0, 6.2832); c.fillStyle = '#7a4a22'; c.fill();
    c.restore();
  }
  paw(c, -0.26, 0.36, 0.12, 0.09, 0.5, F);
  paw(c,  0.26, 0.36, 0.12, 0.09, -0.5, F);
  if(!s) hl(c, -0.16, -0.46, 0.13, 0.065, -0.4, 0.3);
};

/* 솔방울 부엉이 */
ART.pinecone_owl = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var BEAK = s ? col.dark : '#f2b04a';

  /* 몸 — 솔방울 비늘 */
  c.beginPath(); c.ellipse(0, 0.36, 0.60, 0.62, 0, 0, 6.2832);
  soft(c, F, 0, 0.34, 1.0);
  if(!s){
    c.save(); c.globalAlpha = 0.5;
    for(var row=0; row<5; row++){
      var yy = -0.04 + row*0.26;
      var n = row % 2 ? 4 : 5;
      for(var i=0;i<n;i++){
        var xx = (i - (n-1)/2) * 0.26;
        c.beginPath(); c.ellipse(xx, yy, 0.15, 0.11, 0, 0.1, Math.PI - 0.1);
        c.fillStyle = (row + i) % 2 ? F[1] : F[2];
        c.globalAlpha = (row + i) % 2 ? 0.30 : 0.22; c.fill();
      }
    }
    c.restore();
  }
  bellyPatch(c, 0, 0.44, 0.26, 0.32, B, 0.9);
  /* 발톱 */
  c.save(); c.strokeStyle = s ? col.dark : '#e8b04a'; c.lineWidth = 0.05; c.lineCap='round';
  [-0.20, 0, 0.20].forEach(function(x){
    c.beginPath(); c.moveTo(x - 0.06, 0.92); c.lineTo(x, 1.00); c.stroke();
  });
  c.restore();

  /* 귀 깃 */
  c.beginPath(); c.moveTo(-0.46, -0.42); c.lineTo(-0.58, -0.72); c.lineTo(-0.30, -0.56); c.closePath();
  c.fillStyle = F[1]; c.fill();
  c.beginPath(); c.moveTo(0.46, -0.42); c.lineTo(0.58, -0.72); c.lineTo(0.30, -0.56); c.closePath();
  c.fillStyle = F[1]; c.fill();
  /* 눈 — 큰 노란 눈 */
  if(!s){
    oval(c, -0.22, -0.26, 0.20, 0.20, 0, '#fff6d8');
    oval(c,  0.22, -0.26, 0.20, 0.20, 0, '#fff6d8');
  }
  oval(c, -0.22, -0.26, 0.16, 0.16, 0, s ? col.dark : '#f2c14a');
  oval(c,  0.22, -0.26, 0.16, 0.16, 0, s ? col.dark : '#f2c14a');
  eyeBead(c, -0.22, -0.26, 0.075, 0.085, E);
  eyeBead(c,  0.22, -0.26, 0.075, 0.085, E);
  /* 눈썹 깃 */
  c.save(); c.strokeStyle = F[2]; c.lineWidth = 0.045; c.lineCap='round';
  c.beginPath(); c.moveTo(-0.36, -0.48); c.quadraticCurveTo(-0.22, -0.56, -0.08, -0.46); c.stroke();
  c.beginPath(); c.moveTo(0.36, -0.48); c.quadraticCurveTo(0.22, -0.56, 0.08, -0.46); c.stroke();
  c.restore();
  /* 부리 */
  c.beginPath(); c.moveTo(-0.075, -0.10); c.lineTo(0.075, -0.10); c.lineTo(0, 0.06);
  c.closePath(); c.fillStyle = BEAK; c.fill();
  if(!s){ hl(c, -0.20, -0.56, 0.09, 0.05, -0.4, 0.3); }
};

/* 이끼 개구리 */
ART.moss_frog = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var MOSS = s ? col.dark : '#8ab84a';

  /* 몸 */
  bodyShape(c, 'round', F, 0, 0.36, 0.96);
  bellyPatch(c, 0, 0.46, 0.32, 0.36, B, 0.95);
  /* 앞발 */
  paw(c, -0.34, 0.82, 0.16, 0.09, 0.05, F);
  paw(c,  0.34, 0.82, 0.16, 0.09, -0.05, F);
  /* 눈두덩 */
  oval(c, -0.28, -0.34, 0.22, 0.20, 0, F[1]);
  oval(c,  0.28, -0.34, 0.22, 0.20, 0, F[1]);
  if(!s){
    oval(c, -0.28, -0.34, 0.15, 0.14, 0, '#fffdf0');
    oval(c,  0.28, -0.34, 0.15, 0.14, 0, '#fffdf0');
  }
  eyeBead(c, -0.28, -0.34, 0.085, 0.095, E);
  eyeBead(c,  0.28, -0.34, 0.085, 0.095, E);
  /* 입 */
  c.save(); c.strokeStyle = s ? col.dark : 'rgba(40,70,30,.7)'; c.lineWidth = 0.032; c.lineCap='round';
  c.beginPath(); c.moveTo(-0.22, 0.02); c.quadraticCurveTo(0, 0.18, 0.22, 0.02); c.stroke(); c.restore();
  blushStd(c, col, 0.42, 0.04, s ? 0 : 0.42);
  /* 등 이끼 */
  if(!s){
    c.save();
    c.fillStyle = MOSS;
    [[-0.30,-0.62,0.16],[-0.02,-0.70,0.18],[0.26,-0.58,0.14],[-0.46,-0.46,0.12],[0.44,-0.40,0.11],[0.10,-0.56,0.12]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.2832); c.fill();
    });
    c.fillStyle = '#a8d06a';
    [[-0.30,-0.66,0.07],[0.02,-0.74,0.08],[0.26,-0.62,0.06]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], p[2], 0, 6.2832); c.fill();
    });
    c.restore();
    /* 새싹 */
    c.strokeStyle = '#5a9a3a'; c.lineWidth = 0.022; c.lineCap='round';
    c.beginPath(); c.moveTo(0.02, -0.72); c.quadraticCurveTo(0.06, -0.86, 0.12, -0.92); c.stroke();
    leaf(c, 0.13, -0.92, 0.06, 0.13, -0.5, '#7ac85a');
    leaf(c, 0.02, -0.86, 0.05, 0.10, 0.6, '#a8e08a');
    hl(c, -0.30, -0.50, 0.08, 0.045, -0.4, 0.4);
  }
};

/* 벚꽃 사슴 */
ART.cherry_deer = function(c, col){
  var s = col.sil;
  var F = [col.top, col.body, col.dark], B = col.belly;
  var E = col.eye;
  var ANTLER = s ? col.dark : '#a07850', BLOSSOM = s ? col.accent : '#f2a0b8';

  /* 몸 */
  bodyShape(c, 'pear', F, 0, 0.48, 0.94);
  bellyPatch(c, 0, 0.56, 0.28, 0.34, B, 0.95);
  /* 하얀 점박이 */
  if(!s){
    c.save(); c.globalAlpha = 0.75; c.fillStyle = '#fffaf0';
    [[-0.34,0.34],[-0.16,0.62],[0.30,0.42],[0.12,0.74],[-0.40,0.68],[0.38,0.66]].forEach(function(p){
      c.beginPath(); c.arc(p[0], p[1], 0.036, 0, 6.2832); c.fill();
    });
    c.restore();
  }
  paw(c, -0.28, 0.98, 0.15, 0.08, 0, F);
  paw(c,  0.28, 0.98, 0.15, 0.08, 0, F);

  /* 뿔 + 벚꽃 */
  c.save();
  c.strokeStyle = ANTLER; c.lineWidth = 0.055; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.26, -0.64); c.quadraticCurveTo(-0.40, -0.86, -0.34, -1.04); c.stroke();
  c.beginPath(); c.moveTo(-0.36, -0.88); c.quadraticCurveTo(-0.52, -0.94, -0.58, -1.02); c.stroke();
  c.beginPath(); c.moveTo(0.26, -0.64); c.quadraticCurveTo(0.40, -0.86, 0.34, -1.04); c.stroke();
  c.beginPath(); c.moveTo(0.36, -0.88); c.quadraticCurveTo(0.52, -0.94, 0.58, -1.02); c.stroke();
  c.restore();
  flower(c, -0.34, -1.06, 0.11, BLOSSOM, s ? col.dark : '#ffd23f');
  flower(c, 0.34, -1.06, 0.11, BLOSSOM, s ? col.dark : '#ffd23f');
  flower(c, -0.58, -1.04, 0.08, BLOSSOM, s ? col.dark : '#ffd23f');
  flower(c, 0.58, -1.04, 0.08, BLOSSOM, s ? col.dark : '#ffd23f');

  /* 귀 */
  cfEar(c, -0.42, -0.60, 0.16, 0.26, -0.5, F[1], s ? col.dark : '#f2b0c0', null);
  cfEar(c,  0.42, -0.60, 0.16, 0.26,  0.5, F[1], s ? col.dark : '#f2b0c0', null);
  /* 머리 */
  headBall(c, 0, -0.36, 0.48, 0.42, F, { n: 7, col: F[0], len: 0.07, seed: 0.3 });
  /* 얼굴 */
  eyeClosed(c, -0.17, -0.36, 0.08, E, 0.034);
  eyeClosed(c,  0.17, -0.36, 0.08, E, 0.034);
  nose(c, 0, -0.20, 0.055, 0.042, s ? col.dark : '#8a5a4a');
  mouthW(c, 0, -0.10, 0.060, s ? null : 'rgba(110,70,60,.55)');
  blushStd(c, col, 0.36, -0.22, s ? 0 : 0.45);
  /* 꽃 목걸이 */
  if(!s){
    flower(c, -0.24, 0.04, 0.07, BLOSSOM, '#ffd23f');
    flower(c, 0.02, 0.08, 0.06, BLOSSOM, '#ffd23f');
    flower(c, 0.24, 0.02, 0.07, BLOSSOM, '#ffd23f');
    hl(c, -0.14, -0.56, 0.12, 0.06, -0.4, 0.35);
    sparkle(c, -0.50, -0.30, 0.04, '#ffd6ea');
    sparkle(c, 0.54, -0.44, 0.035, '#ffffff');
  }
};
