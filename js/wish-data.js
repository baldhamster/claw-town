(function(){
  'use strict';
  var dolls = [
    ['wish_star_bunny','소원별 토끼','mid',2,'작은 별을 꼭 안고 있는 토끼. 당신의 첫 번째 소원을 기억하고 있어요.'],
    ['wish_lucky_cat','행운의 고양이','hard',3,'네잎클로버를 품은 고양이. 함께 있으면 좋은 일이 생길 것만 같아요.'],
    ['wish_moon_goldfish','달빛 금붕어','hard',3,'고요한 분수 속에서 달빛을 모으는 신비로운 금붕어예요.'],
    ['wish_rainbow_fairy','무지개 물방울 요정','hard',4,'수많은 소원이 모여 태어난 작은 요정. 반짝이는 날개에 행복을 담고 있어요.'],
    ['wish_guardian_angel','소원의 수호천사','hard',4,'당신이 분수에 남긴 소원들을 언제나 지켜 주는 작은 천사예요.'],
    ['wish_star_queen','별의 여왕','secret',5,'오랜 시간 간직한 소원 끝에 모습을 드러낸 별빛의 여왕. 기적을 기다려 온 당신에게 찾아왔어요.']
  ].map(function(row){
    return {id:row[0],name:row[1],grade:row[2],stars:row[3],desc:row[4],source:'wish',
      img:'assets/dolls/'+row[0]+'.png',imgScale:2.1};
  });

  var furniture = [
    {id:'wish_star_lamp',name:'소원석 무드등',slot:'decor_right',w:246,h:301,nightGlows:[{x:50,y:38,r:32}]},
    {id:'wish_moon_musicbox',name:'달빛 오르골',slot:'decor_center',w:277,h:304},
    {id:'wish_star_window',name:'별이 내리는 창문',slot:'wall_right',w:310,h:350,
      img:'assets/myroom/wish_star_window_day.png',night:'assets/myroom/wish_star_window_night.png'},
    {id:'wish_star_dome',name:'별빛 유리돔',slot:'special_display',w:290,h:373,
      plushSlots:[{x:50,y:35,w:51}],glass:{left:13,top:14,w:74,h:53}}
  ];
  furniture.forEach(function(item){
    item.theme = 'wish_fountain';
    item.rewardOnly = true;
    item.limited = true;
    if(!item.img) item.img = 'assets/myroom/'+item.id+'.png';
  });

  var titles = [
    ['wish_first','첫 번째 소원',1],
    ['wish_whisperer','소원을 속삭이는 자',50],
    ['wish_star_child','별에게 사랑받는 아이',100],
    ['wish_miracle_traveler','기적을 만난 여행자',225],
    ['wish_chosen','소원의 분수가 선택한 자',300]
  ].map(function(row){
    return {id:row[0],name:row[1],goal:row[2],unit:'회',category:'wish',rarity:'legendary',
      icon:row[0]+'.png',cond:'누적 소원 '+row[2]+'회 보상 수령'};
  });

  var daily = [
    ['coin',10,25],['coin',20,25],['coin',30,15],['coin',50,10],
    ['resetTicket',1,15],['resetTicket',2,5],['coin',100,4],['coin',300,1]
  ].map(function(row){ return {type:row[0],amount:row[1],weight:row[2]}; });

  var milestones = [
    [1,['title','wish_first']], [3,['coin',50]], [7,['doll','wish_star_bunny']],
    [10,['resetTicket',3]], [15,['coin',200]], [20,['furniture','wish_star_lamp']],
    [30,['doll','wish_lucky_cat']], [40,['resetTicket',7]], [50,['title','wish_whisperer']],
    [60,['furniture','wish_moon_musicbox']], [75,['doll','wish_moon_goldfish']],
    [90,['resetTicket',10]], [100,['title','wish_star_child']], [125,['furniture','wish_star_window']],
    [150,['doll','wish_rainbow_fairy']], [175,['resetTicket',15]], [200,['furniture','wish_star_dome']],
    [225,['title','wish_miracle_traveler']], [250,['doll','wish_guardian_angel']],
    [275,['coin',1000],['resetTicket',20]], [300,['doll','wish_star_queen'],['title','wish_chosen']]
  ].map(function(row){
    return {id:'wish_'+row[0],count:row[0],rewards:row.slice(1).map(function(r){
      return typeof r[1] === 'number' ? {type:r[0],amount:r[1]} : {type:r[0],id:r[1]};
    })};
  });

  var DAY = 86400000, KST = 9*3600000;
  function date(now){ return new Date(now+KST).toISOString().slice(0,10); }
  function midnight(now){ return (Math.floor((now+KST)/DAY)+1)*DAY-KST; }
  function initial(){
    return {totalWishes:0,lastWishDate:null,claimedMilestones:[],coinCredits:0,ticketCredits:0};
  }
  function normalize(raw){
    if(!raw) return initial();
    var fields = ['totalWishes','coinCredits','ticketCredits'];
    if(!fields.every(function(k){ return Number.isSafeInteger(raw[k]) && raw[k]>=0; }) ||
      !Array.isArray(raw.claimedMilestones) ||
      (raw.lastWishDate !== null && !/^\d{4}-\d{2}-\d{2}$/.test(raw.lastWishDate))) return null;
    return {totalWishes:raw.totalWishes,lastWishDate:raw.lastWishDate,coinCredits:raw.coinCredits,
      ticketCredits:raw.ticketCredits,claimedMilestones:Array.from(new Set(raw.claimedMilestones.filter(function(id){
        return typeof id === 'string' && /^wish_\d+$/.test(id);
      })))};
  }
  function ready(state){ return milestones.filter(function(m){return state.totalWishes>=m.count && !state.claimedMilestones.includes(m.id);}); }
  function awards(state,type){
    return milestones.filter(function(m){ return state.claimedMilestones.includes(m.id); })
      .flatMap(function(m){ return m.rewards; }).filter(function(r){ return r.type===type; });
  }
  function credit(state,reward){
    if(reward.type==='coin') state.coinCredits += reward.amount;
    if(reward.type==='resetTicket') state.ticketCredits += reward.amount;
  }
  function localWish(state,now,random){
    if(state.lastWishDate && state.lastWishDate >= date(now)) return null;
    var roll=random*100;
    var reward=daily.find(function(r){ roll -= r.weight; return roll<0; });
    var next=normalize(state);
    next.totalWishes++;
    next.lastWishDate=date(now);
    credit(next,reward);
    return {state:next,reward:reward};
  }
  function localClaim(state,id){
    var steps=ready(state).filter(function(m){return !id || m.id===id;});
    if(!steps.length) return null;
    var next=normalize(state);
    steps.forEach(function(m){
      next.claimedMilestones.push(m.id);
      m.rewards.forEach(function(r){ credit(next,r); });
    });
    return {state:next};
  }

  window.CLAW_DATA.DOLLS.push.apply(window.CLAW_DATA.DOLLS,dolls);
  window.ClawWishData = {dolls:dolls,furniture:furniture,titles:titles,daily:daily,milestones:milestones,
    date:date,midnight:midnight,initial:initial,normalize:normalize,ready:ready,awards:awards,
    localWish:localWish,localClaim:localClaim};
})();
