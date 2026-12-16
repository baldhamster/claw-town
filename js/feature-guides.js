(() => {
  'use strict';
  const { game } = ClawTown;
  const guides = {
    'mine': [
      ['guide', '탐험 파트너를 골라 볼까? 인형마다 블록 파괴, 회복, 보석 2배, 층 복귀 등 12가지 재능 중 하나가 있어.'],
      ['thinking', '흙은 에너지 1, 돌은 2, 암석은 4, 용암은 6이 들어. 에너지가 0이 되면 탐험이 끝나니 잘 살펴봐.'],
      ['guide', '버섯은 에너지 회복, 균열은 주변 채굴, 땅굴은 층 점프, 모래시계는 재능 완충! 나머지는 ‘블록 · 강화 보기’에서 그림과 설명을 봐.'],
      ['default', '보상을 받으려면 ‘새 지형’으로 출발해. ‘같은 지형’은 연습용이라 보상이 없어.'],
      ['gentle', '보석과 무지개 원석을 모으면 공방에 들러 줘. ‘장신구’ 탭에서 장신구를 만들어 인형에게 장착할 수 있어.'],
    ],
    'myroom-fx': [
      ['point', '가구는 갖고만 있으면 효과가 안 켜져! ‘가구 효과’ 슬롯에 직접 끼워 봐. 처음엔 3칸이야.'],
    ],
    'diner': [
      ['cheer', '주방에서 감자를 깎거나 샌드위치를 만들면 코인을 벌 수 있어!'],
      ['hug', '출발 전에 ‘식사하기’도 들러 봐! 음식마다 다른 효과가 15분 동안 이어져.'],
    ],
    'events': [
      ['wave', '소원의 분수에서 하루 한 번 무료로 소원을 빌 수 있어! 한국 시간 밤 12시에 다시 빌 수 있어.'],
    ],
    'dex': [
      ['proud', '한 테마의 인형을 다 모으면 특별한 보상과 칭호를 받을 수 있어! 도감에서 빈칸을 찾아볼까?'],
    ],
  };

  function show(screen, resume, replay = false) {
    const state = game.state;
    if (NpcDialogue.busy || (!replay && state.featureGuides?.[screen])) return false;
    const owner = window.ClawCloud?.account?.id;
    const active = () => document.getElementById('screen-' + screen).classList.contains('active');
    function finish() {
      if (!active() || owner !== window.ClawCloud?.account?.id) return;
      if (!state.featureGuides?.[screen]) {
        state.featureGuides = { ...state.featureGuides, [screen]: true };
        if (!game.writeProfile()) game.toast('대화 기록을 저장하지 못했어요.');
      }
      resume?.();
    }
    const actor = screen === 'mine' ? Paco.actor : { id: 'rina', name: '리나' };
    // Translate before typewriting so the first tap advances a completed English line.
    const lines = guides[screen].map(([pose, text]) => [pose, I18n.t(text)]);
    return NpcDialogue.show({ ...actor, onSkip: () => { finish(); return true; } },
      'guide-' + screen, lines, finish);
  }

  document.addEventListener('claw:screen', ({ detail: { name } }) => {
    if (name !== 'mine' && Object.hasOwn(guides, name)) show(name);
  });

  // A native modal sits above the dialogue. Reopen the same panel without rebuilding the party.
  const panel = document.getElementById('mnPanel');
  document.getElementById('mnPanelTutorial').onclick = () => {
    if (NpcDialogue.busy) return;
    panel.close();
    const restore = () => panel.showModal();
    if (!show('mine', restore, true)) restore();
  };
  document.getElementById('mnTutorial').onclick = () => show('mine', null, true);
  window.FeatureGuides = { mine: resume => show('mine', resume) };
})();
