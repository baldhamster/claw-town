(function(){
  'use strict';

  var BOARD = {w:320,h:396,x:160,y:306,edge:62,slot:100,minX:77,maxX:243};
  var config = window.ClawAquarium;
  var layouts = config.layouts;
  var REFILL_MS = window.CLAW_DATA.MACHINE_REFILL_MS;
  var clamp = function(v,min,max){ return Math.max(min,Math.min(max,v)); };
  function boardFor(index,revision,refillAt){
    var item=layouts[index%layouts.length];
    return {index:index,revision:revision,x:item.x,y:item.y,angle:item.angle,refillAt:refillAt || 0};
  }
  function normalize(saved){
    if(!saved || !Number.isSafeInteger(saved.index) || saved.index<0 ||
      !Number.isSafeInteger(saved.revision) || saved.revision<0 ||
      ![saved.x,saved.y,saved.angle].every(Number.isFinite)) return boardFor(0,0);
    return {index:saved.index,revision:saved.revision,x:clamp(saved.x,BOARD.minX,BOARD.maxX),
      y:clamp(saved.y,BOARD.edge,BOARD.y-35),angle:saved.angle%180,
      refillAt:Number.isFinite(saved.refillAt) ? saved.refillAt : 0};
  }
  function refresh(state,now,force){
    if(!state.refillAt && !force) return boardFor(state.index,state.revision+1,now);
    if(force || now-state.refillAt >= REFILL_MS) return boardFor(state.index+1,state.revision+1,now);
    return state;
  }
  function itemFor(state){ return layouts[state.index%layouts.length]; }
  function aimFromDrag(dx,dy){
    return {angle:clamp(-dx*.64,-31,31),power:clamp(dy/70,0,1)};
  }
  function resolve(state,aim){
    if(aim.power<.2) return null;
    var item=itemFor(state), radians=aim.angle*Math.PI/180;
    var vx=Math.sin(radians),vy=-Math.cos(radians);
    var ox=state.x-BOARD.x,oy=state.y-BOARD.y;
    var projection=ox*vx+oy*vy;
    var offset=vx*oy-vy*ox;
    var reach=105+215*aim.power;
    var contact=Math.max(40,projection-item.width*.34);
    var hit=projection>0 && Math.abs(offset)<item.width*.5 && reach>=contact;
    var next=Object.assign({},state,{revision:state.revision+1});
    var landing=next;
    var won=false;
    if(hit){
      var travel=156*aim.power*(1-Math.abs(offset)/item.width);
      var mx=travel*vx*.63+offset*aim.power*.88, my=travel*vy;
      next.angle=clamp(state.angle+offset*aim.power*2.45,-88,88);
      next.x=clamp(state.x+mx,BOARD.minX,BOARD.maxX);
      next.y=state.y+my;
      if(next.y<=BOARD.edge){
        var crossing=clamp((BOARD.edge-state.y)/my,0,1);
        var entry=clamp(state.x+mx*crossing,BOARD.minX,BOARD.maxX);
        var tilt=next.angle*Math.PI/180;
        var span=item.width*Math.abs(Math.cos(tilt))+item.length*Math.abs(Math.sin(tilt));
        won=Math.abs(entry-BOARD.x)+span/2<=BOARD.slot/2;
        next.x=entry;
        next.y=won ? 24 : BOARD.edge;
      }
      if(won){ landing=next; next=boardFor(state.index+1,next.revision,state.refillAt); }
    }
    return {next:next,landing:landing,hit:hit,won:won,id:item.id,
      rodLength:hit ? contact : Math.min(310,reach)};
  }

  window.ClawPushModel={board:BOARD,refillMs:REFILL_MS,normalize:normalize,refresh:refresh,itemFor:itemFor,aimFromDrag:aimFromDrag,resolve:resolve};
})();
