(function(){
  'use strict';
  /* =========================================================
     aquarium-data.js — 푸쉬 뽑기(알까기) 테마 '푸른 바다 친구들'
     · 인형 13종과 판 배치(layouts)만 이 파일이 정한다.
       layouts 한 칸 = 한 판. 한 판에 2~4마리가 놓이고, 10분 리필마다 다음 칸으로 넘어간다.
     · 엔진·물리는 js/push-machine.js 가 맡는다. 새 테마를 더할 때는
       이 파일을 복사해 def 의 id·name·dolls·sizes·layouts 만 바꾸면 된다.
     · 좌표는 무대(BOARD 320×362) 기준. 벽 안쪽 x 8~312, y 44~354,
       출구 구멍은 위쪽 가운데 x 93~227(폭 134), 양옆 위 모서리는 반지름 52의 둥근 턱.
       기본 범퍼는 (52,296)·(268,296).
       배치를 바꿀 때는 인형끼리 r1+r2+4 이상 벌어졌는지 확인한다.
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
  var sizes = {}, meta = {};
  dolls.forEach(function(row){ sizes[row[0]] = [row[4],row[5]]; meta[row[0]] = row; });

  /* 판 배치 — [id,x,y,angle] · 벽 안쪽 x 8~312·y 44~354, 범퍼 (52,296)·(268,296) */
  var boards = [
    [ /* 1 · 살랑 입문 */
      ['aqua_octopus',132,250,-12],
      ['aqua_starfish',192,200,14]
    ],
    [ /* 2 · 세 마리 나란히 */
      ['aqua_clownfish',112,272,-8],
      ['aqua_pufferfish',206,252,20],
      ['aqua_jellyfish',160,188,-4]
    ],
    [ /* 3 · 턱을 돌아서 */
      ['aqua_turtle',150,280,6],
      ['aqua_seahorse',230,216,-18],
      ['aqua_otter',90,216,12]
    ],
    [ /* 4 · 네 마리 물결 */
      ['aqua_whale_shark',100,266,10],
      ['aqua_pearl',160,226,-6],
      ['aqua_clownfish',214,184,14],
      ['aqua_jellyfish',126,160,0]
    ],
    [ /* 5 · 상어의 자리 */
      ['aqua_shark',138,256,-14],
      ['aqua_pufferfish',212,290,8],
      ['aqua_starfish',210,192,-10]
    ],
    [ /* 6 · 왕자가 있는 판 */
      ['aqua_beluga_prince',160,286,0],
      ['aqua_octopus',92,224,-16],
      ['aqua_seahorse',228,250,18],
      ['aqua_jellyfish',160,168,4]
    ],
    [ /* 7 · 넓은 날개 */
      ['aqua_manta_ray',146,276,12],
      ['aqua_turtle',222,206,-10],
      ['aqua_clownfish',96,184,6]
    ],
    [ /* 8 · 마지막 한 판 */
      ['aqua_shark',104,254,8],
      ['aqua_manta_ray',214,262,-12],
      ['aqua_pearl',160,194,0],
      ['aqua_starfish',196,150,-6]
    ]
  ];
  var layouts = boards.map(function(list,index){
    return { id:'aqua_b'+String(index+1), dolls:list.map(function(item){
      return {id:item[0], x:item[1], y:item[2], a:item[3], w:sizes[item[0]][0], l:sizes[item[0]][1]};
    }) };
  });
  var ids = dolls.map(function(row){ return row[0]; });

  window.CLAW_DATA.DOLLS.push.apply(window.CLAW_DATA.DOLLS,dolls.map(function(row){
    return {id:row[0],name:row[1],grade:row[2],stars:row[3],desc:row[6],source:'aquarium',
      img:'assets/dolls/'+row[0]+'.png',imgScale:2.14};
  }));

  window.ClawAquarium = {id:'aquarium',name:'푸른 바다 친구들',source:'aquarium',
    note:'푸쉬 뽑기 · 알까기 · 바다 친구 13종',
    dolls:ids, sizes:sizes, layouts:layouts,
    title:{id:'aquarium_master',name:'바다가 품은 아이',icon:'title_aquarium_master.png',
      category:'collection',rarity:'legendary',cond:'푸른 바다 친구들 인형 13종 모두 수집',
      desc:'푸른 바다의 작은 친구들을 모두 만난 당신. 깊은 바닷속에 간직되어 있던 가장 아름다운 진주를 선물할게요. 언제나 바다의 사랑과 행운이 함께하기를.',
      machineGroup:{id:'aquarium',members:ids}}
  };
  /* 푸쉬 뽑기 등록소에 이 기계를 붙인다 (push-machine.js 가 먼저 로드된다) */
  if(window.ClawPushMachines) window.ClawPushMachines.register(window.ClawAquarium);
})();
