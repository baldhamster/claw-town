(function(){
  'use strict';
  /* =========================================================
     aquarium-data.js — 푸쉬 뽑기 테마 '푸른 바다 친구들'
     · 인형 13종과 판에 놓이는 자리(layouts)만 이 파일이 정한다.
     · 엔진·판정은 js/push-machine.js 가 맡고, 여기서는 기계 하나를 등록만 한다.
       새 테마를 더할 때는 이 파일을 복사해 def 의 id·name·dolls·layouts 만 바꾸면 된다.
     ========================================================= */
  var dolls = [
    ['aqua_octopus','말랑 문어','easy',1,59,70,'여덟 개의 다리로 장난을 치는 능글맞은 문어. 가끔 모르는 척하는 데 아주 능숙해요.'],
    ['aqua_starfish','복숭아 불가사리','easy',1,57,63,'햇살처럼 밝은 웃음을 가진 불가사리. 바닷속 친구들을 웃게 만드는 것이 특기예요.'],
    ['aqua_pufferfish','방울 복어','easy',1,57,65,'조금만 놀라도 몸이 빵빵해지는 복어. 사실은 누구보다 호기심이 많답니다.'],
    ['aqua_clownfish','꼬마 흰동가리','easy',1,59,88,'반짝이는 눈으로 바닷속을 탐험하는 작은 모험가예요.'],
    ['aqua_turtle','꾸벅 바다거북','mid',2,58,91,'세상에서 가장 느긋한 바다거북. 오늘도 낮잠 자기 좋은 장소를 찾고 있어요.'],
    ['aqua_jellyfish','솜사탕 해파리','mid',2,49,76,'물결에 몸을 맡기고 둥실둥실 떠다니는 해파리. 무슨 생각을 하는지는 아무도 몰라요.'],
    ['aqua_otter','조개 품은 수달','mid',2,52,84,'가장 아끼는 조개를 꼭 품고 물 위에 누워 있는 수달. 소중한 것은 절대 놓치지 않아요.'],
    ['aqua_whale_shark','아기 고래상어','mid',2,62,97,'커다란 몸집과 달리 마음은 아주 순한 친구. 작은 물고기들과 어울려 노는 것을 좋아해요.'],
    ['aqua_seahorse','리본 해마','hard',3,43,79,'예쁜 리본을 자랑하고 싶지만 부끄러움이 많은 해마. 칭찬을 받으면 꼬리를 돌돌 말아요.'],
    ['aqua_pearl','진주 조개 요정','hard',3,54,84,'무지갯빛 조개 속에서 잠든 작은 진주 요정. 아주 조용한 곳에서만 만날 수 있대요.'],
    ['aqua_manta_ray','구름 만타가오리','hard',3,64,100,'넓은 날개로 바닷속을 유유히 날아다니는 친구. 가끔 하늘을 나는 꿈을 꿔요.'],
    ['aqua_shark','장난꾸러기 아기 상어','hard',3,59,92,'뾰족한 이빨과 짓궂은 미소가 매력적인 상어. 무서운 척하지만 사실 장난을 좋아해요.'],
    ['aqua_beluga_prince','바다의 작은 왕자','secret',4,57,84,'깊은 바닷속 왕국에서 찾아온 어린 벨루가 왕자. 도도한 표정 뒤에는 따뜻한 마음을 숨기고 있어요.']
  ];
  var shapes = [[160,154,0],[158,162,5],[164,151,-6],[171,163,31],[173,156,30],
    [151,146,-9],[163,156,15],[173,170,34],[152,156,-15],[162,151,14],
    [148,164,-35],[171,155,31],[158,165,-12]];
  var layouts = dolls.map(function(row,index){
    var shape=shapes[index];
    return {id:row[0],x:shape[0],y:shape[1],angle:shape[2],width:row[4],length:row[5]};
  });
  window.CLAW_DATA.DOLLS.push.apply(window.CLAW_DATA.DOLLS,dolls.map(function(row){
    return {id:row[0],name:row[1],grade:row[2],stars:row[3],desc:row[6],source:'aquarium',
      img:'assets/dolls/'+row[0]+'.png',imgScale:2.14};
  }));
  var ids = layouts.map(function(item){ return item.id; });
  window.ClawAquarium = {id:'aquarium',name:'푸른 바다 친구들',source:'aquarium',
    note:'푸쉬 뽑기 · 상시 이용 · 바다 친구 13종',
    dolls:ids,layouts:layouts,
    title:{id:'aquarium_master',name:'바다가 품은 아이',icon:'title_aquarium_master.png',
      category:'collection',rarity:'legendary',cond:'푸른 바다 친구들 인형 13종 모두 수집',
      desc:'푸른 바다의 작은 친구들을 모두 만난 당신. 깊은 바닷속에 간직되어 있던 가장 아름다운 진주를 선물할게요. 언제나 바다의 사랑과 행운이 함께하기를.',
      machineGroup:{id:'aquarium',members:ids}}
  };
  /* 푸쉬 뽑기 등록소에 이 기계를 붙인다 (push-machine.js 가 먼저 로드된다) */
  if(window.ClawPushMachines) window.ClawPushMachines.register(window.ClawAquarium);
})();
