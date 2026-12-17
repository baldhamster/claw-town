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

  /* 태그·이스케이프 조각을 걷어낸 평문 — 사전에 HTML 통째로 들어간 키를
     화면의 글자 노드와 맞추기 위해 쓴다. */
  function plainOf(html) {
    return String(html)
      .replace(/<[^>]*>/g, ' ')
      .replace(/\\+["']/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function literalLen(parts) {
    var n = 0;
    for (var i = 0; i < parts.length; i++) n += parts[i].length;
    return n;
  }

  function addPattern(idx, srcKey, tpl, plain) {
    var parts = srcKey.split('{0}');
    var entry = {
      re: new RegExp('^' + parts.map(escRe).join('([\\s\\S]+?)') + '$'),
      parts: parts, tpl: tpl, len: literalLen(parts), plain: !!plain,
      hasSep: /[·・|✦•◦]/.test(srcKey),
      html: /<[a-zA-Z/!]/.test(srcKey) || /<[a-zA-Z/!]/.test(tpl)
    };
    // {0} 로 시작하는 패턴은 앞두 글자로 묶을 수 없으니 빈 머리('')에 모은다
    var head = parts[0].length >= 2 ? parts[0].slice(0, 2) : '';
    (idx.blocks[head] = idx.blocks[head] || []).push(entry);
  }

  function buildPatterns(code) {
    var map = maps[code] || {};
    var idx = { blocks: {}, labels: {} };
    for (var key in map) {
      if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
      var val = map[key];
      if (!val) continue;
      var hasTag = key.indexOf('<') >= 0 || key.indexOf('\\') >= 0;
      if (key.indexOf('{0}') >= 0) {
        addPattern(idx, key, val);
        // <b>·</b> 같은 태그가 섞인 키는 태그를 지운 평문 패턴으로도 찾게 한다
        if (hasTag) {
          var pk = plainOf(key), pv = plainOf(val);
          if (pk !== key && pk.indexOf('{0}') >= 0 && pk.split('{0}').length === 2 &&
              pk.length <= 70 && HANGUL.test(pk) && pv && !HANGUL.test(pv) &&
              pv.indexOf('{0}') >= 0 && pv.split('{0}').length === 2) {
            addPattern(idx, pk, pv, true);
          }
        }
      } else if (hasTag) {
        // 통째 HTML 키만 있는 버튼·라벨(예: <small>저장됨</small>) → 평문 라벨 사전
        var lk = plainOf(key), lv = plainOf(val);
        if (lk && lv && lk !== key && lk !== lv && lk.length <= 40 && lv.length <= 40 &&
            HANGUL.test(lk) && !HANGUL.test(lv) && !idx.labels[lk]) {
          idx.labels[lk] = lv;
        }
      }
    }
    // 긴 문장 패턴이 먼저 걸리도록 (예: '{0} / {0}회' 가 '{0}회' 보다 먼저)
    // '{0}' 로 시작하는 패턴은 어느 글자로 시작해도 걸려야 하므로 따로 둔다
    idx.any = idx.blocks[''] || [];
    for (var h in idx.blocks) {
      if (!Object.prototype.hasOwnProperty.call(idx.blocks, h)) continue;
      idx.blocks[h].sort(function (a, b) { return b.len - a.len; });
    }
    idx.mix = {};
    idx.code = code;
    patternIndex[code] = idx;
    return idx;
  }

  /* 정확한 키·평문 라벨만 찾는다(패턴 없이) — 패턴에 끼워 넣을 값에 쓴다. */
  function exactLookup(code, s) {
    var map = maps[code];
    if (!map || !s) return null;
    if (Object.prototype.hasOwnProperty.call(map, s) && map[s]) return map[s];
    var idx = patternIndex[code] || buildPatterns(code);
    return idx.labels[s] || null;
  }

  function bucketFor(idx, head) {
    var mix = idx.mix || (idx.mix = {});
    var list = mix[head];
    if (list) return list;
    var own = idx.blocks[head];
    var any = idx.any || [];
    if (!own) list = any;
    else if (!any.length) list = own;
    else list = any.concat(own).sort(function (a, b) { return b.len - a.len; });
    mix[head] = list;
    return list;
  }

  var HTMLISH = /<[a-zA-Z/!]/;

  function tryPatterns(idx, s) {
    if (s.indexOf('{0}') >= 0) return null;
    var isHtml = HTMLISH.test(s);
    var list = bucketFor(idx, s.slice(0, 2));
    if (!list || !list.length) return null;
    for (var i = 0; i < list.length; i++) {
      var m = list[i].re.exec(s);
      if (!m) continue;
      // 태그를 지워 만든 평문 패턴은 값 자리에 한국어가 들어오면 다른 라벨을
      // 잘못 삼킨 것이므로 건너뛴다 (예: '보유 {0}' 가 '보유 가구'를 먹는 문제)
      // HTML 덩어리에는 평문 패턴을 걸지 않는다(태그 사이를 통째로 삼키는 사고 방지)
      if (isHtml && !list[i].html) continue;
      if (list[i].plain) {
        var bad = false;
        for (var g = 1; g < m.length; g++) if (HANGUL.test(m[g])) { bad = true; break; }
        if (bad) continue;
      }
      // 이 키에 없는 구분자(· | ✦)가 값 안에 들어오면 목록을 통째로 삼킨 것 → 양보
      if (!list[i].hasSep) {
        var ate = false;
        for (var g2 = 1; g2 < m.length; g2++) if (SEP_TEST.test(m[g2])) { ate = true; break; }
        if (ate) continue;
      }
      var tpl = list[i].tpl;
      var out = tpl;
      // {0} 가 한 키에 여러 번 나와도 앞에서부터 차례로 채운다
      for (var j = 1; j < m.length; j++) {
        var v = m[j];
        var tv = exactLookup(idx.code, v);
        out = out.replace('{0}', tv != null ? tv : v);
      }
      var need = (tpl.match(/\{0\}/g) || []).length;
      if (need > m.length - 1) out = out.replace(/\{0\}/g, '');
      return out;
    }
    return null;
  }

  /* 사전에 있는 그대로(정확히)·공백만 접어서·태그 지운 패턴으로 찾는다. */
  function basicLookup(code, src) {
    var map = maps[code];
    if (!map) return null;
    var idx = patternIndex[code] || buildPatterns(code);
    var col = src.replace(/\s+/g, ' ').trim();
    var tries = col !== src ? [col, src] : [src];
    for (var i = 0; i < tries.length; i++) {
      var s = tries[i];
      if (Object.prototype.hasOwnProperty.call(map, s) && map[s]) return map[s];
      if (idx.labels[s]) return idx.labels[s];   // 짧은 라벨이 일반 패턴보다 먼저
      var out = tryPatterns(idx, s);
      if (out != null) return out;
    }
    return null;
  }

  var CORE_CH = /[0-9A-Za-z\uAC00-\uD7A3]/;
  // '·' 는 띄어 쓴 것만 구분 기호로 본다(고양이·햄스터 처럼 붙은 이름은 그대로)
  var SEP_SPLIT = /(\s+[·・]\s*|\s*[·・]\s+|\s*[|✦•◦]\s*)/;
  var SEP_TEST = /\s[·・]\s|[|✦•◦]/;

  function edges(s) {
    var a = 0, b = s.length;
    while (a < b && !CORE_CH.test(s.charAt(a))) a++;
    while (b > a && !CORE_CH.test(s.charAt(b - 1))) b--;
    return { lead: s.slice(0, a), body: s.slice(a, b), trail: s.slice(b) };
  }

  /* 조립된 문구 — 앞뒤 이모지·별점, 구분 기호로 이은 목록, 뒤에 붙은 괄호.
     한국어가 남는 조각이 하나라도 있으면 통째로 포기한다(반쪽 번역 방지). */
  function composeLookup(code, src, depth) {
    if (depth <= 0) return null;
    var s = src.replace(/\s+/g, ' ').trim();
    if (!HANGUL.test(s)) return null;
    // HTML 덩어리는 조각내 번역하지 않는다(속성·태그 사이가 어긋날 수 있음)
    if (/<[a-zA-Z/!]/.test(s)) return null;

    var e = edges(s);
    if (e.body && (e.lead || e.trail)) {
      // 1) 앞 장식만 떼고 뒤는 그대로 (예: '🗓️ 매일 0시 … (보관 7일)')
      if (e.lead) {
        var rest = s.slice(e.lead.length);
        var hit = basicLookup(code, rest);
        if (hit != null) return e.lead + hit;
      }
      // 2) 앞뒤 장식을 모두 떼고 (예: '레어 ★★★☆☆')
      var core = basicLookup(code, e.body) || composeLookup(code, e.body, depth - 1);
      if (core != null) return e.lead + core + e.trail;
    }

    var pieces = s.split(SEP_SPLIT);
    if (pieces.length > 1) {
      var ok = true, any = false;
      for (var i = 0; i < pieces.length; i++) {
        if (i % 2 === 1) continue;   // 구분 기호는 그대로 둔다
        var p = pieces[i];
        if (!p || !HANGUL.test(p)) continue;
        var o = basicLookup(code, p) || composeLookup(code, p, depth - 1);
        if (o == null) { ok = false; break; }
        pieces[i] = o;
        any = true;
      }
      if (ok && any) return pieces.join('');
    }

    var par = /^(.+?)\s*(\([^()]*\))$/.exec(s);
    if (par && HANGUL.test(par[1])) {
      var head = basicLookup(code, par[1]) || composeLookup(code, par[1], depth - 1);
      if (head != null) return head + ' ' + par[2];
    }
    return null;
  }

  function lookup(code, src) {
    var map = maps[code];
    if (!map) return null;
    var c = cache[code];
    if (c && Object.prototype.hasOwnProperty.call(c, src)) return c[src] || null;
    var out = basicLookup(code, src);
    if (out == null) out = composeLookup(code, src, 2);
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
    if (el.getAttribute && el.getAttribute('data-i18n-skip') != null) return;
    if (el.getAttribute && el.getAttribute('translate') === 'no') return;
    if (SKIP_TAGS[el.tagName]) {
      // 캔버스·SVG 도 바깥 설명(aria-label 등)은 번역한다 — 안쪽 내용은 그대로
      if (el.hasAttribute) {
        for (var a = 0; a < ATTRS.length; a++) if (el.hasAttribute(ATTRS[a])) attrOf(el, ATTRS[a]);
      }
      return;
    }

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

  /* ---------------- 언어 전환 버튼 (EN 은 상단 바에서 빠지고 회원가입·프로필의 .lang-pick 으로 옮겼다.
     예전 HTML 이 캐시에 남아 있어도 깨지지 않도록 #btnLang·#langSheetBtn 이 있으면 살려 둔다) ---------------- */

  function paintLangPickers() {
    if (!doc || !doc.querySelectorAll) return;
    var picks = doc.querySelectorAll('.lang-pick [data-lang]');
    for (var i = 0; i < picks.length; i++) {
      var on = picks[i].getAttribute('data-lang') === lang;
      picks[i].classList.toggle('on', on);
      picks[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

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
    paintLangPickers();
  }

  function toggle() { setLang(lang === 'ko' ? 'en' : 'ko'); }

  /* .lang-pick 버튼은 모달을 다시 그릴 때마다 새로 생기므로 문서 하나에 위임한다 */
  function bindPickers() {
    if (!doc || doc.__i18nPick) return;
    doc.__i18nPick = true;
    doc.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t.nodeType === 1) {
        if (t.hasAttribute && t.hasAttribute('data-lang') &&
            t.closest && t.closest('.lang-pick')) {
          setLang(t.getAttribute('data-lang'));
          return;
        }
        t = t.parentNode;
      }
    }, false);
  }

  function bind() {
    var hud = doc.getElementById('btnLang');
    if (hud) hud.addEventListener('click', toggle);
    var sheet = doc.getElementById('langSheetBtn');
    if (sheet) sheet.addEventListener('click', toggle);
    bindPickers();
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
    applyDom: applyDom, paintLangPickers: paintLangPickers, KEY: LS_KEY
  };
  root.I18n = api;

  if (doc) {
    if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
    else init();
  }
})(typeof window !== 'undefined' ? window : this, typeof document !== 'undefined' ? document : null);
