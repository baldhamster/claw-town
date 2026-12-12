/* 보송보송 목욕탕 · Bubbly Bathhouse */
(function(){
  'use strict';
  var data = window.CLAW_DATA;
  var rows = [
    ['bath_duck','꽥꽥 고무 오리',1,'따뜻한 물 위를 둥둥 떠다니는 목욕 시간의 단짝 친구.'],
    ['bath_soap','우유 한 조각',1,'달콤한 우유 향기가 날 것만 같은 부드러운 비누예요.'],
    ['bath_bubbles','몽글 비누거품',1,'터지기 아까울 만큼 아름다운 무지갯빛 거품을 모았어요.'],
    ['bath_scrub_towel','초록 때수건',1,'조금 까칠하지만 누구보다 개운한 하루를 만들어 준답니다.'],
    ['bath_chick','샤워캡 병아리',2,'깃털이 젖는 건 싫지만 목욕탕에 놀러 오는 건 좋아해요.'],
    ['bath_snail','돌돌 수건 달팽이',2,'언제 어디서든 보송보송한 수건을 등에 메고 다녀요.'],
    ['bath_shampoo','복숭아 샴푸',2,'머리를 감을 때마다 달콤한 복숭아 향기가 솔솔!'],
    ['bath_loofah','무지개 목욕볼',2,'무지개를 한 움큼 모아 만든 것처럼 알록달록해요.'],
    ['bath_capybara','노곤노곤 카피바라',3,'따뜻한 온천과 머리 위의 귤 하나면 더 바랄 것이 없어요.'],
    ['bath_little_princess','목욕탕 꼬마 공주',3,'예쁘게 접은 양머리 수건이 오늘의 가장 마음에 드는 장식이에요.'],
    ['bath_eggs','따끈따끈 찜질방 계란',3,'목욕을 마친 뒤에 먹으면 어쩐지 두 배로 맛있는 간식.'],
    ['bath_bathtub','꿈꾸는 버블 욕조',3,'하루 동안 쌓인 걱정을 몽글몽글한 거품 속에 녹여 보세요.'],
    ['bath_secret_prince','비밀의 온천 도련님',4,'영롱한 비눗방울이 피어오르는 비밀의 온천. 그곳에서 아주 특별한 도련님을 만날 수 있대요.']
  ];
  // 반지름 대비 실루엣의 두 반축. 도련님은 몸 바깥의 작은 비눗방울을 제외한다.
  var shapes = {
    bath_capybara: [1.10,0.71],
    bath_little_princess: [0.95,1.10],
    bath_secret_prince: [0.89,1.10]
  };
  var grades = ['easy','mid','hard','secret'];
  var members = rows.map(function(row){
    var id = row[0], grade = grades[row[2]-1];
    var model = data.DOLLS.find(function(d){ return d.grade === grade; });
    data.DOLLS.push({
      id:id, name:row[1], stars:row[2], grade:grade, desc:row[3],
      weight:model.weight, grip:model.grip, size:model.size, cog:model.cog, c:model.c,
      collisionAxes:shapes[id], img:'assets/dolls/'+id+'.png', imgScale:2.06
    });
    return id;
  });
  data.MACHINES.push({
    id:'bubbly_bathhouse', cat:'theme', emoji:'🫧', name:'보송보송 목욕탕', short:'목욕탕',
    tint:'#f2a9bd', roof:'#b56589', blurb:'따뜻한 목욕탕에서 보내는 보송보송하고 행복한 하루',
    dolls:members, imgBoost:1.13,
    skin:{id:'bubbly-bathhouse', palette:{main:'#f0a6c4',cream:'#fff5ea',point:'#75bbc5',butter:'#ffd781',inner:'#e0f4fa'},
      decor:{cloudWave:true,starLights:true}},
    collection:{
      titleId:'bubbly_bathhouse_master', title:'행복은 거품을 타고',
      icon:'title_bubbly_bathhouse_master.png',
      titleDesc:'따뜻한 물결 위로 몽글몽글 피어오르는 비눗방울. 오늘의 작은 행복이 당신의 마음에도 오래도록 머물기를 바라요.',
      intro:'따뜻한 목욕탕에서 보내는 보송보송하고 행복한 하루', claimTitle:true, coins:0
    }
  });
  data.EVENT_BANNERS.unshift({
    id:'bubbly-bathhouse', kicker:'NEW COLLECTION', title:'보송보송 목욕탕',
    desc:'몽글몽글 비누거품 속,\n오늘의 행복을 뽑아 보세요!',
    image:'assets/ui/banner_bubbly_bathhouse.png', action:{machine:'bubbly_bathhouse'}
  });
})();
