/* ── 메인쿤 — 사진 그대로: 큰 귀·까만 붓털·크림 갈기·토비 줄무늬·메롱 ── */
ART.mainecoon = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#dfd1bd', F2 = s?col.body:'#bba992', F3 = s?col.dark:'#8f7c68';
  var M1 = s?col.top:'#fdf6e6', M2 = s?col.body:'#f1e4ce', M3 = s?col.dark:'#dbc7ab';
  var K  = s?col.accent2:'#6b584a';
  var PINK = s?col.accent:'#ff8ba6';

  /* 꼬리 — 오른쪽으로 부푼 깃털 꼬리 */
  c.beginPath();
  c.moveTo(0.28,0.44);
  c.bezierCurveTo(0.56,0.96, 1.10,1.08, 1.30,0.74);
  c.bezierCurveTo(1.44,0.48, 1.34,0.16, 1.10,0.02);
  c.quadraticCurveTo(1.14,0.30, 1.02,0.46);
  c.bezierCurveTo(0.90,0.62, 0.66,0.56, 0.46,0.38);
  c.bezierCurveTo(0.38,0.32, 0.32,0.28, 0.30,0.24);
  c.closePath();
  dollSoft(c, F1, F2, F3, 0.94, 0.50, 0.70);
  if(!s){
    cfTuft(c, 1.28, 0.72, 0.10, 0.14, 0.5, F2);
    cfTuft(c, 1.38, 0.44, 0.09, 0.14, 1.1, F2);
    cfTuft(c, 1.26, 0.14, 0.09, 0.13, 2.0, M2);
    cfTuft(c, 1.02, 0.04, 0.09, 0.12, 2.7, M2);
    c.save();
    c.beginPath();
    c.moveTo(0.28,0.44);
    c.bezierCurveTo(0.56,0.96, 1.10,1.08, 1.30,0.74);
    c.bezierCurveTo(1.44,0.48, 1.34,0.16, 1.10,0.02);
    c.quadraticCurveTo(1.14,0.30, 1.02,0.46);
    c.bezierCurveTo(0.90,0.62, 0.66,0.56, 0.46,0.38);
    c.bezierCurveTo(0.38,0.32, 0.32,0.28, 0.30,0.24);
    c.closePath(); c.clip();
    oval(c, 1.16, 0.20, 0.22, 0.26, 0.2, M2);
    c.strokeStyle = K; c.globalAlpha = 0.30; c.lineWidth = 0.060; c.lineCap='round';
    c.beginPath(); c.moveTo(0.60,0.60); c.quadraticCurveTo(0.76,0.74,0.88,0.66); c.stroke();
    c.beginPath(); c.moveTo(0.86,0.82); c.quadraticCurveTo(1.00,0.92,1.10,0.82); c.stroke();
    c.restore();
  }

  /* 몸통 — 육중한 가슴 */
  c.beginPath();
  c.moveTo(-0.60,-0.20);
  c.bezierCurveTo(-0.86,0.26,-0.80,0.88,-0.36,1.00);
  c.bezierCurveTo(-0.12,1.06, 0.12,1.06, 0.36,1.00);
  c.bezierCurveTo(0.80,0.88, 0.86,0.26, 0.60,-0.20);
  c.bezierCurveTo(0.40,-0.38,-0.40,-0.38,-0.60,-0.20);
  c.closePath();
  dollSoft(c, F1, F2, F3, 0.00, 0.38, 1.06);
  if(!s){
    c.save();
    c.beginPath();
    c.moveTo(-0.60,-0.20);
    c.bezierCurveTo(-0.86,0.26,-0.80,0.88,-0.36,1.00);
    c.bezierCurveTo(-0.12,1.06, 0.12,1.06, 0.36,1.00);
    c.bezierCurveTo(0.80,0.88, 0.86,0.26, 0.60,-0.20);
    c.bezierCurveTo(0.40,-0.38,-0.40,-0.38,-0.60,-0.20);
    c.closePath(); c.clip();
    c.strokeStyle = K; c.globalAlpha = 0.26; c.lineWidth = 0.060; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.78,0.32); c.quadraticCurveTo(-0.62,0.40,-0.56,0.56); c.stroke();
    c.beginPath(); c.moveTo(-0.80,0.58); c.quadraticCurveTo(-0.66,0.62,-0.60,0.76); c.stroke();
    c.beginPath(); c.moveTo(0.78,0.32); c.quadraticCurveTo(0.62,0.40,0.56,0.56); c.stroke();
    c.beginPath(); c.moveTo(0.80,0.58); c.quadraticCurveTo(0.66,0.62,0.60,0.76); c.stroke();
    c.restore();
    /* 옆구리 털 뾰족이 */
    cfTuft(c, -0.72, 0.72, 0.11, 0.15, -0.45, F2);
    cfTuft(c, -0.62, 0.94, 0.11, 0.14, -0.15, F2);
    cfTuft(c,  0.72, 0.72, 0.11, 0.15, 0.45, F2);
    cfTuft(c,  0.62, 0.94, 0.11, 0.14, 0.15, F2);
  }

  /* 앞다리 — 크림색 긴 앞발 */
  [-1,1].forEach(function(sg){
    c.beginPath();
    c.moveTo(sg*0.14,0.34);
    c.bezierCurveTo(sg*0.19,0.60, sg*0.21,0.82, sg*0.20,0.94);
    c.lineTo(sg*0.42,0.94);
    c.bezierCurveTo(sg*0.41,0.80, sg*0.39,0.58, sg*0.34,0.34);
    c.closePath();
    dollSoft(c, M1, M2, M3, sg*0.28, 0.66, 0.42);
    oval(c, sg*0.31, 0.96, 0.150, 0.105, 0, s?col.dark:M1);
    if(!s){
      c.save(); c.strokeStyle='rgba(150,120,90,.45)'; c.lineWidth=0.018; c.lineCap='round';
      [0.23,0.31,0.39].forEach(function(fx){
        c.beginPath(); c.moveTo(sg*fx,1.02); c.lineTo(sg*fx,0.93); c.stroke();
      });
      c.restore();
    }
  });

  /* 가슴 갈기 — 크림 사자갈기 */
  c.beginPath();
  c.moveTo(-0.52,-0.20);
  c.bezierCurveTo(-0.60,0.10,-0.50,0.34,-0.46,0.54);
  c.lineTo(-0.33,0.44); c.lineTo(-0.26,0.62); c.lineTo(-0.12,0.48);
  c.lineTo(0.00,0.66); c.lineTo(0.13,0.48); c.lineTo(0.27,0.62);
  c.lineTo(0.34,0.44); c.lineTo(0.47,0.54);
  c.bezierCurveTo(0.51,0.34, 0.60,0.10, 0.52,-0.20);
  c.bezierCurveTo(0.28,-0.38,-0.28,-0.38,-0.52,-0.20);
  c.closePath();
  dollSoft(c, M1, M2, M3, 0.00, 0.08, 0.70);
  if(!s){
    c.save(); c.globalAlpha = 0.35;
    c.beginPath();
    c.moveTo(-0.52,-0.20);
    c.bezierCurveTo(-0.60,0.10,-0.50,0.34,-0.46,0.54);
    c.lineTo(-0.33,0.44); c.lineTo(-0.26,0.62); c.lineTo(-0.12,0.48);
    c.lineTo(0.00,0.66); c.lineTo(0.13,0.48); c.lineTo(0.27,0.62);
    c.lineTo(0.34,0.44); c.lineTo(0.47,0.54);
    c.bezierCurveTo(0.51,0.34, 0.60,0.10, 0.52,-0.20);
    c.bezierCurveTo(0.28,-0.38,-0.28,-0.38,-0.52,-0.20);
    c.closePath(); c.clip();
    oval(c, 0.00, 0.06, 0.30, 0.30, 0, M1);
    c.restore();
    /* 갈기 옆털 뾰족이 */
    cfTuft(c, -0.56, 0.06, 0.11, 0.16, -1.05, M2);
    cfTuft(c, -0.48, 0.34, 0.10, 0.14, -0.75, M2);
    cfTuft(c,  0.56, 0.06, 0.11, 0.16, 1.05, M2);
    cfTuft(c,  0.48, 0.34, 0.10, 0.14, 0.75, M2);
  }

  /* 귀 */
  cfEar(c, -0.42, -0.86, 0.30, 0.48, -0.20, F2, s?col.dark:M2, K);
  cfEar(c,  0.42, -0.86, 0.30, 0.48,  0.20, F2, s?col.dark:M2, K);
  if(!s){
    /* 귀 안 하얀 솜털 */
    c.save(); c.globalAlpha = 0.9; c.strokeStyle = M1; c.lineWidth = 0.030; c.lineCap='round';
    [-0.42,0.42].forEach(function(ex){
      c.beginPath(); c.moveTo(ex-0.06,-0.96); c.lineTo(ex-0.03,-0.78); c.stroke();
      c.beginPath(); c.moveTo(ex+0.06,-0.96); c.lineTo(ex+0.03,-0.78); c.stroke();
      c.beginPath(); c.moveTo(ex,-1.06); c.lineTo(ex,-0.80); c.stroke();
    });
    c.restore();
  }

  /* 머리 — 넓은 뺨 */
  c.beginPath();
  c.moveTo(-0.28,-0.96);
  c.bezierCurveTo(-0.60,-0.94,-0.72,-0.68,-0.68,-0.46);
  c.bezierCurveTo(-0.66,-0.24,-0.42,-0.10,-0.16,-0.06);
  c.lineTo(0.00,-0.04); c.lineTo(0.16,-0.06);
  c.bezierCurveTo(0.42,-0.10, 0.66,-0.24, 0.68,-0.46);
  c.bezierCurveTo(0.72,-0.68, 0.60,-0.94, 0.28,-0.96);
  c.bezierCurveTo(0.12,-1.02,-0.12,-1.02,-0.28,-0.96);
  c.closePath();
  dollSoft(c, F1, F2, F3, 0.00, -0.62, 0.76);
  if(!s){
    /* 뺨 옆 털 */
    cfTuft(c, -0.68, -0.42, 0.10, 0.15, -1.35, F2);
    cfTuft(c, -0.60, -0.20, 0.09, 0.13, -1.75, F2);
    cfTuft(c,  0.68, -0.42, 0.10, 0.15, 1.35, F2);
    cfTuft(c,  0.60, -0.20, 0.09, 0.13, 1.75, F2);
    c.save();
    c.beginPath();
    c.moveTo(-0.28,-0.96);
    c.bezierCurveTo(-0.60,-0.94,-0.72,-0.68,-0.68,-0.46);
    c.bezierCurveTo(-0.66,-0.24,-0.42,-0.10,-0.16,-0.06);
    c.lineTo(0.00,-0.04); c.lineTo(0.16,-0.06);
    c.bezierCurveTo(0.42,-0.10, 0.66,-0.24, 0.68,-0.46);
    c.bezierCurveTo(0.72,-0.68, 0.60,-0.94, 0.28,-0.96);
    c.bezierCurveTo(0.12,-1.02,-0.12,-1.02,-0.28,-0.96);
    c.closePath(); c.clip();
    /* 이마 M자 줄무늬 */
    c.strokeStyle = K; c.globalAlpha = 0.50; c.lineWidth = 0.040; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.12,-0.94); c.lineTo(-0.10,-0.78); c.stroke();
    c.beginPath(); c.moveTo(-0.01,-0.94); c.lineTo(-0.01,-0.76); c.stroke();
    c.beginPath(); c.moveTo(0.10,-0.94); c.lineTo(0.08,-0.78); c.stroke();
    /* 뺨 줄무늬 */
    c.globalAlpha = 0.38;
    c.beginPath(); c.moveTo(-0.64,-0.40); c.quadraticCurveTo(-0.54,-0.36,-0.47,-0.40); c.stroke();
    c.beginPath(); c.moveTo(-0.62,-0.28); c.quadraticCurveTo(-0.52,-0.24,-0.45,-0.28); c.stroke();
    c.beginPath(); c.moveTo(0.64,-0.40); c.quadraticCurveTo(0.54,-0.36,0.47,-0.40); c.stroke();
    c.beginPath(); c.moveTo(0.62,-0.28); c.quadraticCurveTo(0.52,-0.24,0.45,-0.28); c.stroke();
    c.restore();

    /* 하얀 콧대 + 주둥이 */
    c.beginPath();
    c.moveTo(-0.085,-0.62);
    c.quadraticCurveTo(-0.115,-0.36, -0.070,-0.22);
    c.lineTo(0.070,-0.22);
    c.quadraticCurveTo(0.115,-0.36, 0.085,-0.62);
    c.quadraticCurveTo(0.00,-0.68,-0.085,-0.62);
    c.closePath();
    c.fillStyle = M1; c.fill();
    oval(c, -0.16, -0.28, 0.17, 0.14, 0.15, M1);
    oval(c,  0.16, -0.28, 0.17, 0.14, -0.15, M1);
    oval(c,  0.00, -0.185, 0.16, 0.105, 0, M1);

    /* 눈 — 올리브 초록 */
    cfEye(c, -0.275, -0.55, 0.150, 0.132, 0.06, '#8fb84e', '#5d8a2e', '#20281a');
    cfEye(c,  0.275, -0.55, 0.150, 0.132, -0.06, '#8fb84e', '#5d8a2e', '#20281a');

    /* 코 + 입 + 메롱 */
    cfNose(c, 0, -0.345, 0.075, 0.055, '#b07a70');
    c.save(); c.strokeStyle = '#7d5a4e'; c.lineWidth = 0.020; c.lineCap='round';
    c.beginPath(); c.moveTo(0,-0.288); c.lineTo(0,-0.250); c.stroke();
    c.beginPath(); c.moveTo(-0.090,-0.250); c.quadraticCurveTo(-0.045,-0.208,0,-0.250); c.stroke();
    c.beginPath(); c.moveTo(0,-0.250); c.quadraticCurveTo(0.045,-0.208,0.090,-0.250); c.stroke();
    c.restore();
    cfTongue(c, 0.010, -0.222, 0.075, 0.040, PINK, '#d86680');

    cfWhiskers(c, -0.30, 0.66, 'rgba(120,100,84,.42)', 0.014);
    c.save(); c.globalAlpha = 0.15;
    oval(c,-0.46,-0.20,0.10,0.055,0,col.blush);
    oval(c, 0.46,-0.20,0.10,0.055,0,col.blush);
    c.restore();
  }
};

/* ── 랙돌 — 앞발 쭉 뻗고 턱 괸 채 늘어진 복슬 장모 ── */
ART.ragdoll = function(c, col){
  var s = col.sil;
  var W1 = s?col.top:'#fffaf4', W2 = s?col.body:'#f6ebdf', W3 = s?col.dark:'#ddcbbb';
  var S1 = s?col.accent:'#a08b7c', S2 = s?col.accent:'#8a7568', S3 = s?col.accent:'#6f5d52';

  /* 꼬리 — 왼쪽 뒤로 부푼 복슬 꼬리 */
  c.save();
  c.strokeStyle = W2; c.lineWidth = 0.30; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.50,0.54);
  c.bezierCurveTo(-0.96,0.66,-1.16,0.40,-1.06,0.12); c.stroke();
  c.restore();
  if(!s){
    c.save(); c.globalAlpha = 0.45; c.strokeStyle = W1; c.lineWidth = 0.13; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.54,0.50);
    c.bezierCurveTo(-0.92,0.60,-1.08,0.38,-1.00,0.16); c.stroke();
    c.restore();
    cfTuft(c, -0.98, 0.62, 0.10, 0.14, 0.5, W2);
    cfTuft(c, -1.14, 0.44, 0.10, 0.14, 1.0, W2);
    cfTuft(c, -1.16, 0.22, 0.09, 0.13, 1.8, W2);
    oval(c, -1.04, 0.12, 0.105, 0.105, 0, S2);
    cfTuft(c, -1.02, -0.02, 0.09, 0.12, 3.0, W2);
  }

  /* 몸통 — 길게 늘어진 엎드린 몸 */
  c.beginPath();
  c.moveTo(-0.80,0.36);
  c.bezierCurveTo(-0.88,0.78,-0.56,1.00,0.00,1.02);
  c.bezierCurveTo(0.54,1.04, 0.84,0.86, 0.84,0.50);
  c.bezierCurveTo(0.84,0.10, 0.44,-0.28, -0.10,-0.28);
  c.bezierCurveTo(-0.56,-0.28,-0.74,0.04,-0.80,0.36);
  c.closePath();
  dollSoft(c, W1, W2, W3, -0.02, 0.38, 1.18);
  if(!s){
    cfTuft(c, -0.84, 0.66, 0.11, 0.16, -0.6, W2);
    cfTuft(c, -0.68, 0.96, 0.11, 0.15, -0.2, W2);
    cfTuft(c, -0.28, 1.04, 0.11, 0.14, 0.1, W2);
    cfTuft(c,  0.24, 1.04, 0.11, 0.14, -0.1, W2);
    c.save(); c.globalAlpha = 0.20; c.strokeStyle = W3; c.lineWidth = 0.050; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.58,0.36); c.quadraticCurveTo(-0.20,0.24,0.16,0.32); c.stroke();
    c.beginPath(); c.moveTo(-0.62,0.60); c.quadraticCurveTo(-0.16,0.50,0.22,0.60); c.stroke();
    c.restore();
  }

  /* 앞발 — 앞으로 쭉 뻗은 하얀 털장갑 두 개 */
  [-1,1].forEach(function(sg){
    var py = sg>0 ? 0.46 : 0.76;
    c.save(); c.strokeStyle = sg>0 ? W1 : W1; c.lineWidth = 0.195; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0.34,py-0.06);
    c.quadraticCurveTo(0.62,py-0.04,0.80,py+0.02); c.stroke();
    c.restore();
    c.beginPath(); c.ellipse(0.84,py+0.05,0.130,0.105,0.15,0,6.2832);
    c.fillStyle = sg>0 ? W1 : W1; c.fill();
    if(!s){
      c.save(); c.globalAlpha = 0.22; c.strokeStyle = W3; c.lineWidth = 0.020; c.lineCap='round';
      c.beginPath(); c.moveTo(0.36,py+0.04); c.quadraticCurveTo(0.60,py+0.06,0.76,py+0.10); c.stroke();
      c.restore();
      c.save(); c.strokeStyle='rgba(160,148,136,.40)'; c.lineWidth=0.015; c.lineCap='round';
      [0.82,0.88].forEach(function(fx){
        c.beginPath(); c.moveTo(fx,py+0.08); c.lineTo(fx+0.01,py+0.14); c.stroke();
      });
      c.restore();
    }
  });
  if(!s){
    c.save(); c.globalAlpha = 0.35; c.strokeStyle = W3; c.lineWidth = 0.022; c.lineCap='round';
    c.beginPath(); c.moveTo(0.30,0.62); c.quadraticCurveTo(0.58,0.66,0.78,0.70); c.stroke();
    c.restore();
  }

  /* 머리 — 앞발에 턱을 괸 채 낮게 */
  if(!s){
    c.save(); c.globalAlpha = 0.20; c.fillStyle = W3;
    c.beginPath(); c.ellipse(0.40,0.12,0.40,0.16,0.04,0,6.2832); c.fill(); c.restore();
  }
  c.save();
  c.translate(0.40,-0.24); c.rotate(0.10);
  cfEar(c, -0.30,-0.30, 0.22, 0.30, -0.30, S2, s?col.dark:'#c9a9a4', null);
  cfEar(c,  0.30,-0.30, 0.22, 0.30,  0.30, S2, s?col.dark:'#c9a9a4', null);
  c.beginPath(); c.ellipse(0, 0, 0.50, 0.46, 0, 0, 6.2832);
  dollSoft(c, W1, W2, W3, 0.00, -0.06, 0.64);
  if(!s){
    cfTuft(c, -0.50, -0.02, 0.09, 0.13, -1.5, W2);
    cfTuft(c,  0.50, -0.02, 0.09, 0.13, 1.5, W2);
    c.save();
    c.beginPath(); c.ellipse(0,0,0.50,0.46,0,0,6.2832); c.clip();
    c.globalAlpha = 0.92; c.fillStyle = S2;
    c.beginPath();
    c.moveTo(-0.52,-0.50); c.lineTo(0.52,-0.50); c.lineTo(0.48,0.00);
    c.quadraticCurveTo(0.32,0.18, 0.11,0.06);
    c.lineTo(0.00,-0.04);
    c.lineTo(-0.11,0.06);
    c.quadraticCurveTo(-0.32,0.18,-0.48,0.00);
    c.closePath(); c.fill();
    c.beginPath();
    c.moveTo(-0.115,-0.52); c.lineTo(0.00,-0.12); c.lineTo(0.115,-0.52);
    c.quadraticCurveTo(0.00,-0.58,-0.115,-0.52); c.closePath();
    c.fillStyle = W1; c.globalAlpha = 1; c.fill();
    oval(c, 0.00, 0.16, 0.25, 0.17, 0, W1);
    oval(c, 0.00, 0.30, 0.19, 0.12, 0, W1);
    c.restore();
    cfEye(c, -0.205, -0.06, 0.115, 0.105, 0.04, '#6ea8d8', '#3d6fa8', '#1c2430');
    cfEye(c,  0.205, -0.06, 0.115, 0.105, -0.04, '#6ea8d8', '#3d6fa8', '#1c2430');
    cfNose(c, 0, 0.105, 0.050, 0.036, '#c08a8a');
    c.save(); c.strokeStyle='#8a6a62'; c.lineWidth=0.017; c.lineCap='round';
    c.beginPath(); c.moveTo(0,0.142); c.lineTo(0,0.168); c.stroke();
    c.beginPath(); c.moveTo(-0.062,0.168); c.quadraticCurveTo(-0.031,0.198,0,0.168); c.stroke();
    c.beginPath(); c.moveTo(0,0.168); c.quadraticCurveTo(0.031,0.198,0.062,0.168); c.stroke();
    c.restore();
    cfWhiskers(c, 0.14, 0.66, 'rgba(150,130,120,.50)', 0.015);
    c.save(); c.globalAlpha=0.32;
    oval(c,-0.36,0.10,0.10,0.06,0,col.blush);
    oval(c, 0.36,0.10,0.10,0.06,0,col.blush);
    c.restore();
  }
  c.restore();
};

/* 아비시니안 도우미 — 보들보들 봉제 귀 */
function abEar(c, x, y, w, h, rot, F1, F2, F3, IN1, IN2){
  c.save(); c.translate(x, y); c.rotate(rot||0);
  c.beginPath();
  c.moveTo(-w, h*0.30);
  c.bezierCurveTo(-w*0.96,-h*0.24, -w*0.60,-h*0.74, -w*0.18,-h*0.96);
  c.bezierCurveTo(-w*0.04,-h*1.04,  w*0.04,-h*1.04,  w*0.18,-h*0.96);
  c.bezierCurveTo( w*0.60,-h*0.74,  w*0.96,-h*0.24,  w, h*0.30);
  c.bezierCurveTo( w*0.58,h*0.58, -w*0.58,h*0.58, -w, h*0.30);
  c.closePath();
  c.save(); c.clip();
  var g = c.createRadialGradient(-w*0.15,-h*0.34, w*0.10, 0, -h*0.10, h*1.10);
  g.addColorStop(0, F1); g.addColorStop(0.62, F2); g.addColorStop(1, F3);
  c.fillStyle = g;
  c.fillRect(-w*1.2, -h*1.2, w*2.4, h*2.4);
  c.restore();
  /* 안쪽 털 */
  c.save();
  c.beginPath();
  c.moveTo(-w*0.60, h*0.16);
  c.bezierCurveTo(-w*0.56,-h*0.24, -w*0.34,-h*0.58, -w*0.10,-h*0.72);
  c.bezierCurveTo( w*0.14,-h*0.58,  w*0.56,-h*0.24,  w*0.60, h*0.16);
  c.bezierCurveTo( w*0.32, h*0.38, -w*0.32, h*0.38, -w*0.60, h*0.16);
  c.closePath();
  var g2 = c.createRadialGradient(0,-h*0.30, w*0.06, 0, -h*0.06, h*0.90);
  g2.addColorStop(0, IN1); g2.addColorStop(1, IN2);
  c.fillStyle = g2; c.fill();
  c.restore();
  c.restore();
}

/* ── 아비시니안 — 고개 살짝 기울여 앉은 동글 아기 고양이 ── */
ART.abyssinian = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#e6ac76', F2 = s?col.body:'#c8824a', F3 = s?col.dark:'#99602f';
  var D1 = s?col.accent:'#8a4a22', D2 = s?col.accent:'#5f2f13';
  var W1 = s?col.belly:'#fff7ea';
  var PINK = '#f6cdb6', PINK2 = '#e2a184';

  /* ── 꼬리: 오른쪽으로 S자로 말아 올린 꼬리 (몸 뒤에서) ── */
  c.beginPath();
  c.moveTo(0.30,0.94);
  c.bezierCurveTo(0.66,1.08, 0.96,0.98, 1.00,0.74);
  c.bezierCurveTo(1.03,0.60, 0.97,0.50, 0.90,0.46);
  c.bezierCurveTo(0.88,0.58, 0.84,0.66, 0.76,0.72);
  c.bezierCurveTo(0.64,0.82, 0.44,0.84, 0.30,0.80);
  c.closePath();
  dollSoft(c, F1, F2, F3, 0.72, 0.76, 0.46);
  if(!s){
    c.save(); c.strokeStyle = D1; c.globalAlpha = 0.24; c.lineWidth = 0.030; c.lineCap='round';
    c.beginPath(); c.moveTo(0.66,1.02); c.quadraticCurveTo(0.74,0.92,0.72,0.82); c.stroke();
    c.beginPath(); c.moveTo(0.88,0.98); c.quadraticCurveTo(0.95,0.86,0.93,0.76); c.stroke();
    c.restore();
    c.save(); c.strokeStyle = D2; c.globalAlpha = 0.92; c.lineWidth = 0.080; c.lineCap='round';
    c.beginPath(); c.moveTo(0.975,0.600); c.lineTo(0.905,0.470); c.stroke(); c.restore();
  }

  /* ── 몸통: 넓고 낮은 봉제 몸 ── */
  function bodyPath(){
    c.beginPath();
    c.moveTo(-0.38,0.12);
    c.bezierCurveTo(-0.72,0.22,-0.80,0.74,-0.56,0.92);
    c.bezierCurveTo(-0.32,1.06,0.32,1.06,0.56,0.92);
    c.bezierCurveTo(0.80,0.74,0.72,0.22,0.38,0.12);
    c.bezierCurveTo(0.16,0.04,-0.16,0.04,-0.38,0.12);
    c.closePath();
  }
  bodyPath();
  dollSoft(c, F1, F2, F3, 0.00, 0.58, 0.95);

  if(!s){
    /* 하얀 가슴·배 */
    c.save(); bodyPath(); c.clip();
    var gw = c.createRadialGradient(0,0.46,0.02, 0,0.50,0.54);
    gw.addColorStop(0,'rgba(255,247,234,1)');
    gw.addColorStop(0.66,'rgba(255,247,234,.90)');
    gw.addColorStop(1,'rgba(255,247,234,0)');
    c.fillStyle = gw;
    c.beginPath();
    c.moveTo(0.00,0.12);
    c.bezierCurveTo(-0.21,0.20,-0.28,0.60,-0.22,0.90);
    c.bezierCurveTo(-0.12,1.02,0.12,1.02,0.22,0.90);
    c.bezierCurveTo(0.28,0.60,0.21,0.20,0.00,0.12);
    c.closePath(); c.fill();
    /* 티킹 결 */
    c.strokeStyle = D1; c.globalAlpha = 0.16; c.lineWidth = 0.026; c.lineCap='round';
    [-0.66,-0.54,0.54,0.66].forEach(function(fx){
      c.beginPath(); c.moveTo(fx,0.24); c.quadraticCurveTo(fx+(fx>0?-0.06:0.06),0.52,fx,0.80); c.stroke();
    });
    c.restore();
  }

  /* ── 뒷발 ── */
  if(!s){
    [-1,1].forEach(function(sg){
      c.beginPath(); c.ellipse(sg*0.465,0.950,0.145,0.072,sg*0.10,0,6.2832);
      dollSoft(c, F1, F2, F3, sg*0.465, 0.920, 0.16);
    });
  }

  /* ── 앞발 ── */
  [-1,1].forEach(function(sg){
    c.beginPath(); c.ellipse(sg*0.215,0.930,0.128,0.084,sg*0.06,0,6.2832);
    dollSoft(c, F1, F2, F3, sg*0.215, 0.900, 0.15);
    if(!s){
      c.save(); c.strokeStyle='rgba(96,50,20,.28)'; c.lineWidth=0.013; c.lineCap='round';
      [-0.048,0.0,0.048].forEach(function(off){
        c.beginPath(); c.moveTo(sg*0.215+off,0.905); c.lineTo(sg*0.215+off*1.25,0.970); c.stroke();
      });
      c.restore();
    }
  });

  /* ── 머리 (살짝 기울임) ── */
  c.save();
  c.translate(-0.015,-0.10); c.rotate(-0.085); c.translate(0.015,0.10);

  /* 귀 */
  abEar(c, -0.400,-0.735, 0.238, 0.410, -0.26, F1, F2, F3, PINK, PINK2);
  abEar(c,  0.400,-0.735, 0.238, 0.410,  0.26, F1, F2, F3, PINK, PINK2);

  /* 머리통 */
  function headPath(){
    c.beginPath();
    c.moveTo(-0.595,-0.280);
    c.bezierCurveTo(-0.595,-0.640,-0.350,-0.850,0.000,-0.850);
    c.bezierCurveTo(0.350,-0.850,0.595,-0.640,0.595,-0.280);
    c.bezierCurveTo(0.595,0.010,0.350,0.220,0.000,0.220);
    c.bezierCurveTo(-0.350,0.220,-0.595,0.010,-0.595,-0.280);
    c.closePath();
  }
  headPath();
  dollSoft(c, F1, F2, F3, 0.00,-0.470,0.72);

  if(!s){
    hl(c, -0.245,-0.575, 0.155,0.075, -0.40, 0.24);
    c.save(); headPath(); c.clip();
    /* 이마 M자 */
    c.strokeStyle = D1; c.globalAlpha = 0.42; c.lineWidth = 0.022; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.150,-0.690); c.lineTo(-0.106,-0.738); c.lineTo(-0.062,-0.694); c.stroke();
    c.beginPath(); c.moveTo( 0.150,-0.690); c.lineTo( 0.106,-0.738); c.lineTo( 0.062,-0.694); c.stroke();
    c.beginPath(); c.moveTo(-0.052,-0.750); c.lineTo(0.000,-0.782); c.lineTo(0.052,-0.750); c.stroke();
    /* 볼 티킹 */
    c.globalAlpha = 0.20;
    c.beginPath(); c.moveTo(-0.530,-0.320); c.quadraticCurveTo(-0.450,-0.280,-0.380,-0.310); c.stroke();
    c.beginPath(); c.moveTo(-0.520,-0.200); c.quadraticCurveTo(-0.440,-0.160,-0.370,-0.190); c.stroke();
    c.beginPath(); c.moveTo( 0.530,-0.320); c.quadraticCurveTo( 0.450,-0.280, 0.380,-0.310); c.stroke();
    c.beginPath(); c.moveTo( 0.520,-0.200); c.quadraticCurveTo( 0.440,-0.160, 0.370,-0.190); c.stroke();
    /* 볼터치 */
    c.globalAlpha = 0.30; c.fillStyle = col.blush;
    c.beginPath(); c.ellipse(-0.380,-0.090,0.135,0.078,0,0,6.2832); c.fill();
    c.beginPath(); c.ellipse( 0.380,-0.090,0.135,0.078,0,0,6.2832); c.fill();
    c.restore();

    /* 하얀 입가·턱 */
    c.save();
    var gm = c.createRadialGradient(0,-0.155,0.01, 0,-0.130,0.26);
    gm.addColorStop(0,'rgba(255,247,234,1)');
    gm.addColorStop(0.70,'rgba(255,247,234,.96)');
    gm.addColorStop(1,'rgba(255,247,234,0)');
    c.fillStyle = gm;
    c.beginPath(); c.ellipse(0,-0.125,0.215,0.165,0,0,6.2832); c.fill();
    c.restore();

    /* 눈 — 큰 아몬드 */
    cfEye(c, -0.228,-0.375, 0.135,0.132,  0.10, '#b2c455', '#7c8a24', '#1f180e');
    cfEye(c,  0.228,-0.375, 0.135,0.132, -0.10, '#b2c455', '#7c8a24', '#1f180e');
    c.save(); c.strokeStyle = D2; c.globalAlpha = 0.40; c.lineWidth = 0.016; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.330,-0.462); c.quadraticCurveTo(-0.250,-0.500,-0.170,-0.478); c.stroke();
    c.beginPath(); c.moveTo( 0.330,-0.462); c.quadraticCurveTo( 0.250,-0.500, 0.170,-0.478); c.stroke();
    c.beginPath(); c.moveTo(-0.352,-0.430); c.lineTo(-0.402,-0.416); c.stroke();
    c.beginPath(); c.moveTo( 0.352,-0.430); c.lineTo( 0.402,-0.416); c.stroke();
    c.restore();

    /* 코·입 */
    cfNose(c, 0,-0.185, 0.050,0.036, '#c47d63');
    c.save(); c.strokeStyle='#8d5238'; c.lineWidth=0.016; c.lineCap='round';
    c.beginPath(); c.moveTo(0,-0.149); c.lineTo(0,-0.122); c.stroke();
    c.beginPath(); c.moveTo(-0.062,-0.122); c.quadraticCurveTo(-0.031,-0.082,0,-0.122); c.stroke();
    c.beginPath(); c.moveTo(0,-0.122); c.quadraticCurveTo(0.031,-0.082,0.062,-0.122); c.stroke();
    c.restore();
    cfWhiskers(c, -0.140, 0.70, 'rgba(110,62,30,.36)', 0.012);
  }
  c.restore();
};

/* ── 샴 — 날씬한 몸에 앞발 모은 우아한 앉기 ── */
ART.siamese = function(c, col){
  var s = col.sil;
  var B1 = s?col.top:'#fdf5e4', B2 = s?col.body:'#f1e3c9', B3 = s?col.dark:'#d8c3a2';
  var P1 = s?col.accent:'#6a5340', P2 = s?col.accent:'#57412f', P3 = s?col.accent:'#3f2e21';

  /* 꼬리 — 왼쪽으로 감긴 짙은 꼬리 */
  c.save();
  c.strokeStyle = P2; c.lineWidth = 0.150; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-0.30,0.72);
  c.bezierCurveTo(-0.62,0.86,-0.78,0.66,-0.74,0.46);
  c.bezierCurveTo(-0.72,0.32,-0.64,0.24,-0.56,0.22);
  c.stroke();
  c.restore();

  /* 목 — 어깨에서 이어지는 가는 목 */
  c.beginPath();
  c.moveTo(-0.24,-0.14);
  c.bezierCurveTo(-0.24,-0.32,-0.22,-0.46,-0.18,-0.56);
  c.lineTo(0.18,-0.56);
  c.bezierCurveTo(0.22,-0.46,0.24,-0.32,0.24,-0.14);
  c.closePath();
  dollSoft(c, B1, B2, B3, 0.00, -0.30, 0.42);

  /* 몸통 — 가늘고 긴 허리 */
  c.beginPath();
  c.moveTo(-0.36,-0.18);
  c.bezierCurveTo(-0.56,0.16,-0.50,0.62,-0.40,0.86);
  c.bezierCurveTo(-0.20,1.00,0.20,1.00,0.40,0.86);
  c.bezierCurveTo(0.50,0.62,0.56,0.16,0.36,-0.18);
  c.bezierCurveTo(0.16,-0.32,-0.16,-0.32,-0.36,-0.18);
  c.closePath();
  dollSoft(c, B1, B2, B3, 0.00, 0.30, 0.92);
  if(!s){
    c.save(); c.globalAlpha = 0.18; c.strokeStyle = B3; c.lineWidth = 0.045; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.32,0.30); c.quadraticCurveTo(0,0.20,0.32,0.30); c.stroke();
    c.beginPath(); c.moveTo(-0.34,0.52); c.quadraticCurveTo(0,0.42,0.34,0.52); c.stroke();
    c.restore();
  }

  /* 앞발 — 나란히 모은 짙은 발 */
  oval(c, -0.105, 0.92, 0.130, 0.090, 0, s?col.dark:P2);
  oval(c,  0.105, 0.92, 0.130, 0.090, 0, s?col.dark:P2);
  if(!s){
    c.save(); c.strokeStyle='rgba(30,20,12,.32)'; c.lineWidth=0.014; c.lineCap='round';
    [-0.17,-0.11,-0.05,0.05,0.11,0.17].forEach(function(fx){
      c.beginPath(); c.moveTo(fx,0.975); c.lineTo(fx,0.905); c.stroke();
    });
    c.restore();
  }

  /* 귀 — 크고 뾰족한 짙은 귀 */
  cfEar(c, -0.30,-0.88, 0.235, 0.37, -0.26, P2, s?col.dark:'#c9a6a2', null);
  cfEar(c,  0.30,-0.88, 0.235, 0.37,  0.26, P2, s?col.dark:'#c9a6a2', null);

  /* 머리 — 좁고 긴 쐐기형 */
  c.beginPath();
  c.moveTo(-0.17,-1.00);
  c.bezierCurveTo(-0.40,-0.94,-0.44,-0.68,-0.38,-0.54);
  c.bezierCurveTo(-0.31,-0.40,-0.16,-0.32,0.00,-0.30);
  c.bezierCurveTo(0.16,-0.32,0.31,-0.40,0.38,-0.54);
  c.bezierCurveTo(0.44,-0.68,0.40,-0.94,0.17,-1.00);
  c.bezierCurveTo(0.06,-1.04,-0.06,-1.04,-0.17,-1.00);
  c.closePath();
  dollSoft(c, B1, B2, B3, 0.00, -0.70, 0.58);
  if(!s){
    c.save();
    c.beginPath();
    c.moveTo(-0.17,-1.00);
    c.bezierCurveTo(-0.40,-0.94,-0.44,-0.68,-0.38,-0.54);
    c.bezierCurveTo(-0.31,-0.40,-0.16,-0.32,0.00,-0.30);
    c.bezierCurveTo(0.16,-0.32,0.31,-0.40,0.38,-0.54);
    c.bezierCurveTo(0.44,-0.68,0.40,-0.94,0.17,-1.00);
    c.bezierCurveTo(0.06,-1.04,-0.06,-1.04,-0.17,-1.00);
    c.closePath(); c.clip();
    /* 짙은 얼굴(포인트) */
    c.globalAlpha = 0.94; c.fillStyle = P2;
    c.beginPath();
    c.moveTo(-0.17,-1.00);
    c.bezierCurveTo(-0.40,-0.94,-0.44,-0.68,-0.38,-0.54);
    c.bezierCurveTo(-0.31,-0.40,-0.16,-0.32,0.00,-0.30);
    c.bezierCurveTo(0.16,-0.32,0.31,-0.40,0.38,-0.54);
    c.bezierCurveTo(0.44,-0.68,0.40,-0.94,0.17,-1.00);
    c.bezierCurveTo(0.06,-1.04,-0.06,-1.04,-0.17,-1.00);
    c.closePath(); c.fill();
    /* 이마는 살짝 밝게 */
    c.globalAlpha = 0.28; c.fillStyle = '#e6d6bb';
    c.beginPath(); c.ellipse(0,-0.90,0.31,0.13,0,0,6.2832); c.fill();
    c.restore();
    /* 눈 — 새파란 눈 */
    cfEye(c, -0.170,-0.62, 0.112,0.098, 0.10, '#5aa8d8', '#2f6f9c', '#101820');
    cfEye(c,  0.170,-0.62, 0.112,0.098, -0.10, '#5aa8d8', '#2f6f9c', '#101820');
    cfNose(c, 0,-0.425, 0.046,0.030, '#8a5a52');
    c.save(); c.strokeStyle='#6a4436'; c.lineWidth=0.016; c.lineCap='round';
    c.beginPath(); c.moveTo(0,-0.392); c.lineTo(0,-0.376); c.stroke();
    c.beginPath(); c.moveTo(-0.056,-0.376); c.quadraticCurveTo(-0.028,-0.346,0,-0.376); c.stroke();
    c.beginPath(); c.moveTo(0,-0.376); c.quadraticCurveTo(0.028,-0.346,0.056,-0.376); c.stroke();
    c.restore();
    cfWhiskers(c, -0.43, 0.64, 'rgba(90,64,48,.50)', 0.013);
  }
};

/* ── 턱시도고양이 — 고개 갸웃 + 앞발 든 인사 ── */
ART.tuxedo = function(c, col){
  var s = col.sil;
  var K1 = s?col.top:'#4b4958', K2 = s?col.body:'#2b2a33', K3 = s?col.dark:'#141319';
  var W1 = '#ffffff', W2 = '#f4f2ee', W3 = '#dcd8d2';

  /* 꼬리 — 오른쪽으로 감긴 꼬리, 끝은 하얀 */
  c.beginPath();
  c.moveTo(0.38,0.30);
  c.bezierCurveTo(0.88,0.34,1.08,0.62,1.00,0.86);
  c.bezierCurveTo(0.94,1.02,0.80,1.06,0.70,1.00);
  c.bezierCurveTo(0.78,0.92,0.82,0.80,0.78,0.68);
  c.bezierCurveTo(0.72,0.50,0.56,0.42,0.38,0.40);
  c.closePath();
  dollSoft(c, K1, K2, K3, 0.74, 0.64, 0.48);
  if(!s){
    oval(c, 0.78, 0.90, 0.115, 0.085, 0.35, W1);
    cfTuft(c, 0.88, 0.94, 0.09, 0.12, 0.9, K2);
  }

  /* 몸통 — 동글한 앉은 몸 */
  c.beginPath();
  c.moveTo(-0.56,-0.06);
  c.bezierCurveTo(-0.76,0.36,-0.62,0.94,-0.24,1.00);
  c.bezierCurveTo(-0.06,1.04,0.30,1.04,0.44,0.98);
  c.bezierCurveTo(0.70,0.90,0.78,0.34,0.58,-0.06);
  c.bezierCurveTo(0.36,-0.26,-0.36,-0.26,-0.56,-0.06);
  c.closePath();
  dollSoft(c, K1, K2, K3, 0.00, 0.36, 1.02);
  if(!s){
    cfTuft(c, -0.70, 0.62, 0.10, 0.14, -0.5, K2);
    cfTuft(c,  0.70, 0.62, 0.10, 0.14, 0.5, K2);
    /* 하얀 턱시도 앞치마 */
    c.beginPath();
    c.moveTo(-0.16,-0.14);
    c.bezierCurveTo(-0.28,0.04,-0.32,0.40,-0.28,0.66);
    c.bezierCurveTo(-0.24,0.86,-0.10,0.95,0.00,0.95);
    c.bezierCurveTo(0.10,0.95,0.24,0.86,0.28,0.66);
    c.bezierCurveTo(0.32,0.40,0.28,0.04,0.16,-0.14);
    c.quadraticCurveTo(0.00,-0.24,-0.16,-0.14);
    c.closePath();
    dollSoft(c, W1, W2, W3, 0.00, 0.42, 0.68);
  }

  /* 내려놓은 왼쪽 앞발 — 하얀 양말 */
  c.beginPath();
  c.moveTo(-0.38,0.40);
  c.bezierCurveTo(-0.42,0.66,-0.40,0.82,-0.36,0.92);
  c.lineTo(-0.14,0.92);
  c.bezierCurveTo(-0.16,0.80,-0.18,0.62,-0.18,0.40);
  c.closePath();
  dollSoft(c, K1, K2, K3, -0.28, 0.66, 0.40);
  oval(c, -0.26, 0.94, 0.140, 0.090, 0, s?col.dark:W1);
  if(!s){
    c.save(); c.strokeStyle='rgba(150,145,140,.55)'; c.lineWidth=0.014; c.lineCap='round';
    [-0.32,-0.26,-0.20].forEach(function(fx){
      c.beginPath(); c.moveTo(fx,1.00); c.lineTo(fx,0.94); c.stroke();
    });
    c.restore();
  }

  /* 든 오른쪽 앞발 — 하얀 장갑 */
  c.beginPath();
  c.moveTo(0.30,-0.12);
  c.bezierCurveTo(0.52,-0.08,0.66,0.04,0.68,0.18);
  c.lineTo(0.50,0.24);
  c.bezierCurveTo(0.46,0.12,0.36,0.04,0.24,0.02);
  c.closePath();
  dollSoft(c, K1, K2, K3, 0.48, 0.06, 0.38);
  if(!s){
    c.save(); c.globalAlpha = 0.42; c.strokeStyle = '#6d6a7c'; c.lineWidth = 0.024; c.lineCap='round';
    c.beginPath(); c.moveTo(0.34,-0.06); c.quadraticCurveTo(0.52,0.00,0.58,0.14); c.stroke();
    c.restore();
  }
  c.beginPath(); c.ellipse(0.56,0.30,0.155,0.135,0.18,0,6.2832);
  c.fillStyle = s?col.dark:W1; c.fill();
  if(!s){
    c.save(); c.strokeStyle='rgba(150,145,140,.45)'; c.lineWidth=0.014; c.lineCap='round';
    [0.50,0.57,0.64].forEach(function(fx){
      c.beginPath(); c.moveTo(fx,0.37); c.lineTo(fx+0.01,0.44); c.stroke();
    });
    c.restore();
  }

  /* 머리 — 살짝 갸웃 */
  c.save();
  c.translate(0.02,-0.44); c.rotate(-0.15);
  cfEar(c, -0.38,-0.28, 0.24, 0.38, -0.16, K2, s?col.dark:'#7a5f6a', null);
  cfEar(c,  0.38,-0.28, 0.24, 0.38,  0.16, K2, s?col.dark:'#7a5f6a', null);
  c.beginPath(); c.ellipse(0, 0, 0.55, 0.51, 0, 0, 6.2832);
  dollSoft(c, K1, K2, K3, 0.00, -0.06, 0.70);
  if(!s){
    c.save();
    c.beginPath(); c.ellipse(0,0,0.55,0.51,0,0,6.2832); c.clip();
    /* 하얀 주둥이 + 콧대 줄 */
    oval(c, 0.00, 0.21, 0.27, 0.21, 0, W1);
    oval(c, 0.00, 0.36, 0.20, 0.12, 0, W1);
    c.beginPath();
    c.moveTo(-0.050,-0.22); c.quadraticCurveTo(-0.070,-0.02,-0.045,0.10);
    c.lineTo(0.045,0.10); c.quadraticCurveTo(0.070,-0.02,0.050,-0.22);
    c.quadraticCurveTo(0,-0.28,-0.050,-0.22); c.closePath();
    c.fillStyle = W1; c.globalAlpha = 0.92; c.fill(); c.globalAlpha = 1;
    c.restore();
    /* 눈 — 노란 눈 */
    cfEye(c, -0.245,-0.14, 0.130,0.118, 0.08, '#e8c94a', '#b08c18', '#1d1a12');
    cfEye(c,  0.245,-0.14, 0.130,0.118, -0.08, '#e8c94a', '#b08c18', '#1d1a12');
    cfNose(c, 0, 0.115, 0.055,0.040, '#4a4348');
    c.save(); c.strokeStyle='#6a6268'; c.lineWidth=0.016; c.lineCap='round';
    c.beginPath(); c.moveTo(0,0.158); c.lineTo(0,0.192); c.stroke();
    c.beginPath(); c.moveTo(-0.070,0.192); c.quadraticCurveTo(-0.035,0.226,0,0.192); c.stroke();
    c.beginPath(); c.moveTo(0,0.192); c.quadraticCurveTo(0.035,0.226,0.070,0.192); c.stroke();
    c.restore();
    cfWhiskers(c, 0.16, 0.76, 'rgba(215,210,205,.80)', 0.015);
    c.save(); c.globalAlpha=0.26;
    oval(c,-0.41,0.16,0.11,0.065,0,col.blush);
    oval(c, 0.41,0.16,0.11,0.065,0,col.blush);
    c.restore();
  }
  c.restore();
};

/* ── 치즈고양이 — 앞발 접은 통통한 식빵 자세 ── */
ART.cheesetabby = function(c, col){
  var s = col.sil;
  var O1 = s?col.top:'#ffc476', O2 = s?col.body:'#ee9c43', O3 = s?col.dark:'#cd7826';
  var D1 = s?col.accent2:'#bd6418';
  var W1 = '#fff6e6', W2 = '#ffe9cc';

  /* 꼬리 — 앞으로 감아 몸을 두른 꼬리 */
  c.beginPath();
  c.moveTo(-0.64,0.70);
  c.bezierCurveTo(-0.30,1.10,0.36,1.10,0.70,0.72);
  c.bezierCurveTo(0.60,0.94,0.30,1.02,0.00,1.02);
  c.bezierCurveTo(-0.32,1.02,-0.54,0.92,-0.56,0.64);
  c.closePath();
  dollSoft(c, O1, O2, O3, 0.00, 0.98, 0.82);
  if(!s){
    c.save(); c.strokeStyle = D1; c.globalAlpha = 0.42; c.lineWidth = 0.045; c.lineCap='round';
    [-0.26,0.02,0.30].forEach(function(fx){
      c.beginPath(); c.moveTo(fx,1.06); c.quadraticCurveTo(fx+0.05,0.98,fx,0.90); c.stroke();
    });
    c.restore();
  }

  /* 몸통 — 납작하게 퍼진 식빵 */
  c.beginPath();
  c.moveTo(-0.72,0.46);
  c.bezierCurveTo(-0.88,0.80,-0.58,1.02,0.00,1.04);
  c.bezierCurveTo(0.58,1.02,0.88,0.80,0.72,0.46);
  c.bezierCurveTo(0.62,0.04,0.32,-0.14,0.00,-0.14);
  c.bezierCurveTo(-0.32,-0.14,-0.62,0.04,-0.72,0.46);
  c.closePath();
  dollSoft(c, O1, O2, O3, 0.00, 0.46, 1.04);
  if(!s){
    cfTuft(c, -0.78, 0.62, 0.10, 0.14, -0.6, O2);
    cfTuft(c, -0.56, 1.02, 0.10, 0.13, -0.2, O2);
    cfTuft(c,  0.56, 1.02, 0.10, 0.13, 0.2, O2);
    cfTuft(c,  0.78, 0.62, 0.10, 0.14, 0.6, O2);
    c.save(); c.beginPath();
    c.moveTo(-0.72,0.46);
    c.bezierCurveTo(-0.88,0.80,-0.58,1.02,0.00,1.04);
    c.bezierCurveTo(0.58,1.02,0.88,0.80,0.72,0.46);
    c.bezierCurveTo(0.62,0.04,0.32,-0.14,0.00,-0.14);
    c.bezierCurveTo(-0.32,-0.14,-0.62,0.04,-0.72,0.46);
    c.closePath(); c.clip();
    /* 등 쪽 진한 줄무늬 + 옆구리 줄무늬 */
    c.strokeStyle = D1; c.globalAlpha = 0.48; c.lineWidth = 0.055; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.60,0.28); c.quadraticCurveTo(-0.44,0.36,-0.38,0.52); c.stroke();
    c.beginPath(); c.moveTo(-0.66,0.50); c.quadraticCurveTo(-0.50,0.58,-0.46,0.74); c.stroke();
    c.beginPath(); c.moveTo(-0.62,0.72); c.quadraticCurveTo(-0.48,0.80,-0.46,0.92); c.stroke();
    c.beginPath(); c.moveTo(-0.42,0.20); c.quadraticCurveTo(-0.32,0.34,-0.30,0.50); c.stroke();
    c.beginPath(); c.moveTo(-0.34,0.62); c.quadraticCurveTo(-0.24,0.76,-0.24,0.90); c.stroke();
    c.beginPath(); c.moveTo(0.60,0.28); c.quadraticCurveTo(0.44,0.36,0.38,0.52); c.stroke();
    c.beginPath(); c.moveTo(0.66,0.50); c.quadraticCurveTo(0.50,0.58,0.46,0.74); c.stroke();
    c.beginPath(); c.moveTo(0.62,0.72); c.quadraticCurveTo(0.48,0.80,0.46,0.92); c.stroke();
    c.beginPath(); c.moveTo(0.42,0.20); c.quadraticCurveTo(0.32,0.34,0.30,0.50); c.stroke();
    c.beginPath(); c.moveTo(0.34,0.62); c.quadraticCurveTo(0.24,0.76,0.24,0.90); c.stroke();
    /* 등 가운데 진한 선 */
    c.globalAlpha = 0.30; c.lineWidth = 0.070;
    c.beginPath(); c.moveTo(-0.40,0.20); c.quadraticCurveTo(0.00,0.10,0.40,0.20); c.stroke();
    c.restore();
    /* 하얀 가슴 — 부드러운 빛무리 */
    c.save(); c.globalAlpha = 0.92;
    c.beginPath();
    c.moveTo(0.00,0.42);
    c.bezierCurveTo(0.16,0.48,0.17,0.68,0.08,0.78);
    c.quadraticCurveTo(0.00,0.84,-0.08,0.78);
    c.bezierCurveTo(-0.17,0.68,-0.16,0.48,0.00,0.42);
    c.closePath(); c.fillStyle = W1; c.fill();
    c.restore();
  }

  /* 모아 접은 앞발 — 하얀 발끝만 살짝 */
  [-1,1].forEach(function(sg){
    c.beginPath(); c.ellipse(sg*0.155, 0.95, 0.120, 0.072, 0, 0, 6.2832);
    c.fillStyle = s?col.dark:W1; c.fill();
  });
  if(!s){
    c.save(); c.strokeStyle='rgba(160,120,70,.45)'; c.lineWidth=0.014; c.lineCap='round';
    [-0.21,-0.13,0.13,0.21].forEach(function(fx){
      c.beginPath(); c.moveTo(fx,1.01); c.lineTo(fx,0.95); c.stroke();
    });
    c.restore();
  }

  /* 귀 */
  cfEar(c, -0.36,-0.60, 0.25, 0.38, -0.20, O2, s?col.dark:'#ffb9b0', null);
  cfEar(c,  0.36,-0.60, 0.25, 0.38,  0.20, O2, s?col.dark:'#ffb9b0', null);

  /* 머리 — 어깨에 파묻힌 동글 머리 */
  c.beginPath(); c.ellipse(0,-0.28, 0.56, 0.50, 0, 0, 6.2832);
  dollSoft(c, O1, O2, O3, 0.00, -0.36, 0.68);
  if(!s){
    cfTuft(c, -0.56, -0.22, 0.09, 0.13, -1.5, O2);
    cfTuft(c,  0.56, -0.22, 0.09, 0.13, 1.5, O2);
    c.save();
    c.beginPath(); c.ellipse(0,-0.28,0.56,0.50,0,0,6.2832); c.clip();
    /* 이마 줄무늬 · 볼 줄무늬 */
    c.strokeStyle = D1; c.globalAlpha = 0.55; c.lineWidth = 0.038; c.lineCap='round';
    c.beginPath(); c.moveTo(-0.15,-0.76); c.quadraticCurveTo(-0.09,-0.64,-0.02,-0.74); c.stroke();
    c.beginPath(); c.moveTo(-0.02,-0.74); c.quadraticCurveTo(0.04,-0.64,0.10,-0.74); c.stroke();
    c.beginPath(); c.moveTo(0.10,-0.76); c.quadraticCurveTo(0.17,-0.64,0.24,-0.76); c.stroke();
    c.globalAlpha = 0.38;
    c.beginPath(); c.moveTo(-0.54,-0.44); c.quadraticCurveTo(-0.44,-0.38,-0.36,-0.44); c.stroke();
    c.beginPath(); c.moveTo(-0.52,-0.30); c.quadraticCurveTo(-0.42,-0.24,-0.34,-0.30); c.stroke();
    c.beginPath(); c.moveTo(0.54,-0.44); c.quadraticCurveTo(0.44,-0.38,0.36,-0.44); c.stroke();
    c.beginPath(); c.moveTo(0.52,-0.30); c.quadraticCurveTo(0.42,-0.24,0.34,-0.30); c.stroke();
    /* 하얀 입가 */
    oval(c, 0.00,-0.08, 0.27,0.20, 0, W1);
    oval(c, 0.00, 0.06, 0.21,0.12, 0, W1);
    c.restore();
    /* 눈 — 동글 초록 */
    cfEye(c, -0.225,-0.26, 0.120,0.110, 0.06, '#8cb04a', '#5d7c22', '#22200f');
    cfEye(c,  0.225,-0.26, 0.120,0.110, -0.06, '#8cb04a', '#5d7c22', '#22200f');
    cfNose(c, 0,-0.075, 0.058,0.040, '#c98a6a');
    c.save(); c.strokeStyle='#a06a4e'; c.lineWidth=0.018; c.lineCap='round';
    c.beginPath(); c.moveTo(0,-0.036); c.lineTo(0,-0.004); c.stroke();
    c.beginPath(); c.moveTo(-0.080,-0.004); c.quadraticCurveTo(-0.039,0.034,0,-0.004); c.stroke();
    c.beginPath(); c.moveTo(0,-0.004); c.quadraticCurveTo(0.039,0.034,0.080,-0.004); c.stroke();
    c.restore();
    cfWhiskers(c, -0.08, 0.74, 'rgba(140,90,40,.55)', 0.016);
    blushStd(c, col, 0.46, 0.04, 0.40);
  }
};

/* ===== 인형뽑기 8차 햄스터 5종 — 보들보들 봉제인형 화풍 (굵은 검은 외곽선 없이) ===== */

/* 동글한 햄스터 귀 */
function hmEar(c, x, y, rx, ry, rot, out, inner){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832);
  c.fillStyle = out; c.fill();
  if(inner){
    c.beginPath(); c.ellipse(0, ry*0.14, rx*0.52, ry*0.50, 0, 0, 6.2832);
    c.fillStyle = inner; c.fill();
  }
  c.restore();
}

/* 동글 납작 발 */
function hmPaw(c, x, y, rx, ry, rot, color, toe){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832);
  c.fillStyle = color; c.fill();
  if(toe){
    c.save(); c.globalAlpha = 0.5; c.strokeStyle = toe; c.lineWidth = 0.013; c.lineCap = 'round';
    [-0.40, 0, 0.40].forEach(function(fx){
      c.beginPath(); c.moveTo(rx*fx, ry*0.54); c.lineTo(rx*fx*0.92, ry*0.02); c.stroke();
    });
    c.restore();
  }
  c.restore();
}

/* 햄스터 수염 — 길고 성긴 세 가닥씩 */
function hmWhiskers(c, y, reach, color, lw){
  c.save(); c.strokeStyle = color; c.lineWidth = lw || 0.013; c.lineCap = 'round';
  [-1, 1].forEach(function(sg){
    c.beginPath(); c.moveTo(sg*0.10, y-0.05); c.quadraticCurveTo(sg*reach*0.58, y-0.22, sg*reach*0.94, y-0.31); c.stroke();
    c.beginPath(); c.moveTo(sg*0.10, y);      c.quadraticCurveTo(sg*reach*0.62, y-0.02, sg*reach, y-0.03); c.stroke();
    c.beginPath(); c.moveTo(sg*0.10, y+0.05); c.quadraticCurveTo(sg*reach*0.56, y+0.16, sg*reach*0.90, y+0.25); c.stroke();
  });
  c.restore();
}

/* 분홍 코 + 콕콕 입 */
function hmSnout(c, y, nose, mouth, w){
  w = w || 0.050;
  c.beginPath();
  c.moveTo(-w, y);
  c.quadraticCurveTo(0, y-w*0.66, w, y);
  c.quadraticCurveTo(0, y+w*1.32, -w, y);
  c.closePath();
  c.fillStyle = nose; c.fill();
  c.save(); c.strokeStyle = mouth; c.lineWidth = 0.017; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, y+w*0.95); c.lineTo(0, y+w*1.52); c.stroke();
  c.beginPath(); c.moveTo(-w*1.30, y+w*1.60); c.quadraticCurveTo(-w*0.62, y+w*2.26, 0, y+w*1.52); c.stroke();
  c.beginPath(); c.moveTo(0, y+w*1.52); c.quadraticCurveTo(w*0.62, y+w*2.26, w*1.30, y+w*1.60); c.stroke();
  c.restore();
}

/* 콩알 눈 — 반짝이는 홍채 + 동공 */
function hmEye(c, x, y, rx, ry, iris, pupil){
  c.beginPath(); c.ellipse(x, y, rx*1.14, ry*1.12, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.38)'; c.fill();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  c.fillStyle = iris; c.fill();
  if(pupil){
    c.beginPath(); c.ellipse(x, y+ry*0.06, rx*0.46, ry*0.56, 0, 0, 6.2832);
    c.fillStyle = pupil; c.fill();
  }
  hl(c, x-rx*0.34, y-ry*0.40, rx*0.32, ry*0.27, -0.4, 0.95);
  hl(c, x+rx*0.42, y+ry*0.36, rx*0.15, ry*0.12, 0, 0.70);
}

/* 해바라기씨 */
function hmSeed(c, x, y, s, dark, light){
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-0.12);
  c.beginPath(); c.ellipse(0, 0, 0.105, 0.150, 0, 0, 6.2832);
  c.fillStyle = dark; c.fill();
  c.save(); c.strokeStyle = light; c.lineWidth = 0.030; c.lineCap = 'round'; c.globalAlpha = 0.85;
  c.beginPath(); c.moveTo(-0.050, 0.055); c.quadraticCurveTo(0.000, 0.020, 0.050, 0.055); c.stroke();
  c.beginPath(); c.moveTo(-0.042,-0.020); c.quadraticCurveTo(0.000,-0.055, 0.042,-0.020); c.stroke();
  c.restore();
  c.restore();
}

/* 불규칙한 흰 얼룩 — 도미넌트 스팟 */
function hmBlob(c, x, y, rx, ry, rot, seed, color){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath();
  var n = 52;
  for(var i=0;i<=n;i++){
    var a = i/n*6.2832;
    var k = 1 + 0.13*Math.sin(seed + a*2.0) + 0.06*Math.sin(seed*1.7 + a*3.0);
    var px = Math.cos(a)*rx*k, py = Math.sin(a)*ry*k;
    if(i===0) c.moveTo(px,py); else c.lineTo(px,py);
  }
  c.closePath(); c.fillStyle = color; c.fill();
  c.restore();
}

/* 1) 로보로보스키 — 아주 작고 동글, 눈 위 흰 눈썹, 해바라기씨를 안고 */
ART.roborovski = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#f2dcb8', F2 = s?col.body:'#d8b183', F3 = s?col.dark:'#ac8256';
  var W  = s?col.belly:'#fffdf7';
  var BR = s?col.accent:'#fffaf0';
  var PK = s?col.dark:'#dfa39c';
  var EY = s?col.eye:'#261b15';

  /* 몸통 — 아주 작고 동글동글 */
  c.beginPath(); c.ellipse(0, 0.56, 0.64, 0.48, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, 0.60, 0.90);
  /* 귀 */
  hmEar(c, -0.46,-0.48, 0.150, 0.160,-0.18, F3, s?col.dark:PK);
  hmEar(c,  0.46,-0.48, 0.150, 0.160, 0.18, F3, s?col.dark:PK);
  /* 머리 — 몸에 파묻힌 동글 머리 */
  c.beginPath(); c.ellipse(0,-0.22, 0.56, 0.47, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, -0.26, 0.74);

  if(!s){
    /* 하얀 배 */
    c.save();
    c.beginPath(); c.ellipse(0, 0.56, 0.64, 0.48, 0, 0, 6.2832); c.clip();
    oval(c, 0, 0.76, 0.42, 0.28, 0, W);
    c.restore();
    /* 흰 볼·주둥이 */
    oval(c,-0.30, 0.04, 0.250, 0.195, -0.10, W);
    oval(c, 0.30, 0.04, 0.250, 0.195,  0.10, W);
    oval(c, 0.00, 0.10, 0.230, 0.170, 0,     W);
    /* 흰 눈썹 — 로보로보스키의 트레이드마크 */
    [-1,1].forEach(function(sg){
      c.save(); c.translate(sg*0.245,-0.435); c.scale(sg,1); c.rotate(-0.12);
      c.beginPath(); c.ellipse(0,0,0.140,0.060,0,0,6.2832); c.fillStyle = BR; c.fill(); c.restore();
    });
  }
  /* 눈 */
  hmEye(c, -0.245,-0.170, 0.105, 0.112, EY, '#120c09');
  hmEye(c,  0.245,-0.170, 0.105, 0.112, EY, '#120c09');
  /* 코·입·수염 */
  hmSnout(c, 0.135, s?col.dark:'#d98f8c', s?col.dark:'#8a5a44', 0.044);
  if(!s){
    hmWhiskers(c, 0.20, 0.80, 'rgba(120,90,60,.60)', 0.013);
    blushStd(c, col, 0.50, 0.08, 0.30);
  }
  /* 두 발 */
  hmPaw(c,-0.27, 0.98, 0.150, 0.085, 0.04, s?col.dark:W);
  hmPaw(c, 0.27, 0.98, 0.150, 0.085,-0.04, s?col.dark:W);
  /* 해바라기씨를 두 손으로 */
  if(s){
    oval(c, 0, 0.62, 0.125, 0.165,-0.10, col.dark);
    hmPaw(c,-0.19, 0.58, 0.105, 0.090, 0.30, col.dark, null);
    hmPaw(c, 0.19, 0.58, 0.105, 0.090,-0.30, col.dark, null);
  } else {
    hmSeed(c, 0, 0.62, 1.0, '#5a4130', '#e8dcc0');
    hmPaw(c,-0.19, 0.58, 0.105, 0.090, 0.30, F2, 'rgba(90,60,30,.45)');
    hmPaw(c, 0.19, 0.58, 0.105, 0.090,-0.30, F2, 'rgba(90,60,30,.45)');
  }
  if(!s) hl(c,-0.22,-0.40, 0.14, 0.08,-0.5, 0.26);
};

/* 2) 골든햄스터 · 세피아 밴디드 — 허리를 두른 하얀 띠, 통통한 볼주머니 */
ART.golden_sepia_banded = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#a67c55', F2 = s?col.body:'#7b5338', F3 = s?col.dark:'#4a3020';
  var W  = s?col.belly:'#fffaf2';
  var PK = s?col.dark:'#e0a49a';
  var EY = s?col.eye:'#2b1a11';

  /* 몸통 — 크고 묵직한 골든 체형 */
  c.beginPath(); c.ellipse(0, 0.58, 0.70, 0.48, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, 0.62, 1.00);
  /* 귀 — 짙은 세피아, 분홍 속귀 */
  hmEar(c,-0.47,-0.50, 0.172, 0.172,-0.18, F3, s?col.dark:'#8f5c58');
  hmEar(c, 0.47,-0.50, 0.172, 0.172, 0.18, F3, s?col.dark:'#8f5c58');
  /* 머리 — 볼주머니가 빵빵한 동글 머리 */
  c.beginPath(); c.ellipse(0,-0.20, 0.60, 0.50, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, -0.24, 0.82);

  if(!s){
    /* 허리를 두른 하얀 띠 + 하얀 배 */
    c.save();
    c.beginPath(); c.ellipse(0,0.58,0.70,0.48,0,0,6.2832); c.clip();
    c.beginPath();
    c.moveTo(-0.78, 0.395);
    c.bezierCurveTo(-0.40, 0.350, 0.40, 0.350, 0.78, 0.398);
    c.lineTo(0.78, 0.575);
    c.bezierCurveTo(0.40, 0.530,-0.40, 0.530,-0.78, 0.580);
    c.closePath(); c.fillStyle = W; c.fill();
    oval(c, 0.00, 0.885, 0.315, 0.225, 0, W);
    c.restore();
    if(!s){
      /* 띠 위·아래 경계의 부드러운 그림자 */
      c.save(); c.globalAlpha = 0.16; c.strokeStyle = '#2b1a0f'; c.lineWidth = 0.022; c.lineCap = 'round';
      c.beginPath(); c.moveTo(-0.60, 0.372); c.bezierCurveTo(-0.30,0.340, 0.30,0.340, 0.60,0.374); c.stroke();
      c.restore();
    }
    /* 흰 볼·주둥이 */
    oval(c,-0.315, 0.010, 0.240, 0.190,-0.10, W);
    oval(c, 0.315, 0.010, 0.240, 0.190, 0.10, W);
    oval(c, 0.000, 0.070, 0.225, 0.170, 0,     W);
  }
  /* 눈 — 짙고 또렷한 콩알 눈 */
  hmEye(c,-0.255,-0.190, 0.118, 0.126, EY, '#150c07');
  hmEye(c, 0.255,-0.190, 0.118, 0.126, EY, '#150c07');
  /* 코·입·수염 */
  hmSnout(c, 0.080, s?col.dark:'#dd9a94', s?col.dark:'#7a4a34', 0.055);
  if(!s){
    hmWhiskers(c, 0.15, 0.86, 'rgba(120,88,60,.55)', 0.013);
    blushStd(c, col, 0.46, 0.08, 0.24);
  }
  /* 분홍 두 발 */
  hmPaw(c,-0.32, 0.98, 0.170, 0.088, 0.05, s?col.dark:PK);
  hmPaw(c, 0.32, 0.98, 0.170, 0.088,-0.05, s?col.dark:PK);
  /* 띠 아래에 가지런히 모은 앞발 */
  hmPaw(c,-0.190, 0.665, 0.105, 0.085, 0.16, s?col.dark:PK, s?null:'rgba(150,90,80,.40)');
  hmPaw(c, 0.190, 0.665, 0.105, 0.085,-0.16, s?col.dark:PK, s?null:'rgba(150,90,80,.40)');
  if(!s) hl(c,-0.30,-0.58, 0.16, 0.08,-0.5, 0.14);
};

/* 3) 골든햄스터 · 블랙 도미넌트 — 까만 털에 하얀 얼룩, 배를 깔고 엎드린 자세 */
ART.golden_black_dominant = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#4c4554', F2 = s?col.body:'#2c2733', F3 = s?col.dark:'#15121a';
  var W  = s?col.belly:'#fffdf9';
  var SH = s?col.top:'#3b3543';
  var PK = s?col.dark:'#e6a9ae';
  var EY = s?col.eye:'#1a1319';

  /* 엎드려 넓게 퍼진 몸통 */
  c.beginPath(); c.ellipse(0, 0.62, 0.78, 0.42, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, 0.66, 1.06);
  if(!s){
    c.save();
    c.beginPath(); c.ellipse(0,0.62,0.78,0.42,0,0,6.2832); c.clip();
    /* 등·옆구리에 불규칙한 하얀 얼룩 */
    hmBlob(c, 0.500, 0.450, 0.250, 0.175,-0.22, 3.4, W);
    hmBlob(c,-0.560, 0.520, 0.180, 0.135, 0.28, 1.2, W);
    hmBlob(c, 0.815, 0.700, 0.105, 0.090, 0.10, 5.1, W);
    /* 바닥에 닿은 하얀 배 */
    oval(c, 0.00, 0.960, 0.400, 0.150, 0, W);
    c.restore();
  }
  /* 귀 — 까만 귀에 분홍 속귀 */
  hmEar(c,-0.50,-0.42, 0.170, 0.170,-0.22, F3, s?col.dark:'#a06a70');
  hmEar(c, 0.50,-0.42, 0.170, 0.170, 0.22, F3, s?col.dark:'#a06a70');
  /* 머리 — 바닥에 턱을 댄 큰 머리 */
  c.beginPath(); c.ellipse(0,-0.10, 0.60, 0.50, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, -0.14, 0.84);
  if(!s){
    /* 하얀 주둥이 얼굴 + 이마 블레이즈 */
    c.save();
    c.beginPath(); c.ellipse(0,-0.10,0.60,0.50,0,0,6.2832); c.clip();
    oval(c, 0.00, 0.250, 0.300, 0.180, 0, W);
    c.beginPath();
    c.moveTo(-0.095,-0.560);
    c.bezierCurveTo(-0.110,-0.400,-0.115,-0.220,-0.112,-0.060);
    c.lineTo(-0.120, 0.150);
    c.lineTo( 0.120, 0.150);
    c.lineTo( 0.112,-0.060);
    c.bezierCurveTo( 0.115,-0.220, 0.110,-0.400, 0.095,-0.560);
    c.closePath(); c.fillStyle = W; c.fill();
    /* 왼쪽 볼의 작은 흰 얼룩 */
    hmBlob(c,-0.395, 0.075, 0.125, 0.095,-0.20, 2.6, W);
    c.restore();
  }
  /* 눈 */
  hmEye(c,-0.265,-0.165, 0.108, 0.115, EY, '#0e0a10');
  hmEye(c, 0.265,-0.165, 0.108, 0.115, EY, '#0e0a10');
  /* 코·입·수염 */
  hmSnout(c, 0.235, s?col.dark:'#d98f9a', s?col.dark:'#6a4a52', 0.042);
  if(!s){
    hmWhiskers(c, 0.30, 0.84, 'rgba(225,218,228,.50)', 0.013);
    c.save(); c.globalAlpha = 0.24;
    oval(c,-0.44, 0.14, 0.105, 0.058, 0, col.blush);
    oval(c, 0.44, 0.14, 0.105, 0.058, 0, col.blush);
    c.restore();
  }
  /* 옆으로 살짝 내민 하얀 뒷발 */
  hmPaw(c, 0.700, 0.815, 0.150, 0.070,-0.28, SH, null);
  hmPaw(c, 0.700, 0.815, 0.132, 0.056,-0.28, s?col.dark:W, s?null:'rgba(150,140,150,.35)');
  if(!s) hl(c, 0.22,-0.08, 0.24, 0.09,-0.3, 0.13);
};

/* 4) 드워프 · 정글리안 — 회색 등에 짙은 등줄, 옆구리 하얀 아치 */
ART.dwarf_djungarian = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#d4d9e3', F2 = s?col.body:'#abb1be', F3 = s?col.dark:'#828997';
  var W  = s?col.belly:'#fffdf8';
  var ST = s?col.accent2:'#3f3d4a';
  var PK = s?col.dark:'#dfa6a4';
  var EY = s?col.eye:'#221d26';

  /* 몸통 */
  c.beginPath(); c.ellipse(0, 0.54, 0.60, 0.50, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, 0.58, 0.88);
  /* 귀 */
  hmEar(c,-0.43,-0.50, 0.160, 0.170,-0.18, F3, s?col.dark:'#c08a90');
  hmEar(c, 0.43,-0.50, 0.160, 0.170, 0.18, F3, s?col.dark:'#c08a90');
  /* 머리 */
  c.beginPath(); c.ellipse(0,-0.20, 0.55, 0.47, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, -0.24, 0.74);

  if(!s){
    /* 하얀 배 — 옆구리로 세 번 솟는 아치(3자) 무늬 */
    c.save();
    c.beginPath(); c.ellipse(0,0.54,0.60,0.50,0,0,6.2832); c.clip();
    oval(c, 0.00, 0.90, 0.435, 0.315, 0, W);
    oval(c,-0.335, 0.640, 0.150, 0.150, 0, W);
    oval(c, 0.000, 0.615, 0.150, 0.150, 0, W);
    oval(c, 0.335, 0.640, 0.150, 0.150, 0, W);
    /* 아치 경계의 짙은 선 */
    c.strokeStyle = ST; c.globalAlpha = 0.55; c.lineWidth = 0.022; c.lineCap = 'round';
    [[-0.335,0.640],[0.000,0.615],[0.335,0.640]].forEach(function(a){
      c.beginPath(); c.ellipse(a[0], a[1], 0.152, 0.152, 0, 3.80, 5.62); c.stroke();
    });
    c.restore();
    /* 등줄 — 정수리에서 등으로 넘어가는 짙은 줄 */
    c.save();
    c.beginPath(); c.ellipse(0,-0.20,0.55,0.47,0,0,6.2832); c.clip();
    c.globalAlpha = 0.22;
    c.beginPath();
    c.moveTo(-0.088,-0.690); c.lineTo(0.088,-0.690);
    c.quadraticCurveTo(0.072,-0.470, 0.030,-0.300);
    c.quadraticCurveTo(0.000,-0.240,-0.030,-0.300);
    c.quadraticCurveTo(-0.072,-0.470,-0.088,-0.690);
    c.closePath(); c.fillStyle = ST; c.fill();
    c.globalAlpha = 0.80;
    c.beginPath();
    c.moveTo(-0.048,-0.690); c.lineTo(0.048,-0.690);
    c.quadraticCurveTo(0.038,-0.470, 0.016,-0.330);
    c.quadraticCurveTo(0.000,-0.290,-0.016,-0.330);
    c.quadraticCurveTo(-0.038,-0.470,-0.048,-0.690);
    c.closePath(); c.fillStyle = ST; c.fill();
    c.restore();
    /* 흰 볼·주둥이 · 희미한 흰 눈썹 */
    oval(c,-0.27, 0.10, 0.215, 0.165,-0.10, W);
    oval(c, 0.27, 0.10, 0.215, 0.165, 0.10, W);
    oval(c, 0.00, 0.16, 0.215, 0.150, 0,     W);
    c.save(); c.globalAlpha = 0.55;
    oval(c,-0.235,-0.300, 0.092, 0.036,-0.10, '#f4f4f6');
    oval(c, 0.235,-0.300, 0.092, 0.036, 0.10, '#f4f4f6');
    c.restore();
  }
  /* 눈 */
  hmEye(c,-0.230,-0.150, 0.102, 0.110, EY, '#0f0c13');
  hmEye(c, 0.230,-0.150, 0.102, 0.110, EY, '#0f0c13');
  /* 코·입·수염 */
  hmSnout(c, 0.190, s?col.dark:'#dd9a9c', s?col.dark:'#6d5560', 0.044);
  if(!s){
    hmWhiskers(c, 0.24, 0.76, 'rgba(90,90,105,.55)', 0.012);
    blushStd(c, col, 0.42, 0.10, 0.30);
  }
  /* 두 앞발로 든 작은 브로콜리 */
  if(s){
    oval(c, 0.00, 0.575, 0.130, 0.105, 0, col.dark);
  } else {
    c.beginPath();
    c.moveTo(-0.036, 0.700); c.lineTo(0.036, 0.700);
    c.lineTo(0.046, 0.618); c.lineTo(-0.046, 0.618);
    c.closePath(); c.fillStyle = '#cadfa0'; c.fill();
    c.beginPath(); c.ellipse(-0.070, 0.600, 0.088, 0.072, 0, 0, 6.2832); c.fillStyle = '#63a83e'; c.fill();
    c.beginPath(); c.ellipse( 0.070, 0.600, 0.088, 0.072, 0, 0, 6.2832); c.fillStyle = '#74b94c'; c.fill();
    c.beginPath(); c.ellipse( 0.000, 0.565, 0.098, 0.082, 0, 0, 6.2832); c.fillStyle = '#82c65a'; c.fill();
    c.save(); c.globalAlpha = 0.45; c.fillStyle = '#b6e08e';
    c.beginPath(); c.ellipse(-0.026, 0.540, 0.046, 0.030,-0.20, 0, 6.2832); c.fill();
    c.restore();
  }
  hmPaw(c,-0.150, 0.688, 0.098, 0.082, 0.28, s?col.dark:W, s?null:'rgba(120,120,140,.40)');
  hmPaw(c, 0.150, 0.688, 0.098, 0.082,-0.28, s?col.dark:W, s?null:'rgba(120,120,140,.40)');
  /* 두 발 */
  hmPaw(c,-0.25, 0.97, 0.145, 0.082, 0.04, s?col.dark:W);
  hmPaw(c, 0.25, 0.97, 0.145, 0.082,-0.04, s?col.dark:W);
  if(!s) hl(c,-0.24,-0.46, 0.13, 0.08,-0.5, 0.24);
};

/* 5) 드워프 · 푸딩 — 카라멜 크림색, 연한 등줄, 푸딩 컵을 들고 */
ART.dwarf_pudding = function(c, col){
  var s = col.sil;
  var F1 = s?col.top:'#ffe9c4', F2 = s?col.body:'#f3d29b', F3 = s?col.dark:'#d5ab6d';
  var W  = s?col.belly:'#fffdf4';
  var ST = s?col.accent2:'#c99853';
  var PK = s?col.dark:'#e8a8a0';
  var EY = s?col.eye:'#221813';

  /* 몸통 */
  c.beginPath(); c.ellipse(0, 0.56, 0.64, 0.52, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, 0.60, 0.92);
  /* 귀 */
  hmEar(c,-0.46,-0.52, 0.165, 0.175,-0.18, F3, s?col.dark:'#dda49e');
  hmEar(c, 0.46,-0.52, 0.165, 0.175, 0.18, F3, s?col.dark:'#dda49e');
  /* 머리 */
  c.beginPath(); c.ellipse(0,-0.22, 0.58, 0.50, 0, 0, 6.2832);
  dollSoft(c, F1, F2, F3, 0.00, -0.26, 0.78);

  if(!s){
    /* 하얀 배 · 볼 */
    c.save();
    c.beginPath(); c.ellipse(0,0.56,0.64,0.52,0,0,6.2832); c.clip();
    oval(c, 0.00, 0.80, 0.40, 0.28, 0, W);
    c.restore();
    oval(c,-0.31, 0.06, 0.245, 0.190,-0.10, W);
    oval(c, 0.31, 0.06, 0.245, 0.190, 0.10, W);
    oval(c, 0.00, 0.12, 0.225, 0.165, 0,     W);
    /* 연한 황갈색 등줄 */
    c.save();
    c.beginPath(); c.ellipse(0,-0.22,0.58,0.50,0,0,6.2832); c.clip();
    c.globalAlpha = 0.26;
    c.beginPath();
    c.moveTo(-0.068,-0.72); c.lineTo(0.068,-0.72);
    c.quadraticCurveTo(0.052,-0.48, 0.034,-0.24);
    c.quadraticCurveTo(0.000,-0.16,-0.034,-0.24);
    c.quadraticCurveTo(-0.052,-0.48,-0.068,-0.72);
    c.closePath(); c.fillStyle = ST; c.fill();
    c.globalAlpha = 0.72;
    c.beginPath();
    c.moveTo(-0.034,-0.72); c.lineTo(0.034,-0.72);
    c.quadraticCurveTo(0.026,-0.48, 0.018,-0.26);
    c.quadraticCurveTo(0.000,-0.21,-0.018,-0.26);
    c.quadraticCurveTo(-0.026,-0.48,-0.034,-0.72);
    c.closePath(); c.fillStyle = ST; c.fill();
    c.restore();
  }
  /* 눈 — 새까만 눈 */
  hmEye(c,-0.250,-0.165, 0.112, 0.120, EY, '#0d0908');
  hmEye(c, 0.250,-0.165, 0.112, 0.120, EY, '#0d0908');
  /* 코·입·수염 */
  hmSnout(c, 0.150, s?col.dark:'#e0928c', s?col.dark:'#8a6244', 0.046);
  if(!s){
    hmWhiskers(c, 0.21, 0.78, 'rgba(140,100,60,.52)', 0.012);
    blushStd(c, col, 0.49, 0.09, 0.32);
  }
  /* 두 발 */
  hmPaw(c,-0.28, 0.99, 0.150, 0.085, 0.04, s?col.dark:PK);
  hmPaw(c, 0.28, 0.99, 0.150, 0.085,-0.04, s?col.dark:PK);
  /* 작은 푸딩 컵 — 카라멜 윗면이 보이게 */
  c.save();
  c.globalAlpha = s?1:0.30;
  c.beginPath(); c.ellipse(0, 0.80, 0.215, 0.165, 0, 0, 6.2832);
  c.fillStyle = s?col.dark:'#c9a06a'; c.fill();
  c.restore();
  c.beginPath();
  c.moveTo(-0.200, 0.63); c.lineTo(0.200, 0.63);
  c.lineTo(0.130, 0.93); c.quadraticCurveTo(0, 0.99,-0.130, 0.93);
  c.closePath(); c.fillStyle = s?col.dark:'#fdf2da'; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.75; c.fillStyle = '#ffffff';
    c.beginPath(); c.moveTo(-0.150,0.68); c.lineTo(-0.098,0.68); c.lineTo(-0.066,0.88); c.lineTo(-0.104,0.88); c.closePath(); c.fill();
    c.restore();
    c.save(); c.globalAlpha = 0.55; c.fillStyle = '#c98a3f';
    c.beginPath(); c.moveTo(0.196,0.71); c.quadraticCurveTo(0.176,0.86,0.140,0.912); c.lineTo(0.118,0.928); c.quadraticCurveTo(0.166,0.86,0.176,0.706); c.closePath(); c.fill();
    c.restore();
  }
  /* 캐러멜 윗면 */
  c.beginPath(); c.ellipse(0, 0.63, 0.204, 0.072, 0, 0, 6.2832);
  c.fillStyle = s?col.dark:'#bd7b33'; c.fill();
  if(!s){
    c.save(); c.globalAlpha = 0.6; c.fillStyle = '#e6ab5e';
    c.beginPath(); c.ellipse(-0.052, 0.610, 0.078, 0.032,-0.10, 0, 6.2832); c.fill();
    c.restore();
  }
  /* 컵을 든 앞발 */
  hmPaw(c,-0.225, 0.72, 0.108, 0.090, 0.34, s?col.dark:F2, s?null:'rgba(150,110,60,.40)');
  hmPaw(c, 0.225, 0.72, 0.108, 0.090,-0.34, s?col.dark:F2, s?null:'rgba(150,110,60,.40)');
  if(!s) hl(c,-0.26,-0.46, 0.15, 0.09,-0.5, 0.28);
};

