/* =========================================================
   art-kit.js — 봉제인형 드로잉 공용 키트
   좌표계: 인형 반지름 r = 1 기준. 가운데(0,0), 아래로 +y.
   drawDollAt()이 r배로 확대해 그립니다.
   ========================================================= */
var ART = {};

var SIL = { sil:true, top:'#6d5fa8', body:'#61539c', dark:'#4c407e',
            belly:'#6d5fa8', accent:'#6d5fa8', accent2:'#4c407e',
            eye:'#3d3468', blush:'#6d5fa8' };

/* ---------- 기본 도형 ---------- */
function hl(c, x, y, rx, ry, rot, a){
  c.save(); c.globalAlpha = (a === undefined ? 0.16 : a);
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832);
  c.fillStyle = '#fff'; c.fill(); c.restore();
}
function oval(c, x, y, rx, ry, rot, color){
  c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 6.2832);
  c.fillStyle = color; c.fill();
}
function eyeDot(c, x, y, rx, ry, color){
  oval(c, x, y, rx, ry, 0, color);
  c.beginPath(); c.ellipse(x - rx*0.34, y - ry*0.36, rx*0.34, ry*0.34, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.92)'; c.fill();
}
function blushStd(c, col, x, y, a){
  c.save(); c.globalAlpha = a === undefined ? 0.42 : a;
  oval(c, -(x || 0.50), (y || 0.14), 0.125, 0.070, 0, col.blush);
  oval(c,  (x || 0.50), (y || 0.14), 0.125, 0.070, 0, col.blush);
  c.restore();
}
function smile(c, y, w, color, lift){
  c.strokeStyle = color || '#4a2c1a';
  c.lineWidth = 0.045; c.lineCap = 'round';
  c.beginPath(); c.moveTo(-w, y);
  c.quadraticCurveTo(0, y + (lift === undefined ? 0.14 : lift), w, y);
  c.stroke();
}
/* 부드러운 구형 그라데이션 — 빛이 항상 도형 안에서 시작한다 */
function dollSoft(c, a, b, d2, cx, cy, sc){
  cx = cx || 0; cy = cy || 0; sc = sc || 1;
  var g = c.createRadialGradient(cx - 0.30*sc, cy - 0.34*sc, 0.01, cx, cy, sc);
  g.addColorStop(0, a); g.addColorStop(0.52, b); g.addColorStop(1, d2);
  c.fillStyle = g; c.fill();
}
/* 색 3단(빛/기본/그늘)으로 채우기 */
function soft(c, cols, cx, cy, sc){
  dollSoft(c, cols[0], cols[1], cols[2], cx, cy, sc);
}

/* ---------- 고양이·햄스터 키트 (기존 아트와 공유) ---------- */
function cfEar(c, x, y, w, h, rot, out, inner, tip, tipW){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath();
  c.moveTo(-w, h*0.34);
  c.quadraticCurveTo(-w*0.80, -h*0.46, 0, -h);
  c.quadraticCurveTo( w*0.80, -h*0.46, w, h*0.34);
  c.quadraticCurveTo( w*0.52, h*0.70, 0, h*0.66);
  c.quadraticCurveTo(-w*0.52, h*0.70, -w, h*0.34);
  c.closePath();
  c.fillStyle = out; c.fill();
  if(inner){
    c.beginPath();
    c.moveTo(-w*0.54, h*0.22);
    c.quadraticCurveTo(-w*0.38, -h*0.30, 0, -h*0.68);
    c.quadraticCurveTo( w*0.38, -h*0.30, w*0.54, h*0.22);
    c.quadraticCurveTo( 0, h*0.44, -w*0.54, h*0.22);
    c.closePath(); c.fillStyle = inner; c.fill();
  }
  if(tip){
    c.fillStyle = tip;
    c.beginPath();
    c.moveTo(-w*0.40, -h*0.74);
    c.quadraticCurveTo(-w*0.16, -h*0.98, 0, -h*1.06);
    c.quadraticCurveTo( w*0.16, -h*0.98, w*0.40, -h*0.74);
    c.quadraticCurveTo( 0, -h*0.88, -w*0.40, -h*0.74);
    c.closePath(); c.fill();
    c.beginPath(); c.moveTo(-w*0.20, -h*0.86);
    c.quadraticCurveTo(-w*0.22, -h*1.06, -w*0.12, -h*1.12);
    c.quadraticCurveTo(-w*0.04, -h*1.00, w*0.02, -h*0.90);
    c.closePath(); c.fill();
    c.beginPath(); c.moveTo( w*0.20, -h*0.86);
    c.quadraticCurveTo( w*0.22, -h*1.06, w*0.12, -h*1.12);
    c.quadraticCurveTo( w*0.04, -h*1.00, -w*0.02, -h*0.90);
    c.closePath(); c.fill();
  }
  c.restore();
}
function cfEye(c, x, y, rx, ry, rot, iris, irisShade, dark){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath(); c.ellipse(0, 0, rx*1.08, ry*1.10, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.60)'; c.fill();
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832);
  c.fillStyle = iris; c.fill();
  c.save();
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832); c.clip();
  c.globalAlpha = 0.22; c.fillStyle = irisShade;
  c.beginPath(); c.ellipse(0, ry*0.72, rx*1.14, ry*0.78, 0, 0, 6.2832); c.fill();
  c.restore();
  c.beginPath(); c.ellipse(0, 0, rx*0.23, ry*0.80, 0, 0, 6.2832);
  c.fillStyle = dark || '#1d1820'; c.fill();
  c.beginPath(); c.ellipse(-rx*0.36, -ry*0.40, rx*0.27, ry*0.27, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
  c.beginPath(); c.ellipse(rx*0.42, ry*0.44, rx*0.13, ry*0.13, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.70)'; c.fill();
  c.restore();
}
function cfWhiskers(c, y, reach, color, lw){
  c.save(); c.strokeStyle = color; c.lineWidth = lw || 0.018; c.lineCap = 'round';
  [-1,1].forEach(function(sg){
    c.beginPath(); c.moveTo(sg*0.18, y-0.02); c.quadraticCurveTo(sg*0.50, y-0.12, sg*reach, y-0.18); c.stroke();
    c.beginPath(); c.moveTo(sg*0.18, y+0.03); c.quadraticCurveTo(sg*0.52, y+0.05, sg*reach, y+0.07); c.stroke();
    c.beginPath(); c.moveTo(sg*0.18, y+0.07); c.quadraticCurveTo(sg*0.48, y+0.18, sg*reach*0.90, y+0.28); c.stroke();
  });
  c.restore();
}
function cfTongue(c, x, y, w, h, color, edge){
  c.beginPath();
  c.moveTo(x-w, y);
  c.quadraticCurveTo(x-w*0.92, y+h*1.50, x, y+h*1.58);
  c.quadraticCurveTo(x+w*0.92, y+h*1.50, x+w, y);
  c.quadraticCurveTo(x, y+h*0.36, x-w, y);
  c.closePath();
  c.fillStyle = color; c.fill();
  c.lineWidth = 0.016; c.strokeStyle = edge; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x, y+h*0.34); c.lineTo(x, y+h*0.86); c.stroke();
}
function cfNose(c, x, y, w, h, color){
  c.beginPath();
  c.moveTo(x-w, y);
  c.quadraticCurveTo(x, y-h*0.75, x+w, y);
  c.quadraticCurveTo(x+w*0.62, y+h*1.15, x, y+h*1.25);
  c.quadraticCurveTo(x-w*0.62, y+h*1.15, x-w, y);
  c.closePath(); c.fillStyle = color; c.fill();
}
function cfTuft(c, x, y, w, h, rot, color){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath();
  c.moveTo(-w, 0);
  c.quadraticCurveTo(-w*0.34, -h*0.92, 0, -h);
  c.quadraticCurveTo( w*0.34, -h*0.92, w, 0);
  c.quadraticCurveTo( 0, h*0.44, -w, 0);
  c.closePath(); c.fillStyle = color; c.fill();
  c.restore();
}

/* =========================================================
   새 오리지널 인형용 키트
   ========================================================= */

/* 털 가장자리 — 실루엣을 따라 보송보송한 뾰족이를 붙인다 */
function furEdge(c, cx, cy, rx, ry, col, n, seed, len){
  n = n || 14; len = len || 0.09;
  for(var i=0;i<n;i++){
    var a = (i/n)*6.2832 + (seed || 0);
    var x = cx + Math.cos(a)*rx*0.94;
    var y = cy + Math.sin(a)*ry*0.94;
    cfTuft(c, x, y, len*0.55, len, a + 1.5708, col);
  }
}

/* 둥근 머리 — 그라데이션 + 선택적 털 뭉치 */
function headBall(c, x, y, rx, ry, cols, fuzz){
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  soft(c, cols, x, y, Math.max(rx, ry)*1.30);
  if(fuzz){
    var n = fuzz.n || 12, col = fuzz.col || cols[1], sd = fuzz.seed || 0;
    for(var i=0;i<n;i++){
      var a = Math.PI*0.95 + (i/(n-1))*Math.PI*1.10;
      var px = x + Math.cos(a)*rx*0.92, py = y + Math.sin(a)*ry*0.88;
      cfTuft(c, px, py, (fuzz.len||0.10)*0.5, fuzz.len||0.10, a + 1.5708, col);
    }
  }
  /* 접지 그늘 + 윗광 */
  c.save(); c.globalAlpha = 0.16; c.fillStyle = cols[2];
  c.beginPath(); c.ellipse(x, y + ry*0.62, rx*0.80, ry*0.30, 0, 0, 6.2832); c.fill(); c.restore();
  hl(c, x - rx*0.30, y - ry*0.42, rx*0.34, ry*0.20, -0.45, 0.22);
}

/* 몸통 실루엣 */
function bodyShape(c, kind, cols, ox, oy, sc){
  c.beginPath();
  if(kind === 'round'){
    c.ellipse(ox, oy, 0.62, 0.72, 0, 0, 6.2832);
  } else if(kind === 'pear'){
    c.moveTo(ox-0.40, oy-0.52);
    c.bezierCurveTo(ox-0.76, oy-0.20, ox-0.80, oy+0.52, ox-0.40, oy+0.66);
    c.bezierCurveTo(ox-0.12, oy+0.78, ox+0.12, oy+0.78, ox+0.40, oy+0.66);
    c.bezierCurveTo(ox+0.80, oy+0.52, ox+0.76, oy-0.20, ox+0.40, oy-0.52);
    c.bezierCurveTo(ox+0.20, oy-0.70, ox-0.20, oy-0.70, ox-0.40, oy-0.52);
  } else if(kind === 'bean'){
    c.ellipse(ox, oy, 0.66, 0.62, -0.06, 0, 6.2832);
  } else if(kind === 'lying'){
    c.ellipse(ox, oy, 0.80, 0.46, 0, 0, 6.2832);
  } else if(kind === 'pot'){
    c.moveTo(ox-0.52, oy-0.18); c.quadraticCurveTo(ox-0.60, oy+0.54, ox-0.38, oy+0.66);
    c.lineTo(ox+0.38, oy+0.66); c.quadraticCurveTo(ox+0.60, oy+0.54, ox+0.52, oy-0.18);
    c.closePath();
  } else if(kind === 'tall'){
    c.moveTo(ox-0.44, oy-0.60); c.quadraticCurveTo(ox-0.52, oy+0.60, ox-0.30, oy+0.68);
    c.lineTo(ox+0.30, oy+0.68); c.quadraticCurveTo(ox+0.52, oy+0.60, ox+0.44, oy-0.60);
    c.quadraticCurveTo(ox, oy-0.74, ox-0.44, oy-0.60);
  } else if(kind === 'triangle'){
    c.moveTo(ox, oy-0.70); c.lineTo(ox+0.74, oy+0.50);
    c.quadraticCurveTo(ox, oy+0.78, ox-0.74, oy+0.50);
    c.closePath();
  } else {
    c.ellipse(ox, oy, 0.60, 0.68, 0, 0, 6.2832);
  }
  c.closePath();
  soft(c, cols, ox, oy, Math.max(0.86, sc || 1));
}

/* 배·가슴 크림색 패치 */
function bellyPatch(c, x, y, rx, ry, col, a){
  c.save(); c.globalAlpha = a === undefined ? 1 : a;
  var g = c.createRadialGradient(x, y - ry*0.2, ry*0.1, x, y, Math.max(rx, ry)*1.1);
  g.addColorStop(0, col); g.addColorStop(0.75, col);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fill();
  c.restore();
}

/* 부드러운 팔·다리 (둥근 캡슐) */
function limb(c, x1, y1, x2, y2, w, mids, hi){
  c.save();
  c.lineCap = 'round'; c.lineWidth = w * 2;
  c.strokeStyle = mids[1];
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
  c.globalAlpha = 0.55; c.lineWidth = w * 1.05;
  c.strokeStyle = mids[0];
  c.beginPath(); c.moveTo(x1 - w*0.18, y1 - w*0.18); c.lineTo(x2 - w*0.18, y2 - w*0.18); c.stroke();
  if(hi){ c.globalAlpha = 0.35; c.lineWidth = w*0.5; c.strokeStyle = '#fff';
    c.beginPath(); c.moveTo(x1 - w*0.34, y1 - w*0.34); c.lineTo(x2 - w*0.34, y2 - w*0.34); c.stroke(); }
  c.restore();
}

/* 둥근 발/앞발 */
function paw(c, x, y, rx, ry, rot, cols, toes){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 6.2832);
  soft(c, cols, 0, 0, Math.max(rx, ry)*1.4);
  if(toes && !cols.sil){
    c.save(); c.globalAlpha = 0.30; c.strokeStyle = cols[2]; c.lineWidth = 0.016;
    c.beginPath(); c.ellipse(0, -ry*0.05, rx*0.55, ry*0.55, 0, 0.2, Math.PI-0.2); c.stroke();
    c.restore();
  }
  c.restore();
}

/* 코·입 */
function nose(c, x, y, w, h, col){
  c.beginPath();
  c.moveTo(x - w, y);
  c.quadraticCurveTo(x, y - h*1.1, x + w, y);
  c.quadraticCurveTo(x + w*0.55, y + h*0.95, x, y + h*1.05);
  c.quadraticCurveTo(x - w*0.55, y + h*0.95, x - w, y);
  c.closePath(); c.fillStyle = col; c.fill();
}
function mouthW(c, x, y, w, col){
  c.save(); c.strokeStyle = col || 'rgba(70,40,46,.75)'; c.lineWidth = 0.026; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - w, y); c.quadraticCurveTo(x - w*0.5, y + w*0.72, x, y);
  c.quadraticCurveTo(x + w*0.5, y + w*0.72, x + w, y);
  c.stroke(); c.restore();
}
function mouthOpen(c, x, y, rx, ry, inside, tongue){
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  c.fillStyle = inside || '#8a4650'; c.fill();
  if(tongue){ oval(c, x, y + ry*0.55, rx*0.55, ry*0.42, 0, tongue); }
  c.save(); c.globalAlpha = 0.25; c.fillStyle = '#fff';
  c.beginPath(); c.ellipse(x, y - ry*0.35, rx*0.45, ry*0.22, 0, 0, 6.2832); c.fill(); c.restore();
}

/* 눈 */
function eyeBead(c, x, y, rx, ry, col, opt){
  opt = opt || {};
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  c.fillStyle = col || '#2a2028'; c.fill();
  if(!opt.plain){
    c.beginPath(); c.ellipse(x - rx*0.30, y - ry*0.34, rx*0.34, ry*0.30, 0, 0, 6.2832);
    c.fillStyle = 'rgba(255,255,255,.95)'; c.fill();
    c.beginPath(); c.ellipse(x + rx*0.34, y + ry*0.36, rx*0.16, ry*0.14, 0, 0, 6.2832);
    c.fillStyle = 'rgba(255,255,255,.72)'; c.fill();
    if(opt.iris){ c.beginPath(); c.ellipse(x, y + ry*0.30, rx*0.52, ry*0.36, 0, 0, 6.2832);
      c.fillStyle = opt.iris; c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1; }
  }
}
function eyeSpark(c, x, y, rx, ry, iris, shade, dark){
  c.beginPath(); c.ellipse(x, y, rx*1.10, ry*1.12, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.72)'; c.fill();
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.fillStyle = iris; c.fill();
  c.save(); c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832); c.clip();
  c.globalAlpha = 0.24; c.fillStyle = shade || iris;
  c.beginPath(); c.ellipse(x, y + ry*0.75, rx*1.1, ry*0.7, 0, 0, 6.2832); c.fill(); c.restore();
  c.beginPath(); c.ellipse(x, y + ry*0.06, rx*0.30, ry*0.62, 0, 0, 6.2832);
  c.fillStyle = dark || '#241c28'; c.fill();
  c.beginPath(); c.ellipse(x - rx*0.34, y - ry*0.38, rx*0.30, ry*0.26, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.96)'; c.fill();
  c.beginPath(); c.ellipse(x + rx*0.36, y + ry*0.42, rx*0.14, ry*0.12, 0, 0, 6.2832);
  c.fillStyle = 'rgba(255,255,255,.75)'; c.fill();
}
function eyeHappy(c, x, y, w, col, lw){
  c.save(); c.strokeStyle = col || '#3a2a2e'; c.lineWidth = lw || 0.042; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - w, y + w*0.36); c.quadraticCurveTo(x, y - w*0.72, x + w, y + w*0.36);
  c.stroke(); c.restore();
}
function eyeClosed(c, x, y, w, col, lw){
  c.save(); c.strokeStyle = col || '#3a2a2e'; c.lineWidth = lw || 0.040; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - w, y - w*0.10); c.quadraticCurveTo(x, y + w*0.72, x + w, y - w*0.10);
  c.stroke(); c.restore();
}
function eyeSleepy(c, x, y, rx, ry, col){
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 6.2832);
  c.fillStyle = col || '#2a2028'; c.fill();
  c.save(); c.fillStyle = '#f7f2ee';
  c.beginPath(); c.ellipse(x, y - ry*0.62, rx*1.06, ry*0.62, 0, 0, 6.2832); c.fill(); c.restore();
  c.save(); c.strokeStyle = 'rgba(40,30,30,.7)'; c.lineWidth = 0.022; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - rx, y - ry*0.5); c.quadraticCurveTo(x, y - ry*0.9, x + rx, y - ry*0.5); c.stroke();
  c.restore();
}
function eyeStar(c, x, y, r, col){
  star(c, x, y, r, col, 0);
  c.beginPath(); c.arc(x, y, r*0.26, 0, 6.2832);
  c.fillStyle = '#fff'; c.fill();
}

/* 장식 */
function star(c, x, y, r, col, rot){
  c.save(); c.translate(x, y); c.rotate(rot || 0); c.beginPath();
  for(var i=0;i<10;i++){
    var a = -Math.PI/2 + i*Math.PI/5;
    var rr = i % 2 ? r*0.44 : r;
    if(i === 0) c.moveTo(Math.cos(a)*rr, Math.sin(a)*rr);
    else c.lineTo(Math.cos(a)*rr, Math.sin(a)*rr);
  }
  c.closePath(); c.fillStyle = col; c.fill(); c.restore();
}
function heart(c, x, y, s, col){
  c.save(); c.translate(x, y); c.beginPath();
  c.moveTo(0, s*0.72);
  c.bezierCurveTo(-s*1.30, -s*0.10, -s*0.62, -s*1.06, 0, -s*0.42);
  c.bezierCurveTo(s*0.62, -s*1.06, s*1.30, -s*0.10, 0, s*0.72);
  c.closePath(); c.fillStyle = col; c.fill(); c.restore();
}
function sparkle(c, x, y, s, col){
  c.save(); c.fillStyle = col || '#fff';
  c.beginPath();
  c.moveTo(x, y - s); c.quadraticCurveTo(x + s*0.20, y - s*0.20, x + s, y);
  c.quadraticCurveTo(x + s*0.20, y + s*0.20, x, y + s);
  c.quadraticCurveTo(x - s*0.20, y + s*0.20, x - s, y);
  c.quadraticCurveTo(x - s*0.20, y - s*0.20, x, y - s);
  c.closePath(); c.fill(); c.restore();
}
function clover(c, x, y, r, col, col2){
  for(var i=0;i<4;i++){
    var a = i*Math.PI/2 - Math.PI/2;
    c.beginPath();
    c.ellipse(x + Math.cos(a)*r*0.62, y + Math.sin(a)*r*0.62, r*0.56, r*0.44, a, 0, 6.2832);
    c.fillStyle = col; c.fill();
    c.save(); c.globalAlpha = 0.5; c.beginPath();
    c.ellipse(x + Math.cos(a)*r*0.52, y + Math.sin(a)*r*0.50, r*0.30, r*0.20, a, 0, 6.2832);
    c.fillStyle = col2 || '#e8ffd0'; c.fill(); c.restore();
  }
}
function flower(c, x, y, r, petal, center){
  for(var i=0;i<5;i++){
    var a = i*Math.PI*0.4 - Math.PI/2;
    c.beginPath(); c.ellipse(x + Math.cos(a)*r*0.60, y + Math.sin(a)*r*0.60, r*0.46, r*0.34, a, 0, 6.2832);
    c.fillStyle = petal; c.fill();
  }
  c.beginPath(); c.arc(x, y, r*0.34, 0, 6.2832); c.fillStyle = center || '#ffd23f'; c.fill();
}
function leaf(c, x, y, w, h, rot, col){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  c.beginPath(); c.moveTo(0, 0);
  c.quadraticCurveTo(-w, -h*0.55, 0, -h);
  c.quadraticCurveTo(w, -h*0.55, 0, 0);
  c.closePath(); c.fillStyle = col; c.fill();
  c.save(); c.globalAlpha = 0.35; c.strokeStyle = '#fff'; c.lineWidth = 0.012;
  c.beginPath(); c.moveTo(0, -h*0.08); c.lineTo(0, -h*0.82); c.stroke(); c.restore();
  c.restore();
}
/* 꿰맨 실밥 — 봉제 인형의 바느질선 */
function stitch(c, x1, y1, x2, y2, col, dash, lw){
  c.save(); c.strokeStyle = col || 'rgba(80,50,40,.30)';
  c.lineWidth = lw || 0.014; c.lineCap = 'round';
  if(dash !== false) c.setLineDash([0.035, 0.030]);
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.restore();
}
function stitchArc(c, x, y, rx, ry, col){
  c.save(); c.strokeStyle = col || 'rgba(80,50,40,.28)'; c.lineWidth = 0.014;
  c.setLineDash([0.035, 0.032]); c.lineCap = 'round';
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0.25, Math.PI - 0.25); c.stroke(); c.restore();
}

/* 날개 — 두 갈래 꽃잎/나비 날개 */
function wing(c, x, y, s, col1, col2, rot, plain){
  c.save(); c.translate(x, y); c.rotate(rot || 0);
  if((rot || 0) < 0) c.scale(-1, 1);
  var g = c.createLinearGradient(0, 0, -s*1.2, s*0.6);
  g.addColorStop(0, col1); g.addColorStop(1, col2);
  c.fillStyle = g;
  c.strokeStyle = plain ? col2 : 'rgba(255,255,255,.62)';
  c.lineWidth = Math.max(0.012, s*0.030);
  /* 위 날개 */
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-s*0.26, -s*1.00, -s*1.22, -s*1.12, -s*1.16, -s*0.30);
  c.bezierCurveTo(-s*1.10, s*0.02, -s*0.52, s*0.10, 0, 0);
  c.closePath(); c.fill(); c.stroke();
  /* 아래 날개 */
  c.beginPath();
  c.moveTo(0, 0);
  c.bezierCurveTo(-s*0.60, s*0.20, -s*0.80, s*0.84, -s*0.28, s*0.90);
  c.bezierCurveTo(-s*0.02, s*0.92, -s*0.02, s*0.40, 0, 0);
  c.closePath(); c.fill(); c.stroke();
  if(!plain){
    c.globalAlpha = 0.32; c.fillStyle = '#ffffff';
    c.beginPath(); c.ellipse(-s*0.70, -s*0.62, s*0.16, s*0.07, -0.6, 0, 6.2832); c.fill();
  }
  c.restore();
}
