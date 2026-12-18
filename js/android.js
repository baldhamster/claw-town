(function () {
  'use strict';
  var cap = window.Capacitor;
  if (!cap || !cap.isNativePlatform?.() || cap.getPlatform() !== 'android') return;

  var plugins = cap.Plugins;
  document.addEventListener('claw:haptic', function () {
    /* 내 정보 → 진동 끄기 설정을 따른다 (웹 진동과 같은 스위치) */
    if (window.ClawVibration && !window.ClawVibration.isOn()) return;
    plugins.Haptics?.impact({ style: 'LIGHT' }).catch(function () {});
  });

  var exitDeadline = 0;
  function resetExit() { exitDeadline = 0; }
  document.addEventListener('claw:screen', resetExit);
  document.addEventListener('pointerdown', resetExit);
  document.addEventListener('visibilitychange', resetExit);

  plugins.App.addListener('backButton', function () {
    var game = window.ClawTown.game;
    if (document.getElementById('townGuide').open) {
      resetExit();
      window.ClawTownGuide.close();
      return;
    }
    var sheet = document.querySelector('.game-sheet[open]');
    if (sheet) {
      resetExit();
      sheet.close();
      return;
    }
    // These sibling overlays share a z-index and paint in document order.
    var modals = document.querySelectorAll('.modal[aria-hidden="false"]');
    if (modals.length) {
      resetExit();
      modals[modals.length - 1].querySelector('.modal-close').click();
      return;
    }
    var screen = document.querySelector('.screen.active');
    if (screen && screen.id !== 'screen-myroom') {
      resetExit();
      var back = screen.querySelector('.mr-preview-close, .mr-welcome:not([hidden]) .mr-welcome-close') ||
                 screen.querySelector('.back');
      if (back) back.click();
      else game.showScreen('myroom');
      return;
    }
    if (document.body.classList.contains('room-view')) {
      resetExit();
      document.getElementById('viewRoom').click();
      return;
    }
    if (performance.now() < exitDeadline) {
      resetExit();
      plugins.App.exitApp();
    } else {
      exitDeadline = performance.now() + 2000;
      game.toast('한 번 더 누르면 종료됩니다');
    }
  });
})();
