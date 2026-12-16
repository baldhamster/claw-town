/* =========================================================
   i18n.js — 클로 타운 한/영 다국어(i18n) 코어
   ---------------------------------------------------------
   · 언어 상태는 localStorage `clawtown_lang` ('ko' | 'en') 에 저장한다.
   · 사전은 js/i18n-en.js 의 window.I18N_EN (한국어 원문 → 영어) 이다.
   · 영어 번역이 비어 있으면 한국어 원문이 그대로 보인다(빈칸·undefined 없음).
   · 화면 문구는 세 가지 경로로 번역된다.
       1) data-i18n / data-i18n-html 속성이 붙은 요소
       2) 코드가 넣는 textContent · innerHTML (같은 한국어 문장이면 자동 번역)
       3) 그 밖에 DOM 에 새로 생긴 글자 노드 (MutationObserver 가 따라간다)
   · 한국어 모드에서는 아무것도 바꾸지 않는다(원래 화면 그대로).
   ---------------------------------------------------------
   쓰는 법
     I18n.t('뽑기')                     → 지금 언어의 문구 (없으면 한국어)
     I18n.t('코인 {0}개', [12])          → 숫자 끼워 넣기
     I18n.getLang() / I18n.setLang('en') / I18n.onChange(fn) / I18n.applyDom(el)
     새 문구를 번역하려면 js/i18n-en.js 에 "한국어 원문": "English" 한 줄 추가.
   ========================================================= */
(function (root, doc) {
  'use strict';

  var LS_KEY = 'clawtown_lang';
  var DEFAULT_LANG = 'ko';
  var LANGS = [
    { code: 'ko', name: '한국어', short: 'KO' },
    { code: 'en', name: 'English', short: 'EN' }
  ];
  var HANGUL = /[\uac00-\ud7a3]/;
  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, CANVAS: 1, SVG: 1 };
  var ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];

  var lang = DEFAULT_LANG;
  var maps = {};        // code -> { '한국어 원문': 'English' }
  var patternIndex = {}; // code -> { prefix: [ {re, parts} ], all: [...] }
  var cache = {};       // code -> { src: translated | '' }
  var listeners = [];
  var writing = 0;

  /* ---------------- 사전 ---------------- */

  function addMap(code, dict, target) {
    if (!dict) return;
    var out = target || (maps[code] = maps[code] || {});
    for (var k in dict) {
      if (!Object.prototype.hasOwnProperty.call(dict, k)) continue;
      if (k === 'meta') continue;
      var v = dict[k];
      if (typeof v === 'object' && v) {
        if (v.ko != null || v.en != null) {
          // { ko: '…', en: '…' } 형태도 받아 준다(다른 언어 사전을 붙일 때)
          v = v[code] || v.en || '';
        } else {
          addMap(code, v, out);   // 구역(section) 묶음은 한 단계 더 들어간다
          continue;
        }
      }
      if (typeof v === 'string' && v) out[k] = v;
    }
    patternIndex[code] = null;
    cache[code] = null;
  }

  function register(code, dict) {
    addMap(code, dict);
    LANGS.forEach(function (l) {
      if (l.code === code) return;
    });
  }

  function escRe(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function buildPatterns(code) {
    var map = maps[code] || {};
    var idx = { blocks: {} };
    for (var key in map) {
      if (key.indexOf('{0}') < 0) continue;
      var parts = key.split('{0}');
      var entry = { re: new RegExp('^' + parts.map(escRe).join('([\\s\\S]+?)') + '$'), parts: parts };
      var head = parts[0].slice(0, 2);
      (idx.blocks[head] = idx.blocks[head] || []).push(entry);
    }
    for (var h in idx.blocks) idx.blocks[h].sort(function (a, b) { return b.parts[0].length - a.parts[0].length; });
    patternIndex[code] = idx;
    return idx;
  }

  function lookup(code, src) {
    var map = maps[code];
    if (!map) return null;
    var c = cache[code];
    if (c && Object.prototype.hasOwnProperty.call(c, src)) return c[src] || null;
    var out = null;
    if (Object.prototype.hasOwnProperty.call(map, src) && map[src]) out = map[src];
    if (out == null && src.indexOf('{0}') < 0) {
      var idx = patternIndex[code] || buildPatterns(code);
      var head = src.slice(0, 2);
      var list = (idx.blocks[head] || []);
      for (var i = 0; i < list.length; i++) {
        var m = list[i].re.exec(src);
        if (!m) continue;
        var t = maps[code][list[i].parts.join('{0}')];
        if (!t) continue;
        out = t;
        for (var j = 1; j < m.length; j++) out = out.replace('{' + (j - 1) + '}', m[j]);
        break;
      }
    }
    if (!c) c = cache[code] = {};
    if (Object.keys(c).length > 1200) c = cache[code] = {};
    c[src] = out || '';
    return out;
  }

  function fill(str, vars) {
    if (!vars) return str;
    if (Array.isArray(vars)) {
      for (var i = 0; i < vars.length; i++) str = str.split('{' + i + '}').join(vars[i] == null ? '' : String(vars[i]));
      return str;
    }
    for (var k in vars) {
      if (!Object.prototype.hasOwnProperty.call(vars, k)) continue;
      str = str.split('{' + k + '}').join(vars[k] == null ? '' : String(vars[k]));
    }
    return str;
  }

  /* ---------------- 공개 API ---------------- */

  function t(text, vars) {
    if (text == null) return '';
    text = String(text);
    if (lang === 'ko') return fill(text, vars);
    var out = lookup(lang, text);
    if (out == null) return fill(text, vars);
    return fill(out, vars);
  }

  /* 번역문이 있을 때만 바꾼다(HTML 조각용). 없으면 원문 그대로. */
  function tr(text) {
    if (text == null) return text;
    text = String(text);
    if (lang === 'ko') return text;
    var out = lookup(lang, text);
    return out == null ? text : out;
  }

  function has(text) {
    return lang !== 'ko' && lookup(lang, String(text)) != null;
  }

  function getLang() { return lang; }

  function langInfo(code) {
    code = code || lang;
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return LANGS[i];
    return LANGS[0];
  }

  function setLang(code, opts) {
    code = String(code || '').toLowerCase().slice(0, 2);
    if (code !== 'ko' && code !== 'en') code = DEFAULT_LANG;
    opts = opts || {};
    var changed = code !== lang;
    lang = code;
    try { root.localStorage.setItem(LS_KEY, code); } catch (e) {}
    if (doc && doc.documentElement) {
      doc.documentElement.lang = code;
      doc.documentElement.setAttribute('data-lang', code);
    }
    paintLangButtons();
    if (!opts.silent) {
      applyDom(doc.body);
      for (var i = 0; i < listeners.length; i++) {
        try { listeners[i](code); } catch (e) { if (root.console) console.error(e); }
      }
      try { doc.dispatchEvent(new CustomEvent('claw:i18n', { detail: { lang: code, changed: changed } })); } catch (e) {}
    }
    return code;
  }

  function onChange(fn) { if (typeof fn === 'function') listeners.push(fn); }
  function available() { return LANGS.slice(); }

  /* ---------------- DOM 번역 ---------------- */

  function source(node) {
    // 우리가 써 넣은 번역문이면 원래 한국어를 돌려준다.
    if (node.__i18nOut != null && node.nodeValue === node.__i18nOut) return node.__i18nSrc;
    return node.nodeValue;
  }

  function textNode(node) {
    var cur = node.nodeValue;
    if (!cur) return;
    var src = source(node);
    if (src == null) return;
    var key = src.trim();
    if (!key || !HANGUL.test(key)) {
      if (lang === 'ko' && cur !== src) { writing++; node.nodeValue = src; writing--; }
      return;
    }
    var out = lang === 'ko' ? null : lookup(lang, key);
    node.__i18nSrc = src;
    var val;
    if (out == null) {
      val = src;
    } else {
      var lead = /^\s*/.exec(src)[0];
      var trail = /\s*$/.exec(src)[0];
      val = lead + out + trail;
    }
    node.__i18nOut = val;
    if (cur !== val) { writing++; node.nodeValue = val; writing--; }
  }

  function attrOf(el, name) {
    var v = el.getAttribute(name);
    if (!v) return;
    var store = el.__i18nAttr || (el.__i18nAttr = {});
    var src = store[name] != null ? store[name] : v;
    if (store[name] != null && v === (el.__i18nSet && el.__i18nSet[name])) src = store[name];
    store[name] = src;
    if (!HANGUL.test(src)) return;
    var out = lang === 'ko' ? null : lookup(lang, src.trim());
    var val = out == null ? src : out;
    el.__i18nSet = el.__i18nSet || {};
    el.__i18nSet[name] = val;
    if (v !== val) { writing++; el.setAttribute(name, val); writing--; }
  }

  function element(el) {
    if (!el || el.nodeType !== 1) return;
    if (SKIP_TAGS[el.tagName]) return;
    if (el.getAttribute && el.getAttribute('data-i18n-skip') != null) return;
    if (el.getAttribute && el.getAttribute('translate') === 'no') return;

    if (el.hasAttribute('data-i18n-html')) {
      // 통째로 바꾸는 문장(<b>·<br> 포함). 처음 본 순간의 HTML 이 원문이다.
      if (el.__i18nSrcHtml == null) {
        el.__i18nSrcHtml = el.innerHTML;
        el.__i18nOutHtml = el.innerHTML;
        if (lang === 'ko') return;
      }
      var outHtml = lang === 'ko' ? el.__i18nSrcHtml : tr(el.__i18nSrcHtml);
      if (el.__i18nOutHtml !== outHtml) {
        el.__i18nOutHtml = outHtml;
        writing++;
        el.innerHTML = outHtml;
        writing--;
      }
      return; // 안쪽 글자는 번역문에 이미 들어 있다
    } else if (el.hasAttribute('data-i18n')) {
      var srcTxt = el.__i18nSrcText != null ? el.__i18nSrcText : el.textContent;
      el.__i18nSrcText = srcTxt;
      var outTxt = lang === 'ko' ? srcTxt : t(srcTxt.trim());
      if (el.__i18nOutText !== outTxt || el.textContent !== outTxt) {
        el.__i18nOutText = outTxt;
        writing++;
        el.textContent = outTxt;
        writing--;
        return;
      }
    }

    if (el.getAttribute) {
      for (var i = 0; i < ATTRS.length; i++) {
        if (el.hasAttribute(ATTRS[i])) attrOf(el, ATTRS[i]);
      }
    }
  }

  function walk(node) {
    if (!node) return;
    if (node.nodeType === 3) { textNode(node); return; }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    if (node.nodeType === 1) {
      if (node.getAttribute && (node.getAttribute('data-i18n-skip') != null || node.getAttribute('translate') === 'no')) return;
      element(node);
    }
    for (var c = node.firstChild; c; c = c.nextSibling) walk(c);
  }

  function applyDom(rootEl) {
    if (!doc) return;
    var start = rootEl || doc.body;
    if (!start) return;
    if (lang === 'ko' && start === doc.body && !restoreNeeded(start)) return;
    walk(start);
  }

  function restoreNeeded(el) {
    // 한국어로 되돌릴 때만 전체를 훑는다(번역된 글자가 하나라도 있으면).
    var tw = doc.createTreeWalker(el, 4 /* SHOW_TEXT */, null);
    var n;
    while ((n = tw.nextNode())) {
      if (n.__i18nOut != null && n.nodeValue !== n.__i18nSrc) return true;
    }
    return false;
  }

  /* ---------------- 코드가 넣는 textContent · innerHTML ---------------- */

  function hookHtml() {
    if (!root.Element || !Object.getOwnPropertyDescriptor) return;
    var d = Object.getOwnPropertyDescriptor(root.Element.prototype, 'innerHTML');
    if (!d || !d.set || d.set.__i18n) return;
    var set = d.set;
    var wrapped = function (v) {
      if (!writing && lang !== 'ko' && typeof v === 'string' && v && HANGUL.test(v)) v = tr(v);
      return set.call(this, v);
    };
    wrapped.__i18n = true;
    Object.defineProperty(root.Element.prototype, 'innerHTML', {
      configurable: true, enumerable: d.enumerable, get: d.get, set: wrapped
    });

    var insert = root.Element.prototype.insertAdjacentHTML;
    if (insert && !insert.__i18n) {
      var wrappedInsert = function (pos, html) {
        if (!writing && lang !== 'ko' && typeof html === 'string' && html && HANGUL.test(html)) html = tr(html);
        return insert.call(this, pos, html);
      };
      wrappedInsert.__i18n = true;
      root.Element.prototype.insertAdjacentHTML = wrappedInsert;
    }
  }

  /* ---------------- 새로 그려지는 화면 따라가기 ---------------- */

  var obs = null, queue = null, pending = null;

  function flush() {
    pending = null;
    if (!queue) return;
    var targets = queue;
    queue = null;
    if (lang === 'ko') { applyDom(doc.body); return; }
    targets.forEach(function (n) {
      if (!n || !n.isConnected) return;
      if (n.nodeType === 3) textNode(n);
      else applyDom(n);
    });
  }

  function schedule(targets) {
    if (!queue) queue = new Set();
    targets.forEach(function (n) {
      if (n && n.nodeType === 1 && n.parentNode) queue.add(n);
      else if (n && n.nodeType === 3 && n.parentNode) queue.add(n.parentNode);
    });
    if (pending) return;
    pending = root.requestAnimationFrame ? root.requestAnimationFrame(flush) : setTimeout(flush, 16);
  }

  function observe() {
    if (!doc || !root.MutationObserver || obs) return;
    obs = new root.MutationObserver(function (records) {
      if (writing) return;
      if (lang === 'ko') return;
      var bucket = [];
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'characterData') bucket.push(r.target);
        else {
          bucket.push(r.target);
          for (var j = 0; j < r.addedNodes.length; j++) bucket.push(r.addedNodes[j]);
        }
      }
      if (bucket.length) schedule(bucket);
    });
    obs.observe(doc.body, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  }

  /* ---------------- 언어 전환 버튼 ---------------- */

  function paintLangButtons() {
    if (!doc) return;
    var hud = doc.getElementById('btnLang');
    if (hud) {
      hud.textContent = lang === 'ko' ? 'EN' : 'KO';
      hud.setAttribute('aria-label', lang === 'ko' ? 'Switch to English' : '한국어로 보기');
      hud.title = lang === 'ko' ? 'English' : '한국어';
      hud.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    }
    var sheet = doc.getElementById('langSheetBtn');
    if (sheet) {
      var label = sheet.querySelector('span');
      if (label) label.textContent = lang === 'ko' ? '언어 · English' : 'Language · 한국어';
      sheet.setAttribute('aria-pressed', lang === 'en' ? 'true' : 'false');
    }
  }

  function toggle() { setLang(lang === 'ko' ? 'en' : 'ko'); }

  function bind() {
    var hud = doc.getElementById('btnLang');
    if (hud) hud.addEventListener('click', toggle);
    var sheet = doc.getElementById('langSheetBtn');
    if (sheet) sheet.addEventListener('click', toggle);
    paintLangButtons();
  }

  /* ---------------- 시작 ---------------- */

  function init() {
    // 사전 (js/i18n-en.js 가 먼저 로드된다)
    if (root.I18N_EN) addMap('en', root.I18N_EN);
    try {
      for (var c in root) {
        if (!/^I18N_[A-Z]{2}$/.test(c) || c === 'I18N_EN') continue;
        addMap(c.slice(5).toLowerCase(), root[c]);
      }
    } catch (e) {}
    var saved = null;
    try { saved = root.localStorage.getItem(LS_KEY); } catch (e) {}
    lang = saved === 'en' ? 'en' : DEFAULT_LANG;
    if (doc.documentElement) {
      doc.documentElement.lang = lang;
      doc.documentElement.setAttribute('data-lang', lang);
    }
    hookHtml();
    bind();
    if (lang !== 'ko') applyDom(doc.body);
    observe();
  }

  var api = {
    t: t, tr: tr, has: has, fill: fill,
    getLang: getLang, setLang: setLang, toggle: toggle,
    langInfo: langInfo, available: available, register: register, onChange: onChange,
    applyDom: applyDom, KEY: LS_KEY
  };
  root.I18n = api;

  if (doc) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
