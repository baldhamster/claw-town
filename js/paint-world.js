/* 물감 나라 대소동 · 상시 테마 크레인 */
(function(){
  'use strict';
  var data = window.CLAW_DATA;
  var rows = [
    ['red_tube','빨강이 물감',1,'조금만 눌러도 버럭 화를 내는 빨간 물감 친구. 화가 풀리고 나면 누구보다 따뜻한 그림을 그려 준답니다.'],
    ['crayon','삐뚤빼뚤 크레용',1,'반듯한 선은 재미없다고 생각하는 자신만만한 크레용. 오늘도 세상에서 가장 삐뚤빼뚤한 명작을 완성하고 있어요.'],
    ['eraser','말랑 지우개',1,'누군가의 실수를 지워 주는 마음 여린 친구. 자신의 몸이 조금씩 작아져도 다른 친구들을 돕는 일이 가장 행복하대요.'],
    ['blob','데굴데굴 물감방울',1,'어디로 굴러갈지 자신도 모르는 파란 물감방울. 지나간 자리마다 작은 파란색 발자국을 남겨요.'],
    ['brush','부스스 붓돌이',2,'머리 정리에는 관심 없는 잠꾸러기 붓. 잠결에 그린 그림이 의외로 멋진 작품이 되곤 해요.'],
    ['scribble','낙서 괴물',2,'아무렇게나 그린 낙서에서 태어난 장난꾸러기. 빈 종이를 발견하면 참지 못하고 뛰어들어요.'],
    ['cat','물감 먹은 고양이',2,'호기심에 물감통을 건드렸다가 온몸이 알록달록해진 고양이. 아무리 그루밍을 해도 색깔이 사라지지 않아요!'],
    ['turtle','팔레트 거북이',2,'등 위에 일곱 빛깔의 물감을 싣고 다니는 느긋한 거북이. 친구들이 새로운 색을 만들 수 있도록 언제나 기다려 준답니다.'],
    ['origami','종이접기 새',3,'한 장의 색종이에서 태어난 우아한 새. 자신의 날개가 세상에서 가장 아름답다고 믿고 있어요.'],
    ['ink_ghost','잉크 유령',3,'아무도 없는 작업실에서 조용히 떠다니는 잉크 유령. 달빛 아래에서만 신비로운 보랏빛 모습을 드러내요.'],
    ['dragon','무지개 물감 용',3,'서로 다른 물감들이 뒤섞여 탄생한 작은 용. 신이 나면 불꽃 대신 알록달록한 물감을 뿜어내요.'],
    ['portrait','미완성 자화상',3,'완성되기를 기다리다 지쳐 스스로 액자 밖으로 걸어 나온 그림. 언젠가 자신만의 얼굴을 완성하는 것이 꿈이에요.'],
    ['creator','세상을 그리는 아이',4,'모든 색깔이 태어나기 전부터 존재했다는 신비로운 아이. 마법의 붓을 한 번 휘두르면 아무것도 없던 세상에 새로운 색과 생명이 피어난답니다.']
  ];
  var grades = ['easy','mid','hard','secret'];
  var members = rows.map(function(row){
    var id = 'paint_'+row[0], stars = row[2], grade = grades[stars-1];
    var model = data.DOLLS.find(function(d){return d.grade === grade;});
    data.DOLLS.push({id:id,name:row[1],stars:stars,grade:grade,desc:row[3],
      species:row[0] === 'cat' ? 'cat' : undefined,
      weight:model.weight,grip:model.grip,size:model.size,cog:model.cog,c:model.c,
      img:'assets/dolls/'+id+'.png',imgScale:2.06});
    return id;
  });
  data.MACHINES.push({id:'paint_world',cat:'theme',emoji:'🎨',name:'물감 나라 대소동',short:'물감 나라',
    tint:'#b384ec',roof:'#8355af',blurb:'잠든 작업실에서 깨어난 물감 친구 13종',dolls:members,
    /* 표시 배율 — 다른 테마관(디저트·꿈나라·마법학교·산타, imgBoost:1.10)과 같은 방식으로
       동물 친구관 인형의 화면 면적(390px 폰에서 약 2,900px²)·보이는 키에 맞춘 실측값.
       물감 인형 PNG는 여백이 적어 1.10으로는 면적이 4%가량 모자라 1.13으로 통일했다. */
    imgBoost:1.13,
    skin:{id:'paint-world',palette:{main:'#ae87db',cream:'#fff4dc',point:'#e26179',butter:'#fbd666',inner:'#e8e3fa'},
      decor:{sprinkles:true}},
    collection:{titleId:'paint_world_master',title:'세상을 물들이는 자',icon:'title_paint_world_master.png',
      titleDesc:'서로 다른 열세 가지 색깔이 모여 세상에 하나뿐인 그림이 완성되었어요. 당신이 걸어가는 모든 순간이 가장 아름다운 색으로 물들기를.',
      intro:'모두가 잠든 작업실에서 시작된 알록달록한 대소동! 저마다 다른 색깔을 가진 작은 친구들을 만나 세상에 하나뿐인 그림을 완성해 보세요.',
      claimTitle:true,coins:0}
  });
  data.EVENT_BANNERS.unshift({id:'paint-world',title:'물감 나라 대소동',
    desc:'물감들이 살아 움직이기 시작했어요! 알록달록한 13명의 친구들을 만나 보세요.',
    image:'assets/ui/banner-paint-world.jpg',imageHasText:true,action:{machine:'paint_world'}});
})();
