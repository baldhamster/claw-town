(function(){
  'use strict';

  /* =========================================================
     push-screen.js — 푸쉬 뽑기 화면
     · 화면(#screen-push) 하나를 여러 기계가 함께 쓴다.
       어느 기계인지는 화면/로비 버튼의 data-push-machine 으로 정해진다.
     · 기계 목록·이름은 ClawPushMachines 등록소에서 그대로 가져오므로
       테마 파일을 하나 더하면 로비 입구와 화면 제목이 저절로 붙는다.
     ========================================================= */

  var Model = window.ClawPushModel, B = Model.board;
  var screen, titleEl, stage, handle, rod, guide, prize, progress, status, dollLabel;
  var drag=null, busy=false, aim={angle:0,power:0}, displayedId=null, visit=0, timer=null;
  var machineId=null;

  function registry(){ return window.ClawPushMachines; }
  function engine(){ return Model.engine(machineId); }
  function game(){ return window.ClawTown.game; }
  function active(){ return !!screen && screen.classList.contains('active'); }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"]/g,function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];
    });
  }
  function setLine(line,angle,length){
    var radians=angle*Math.PI/180;
    line.setAttribute('x2',B.x+Math.sin(radians)*length);
    line.setAttribute('y2',B.y-Math.cos(radians)*length);
  }
  function setAim(next){
    aim=next;
    progress.value=next.power;
    guide.classList.toggle('visible',next.power>0 && !busy);
    setLine(guide,next.angle,engine().reach(next.power));
    setLine(rod,next.angle,24);
    handle.style.setProperty('--handle-y',(B.y+next.power*22)/B.h*100+'%');
    /* 당기는 동안 장력음 — 살짝 피치가 올라간다 */
    var g=game();
    if(g && g.tension) g.tension(busy ? 0 : next.power);
  }
  function sfx(name,delay){
    var g=game(); if(!g || !g.sfx) return;
    if(delay) setTimeout(function(){ g.sfx(name); },delay);
    else g.sfx(name);
  }
  function placePrize(board,fall){
    prize.style.left=board.x/B.w*100+'%';
    prize.style.top=board.y/B.h*100+'%';
    prize.style.transform='translate(-50%,-50%) rotate('+board.angle+'deg) scale('+(fall ? .55 : 1)+')';
    prize.style.opacity=fall ? '0' : '1';
  }
  function render(){
    var e=engine();
    if(!e) return;
    var board=game().pushState(machineId), item=e.itemFor(board);
    if(displayedId!==machineId+':'+item.id){
      displayedId=machineId+':'+item.id;
      prize.style.width=(item.width*1.54/B.w*100)+'%';
      prize.replaceChildren(game().makeThumb(item.id,150));
      dollLabel.textContent=game().dollById(item.id).name;
    }
    placePrize(board,false);
    setAim({angle:0,power:0});
  }
  function clock(){
    var state=game().pushState(machineId);
    var remaining=Math.max(0,engine().refillMs-(Date.now()-state.refillAt));
    var secs=Math.ceil(remaining/1000);
    document.getElementById('pushRefill').textContent=state.refillAt
      ? '다음 리필 '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0') : '리필 준비 중';
  }
  async function refill(force){
    if(busy || drag || !active()) return;
    busy=true;
    var epoch=visit;
    try{
      var update=function(){return active() && epoch===visit && game().refreshPush(machineId,force);};
      var result=navigator.locks ? await navigator.locks.request('claw-town-push-shot',update) : update();
      if(!result || !active() || epoch!==visit) return;
      if(result.error){if(force || !game().pushState(machineId).refillAt) status.textContent=result.error;return;}
      if(result.changed){
        render();
        if(force) status.textContent='초기화 티켓으로 새 인형을 채웠어요.';
      }
      clock();
    } finally {busy=false;}
  }
  function delay(ms){return new Promise(function(resolve){setTimeout(resolve,ms);});}
  async function fire(input){
    if(busy || !active() || input.power<.2) return;
    busy=true;
    handle.disabled=true;
    if(game() && game().tension) game().tension(0);
    var epoch=visit;
    try{
      var shot=navigator.locks
        ? await navigator.locks.request('claw-town-push-shot',function(){return active() && epoch===visit && game().playPush(machineId,input);})
        : game().playPush(machineId,input);
      if(!shot || !active() || epoch!==visit) return;
      if(shot.error){status.textContent=shot.error;return;}
      guide.classList.remove('visible');
      var animate=!window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      /* 막대가 뻗는 소리는 항상, 맞았을 때만 톡, 턱에 걸렸으면 툭 */
      sfx('rod');
      if(shot.won){
        sfx('pong');
        var got=game().dollById(shot.id);
        sfx(game().winSfx ? game().winSfx(got) : 'gotCommon',260);
      } else if(shot.hit){
        sfx('tok');
        var stuck=shot.next && Math.abs(shot.next.y-B.edge)<0.9;
        if(stuck) sfx('tuk',90);
      }
      if(animate){
        setLine(rod,input.angle,shot.rodLength);
        await delay(130);
        if(!active() || epoch!==visit) return;
        stage.classList.add('pushing');
        placePrize(shot.landing,shot.won);
        await delay(290);
      }
      if(!active() || epoch!==visit) return;
      status.textContent=shot.won ? game().dollById(shot.id).name+' 획득!'
        : shot.hit ? '밀린 위치에서 이어서 할 수 있어요.' : '막대가 인형에 닿지 않았어요.';
    } catch(e){
      if(active() && epoch===visit) status.textContent='뽑기를 처리하지 못했어요. 다시 시도해 주세요.';
    } finally {
      stage.classList.remove('pushing');
      handle.disabled=false;
      busy=false;
      if(active()){
        render();
        clock();
        if(epoch===visit && input.keyboard) handle.focus();
      }
    }
  }
  function dragAim(e){
    var size=stage.getBoundingClientRect();
    return Model.aimFromDrag((e.clientX-drag.x)*B.w/size.width,(e.clientY-drag.y)*B.h/size.height);
  }

  /* ---------- 기계 고르기 ---------- */
  function useMachine(id){
    var def=registry() && registry().get(id);
    if(!def) return;
    if(def.id!==machineId){ machineId=def.id; displayedId=null; }
    if(screen) screen.setAttribute('data-push-machine',machineId);
    if(titleEl) titleEl.textContent=def.name;
  }
  function renderEntries(){
    var host=document.getElementById('pushEntries');
    if(!host || !registry()) return;
    host.innerHTML='';
    registry().ids().forEach(function(id){
      var def=registry().get(id);
      if(!def) return;
      var b=document.createElement('button');
      b.type='button';
      b.className='panel push-entry';
      b.setAttribute('data-go','push');
      b.setAttribute('data-push-machine',def.id);
      b.innerHTML='<span><b>'+esc(def.name)+'</b><small>'+esc(def.note || '푸쉬 뽑기 · 상시 이용')+'</small></span>'+
        '<span aria-hidden="true">→</span>';
      host.appendChild(b);
    });
  }

  function init(){
    screen=document.getElementById('screen-push');
    if(!screen) return;
    titleEl=document.getElementById('pushTitle');
    stage=document.getElementById('pushStage');
    handle=document.getElementById('pushHandle');
    rod=document.getElementById('pushRod');
    guide=document.getElementById('pushGuide');
    prize=document.getElementById('pushPrize');
    progress=document.getElementById('pushPower');
    status=document.getElementById('pushStatus');
    dollLabel=document.getElementById('pushDoll');

    renderEntries();
    var initial=screen.getAttribute('data-push-machine');
    var list=registry() ? registry().ids() : [];
    useMachine(initial || list[0]);
    if(!machineId) machineId='aquarium';

    /* 로비의 기계 버튼 — 화면 전환(data-go)보다 먼저 어느 기계인지 정한다 */
    document.addEventListener('click',function(e){
      var t=e.target && e.target.closest ? e.target.closest('[data-push-machine]') : null;
      if(!t) return;
      var go=t.getAttribute('data-go');
      if(go && go!=='push') return;
      useMachine(t.getAttribute('data-push-machine'));
    },true);

    handle.addEventListener('pointerdown',function(e){
      if(busy || drag || e.button!==0) return;
      e.preventDefault();
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      handle.setPointerCapture(e.pointerId);
      setAim({angle:0,power:0});
    });
    handle.addEventListener('pointermove',function(e){
      if(drag && drag.id===e.pointerId) setAim(dragAim(e));
    });
    handle.addEventListener('pointerup',function(e){
      if(!drag || drag.id!==e.pointerId) return;
      var selected=dragAim(e);
      drag=null;
      if(selected.power<.2){
        setAim({angle:0,power:0});
        status.textContent='손잡이를 아래로 더 당겨 보세요.';
        return;
      }
      fire(selected);
    });
    ['pointercancel','lostpointercapture'].forEach(function(type){
      handle.addEventListener(type,function(){
        if(!drag) return;
        drag=null;
        setAim({angle:0,power:0});
      });
    });
    handle.addEventListener('keydown',function(e){
      if(busy || drag) return;
      var angles={ArrowLeft:-4,ArrowRight:4}, strength={ArrowUp:.1,ArrowDown:-.1};
      if(e.key in angles || e.key in strength){
        e.preventDefault();
        setAim({angle:Math.max(-31,Math.min(31,aim.angle+(angles[e.key]||0))),
          power:Math.max(0,Math.min(1,aim.power+(strength[e.key]||0)))});
      } else if(e.key==='Enter' || e.key===' '){
        e.preventDefault();
        if(e.repeat) return;
        if(aim.power<.2){status.textContent='↑ 키로 힘을 올린 다음 Enter를 눌러 보세요.';return;}
        fire({angle:aim.angle,power:aim.power,keyboard:true});
      } else if(e.key==='Escape') setAim({angle:0,power:0});
    });
    document.getElementById('pushTicket').addEventListener('click',function(){refill(true);});
    document.addEventListener('claw:screen',function(e){
      visit++;
      drag=null;
      clearInterval(timer);
      if(e.detail.name!=='push' && game() && game().tension) game().tension(0);
      if(e.detail.name==='push'){
        status.textContent='';render();clock();refill(false);
        timer=setInterval(function(){
          clock();
          var state=game().pushState(machineId);
          if(!state.refillAt || Date.now()-state.refillAt>=engine().refillMs) refill(false);
        },1000);
      }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
