(function(){
  'use strict';

  /* =========================================================
     push-machine.js — 푸쉬 뽑기(알까기) 공용 엔진
     · 무대 좌표(BOARD)와 물리·판정만 담당한다. 테마는 모른다.
     · 테마 파일(aquarium-data.js 등)이 ClawPushMachines.register(def) 로 붙인다.
       def = { id, name, note, dolls:[...], layouts:[{id, dolls:[{id,x,y,a}]}],
               sizes:{id:[width,length]}, pegs:[{x,y,r}] }
     · 알까기 규칙
       - 아래 손잡이(퍽)를 뒤로 당겨 각도·세기를 정하고 놓으면 퍽이 발사된다.
       - 퍽↔인형, 인형↔인형(연쇄), 벽, 범퍼(턱) 모두 원 충돌로 튕긴다.
       - 위쪽 출구 구멍으로 중심이 넘어간 인형은 획득. 한 판에 2~4마리가 놓인다.
       - 판이 멈추면 살아남은 인형 위치를 그대로 저장해 다음 시도에 이어진다.
     · 이 파일은 DOM 을 쓰지 않는다. 그래서 Node 에서 그대로 돌려
       밸런스(승률·판 길이)를 재볼 수 있다.
     ========================================================= */

  var BOARD = {
    w:320, h:362,
    left:8, right:312, top:44, bottom:354,   /* 안쪽 벽 */
    gapL:8, gapR:312,                        /* 출구 — 위쪽 전체가 뚫린 출구 통 */
    launch:{x:160, y:322},                   /* 퍽 출발점 */
    puckR:15,
    /* 테마가 위 모서리를 사선 턱으로 자르고 싶을 때 넣는다(기본은 없음).
       벽처럼 튕기고, 안쪽이 볼록해서 인형이 끼는 사각지대가 생기지 않는다. */
    ramps:[],
    chute:{y:18},                            /* 출구 통 뒤쪽 벽(퍽만 여기서 튕긴다) */
    /* 범퍼(턱) — 아래 양옆에서 빗나간 퍽을 흘려 보내는 두 기둥 */
    pegs:[{x:52,y:296,r:10},{x:268,y:296,r:10}]
  };
  var REFILL_MS = (window.CLAW_DATA && window.CLAW_DATA.MACHINE_REFILL_MS) || 10*60*1000;
  var MAX_DOLLS = 4;
  var STEP = 1/120, FRAME = 1/60, MAX_T = 5.2;

  /* 밸런스 손잡이 — 검증 스크립트가 여기 값을 바꿔가며 승률을 잰다 */
  var TUNE = {
    puckMass:1.9, puckFriction:0.86, wallRestitution:0.54,
    dollFriction:2.95, wallDollRestitution:0.34,
    hitRestitution:0.66, bumpRestitution:0.44, pegRestitution:0.62,
    stopSpeed:7, launchMin:360, launchMax:1080,
    settleSpeed:26
  };

  var clamp = function(v,min,max){ return Math.max(min,Math.min(max,v)); };
  function num(v,fallback){ return Number.isFinite(v) ? v : fallback; }

  /* ---------- 기계 등록소 ---------- */
  var machines = {}, order = [], engines = {};
  function register(def){
    if(!def || !def.id || !def.layouts || !def.layouts.length) return null;
    machines[def.id] = def;
    if(order.indexOf(def.id) < 0) order.push(def.id);
    engines[def.id] = null;
    return def;
  }
  function get(id){
    if(id) return machines[id] || null;
    return order.length ? machines[order[0]] : null;
  }
  function ids(){ return order.slice(); }

  /* ---------- 인형 크기 ---------- */
  function radiusOf(def, p){
    var size = (p && (p.w || p.l)) ? [num(p.w,58), num(p.l,74)]
      : (def && def.sizes && def.sizes[p && p.id]) || [58,74];
    return clamp(Math.round((size[0]+size[1]) * 0.185), 18, 30);
  }
  function massOf(r){ return 0.65 + (r*r) / 720; }

  function layoutOf(def, state){
    var list = def.layouts || [];
    var raw = state && Number.isSafeInteger(state.index) ? state.index : 0;
    var idx = ((raw % list.length) + list.length) % list.length;
    return list[idx] || list[0];
  }
  function dollsOfLayout(def, layout){
    var src = layout && layout.dolls ? layout.dolls : (Array.isArray(layout) ? layout : []);
    return src.slice(0, MAX_DOLLS).map(function(p){
      var r = radiusOf(def, p);
      return {
        id:String(p.id),
        x:clamp(num(p.x, BOARD.w/2), BOARD.left+r, BOARD.right-r),
        y:clamp(num(p.y, BOARD.bottom-60), BOARD.top+r, BOARD.bottom-r),
        a:num(p.a, 0),
        r:r
      };
    });
  }

  /* ---------- 기계별 엔진 ---------- */
  function build(def){
    var layouts = def.layouts;
    function boardFor(index,revision,refillAt){
      var idx = Math.max(0, Number.isSafeInteger(index) ? index : 0);
      var rev = Math.max(0, Number.isSafeInteger(revision) ? revision : 0);
      return {
        index:idx, revision:rev, refillAt:num(refillAt,0),
        dolls:dollsOfLayout(def, layoutOf(def,{index:idx}))
      };
    }
    function normalize(saved){
      var idx = saved && Number.isSafeInteger(saved.index) ? Math.max(0,saved.index) : 0;
      var rev = saved && Number.isSafeInteger(saved.revision) ? Math.max(0,saved.revision) : 0;
      var refill = saved && Number.isFinite(saved.refillAt) ? saved.refillAt : 0;
      if(saved && Array.isArray(saved.dolls) && saved.dolls.length){
        var dolls = [];
        saved.dolls.forEach(function(p){
          if(!p || typeof p.id !== 'string' || !Number.isFinite(p.x) || !Number.isFinite(p.y)) return;
          var r = radiusOf(def, p);
          dolls.push({
            id:p.id,
            x:clamp(p.x, BOARD.left+r, BOARD.right-r),
            y:clamp(p.y, BOARD.top+r, BOARD.bottom-r),
            a:num(p.a,0) % 360,
            r:r
          });
        });
        if(dolls.length) return {index:idx, revision:rev, refillAt:refill, dolls:dolls};
      }
      /* 예전 저장값(한 마리 밀기)은 새 판으로 옮긴다 — 리필 시각·순서는 살린다 */
      return boardFor(idx, rev, refill);
    }
    function refresh(state,now,force){
      if(!state.refillAt && !force) return boardFor(state.index,state.revision+1,now);
      if(force || now-state.refillAt >= REFILL_MS) return boardFor(state.index+1,state.revision+1,now);
      return state;
    }
    function pegs(){ return def.pegs || BOARD.pegs; }

    /* ---------- 물리 ---------- */
    function resolvePair(a,b,e){
      var dx = b.x-a.x, dy = b.y-a.y, rr = a.r+b.r;
      var d2 = dx*dx + dy*dy;
      if(d2 >= rr*rr || d2 < 1e-8) return 0;
      var d = Math.sqrt(d2), nx = dx/d, ny = dy/d;
      var ima = 1/a.m, imb = 1/b.m, im = ima+imb;
      var overlap = rr-d;
      a.x -= nx*overlap*ima/im; a.y -= ny*overlap*ima/im;
      b.x += nx*overlap*imb/im; b.y += ny*overlap*imb/im;
      var rvx = b.vx-a.vx, rvy = b.vy-a.vy;
      var vn = rvx*nx + rvy*ny;
      if(vn >= 0) return 0;
      var j = -(1+e)*vn/im;
      a.vx -= j*nx*ima; a.vy -= j*ny*ima;
      b.vx += j*nx*imb; b.vy += j*ny*imb;
      /* 접선 마찰 — 살짝만 (인형이 미끄러지는 맛) */
      var tx = -ny, ty = nx;
      var vt = (b.vx-a.vx)*tx + (b.vy-a.vy)*ty;
      var jt = clamp(vt*0.12, -Math.abs(j)*0.25, Math.abs(j)*0.25);
      a.vx += jt*tx*ima; a.vy += jt*ty*ima;
      b.vx -= jt*tx*imb; b.vy -= jt*ty*imb;
      return -vn;
    }
    function resolveStatic(b, sx, sy, sr, e){
      var dx = b.x-sx, dy = b.y-sy, rr = b.r+sr;
      var d2 = dx*dx + dy*dy;
      if(d2 >= rr*rr || d2 < 1e-8) return 0;
      var d = Math.sqrt(d2), nx = dx/d, ny = dy/d;
      b.x = sx + nx*rr; b.y = sy + ny*rr;
      var vn = b.vx*nx + b.vy*ny;
      if(vn >= 0) return 0;
      b.vx -= (1+e)*vn*nx; b.vy -= (1+e)*vn*ny;
      return -vn;
    }
    function resolveSegment(b, x1, y1, x2, y2, e){
      var dx = x2-x1, dy = y2-y1, l2 = dx*dx + dy*dy;
      var u = l2 > 0 ? clamp(((b.x-x1)*dx + (b.y-y1)*dy)/l2, 0, 1) : 0;
      return resolveStatic(b, x1 + dx*u, y1 + dy*u, 0, e);
    }
    function speedOf(b){ return Math.sqrt(b.vx*b.vx + b.vy*b.vy); }

    function simulate(state, aim){
      var dolls = (state.dolls && state.dolls.length ? state.dolls : dollsOfLayout(def, layoutOf(def,state)))
        .map(function(p,i){
          var r = radiusOf(def,p);
          return {slot:i, id:p.id, x:p.x, y:p.y, a:num(p.a,0)*Math.PI/180,
            r:r, m:massOf(r), vx:0, vy:0, av:0, alive:true};
        });
      var angle = clamp(num(aim.angle,0), -54, 54) * Math.PI/180;
      var power = clamp(num(aim.power,0), 0, 1);
      var speed = TUNE.launchMin + (TUNE.launchMax-TUNE.launchMin)*power;
      var puck = {slot:-1, id:'__puck', x:BOARD.launch.x, y:BOARD.launch.y,
        vx:Math.sin(angle)*speed, vy:-Math.cos(angle)*speed,
        r:BOARD.puckR, m:TUNE.puckMass, av:0, alive:true, isPuck:true};

      /* 출발점에 인형이 걸쳐 있으면 살짝 밀어낸다 (퍽이 인형 속에서 튀어나오지 않게) */
      dolls.forEach(function(d){
        var dx = d.x - BOARD.launch.x, dy = d.y - BOARD.launch.y;
        var need = d.r + BOARD.puckR + 1, dist = Math.sqrt(dx*dx + dy*dy);
        if(dist >= need) return;
        var ux = dist < 0.01 ? 0 : dx/dist, uy = dist < 0.01 ? -1 : dy/dist;
        d.x = clamp(BOARD.launch.x + ux*need, BOARD.left+d.r, BOARD.right-d.r);
        d.y = clamp(BOARD.launch.y + uy*need, BOARD.top+d.r, BOARD.bottom-d.r);
      });

      var events = [], won = [], frames = [], t = 0, settle = 0, acc = 0;
      var bodies;

      function pushFrame(){
        frames.push({t:+t.toFixed(3), p:[+puck.x.toFixed(2),+puck.y.toFixed(2)],
          d:dolls.map(function(d){ return {x:+d.x.toFixed(2), y:+d.y.toFixed(2),
            a:+d.a.toFixed(4), ok:d.alive}; })});
      }
      function mark(kind,x,y,strength){
        if(strength < 0.02) return;
        events.push({t:+t.toFixed(3), k:kind, g:clamp(strength,0,1),
          x:+x.toFixed(1), y:+y.toFixed(1)});
      }

      function walls(b){
        var e = b.isPuck ? TUNE.wallRestitution : TUNE.wallDollRestitution;
        if(b.x - b.r < BOARD.left){
          b.x = BOARD.left + b.r;
          if(b.vx < 0){ mark('wall',b.x,b.y, -b.vx/900); b.vx = -b.vx*e; b.vy *= 0.95; }
        }
        if(b.x + b.r > BOARD.right){
          b.x = BOARD.right - b.r;
          if(b.vx > 0){ mark('wall',b.x,b.y, b.vx/900); b.vx = -b.vx*e; b.vy *= 0.95; }
        }
        if(b.y + b.r > BOARD.bottom){
          b.y = BOARD.bottom - b.r;
          if(b.vy > 0){ mark('wall',b.x,b.y, b.vy/900); b.vy = -b.vy*e; b.vx *= 0.95; }
        }
        /* 위 모서리 사선 턱 — 인형이 끼지 않고 출구 쪽으로 흘러간다 */
        for(var i=0;i<BOARD.ramps.length;i++){
          var rp = BOARD.ramps[i];
          var rv = resolveSegment(b, rp.x1, rp.y1, rp.x2, rp.y2, e);
          if(rv) mark('wall',b.x,b.y,rv/900);
        }
        /* 출구 통 — 인형은 그냥 떨어지고, 퍽만 뒤쪽 벽에서 튕겨 돌아온다 */
        if(b.isPuck){
          if(b.y - b.r < BOARD.chute.y){
            b.y = BOARD.chute.y + b.r;
            if(b.vy < 0){ mark('wall',b.x,b.y, -b.vy/900); b.vy = -b.vy*e; b.vx *= 0.95; }
          }
          if(b.y < BOARD.top){
            if(b.x < BOARD.gapL + b.r){ b.x = BOARD.gapL + b.r; if(b.vx < 0) b.vx = -b.vx*e; }
            if(b.x > BOARD.gapR - b.r){ b.x = BOARD.gapR - b.r; if(b.vx > 0) b.vx = -b.vx*e; }
          }
        }
      }

      function step(dt){
        bodies = [puck].concat(dolls);
        bodies.forEach(function(b){
          if(!b.alive) return;
          b.x += b.vx*dt; b.y += b.vy*dt; b.a += b.av*dt;
          var k = Math.exp(-(b.isPuck ? TUNE.puckFriction : TUNE.dollFriction)*dt);
          b.vx *= k; b.vy *= k;
          b.av *= Math.exp(-3.4*dt);
          if(speedOf(b) < TUNE.stopSpeed){ b.vx = 0; b.vy = 0; b.av = 0; }
        });
        var i, j;
        for(i=0;i<dolls.length;i++){
          var d = dolls[i];
          if(!d.alive) continue;
          if(puck.alive){
            var hv = resolvePair(puck,d,TUNE.hitRestitution);
            if(hv) mark('hit',(puck.x+d.x)/2,(puck.y+d.y)/2,hv/760);
          }
          for(j=i+1;j<dolls.length;j++){
            var o = dolls[j];
            if(!o.alive) continue;
            var bv = resolvePair(d,o,TUNE.bumpRestitution);
            if(bv) mark('bump',(d.x+o.x)/2,(d.y+o.y)/2,bv/560);
          }
        }
        var pegsList = pegs();
        bodies.forEach(function(b){
          if(!b.alive) return;
          for(var p=0;p<pegsList.length;p++){
            var pv = resolveStatic(b, pegsList[p].x, pegsList[p].y, pegsList[p].r, TUNE.pegRestitution);
            if(pv) mark('peg',pegsList[p].x,pegsList[p].y,pv/820);
          }
          walls(b);
        });
        /* 출구 위로 넘어간 인형 — 위쪽은 전부 출구 통이라 어디서든 떨어진다 */
        dolls.forEach(function(d){
          if(!d.alive) return;
          if(d.y < BOARD.top + d.r*0.45){
            d.alive = false;
            d.y = BOARD.top;
            won.push({id:d.id, slot:d.slot, x:d.x, y:d.y, t:+t.toFixed(3)});
            mark('fall',d.x,BOARD.top,0.9);
          }
        });
      }

      function quiet(){
        if(speedOf(puck) > TUNE.settleSpeed) return false;
        for(var i=0;i<dolls.length;i++) if(dolls[i].alive && speedOf(dolls[i]) > TUNE.settleSpeed*0.7) return false;
        return true;
      }

      pushFrame();
      while(t < MAX_T){
        step(STEP);
        t += STEP;
        acc += STEP;
        if(acc >= FRAME - 1e-9){ acc -= FRAME; pushFrame(); }
        if(quiet()){ settle += STEP; } else settle = 0;
        if(settle > 0.16 && t > 0.28) break;
      }
      if(frames[frames.length-1].t < t) pushFrame();

      var out = dolls.filter(function(d){ return d.alive; }).map(function(d){
        return {id:d.id, x:+d.x.toFixed(2), y:+d.y.toFixed(2), a:+((d.a*180/Math.PI)%360).toFixed(2), r:d.r};
      });
      return {frames:frames, events:events, won:won, dolls:out, duration:+t.toFixed(3)};
    }

    function shoot(state, aim){
      if(!aim || !(num(aim.power,0) >= 0.12)) return {error:'손잡이를 아래로 더 당겨 주세요.'};
      var sim = simulate(state, aim);
      var angle = clamp(num(aim.angle,0), -54, 54);
      var power = clamp(num(aim.power,0), 0, 1);
      return {
        ok:true,
        frames:sim.frames, events:sim.events, won:sim.won,
        duration:sim.duration,
        aim:{angle:angle, power:power},
        start:{x:BOARD.launch.x, y:BOARD.launch.y},
        speed:TUNE.launchMin + (TUNE.launchMax-TUNE.launchMin)*power,
        state:{
          index:state.index, revision:state.revision+1, refillAt:state.refillAt,
          dolls:sim.dolls
        }
      };
    }

    return {id:def.id, def:def, layouts:layouts, board:BOARD, refillMs:REFILL_MS, tune:TUNE,
      boardFor:boardFor, normalize:normalize, refresh:refresh, pegs:pegs,
      layoutFor:function(state){ return layoutOf(def,state); },
      radiusOf:function(p){ return radiusOf(def,p); },
      dollsOf:function(state){ return dollsOfLayout(def, layoutOf(def,state)); },
      shoot:shoot, simulate:simulate};
  }

  function engine(id){
    var def = get(id);
    if(!def) return null;
    if(!engines[def.id]) engines[def.id] = build(def);
    return engines[def.id];
  }

  /* ---------- 조작: 당긴 거리 → 각도·세기 ---------- */
  function aimFromDrag(dx,dy){
    return {angle:clamp(-dx*0.52,-52,52), power:clamp(dy/78,0,1)};
  }

  function shortcut(name){
    return function(){
      var e = engine(null);
      return e ? e[name].apply(e,arguments) : null;
    };
  }

  window.ClawPushMachines = {register:register,get:get,ids:ids,board:BOARD,tune:TUNE};
  window.ClawPushModel = {
    board:BOARD, refillMs:REFILL_MS, aimFromDrag:aimFromDrag, engine:engine,
    /* 첫 등록 기계 기준 바로가기 — 기존 호출 호환 */
    normalize:shortcut('normalize'), refresh:shortcut('refresh'),
    layoutFor:shortcut('layoutFor'), shoot:shortcut('shoot')
  };
})();
