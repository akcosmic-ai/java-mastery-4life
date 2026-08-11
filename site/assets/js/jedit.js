/* jedit.js - a syntax-highlighting code editor with no dependencies.
 *
 * WHY NOT A LIBRARY
 * CodeMirror or Monaco would do this and more, but both mean either a CDN, which
 * breaks the offline promise, or vendoring a few hundred KB of somebody else's
 * minified JavaScript into the repo. This site's whole design is "static files
 * that work on a phone with no network", so it earns its own editor.
 *
 * HOW IT WORKS, because the trick is worth understanding
 * There is no way to colour text inside a <textarea>. So there are two layers,
 * exactly on top of each other:
 *
 *   the <pre>       holds the SAME text, tokenised into coloured <span>s. Visible.
 *   the <textarea>  sits over it with transparent text and a visible caret.
 *                   It handles all typing, selection, undo and the soft keyboard.
 *
 * You type into the textarea, you look at the pre. For the illusion to hold, both
 * must use identical font, size, line-height, padding, tab-size and white-space,
 * and their scroll positions must be kept in sync. Any mismatch and the colours
 * drift away from the characters.
 *
 * Keeping the real textarea is what makes this work on a phone: the native soft
 * keyboard, autocorrect suppression, selection handles and accessibility all come
 * for free, which is exactly what a canvas-drawn editor gives up.
 */
window.LAB = window.LAB || {};

(function () {

  var KEYWORDS = ('abstract assert break case catch class const continue default do else enum ' +
    'extends final finally for goto if implements import instanceof interface native new package ' +
    'private protected public return static strictfp super switch synchronized this throw throws ' +
    'transient try volatile while yield record sealed permits').split(' ');

  var TYPES = ('int long short byte double float boolean char void var String Object Integer Long ' +
    'Double Boolean Character Math System Arrays Objects List ArrayList Map HashMap Set HashSet ' +
    'Exception RuntimeException IllegalArgumentException IllegalStateException ' +
    'NullPointerException StringBuilder Optional Comparable Iterable Number').split(' ');

  var LITERALS = ['true', 'false', 'null'];

  function esc(s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  var KW = {}, TY = {}, LT = {};
  KEYWORDS.forEach(function (k) { KW[k] = 1; });
  TYPES.forEach(function (k) { TY[k] = 1; });
  LITERALS.forEach(function (k) { LT[k] = 1; });

  /**
   * Tokenise Java into coloured spans.
   * Order matters: comments and strings are consumed FIRST, so a keyword inside a
   * string or a // is not coloured as code. Getting that order wrong is the
   * classic highlighter bug.
   */
  function highlight(src) {
    var out = '';
    var i = 0;
    var n = src.length;

    while (i < n) {
      var c = src[i];

      // line comment
      if (c === '/' && src[i + 1] === '/') {
        var e = src.indexOf('\n', i);
        if (e === -1) { e = n; }
        out += '<span class="t-com">' + esc(src.slice(i, e)) + '</span>';
        i = e;
        continue;
      }

      // block comment
      if (c === '/' && src[i + 1] === '*') {
        var e2 = src.indexOf('*/', i + 2);
        e2 = e2 === -1 ? n : e2 + 2;
        out += '<span class="t-com">' + esc(src.slice(i, e2)) + '</span>';
        i = e2;
        continue;
      }

      // string, tolerating escapes and never running past the line
      if (c === '"') {
        var j = i + 1;
        while (j < n && src[j] !== '"' && src[j] !== '\n') { j += (src[j] === '\\' ? 2 : 1); }
        if (j < n && src[j] === '"') { j++; }
        out += '<span class="t-str">' + esc(src.slice(i, j)) + '</span>';
        i = j;
        continue;
      }

      // char literal
      if (c === "'") {
        var k = i + 1;
        while (k < n && src[k] !== "'" && src[k] !== '\n') { k += (src[k] === '\\' ? 2 : 1); }
        if (k < n && src[k] === "'") { k++; }
        out += '<span class="t-str">' + esc(src.slice(i, k)) + '</span>';
        i = k;
        continue;
      }

      // annotation
      if (c === '@' && /[A-Za-z]/.test(src[i + 1] || '')) {
        var a = i + 1;
        while (a < n && /[A-Za-z0-9_]/.test(src[a])) { a++; }
        out += '<span class="t-ann">' + esc(src.slice(i, a)) + '</span>';
        i = a;
        continue;
      }

      // number
      if (/[0-9]/.test(c)) {
        var d = i;
        while (d < n && /[0-9._xXa-fA-FLlDdFf]/.test(src[d])) { d++; }
        out += '<span class="t-num">' + esc(src.slice(i, d)) + '</span>';
        i = d;
        continue;
      }

      // word: keyword, type, literal, method name, or plain identifier
      if (/[A-Za-z_$]/.test(c)) {
        var w = i;
        while (w < n && /[A-Za-z0-9_$]/.test(src[w])) { w++; }
        var word = src.slice(i, w);
        var cls = null;
        if (KW[word]) { cls = 't-kw'; }
        else if (LT[word]) { cls = 't-lit'; }
        else if (TY[word]) { cls = 't-ty'; }
        else if (src[w] === '(') { cls = 't-fn'; }
        else if (/^[A-Z]/.test(word)) { cls = 't-ty'; }
        out += cls ? '<span class="' + cls + '">' + esc(word) + '</span>' : esc(word);
        i = w;
        continue;
      }

      out += esc(c);
      i++;
    }

    // A trailing newline needs a character after it or the last line has no height,
    // which makes the final line's colours sit one row too high.
    return out + '\n';
  }

  /**
   * Turn a container into an editor.
   * Returns { textarea, refresh } so the page keeps driving everything else.
   */
  function mount(container, opts) {
    opts = opts || {};

    container.classList.add('jedit');
    container.innerHTML =
      '<div class="jedit-gutter" aria-hidden="true">1</div>' +
      '<div class="jedit-scroll">' +
      '<pre class="jedit-hl" aria-hidden="true"></pre>' +
      '<textarea class="jedit-input" spellcheck="false" autocapitalize="off" ' +
      'autocorrect="off" autocomplete="off" translate="no" wrap="off" ' +
      'aria-label="' + (opts.label || 'Java source code') + '"></textarea>' +
      '</div>';

    var gutter = container.querySelector('.jedit-gutter');
    var hl = container.querySelector('.jedit-hl');
    var ta = container.querySelector('.jedit-input');
    var scroll = container.querySelector('.jedit-scroll');

    function refresh() {
      var text = ta.value;
      hl.innerHTML = highlight(text);

      var lines = text.split('\n').length;
      var g = [];
      for (var i = 1; i <= lines; i++) { g.push(i); }
      gutter.textContent = g.join('\n');

      // The textarea grows with the content so the page scrolls rather than the
      // box, which on a phone is far less fiddly than a nested scroll region.
      var h = Math.max(lines, opts.minLines || 16);
      ta.style.height = (h * 1.55) + 'em';
      hl.style.height = ta.style.height;
    }

    function syncScroll() {
      hl.scrollLeft = ta.scrollLeft;
      hl.scrollTop = ta.scrollTop;
      gutter.scrollTop = ta.scrollTop;
    }

    ta.addEventListener('input', function () { refresh(); if (opts.onChange) { opts.onChange(); } });
    ta.addEventListener('scroll', syncScroll);

    return { textarea: ta, refresh: refresh, highlight: highlight };
  }

  LAB.jedit = { mount: mount, highlight: highlight };
})();
