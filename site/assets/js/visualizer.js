/* visualizer.js - one generic step player for hand-authored execution traces.
 *
 * WHAT THIS IS NOT: a Java interpreter. Nothing here runs Java.
 *
 * WHAT IT IS: each trace is a list of snapshots that a human wrote out by hand
 * after working through the code. A snapshot says: which line we are on, what
 * the call stack looks like, what objects exist, what has been printed, and one
 * sentence about what just happened.
 *
 * That is honest about its limits and it is also better teaching than a live
 * interpreter would be, because a human chose which moments are worth stopping
 * at. Every step you see was picked because something changed that matters.
 *
 * A trace looks like this:
 *
 *   window.LAB_TRACES['1.2-swap'] = {
 *     title: 'Passing an int versus passing an object',
 *     code: ['void demo() {', '  int a = 5;', '}'],     // one string per line
 *     steps: [
 *       {
 *         line: 1,                                       // 0-based index into code
 *         note: 'a is created and set to 5',
 *         stack: [ { name: 'demo()', vars: { a: '5' } } ],  // bottom of pile first
 *         heap:  [ { ref: '@1', type: 'Counter', fields: { value: '0' } } ],
 *         out:   ['printed so far']
 *       }
 *     ]
 *   };
 */
window.LAB = window.LAB || {};
window.LAB_TRACES = window.LAB_TRACES || {};
LAB.esc = LAB.esc || function (s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};

(function () {
  var esc = LAB.esc;

  function mount(el, trace) {
    if (!trace) {
      el.innerHTML = '<p class="warn">No trace was found for this lesson. ' +
        'That is a gap in the repo, not something you did wrong.</p>';
      return;
    }

    var i = 0;
    var timer = null;

    function codeHtml(activeLine) {
      var html = '<div class="viz-code">';
      for (var n = 0; n < trace.code.length; n++) {
        html += '<div class="viz-line' + (n === activeLine ? ' on' : '') + '">' +
                '<span class="ln">' + (n + 1) + '</span>' +
                '<span>' + esc(trace.code[n]) + '</span></div>';
      }
      return html + '</div>';
    }

    function stackHtml(stack) {
      if (!stack || !stack.length) {
        return '<p class="small muted">Nothing running yet.</p>';
      }
      // Top of the pile is the most recent call, so show it first. That is the
      // same order a stack trace prints in.
      var html = '';
      for (var n = stack.length - 1; n >= 0; n--) {
        var f = stack[n];
        var vars = [];
        for (var k in f.vars) {
          if (Object.prototype.hasOwnProperty.call(f.vars, k)) {
            vars.push(k + ' = ' + f.vars[k]);
          }
        }
        html += '<div class="frame' + (n === stack.length - 1 ? ' top' : '') + '">' +
                '<div class="fname">' + esc(f.name) + (n === stack.length - 1 ? '  &larr; running' : '') + '</div>' +
                (vars.length ? '<div class="fvars">' + esc(vars.join(', ')) + '</div>' : '') +
                '</div>';
      }
      return html;
    }

    function heapHtml(heap) {
      if (!heap || !heap.length) {
        return '<p class="small muted">No objects created yet. Plain numbers live ' +
               'in the frames on the left, not out here.</p>';
      }
      var html = '';
      for (var n = 0; n < heap.length; n++) {
        var o = heap[n];
        var fields = [];
        for (var k in o.fields) {
          if (Object.prototype.hasOwnProperty.call(o.fields, k)) {
            fields.push(k + ' = ' + o.fields[k]);
          }
        }
        html += '<div class="heapobj"><span class="href">' + esc(o.ref) + '</span> ' +
                esc(o.type) + (fields.length ? '<br>' + esc(fields.join(', ')) : '') + '</div>';
      }
      return html;
    }

    function outHtml(out) {
      if (!out || !out.length) { return '<div class="console muted">(nothing printed yet)</div>'; }
      return '<div class="console">' + esc(out.join('\n')) + '</div>';
    }

    function render() {
      var s = trace.steps[i];
      var html = '<div class="viz">';
      html += codeHtml(s.line);
      html += '<div class="viz-panels">' +
              '<div class="viz-pane"><h4>Call stack</h4>' + stackHtml(s.stack) + '</div>' +
              '<div class="viz-pane"><h4>Objects (heap)</h4>' + heapHtml(s.heap) + '</div>' +
              '<div class="viz-pane"><h4>Console</h4>' + outHtml(s.out) + '</div>' +
              '</div>';
      html += '<div class="viz-note"><b>Step ' + (i + 1) + ':</b> ' + esc(s.note) + '</div>';
      html += '<div class="viz-bar">' +
              '<button class="small" data-act="first">&#124;&lt;</button>' +
              '<button class="small" data-act="prev"' + (i === 0 ? ' disabled' : '') + '>&lt; Back</button>' +
              '<button class="small primary" data-act="next"' +
                (i === trace.steps.length - 1 ? ' disabled' : '') + '>Next &gt;</button>' +
              '<button class="small" data-act="play">' + (timer ? 'Pause' : 'Play') + '</button>' +
              '<span class="count">' + (i + 1) + ' / ' + trace.steps.length + '</span>' +
              '</div>';
      html += '<div class="viz-bar"><input type="range" min="0" max="' + (trace.steps.length - 1) +
              '" value="' + i + '" data-act="scrub" aria-label="Step through the trace"></div>';
      html += '</div>';

      el.innerHTML = html;

      el.querySelector('[data-act="first"]').onclick = function () { stop(); i = 0; render(); };
      el.querySelector('[data-act="prev"]').onclick = function () { stop(); if (i > 0) { i--; render(); } };
      el.querySelector('[data-act="next"]').onclick = function () { stop(); step(); };
      el.querySelector('[data-act="play"]').onclick = function () { timer ? stop() : play(); render(); };
      el.querySelector('[data-act="scrub"]').oninput = function (ev) {
        stop();
        i = Number(ev.target.value);
        render();
      };
    }

    function step() {
      if (i < trace.steps.length - 1) { i++; render(); return true; }
      return false;
    }

    function play() {
      stop();
      timer = window.setInterval(function () {
        if (!step()) { stop(); render(); }
      }, 1200);
    }

    function stop() {
      if (timer) { window.clearInterval(timer); timer = null; }
    }

    render();
  }

  LAB.viz = { mount: mount };
})();
