/* =========================================================
   physics.js — 인형뽑기 물리 엔진
   · 등급별 난이도(GRAB_BASE: 노멀·보통·레어·시크릿) 확률
   · 무게중심·그립 기반 CLUTCH(끌고 가다 놓침) 연출
   · 출구통 턱(wallH) 가드 — 턱을 넘어 들어온 인형만 획득
   ========================================================= */
(function(){
  'use strict';

  var PHYS = { G: 2400, REST_FLOOR: 0.58, REST_DOLL: 0.62, ITER: 3, SUB: 2 };

  /* 접촉 안정화
     slop    — 이 정도 파고듦은 그냥 둔다(두 인형이 계속 서로 밀어내지 않게)
     correct — 넘은 파고듦을 미는 비율. 1이면 매 프레임 위치를 뒤집어 떨린다
     restCut — 이보다 느린 접촉은 반발 없이 붙여 둔다(미세 튕김 제거) */
  var CONTACT = { slop: 0.35, correct: 0.62, restCut: 18, wakeSpeed: 90 };

  var GRAB_BASE = { easy:0.115, mid:0.095, hard:0.068, secret:0.048 };

  var CLUTCH = {
    slipNear: 0.17, slipFar: 0.34, slipJitter: 0.07,
    slipMin: 0.13, minCarryPx: 22,
    stressHold: 0.78,
    momentum: 0.36,
    throwBase: 24, throwDist: 20
  };

  function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t){ return a + (b - a) * t; }
  function rnd(a, b){ return a + Math.random() * (b - a); }
  function uid(){ return Math.random().toString(36).slice(2, 10); }

  var carryGrade = {easy:0.80, mid:1, hard:1.35, secret:1.65};
  function carryLoad(def){
    return (carryGrade[def.grade] || 1) * clamp(1 + (def.weight-1)*0.35 + (0.75-def.grip)*0.5, 0.85, 1.2);
  }

  function grabChance(def, off){
    var base = GRAB_BASE[def.grade] || 0.06;
    return clamp(base - off * 1.30, 0.003, 0.25);
  }

  function World(){
    this.geo = {
      W: 320, H: 420, railY: 40, floorY: 380, baseR: 26, pitL: 80, pitR: 300,
      chute: { x0: 6, x1: 62, yTop: 300, yBot: 380, wallH: 60, wallTop: 320 },
      padX: 6, prongLen: 38, maxDropY: 300
    };
    this.pit = [];
    this.dropping = [];
    this.flung = [];
    this.simQuiet = false;
  }

  World.prototype.resize = function(W, H){
    var oW = this.geo.W, oH = this.geo.H;
    this.geo.W = Math.max(220, W); this.geo.H = Math.max(220, H);
    this.computeGeo();
    if(this.pit.length){
      for(var i=0;i<this.pit.length;i++){
        var b = this.pit[i];
        b.r = this.bodyR(b.def);
        this.wake(b);
        b.x = clamp(b.x / oW * this.geo.W, this.geo.pitL + b.r*0.5, this.geo.pitR - b.r*0.5);
        b.y = clamp(b.y / oH * this.geo.H, this.geo.railY + 20, this.geo.floorY - b.r*0.5);
      }
      this.settle(30);
    }
  };

  World.prototype.computeGeo = function(){
    var W = this.geo.W, H = this.geo.H;
    var padX = clamp(W*0.02, 5, 14);
    var wChute = Math.max(W*0.175, 48);
    var floorY = H - clamp(H*0.07, 12, 34);
    var railY = clamp(H*0.10, 24, 60);
    var chuteTop = floorY - clamp(H*0.24, 84, 132);
    this.geo.padX = padX;
    this.geo.railY = railY;
    this.geo.floorY = floorY;
    this.geo.chute = { x0: padX + 4, x1: padX + 4 + wChute, yTop: chuteTop, yBot: floorY };
    this.geo.pitL = this.geo.chute.x1;
    this.geo.pitR = W - padX;
    this.geo.baseR = Math.max(15, Math.min(W*0.096, H*0.12, (this.geo.pitR - this.geo.pitL)/4.7));
    var chuteH = this.geo.chute.yBot - this.geo.chute.yTop;
    /* 출구통 오른쪽 칸막이 — 인형 지름 2개 높이의 단단한 유리벽.
       바닥을 굴러온 인형은 여기 막히고, 집게가 턱 위까지 들어 올려
       통 위에서 떨어뜨린 인형만 획득된다. */
    var wallH = clamp(this.geo.baseR*4.10, 52, Math.max(52, chuteH*1.15));
    this.geo.chute.wallH = wallH;
    this.geo.chute.wallTop = this.geo.chute.yBot - wallH;
    /* 턱 윗모서리를 둥글게 — 인형이 모서리에 걸쳐도 튕겨 나가지 않고 흘러내린다 */
    this.geo.chute.lipR = clamp(this.geo.baseR*0.10, 2, 4.5);
    this.geo.prongLen = this.geo.baseR*1.55;
    this.geo.maxDropY = floorY - this.geo.baseR*2.45;
  };

  World.prototype.bodyR = function(def){ return this.geo.baseR * (def ? def.size : 1); };

  World.prototype.newBody = function(def){
    return { uid: uid(), id: def.id, def: def, x: 0, y: 0, vx: 0, vy: 0,
             ang: rnd(-0.25, 0.25), av: rnd(-1, 1), r: this.bodyR(def),
             held: false, asleep: false, rest: 0, touched: false, inChute: false,
             chuteOverWall: false, camT: 0 };
  };

  /* 3겹으로 인형을 깐다 — 깊은 곳일수록 레어가 잘 나온다 */
  World.prototype.makePit = function(pickType, target){
    this.pit = [];
    var n = target || 12;
    var order = [];
    for(var i=0;i<n;i++) order.push(pickType(1 - (n-1-i)/n, i < 2*Math.ceil(n/3)));
    var per = Math.ceil(n/3), idx = 0;
    for(var layer=0; layer<3 && idx<n; layer++){
      var cnt = Math.min(per, n-idx);
      var lr = this.geo.baseR*1.02;
      var left = this.geo.pitL + lr*1.25;
      var right = this.geo.pitR - lr*1.25;
      var stepx = cnt>1 ? (right-left)/(cnt-1) : 0;
      for(var q=0; q<cnt; q++){
        var def = order[idx];
        var b = this.newBody(def);
        var rr = b.r;
        b.x = left + q*stepx + (layer%2 ? stepx*0.25 : 0) + rnd(-4,4);
        b.x = clamp(b.x, this.geo.pitL + rr*1.30, this.geo.pitR - rr*0.75);
        b.y = this.geo.floorY - rr*0.96 - layer*rr*2.9;
        this.pit.push(b); idx++;
      }
    }
    this.settle(120);
    // Settling can push a deep doll upwards. Exchange occupants of settled slots.
    var byHeight = this.pit.slice().sort(function(a,b){ return a.y - b.y; });
    var topCount = Math.max(1, n - 2*per);
    var lower = byHeight.slice(topCount).filter(function(b){ return b.def.grade !== 'secret'; });
    byHeight.slice(0,topCount).forEach(function(b){
      if(b.def.grade !== 'secret' || !lower.length) return;
      var other = lower.pop();
      var x = b.x, y = b.y;
      b.x = other.x; b.y = Math.min(other.y, this.geo.floorY - b.r);
      other.x = x; other.y = y;
    }, this);
  };

  World.prototype.newBodyAt = function(def, x, y){
    var b = this.newBody(def);
    b.x = x; b.y = y;
    return b;
  };

  World.prototype.wake = function(b){ if(b){ b.asleep = false; b.rest = 0; b.hx = b.x; b.hy = b.y; b.hT = 0; } };

  World.prototype.physStep = function(h){
    var i, b, g = this.geo, self = this;
    for(i=0;i<this.pit.length;i++){
      b = this.pit[i];
      if(b.held || b.asleep) continue;
      b.vy += PHYS.G*h;
      b.x += b.vx*h; b.y += b.vy*h;
      b.av = clamp(b.av, -11, 11);
      b.ang += b.av*h;
      if(b.ang > 1.05){ b.ang = 1.05; if(b.av > 0) b.av *= -0.42; }
      if(b.ang < -1.05){ b.ang = -1.05; if(b.av < 0) b.av *= -0.42; }
      b.vx *= 0.9994; b.vy *= 0.999; b.av *= 0.9975;
      /* 아주 느린 움직임은 0으로 — 겹쳐 쌓인 더미에 미세 진동이 남지 않게 */
      if(Math.abs(b.vx) < 3.5) b.vx = 0;
      if(Math.abs(b.av) < 0.22) b.av = 0;
      if(b.camT > 0) b.camT -= h;
    }
    for(var it=0; it<PHYS.ITER; it++){
      for(i=0;i<this.pit.length;i++){
        var a = this.pit[i];
        if(a.held) continue;
        for(var j=i+1;j<this.pit.length;j++){
          var c2 = this.pit[j];
          if(c2.held) continue;
          if(a.asleep && c2.asleep) continue;
          this.collide(a, c2);
        }
      }
      for(i=0;i<this.pit.length;i++){ if(!this.pit[i].held) this.bound(this.pit[i]); }
    }
    /* 잠들기 — 속도만 보면 쌓인 더미의 미세한 미끄러짐 때문에 영원히 깨어 있다.
       접촉 중이면 남은 속도를 빨리 가라앉히고, 실제로 움직인 거리로 잠들지를 정한다. */
    for(i=0;i<this.pit.length;i++){
      b = this.pit[i];
      if(b.held){ b.rest = 0; continue; }
      if(b.asleep) continue;
      var supported = (b.y > g.floorY - b.r*1.5);
      if(!supported){
        for(var q=0;q<this.pit.length && !supported;q++){
          var o = this.pit[q];
          if(o === b) continue;
          if(Math.hypot(o.x-b.x, o.y-b.y) < (b.r+o.r)*1.06) supported = true;
        }
      }
      var sp = Math.abs(b.vx) + Math.abs(b.vy) + Math.abs(b.av)*b.r*0.5;
      if(supported){
        /* 접촉 중인 인형은 남은 회전·미세 속도를 빨리 가라앉힌다.
           회전까지 막지 않으면 한 마리가 제자리에서 계속 꺼불꺼불 돌면서
           이웃을 계속 깨우고 더미가 영영 잠들지 못한다. */
        b.av *= 0.90;
        if(sp < 60){ b.vx *= 0.86; b.vy *= 0.86; }
      }
      /* 0.45초 동안 0.6px 넘게 움직이지 않으면 잠든 것으로 본다.
         미세하게 떨리는 더미는 매 스텝 속도가 남아 있어도 실제로는 멈춰 있으므로,
         속도가 아니라 '실제로 움직인 거리'로 판단해야 곧바로 잠든다. */
      if(b.hx === undefined){ b.hx = b.x; b.hy = b.y; b.hT = 0; }
      var drift = Math.hypot(b.x - b.hx, b.y - b.hy);
      /* 0.45초 동안 1px 남짓(눈에 보이지 않는 폭) 넘게 움직이지 않았으면 잠든다.
         중력·접촉이 한 스텝씩 만드는 0.2~0.8px 왕복은 떨림이 아니라 정지 상태다. */
      var still = Math.max(1.2, b.r*0.02);
      if(!supported || drift > still || sp > 140){
        b.hx = b.x; b.hy = b.y; b.hT = 0; b.rest = 0; b.asleep = false;
      } else {
        b.hT += h; b.rest = b.hT;
        if(b.hT > 0.45){ b.asleep = true; b.vx = 0; b.vy = 0; b.av = 0; }
      }
    }
  };

  // 회전한 타원 실루엣을 접촉 방향으로 투영한다. 기본 인형은 기존 원형이다.
  function extent(body, nx, ny){
    var axes = body.def.collisionAxes;
    if(!axes) return body.r;
    var c = Math.cos(body.ang), s = Math.sin(body.ang);
    return body.r * Math.hypot(axes[0]*(nx*c + ny*s), axes[1]*(ny*c - nx*s));
  }

  World.prototype.collide = function(a, b){
    var dx = b.x - a.x, dy = b.y - a.y;
    var d2 = dx*dx + dy*dy;
    var minD = (a.r + b.r) * 0.94;
    var shaped = a.def.collisionAxes || b.def.collisionAxes;
    if(d2 < 0.0001 || (!shaped && d2 > minD*minD)) return;
    var d = Math.sqrt(d2), nx = dx/d, ny = dy/d;
    if(shaped){
      minD = (extent(a,nx,ny) + extent(b,nx,ny)) * 0.94;
      if(d >= minD) return;
    }
    var pen = minD - d;
    var wa = a.asleep ? 3.0 : 1, wb = b.asleep ? 3.0 : 1;
    var ma = a.r*a.r*wa, mb = b.r*b.r*wb, tot = ma+mb;
    /* 슬롭을 넘은 만큼만, 완만한 비율로 밀어 낸다 — 위치가 매 프레임 뒤집히지 않는다 */
    var corr = pen > CONTACT.slop ? (pen - CONTACT.slop) * CONTACT.correct : 0;
    if(corr > 0){
      a.x -= nx*corr*(mb/tot); a.y -= ny*corr*(mb/tot);
      b.x += nx*corr*(ma/tot); b.y += ny*corr*(ma/tot);
      /* 자고 있는 인형이 밀려 움직이면 깨워서 다시 정착시킨다 */
      if(corr > 0.8 && (a.asleep || b.asleep)){ this.wake(a); this.wake(b); }
    }
    var rvx = b.vx-a.vx, rvy = b.vy-a.vy;
    var vn = rvx*nx + rvy*ny;
    if(vn < 0){
      var e = vn < -CONTACT.restCut ? PHYS.REST_DOLL : 0;   /* 느린 접촉은 튕기지 않는다 */
      var jimp = -(1+e)*vn/(1/ma + 1/mb);
      a.vx -= jimp*nx/ma; a.vy -= jimp*ny/ma;
      b.vx += jimp*nx/mb; b.vy += jimp*ny/mb;
      var tx = -ny, ty = nx;
      var vt = rvx*tx + rvy*ty;
      var jt = -vt*0.11/(1/ma + 1/mb);
      a.vx -= jt*tx/ma; a.vy -= jt*ty/ma;
      b.vx += jt*tx/mb; b.vy += jt*ty/mb;
      a.av -= jt*1.8/(ma*a.r); a.av = clamp(a.av, -11, 11);
      b.av += jt*1.8/(mb*b.r); b.av = clamp(b.av, -11, 11);
      /* 곡면 캠버 — 봉우리에 '떨어지면' 옆으로 굴러 떨어진다.
         썩인 더미 속에서도 계속 발동해 미세 진동을 만들었으므로
         실제로 떨어진 세기(-120 이상)일 때만 일으긴다. */
      if(vn < -120){
        var mv = null, ovr = null;
        if(ny > 0.40 && Math.abs(nx) < 0.72){ mv = a; ovr = b; }
        else if(ny < -0.40 && Math.abs(nx) < 0.72){ mv = b; ovr = a; }
        if(mv && !mv.held && !(mv.camT > 0)){
          mv.camT = 0.14;
          var central = 1 - Math.abs(nx)/0.72;
          var sd = Math.sign(mv.vx);
          if(Math.abs(mv.vx) < 30){
            sd = (mv.x < (this.geo.pitL+this.geo.pitR)/2) ? -1 : 1;
            if(Math.random() < 0.35) sd = -sd;
          }
          var kick = Math.min(150, -vn*0.16) * (0.35 + 0.65*central);
          mv.vx += sd*kick; mv.av += sd*kick/mv.r*0.55;
          mv.av = clamp(mv.av, -11, 11);
          if(!ovr.held){ ovr.vx -= sd*kick*0.16; if(kick > 90){ this.wake(ovr); ovr.touched = true; } }
        }
      }
      if(vn < -60 && !this.simQuiet){ a.touched = true; b.touched = true; }
      /* 깨우는 건 실제로 부딪혔을 때만.
         한 스텝마다 중력이 더하는 속도(약 20px/s)보다 큰 문턱을 써야
         가만히 쌓인 더미가 매 스텝 깨어나지 않고 잠들 수 있다. */
      if(vn < -CONTACT.wakeSpeed || pen > Math.max(10, Math.min(a.r, b.r)*0.45)){ this.wake(a); this.wake(b); }
    }
  };

  World.prototype.bound = function(b){
    var ch = this.geo.chute, g = this.geo;
    /* 잠든 인형도 경계 보정은 받아야 한다. 깨어 있는 이웃이 밀어 넣은 인형이
       바닥·벽 속에 반쯤 박힌 채 굳어 버리면 그 자리에서 계속 떨린다.
       (속도 처리는 아래에서 모두 0인 잠든 인형에게는 자연히 무효다) */
    var rx = extent(b,1,0), ry = extent(b,0,1);
    if(b.x + rx*0.90 > g.pitR){ b.x = g.pitR - rx*0.90; if(b.vx > 0) b.vx = -b.vx*0.42; }
    if(b.y - ry*0.9 < g.railY + 6){ b.y = g.railY + 6 + ry*0.9; if(b.vy < 0) b.vy = -b.vy*0.30; }
    /* 출구통 턱 — 윗모서리를 둥글린 세로 칸막이.
       통 바깥(인형이 있는 쪽)에서는 벽면·모서리에서 가장 가까운 점으로 부드럽게 밀어 내고,
       통 안쪽은 예전 그대로 두어 턱을 넘어 들어온 인형의 획득 판정을 그대로 살린다. */
    if(!b.inChute){
      var lipR = ch.lipR || 0;
      if(b.x >= ch.x1){
        var fx = ch.x1 + lipR;                       /* 벽면(캡 중심) x */
        var cy = clamp(b.y, ch.wallTop, ch.yBot);    /* 벽에서 가장 가까운 점의 y */
        var wdx = b.x - fx, wdy = b.y - cy;
        var wd = Math.hypot(wdx, wdy);
        var reach = rx*0.90 + lipR;
        if(wd < reach){
          if(wd < 0.001){ wdx = 1; wdy = 0; wd = 1; }
          var wnx = wdx/wd, wny = wdy/wd;
          if(wny < 0 && Math.abs(wnx) < 0.35){
            /* 턱 위에 얹힌 인형은 통 안이 아니라 바깥(오른쪽)으로 흘러내린다 */
            wnx = 0.35; var wl = Math.hypot(wnx, wny); wnx /= wl; wny /= wl;
          }
          if(wnx < 0){
            /* 벽 두께 안으로 파고든 인형은 오른쪽으로 민다 — 한 프레임에 통째로 튀지 않게 조금씩 */
            b.x += Math.min(reach - wd, 3);
            if(b.vx < 0) b.vx = -b.vx*0.38;
          } else {
            b.x += wnx*(reach - wd); b.y += wny*(reach - wd);
            var wvn = b.vx*wnx + b.vy*wny;
            if(wvn < 0){
              var we = wvn < -40 ? 0.28 : 0;          /* 세게 부딪을 때만 살짝 튕긴다 */
              b.vx -= wnx*wvn*(1 + we); b.vy -= wny*wvn*(1 + we);
            }
          }
        }
      } else if(b.y > ch.wallTop){
        /* 턱 아래인데 통 안쪽으로 들어간 인형 — 오른쪽으로 되돌린다(안전망) */
        b.x = ch.x1 + rx*0.90 + lipR;
        if(b.vx < 0) b.vx = -b.vx*0.38;
      } else if(b.x < ch.x1 - b.r*0.05){
        /* 턱 위를 넘어 통 입구로 넘어간 인형 — 높이와 상관없이 통 안으로 본다.
           (예전에는 높이 조건이 있어서, 통 입구 위에서 튀는 인형이 통에도 못 들어가고
           바닥 밖으로 튕겨 나가기를 반복하는 경우가 있었다) */
        b.inChute = true;
        b.chuteOverWall = true;
        return;
      }
    }
    var fy = g.floorY - ry*0.93;
    if(b.y > fy){
      b.y = fy;
      if(b.vy > 0){
        b.vy = -b.vy*PHYS.REST_FLOOR;
        if(Math.abs(b.vy) < 26) b.vy = 0;
        b.vx *= 0.94;
        b.av = lerp(b.av, b.vx/(b.r), 0.38);
      }
    }
    if(b.y > g.floorY + 40){ b.y = g.floorY - b.r*3; b.vx=0; b.vy=0; }
    if(b.x < g.pitL - 40){ b.x = g.pitL + b.r*1.4; b.vx=0; b.inChute = false; b.chuteOverWall = false; }
    if(b.x > g.pitR + 40){ b.x = g.pitR - b.r; b.vx=0; }
  };

  World.prototype.settle = function(iter){
    iter = iter || 60;
    this.simQuiet = true;
    for(var i=0;i<iter;i++){
      this.physStep(1/60);
      for(var k=0;k<this.pit.length;k++){
        var b = this.pit[k];
        if(b.inChute || b.y > this.geo.floorY + 6){
          b.inChute = false;
          b.x = this.geo.pitL + (this.geo.pitR-this.geo.pitL)*rnd(0.22,0.78);
          b.y = this.geo.floorY - b.r*3.2;
          b.vx = 0; b.vy = 0;
        }
      }
    }
    for(var t=0;t<this.pit.length;t++){
      var bb = this.pit[t];
      bb.touched = false; bb.inChute = false;
      bb.vx = 0; bb.vy = 0; bb.av = 0; bb.rest = 0; bb.asleep = true;
      bb.hx = bb.x; bb.hy = bb.y; bb.hT = 0;
    }
    this.simQuiet = false;
  };

  World.prototype.findContact = function(x){
    var best = null, bestTop = 1e9;
    for(var i=0;i<this.pit.length;i++){
      var b = this.pit[i];
      if(b.held) continue;
      if(Math.abs(b.x - x) > extent(b,1,0) * 0.92) continue;
      var top = b.y - extent(b,0,1)*0.92;
      if(top < bestTop){ bestTop = top; best = b; }
    }
    return best ? { b: best, top: bestTop } : null;
  };

  /* 통에 들어간 인형 회수 — 턱을 넘어 들어온 것만 획득 */
  World.prototype.collectChute = function(){
    var self = this, won = [];
    if(this.simQuiet) return won;
    for(var i=this.pit.length-1;i>=0;i--){
      var b = this.pit[i];
      if(!b.inChute) continue;
      if(!b.touched || !b.chuteOverWall){
        b.inChute = false; b.chuteOverWall = false;
        b.x = this.geo.pitL + (this.geo.pitR-this.geo.pitL)*rnd(0.3,0.7);
        b.y = this.geo.floorY - b.r*3.0;
        b.vx = 0; b.vy = 0; b.touched = false;
        continue;
      }
      this.pit.splice(i,1);
      won.push(b);
    }
    return won;
  };

  World.prototype.serialize = function(){
    return {
      v: 1,
      list: this.pit.map(function(b){
        return { id: b.id, x: +(b.x/this.geo.W).toFixed(4), y: +(b.y/this.geo.H).toFixed(4),
                 a: +(b.ang||0).toFixed(3) };
      }, this)
    };
  };

  World.prototype.load = function(data, byId){
    if(!data || !data.list) return false;
    var g = this.geo, self = this;
    this.pit = [];
    data.list.forEach(function(it){
      var def = byId[it.id];
      if(!def) return;
      var b = self.newBody(def);
      b.x = it.x * g.W; b.y = it.y * g.H; b.ang = it.a || 0;
      self.pit.push(b);
    });
    if(!this.pit.length) return false;
    this.settle(40);
    return true;
  };

  window.ClawTown = window.ClawTown || {};
  window.ClawTown.physics = {
    World: World, PHYS: PHYS, GRAB_BASE: GRAB_BASE, CLUTCH: CLUTCH,
    carryLoad: carryLoad, grabChance: grabChance, clamp: clamp, lerp: lerp, rnd: rnd
  };
})();
