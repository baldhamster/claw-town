// Only bind developer-authored UI. Player names, letters and save data keep their original text.
(function () {
  'use strict';
  const dictionary = window.ClawJapanese;
  let language = 'ko';
  try {
    if (localStorage.getItem('claw-town.language') === 'ja') language = 'ja';
  } catch (_) {}

  function text(source, ...values) {
    const message = language === 'ja' && Object.hasOwn(dictionary, source) ? dictionary[source] : source;
    return message.replace(/\{(\d+)\}/g, (token, index) => values[index] ?? token);
  }

  // Capture individual text nodes so buttons, icons, form values and event handlers survive switches.
  function bind(root) {
    const writers = [];
    function remember(value, write) {
      const key = value.trim();
      if (!Object.hasOwn(dictionary, key)) return;
      writers.push(() => write(value.replace(key, () => text(key))));
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (!node.parentElement.closest('script,style,textarea')) {
        remember(node.data, value => { node.data = value; });
      }
    }
    for (const el of root.querySelectorAll('[aria-label],[title],[alt],[placeholder]')) {
      for (const attr of ['aria-label', 'title', 'alt', 'placeholder']) {
        if (el.hasAttribute(attr)) remember(el.getAttribute(attr), value => el.setAttribute(attr, value));
      }
    }
    const paint = () => writers.forEach(write => write());
    paint();
    return paint;
  }

  const paintPage = bind(document.body);
  const koreanTitle = document.title;
  function update() {
    document.documentElement.lang = language;
    document.title = language === 'ja' ? 'クロータウン｜ぬいぐるみのクレーンゲーム村' : koreanTitle;
    paintPage();
    document.querySelectorAll('[data-language]').forEach(select => { select.value = language; });
  }
  document.addEventListener('change', event => {
    if (!event.target.matches('select[data-language]')) return;
    language = event.target.value === 'ja' ? 'ja' : 'ko';
    try { localStorage.setItem('claw-town.language', language); } catch (_) {}
    update();
    document.dispatchEvent(new Event('claw:language'));
  });
  window.ClawLanguage = { text, bind, get current() { return language; } };
  update();
})();
