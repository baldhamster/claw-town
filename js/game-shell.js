(function () {
  'use strict';
  document.getElementById('hudGuide').addEventListener('click', function () {
    window.ClawTownGuide.open();
  });
  document.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    if (!button) return;
    if (button.closest('.atlas')) document.dispatchEvent(new Event('claw:haptic'));
    if (button.dataset.sheet) document.getElementById(button.dataset.sheet).showModal();
    var dialog = button.closest('.game-sheet');
    if (dialog && button.matches('[data-dismiss], [data-go], #btnCoupon, #mrSaveCard, [data-ev]')) dialog.close();
  }, true);

  document.addEventListener('claw:screen', function (event) {
    var name = event.detail.name;
    var previous = event.detail.previous;
    if (name === 'dex' && previous !== 'dex') {
      var back = document.querySelector('#screen-dex .back');
      back.dataset.go = previous;
      back.textContent = previous === 'myroom' ? '← 내 방으로' : '← 돌아가기';
    }
    var screen = document.getElementById('screen-' + name);
    if (screen) screen.scrollTop = 0;
  });
})();
