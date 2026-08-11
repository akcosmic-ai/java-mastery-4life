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

  /* ---------- caret geometry ----------
   * To float a suggestion list at the caret we need the caret's pixel position.
   * The usual trick is a hidden mirror div that duplicates every style, which is
   * fiddly and easy to get subtly wrong. Because this editor is monospaced with
   * zero letter-spacing, there is a much simpler exact answer: measure ONE
   * character, then the caret is at column times character-width. */
  function metrics(hl) {
    var probe = document.createElement('span');
    probe.textContent = 'MMMMMMMMMM';
    probe.style.position = 'absolute';
    probe.style.visibility = 'hidden';
    probe.style.whiteSpace = 'pre';
    hl.appendChild(probe);
    var r = probe.getBoundingClientRect();
    var cw = r.width / 10;
    hl.removeChild(probe);

    var cs = getComputedStyle(hl);
    var lh = parseFloat(cs.lineHeight);
    if (!lh || isNaN(lh)) { lh = parseFloat(cs.fontSize) * 1.55; }
    return { charWidth: cw, lineHeight: lh, padLeft: parseFloat(cs.paddingLeft), padTop: parseFloat(cs.paddingTop) };
  }

  /** Caret index to line and visual column, expanding tabs to the tab stop. */
  function lineCol(text, index, tabSize) {
    var line = 0;
    var col = 0;
    for (var i = 0; i < index; i++) {
      var ch = text[i];
      if (ch === '\n') { line++; col = 0; }
      else if (ch === '\t') { col += tabSize - (col % tabSize); }
      else { col++; }
    }
    return { line: line, col: col };
  }

  /**
   * Turn a container into an editor.
   * Returns { textarea, refresh } so the page keeps driving everything else.
   *
   * Pass `complete` to get a suggestion list floating AT THE CARET:
   *   complete(ctx) -> { list: [string], prefix: string }
   * where ctx is { text, caret, receiver, prefix }.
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
      '<div class="jedit-pop" hidden></div>' +
      '</div>';

    var gutter = container.querySelector('.jedit-gutter');
    var hl = container.querySelector('.jedit-hl');
    var ta = container.querySelector('.jedit-input');
    var scroll = container.querySelector('.jedit-scroll');
    var pop = container.querySelector('.jedit-pop');

    var M = null;
    var items = [];
    var sel = 0;
    var prefix = '';
    var open = false;

    function closePop() {
      open = false;
      pop.hidden = true;
      pop.innerHTML = '';
    }

    function accept(i) {
      var text = items[i];
      if (text === undefined) { return; }
      var at = ta.selectionStart;
      var before = ta.value.slice(0, at - prefix.length);
      var after = ta.value.slice(at);
      // Land the caret inside the parentheses, which is what you want next.
      var inside = text.slice(-2) === '()';
      ta.value = before + text + after;
      var pos = before.length + text.length - (inside ? 1 : 0);
      closePop();
      ta.focus();
      ta.setSelectionRange(pos, pos);
      refresh();
      if (opts.onChange) { opts.onChange(); }
    }

    function showPop() {
      if (!opts.complete) { return; }
      if (!M) { M = metrics(hl); }

      var caret = ta.selectionStart;
      // Only offer suggestions when there is no selection, otherwise accepting
      // one would silently delete the selected text.
      if (ta.selectionEnd !== caret) { return closePop(); }

      var res = opts.complete({ text: ta.value, caret: caret }) || { list: [], prefix: '' };
      items = res.list || [];
      prefix = res.prefix || '';
      if (!items.length) { return closePop(); }

      sel = 0;
      pop.innerHTML = items.map(function (x, i) {
        return '<button type="button" class="jedit-opt' + (i === 0 ? ' on' : '') +
               '" data-i="' + i + '">' + esc(x) + '</button>';
      }).join('');

      var cs = getComputedStyle(hl);
      var tabSize = parseInt(cs.tabSize, 10) || 4;
      var lc = lineCol(ta.value, caret - prefix.length, tabSize);

      var left = M.padLeft + lc.col * M.charWidth - ta.scrollLeft;
      var top = M.padTop + (lc.line + 1) * M.lineHeight - ta.scrollTop;

      pop.hidden = false;
      open = true;

      // Keep it inside the editor horizontally.
      var maxLeft = scroll.clientWidth - pop.offsetWidth - 8;
      pop.style.left = Math.max(4, Math.min(left, maxLeft)) + 'px';

      // On a phone the soft keyboard owns the bottom of the screen, so if the
      // caret sits low in the viewport the list goes ABOVE the line instead.
      var caretViewportY = ta.getBoundingClientRect().top + top;
      if (caretViewportY + pop.offsetHeight + 24 > window.innerHeight) {
        pop.style.top = Math.max(0, top - M.lineHeight - pop.offsetHeight) + 'px';
      } else {
        pop.style.top = top + 'px';
      }

      var btns = pop.querySelectorAll('.jedit-opt');
      for (var i = 0; i < btns.length; i++) {
        // mousedown, not click: click fires after the textarea has already lost
        // focus and the caret position we need has been discarded.
        btns[i].addEventListener('mousedown', function (ev) {
          ev.preventDefault();
          accept(Number(ev.currentTarget.getAttribute('data-i')));
        });
      }
    }

    function move(delta) {
      sel = (sel + delta + items.length) % items.length;
      var btns = pop.querySelectorAll('.jedit-opt');
      for (var i = 0; i < btns.length; i++) {
        btns[i].className = 'jedit-opt' + (i === sel ? ' on' : '');
      }
      if (btns[sel] && btns[sel].scrollIntoView) { btns[sel].scrollIntoView({ block: 'nearest' }); }
    }

    ta.addEventListener('keydown', function (e) {
      if (!open) { return; }
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); accept(sel); return; }
      if (e.key === 'Escape') { e.preventDefault(); closePop(); return; }
    }, true);   // capture, so it beats the page's own Tab and Enter handling

    ta.addEventListener('blur', function () { window.setTimeout(closePop, 120); });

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

    ta.addEventListener('input', function () {
      refresh();
      showPop();
      if (opts.onChange) { opts.onChange(); }
    });
    ta.addEventListener('scroll', function () { syncScroll(); closePop(); });
    ta.addEventListener('click', function () { closePop(); });

    return {
      textarea: ta,
      refresh: refresh,
      highlight: highlight,
      closeSuggestions: closePop,
      remeasure: function () { M = null; }
    };
  }

  LAB.jedit = { mount: mount, highlight: highlight };
})();
