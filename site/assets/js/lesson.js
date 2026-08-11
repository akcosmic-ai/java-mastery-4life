/* lesson.js - turns a lesson object into the ten-beat page.
 *
 * A lesson is authored as DATA, not as HTML, and this file is the only thing
 * that renders it. That is a deliberate constraint: it makes it impossible to
 * write a lesson that quietly skips the recall beat or the visualizer, because
 * the renderer walks the same ten beats every time in the same order.
 *
 * The order is not arbitrary. Concrete example before definition, worked example
 * before you solo it, hints before answers, recall before you rate yourself.
 * Each step is set up by the one before it.
 */
window.LAB = window.LAB || {};
LAB.esc = LAB.esc || function (s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};

(function () {
  var esc = LAB.esc;

  var BEATS = [
    ['HOOK', 'Start here'],
    ['EXPLAIN', 'What is going on'],
    ['WORKED EXAMPLE', 'Watch one, then fill one in'],
    ['VISUALIZE', 'Step through it'],
    ['DO', 'Make the test pass'],
    ['READ REAL CODE', 'Predict, map, find the bug'],
    ['RECALL', 'Closed book'],
    ['EXPLAIN IT BACK', 'In your own words'],
    ['REVIEW SCHEDULE', 'What comes back, and when'],
    ['CONFIDENCE', 'Rate it and bank the win']
  ];

  function beat(n, bodyHtml, titleOverride) {
    return '<section class="beat" id="beat' + (n + 1) + '">' +
      '<span class="beat-label">' + (n + 1) + '. ' + BEATS[n][0] + '</span>' +
      '<h2>' + esc(titleOverride || BEATS[n][1]) + '</h2>' + bodyHtml + '</section>';
  }

  function pre(code) {
    return '<pre class="scrollx"><code>' + esc(code) + '</code></pre>';
  }

  function paras(list) {
    var html = '';
    for (var i = 0; i < list.length; i++) { html += '<p>' + esc(list[i]) + '</p>'; }
    return html;
  }

  function render(L) {
    var root = document.getElementById('app');
    var state = LAB.progress.lessonState(L.id);
    LAB.progress.touchDay();

    var html = '';

    /* -------- page head -------- */
    html += '<h1>' + esc(L.title) + '</h1>';
    html += '<p class="muted small">Lesson ' + esc(L.id) + ' &middot; module ' + esc(L.module) +
            ' &middot; about ' + L.minutes + ' minutes' +
            (state.done ? ' &middot; you have finished this one' : '') + '</p>';
    html += '<div class="why"><b>Why this matters at your job.</b> ' + esc(L.why) + '</div>';

    /* -------- 1. HOOK -------- */
    var h = '';
    if (L.hook.intro) { h += '<p>' + esc(L.hook.intro) + '</p>'; }
    h += pre(L.hook.code);
    if (L.hook.output) {
      h += '<p class="small muted">It prints:</p>' + pre(L.hook.output);
    }
    h += '<div class="payoff"><b>The payoff.</b> ' + esc(L.hook.payoff) + '</div>';
    html += beat(0, h);

    /* -------- 2. EXPLAIN -------- */
    var e = paras(L.explain.paras);
    if (L.explain.svg) { e += L.explain.svg; }
    if (L.explain.terms && L.explain.terms.length) {
      e += '<h3>Words used above, defined</h3>';
      for (var t = 0; t < L.explain.terms.length; t++) {
        e += '<div class="term"><b>' + esc(L.explain.terms[t].t) + '</b> ' +
             esc(L.explain.terms[t].d) + '</div>';
      }
    }
    html += beat(1, e);

    /* -------- 3. WORKED EXAMPLE -------- */
    var w = '';
    if (L.worked.intro) { w += '<p>' + esc(L.worked.intro) + '</p>'; }
    w += '<h3>Fully worked. Read it, do not type it.</h3>';
    w += pre(L.worked.solved.code);
    if (L.worked.solved.notes) {
      w += '<ul>';
      for (var n = 0; n < L.worked.solved.notes.length; n++) {
        w += '<li>' + esc(L.worked.solved.notes[n]) + '</li>';
      }
      w += '</ul>';
    }
    if (L.worked.faded) {
      w += '<h3>Now the same idea with the middle taken out</h3>';
      if (L.worked.faded.intro) { w += '<p>' + esc(L.worked.faded.intro) + '</p>'; }
      w += '<div id="faded"></div>';
    }
    html += beat(2, w);

    /* -------- 4. VISUALIZE -------- */
    var v = '';
    if (L.visualize.intro) { v += '<p>' + esc(L.visualize.intro) + '</p>'; }
    v += '<div id="viz"></div>';
    v += '<p class="small muted">Nothing here is running Java. Every step was ' +
         'written out by hand, which means each one was chosen because something ' +
         'worth noticing changed.</p>';
    html += beat(3, v);

    /* -------- 5. DO -------- */
    var d = '';
    d += '<p>Open <code>' + esc(L.doIt.file) + '</code> and make this test pass. ' +
         'From the <code>code</code> folder:</p>';
    d += pre(L.doIt.command);
    if (L.doIt.intro) { d += '<p>' + esc(L.doIt.intro) + '</p>'; }
    d += '<p class="small muted">Full brief and hint ladder: ' +
         '<code>code/01-java-foundations/EXERCISES.md</code>, ' + esc(L.doIt.exercise) + '.</p>';
    d += '<h3>Hints. Open one only after two minutes of being stuck.</h3>';
    for (var hi = 0; hi < L.doIt.hints.length; hi++) {
      d += '<details class="hint"><summary>' + esc(L.doIt.hints[hi].label) + '</summary>' +
           (L.doIt.hints[hi].code ? '<p>' + esc(L.doIt.hints[hi].body) + '</p>' + pre(L.doIt.hints[hi].code)
                                  : '<p>' + esc(L.doIt.hints[hi].body) + '</p>') +
           '</details>';
    }
    if (L.doIt.note) { d += '<div class="payoff">' + esc(L.doIt.note) + '</div>'; }
    html += beat(4, d);

    /* -------- 6. READ REAL CODE -------- */
    var r = '';
    r += '<p>' + esc(L.readcode.intro) + '</p>';
    for (var f = 0; f < L.readcode.files.length; f++) {
      r += '<h3>' + esc(L.readcode.files[f].name) + '</h3>' + pre(L.readcode.files[f].code);
    }
    r += '<h3>Three questions, in this order</h3>';
    r += '<ol>';
    for (var s2 = 0; s2 < L.readcode.tasks.length; s2++) {
      r += '<li>' + esc(L.readcode.tasks[s2].q) + '</li>';
    }
    r += '</ol>';
    r += '<p class="small muted">Write your answers down before opening anything below. ' +
         'The gap between what you predicted and what is true is the whole exercise.</p>';
    for (var s3 = 0; s3 < L.readcode.tasks.length; s3++) {
      r += '<details class="hint"><summary>Answer ' + (s3 + 1) + ': ' +
           esc(L.readcode.tasks[s3].label) + '</summary>' +
           '<p>' + esc(L.readcode.tasks[s3].a) + '</p>' +
           (L.readcode.tasks[s3].code ? pre(L.readcode.tasks[s3].code) : '') +
           '</details>';
    }
    html += beat(5, r);

    /* -------- 7. RECALL -------- */
    html += beat(6, '<p>Closed book. Do not scroll up. Getting one wrong here is the ' +
                    'system working, because a card you miss comes back tomorrow ' +
                    'instead of in a month.</p><div id="quiz"></div>');

    /* -------- 8. EXPLAIN IT BACK -------- */
    var x = '';
    x += '<p>' + esc(L.explainback.prompt) + '</p>';
    x += '<textarea id="eb" placeholder="Explain it as if to a colleague who knows programming but not Java">' +
         esc(state.explainBack || '') + '</textarea>';
    x += '<div class="row"><button class="primary" id="ebsave">Save and compare</button></div>';
    x += '<div id="ebout"></div>';
    html += beat(7, x);

    /* -------- 9. REVIEW SCHEDULE -------- */
    html += beat(8, '<p>These facts are now flashcards. The dashboard will bring them ' +
                    'back on the schedule below, which is tuned to land just before ' +
                    'you would have forgotten them.</p><div id="cards"></div>');

    /* -------- 10. CONFIDENCE -------- */
    var c = '';
    c += '<p>How solid does this feel right now? 1 is "no idea", 5 is "I could teach it".</p>';
    c += '<div class="row" id="conf">';
    for (var k = 1; k <= 5; k++) {
      c += '<button data-v="' + k + '"' + (state.confidence === k ? ' class="primary"' : '') + '>' + k + '</button>';
    }
    c += '</div><div id="confout"></div>';
    html += beat(9, c);

    /* -------- nav -------- */
    html += '<div class="row" style="margin-top:1.5rem">';
    if (L.nav && L.nav.prev) { html += '<a class="btn" href="' + esc(L.nav.prev) + '">&lt; Previous lesson</a>'; }
    html += '<a class="btn" href="../index.html">Dashboard</a>';
    if (L.nav && L.nav.next) { html += '<a class="btn" href="' + esc(L.nav.next) + '">Next lesson &gt;</a>'; }
    html += '</div>';

    root.innerHTML = html;

    /* -------- wire the interactive bits -------- */
    if (L.worked.faded) { mountFaded(L.worked.faded); }
    LAB.viz.mount(document.getElementById('viz'), window.LAB_TRACES[L.visualize.traceId]);
    LAB.quiz.mount(document.getElementById('quiz'), { lessonId: L.id, questions: L.recall });
    mountExplainBack(L);
    mountCards(L);
    mountConfidence(L);
  }

  /* Worked-example fading. The template holds {{1}}, {{2}} markers, which become
     input boxes. Filling in a gap in otherwise-correct code is much easier than
     writing from nothing, and much harder than reading. That is the point. */
  function mountFaded(faded) {
    var el = document.getElementById('faded');
    var html = esc(faded.template);
    for (var i = 0; i < faded.blanks.length; i++) {
      html = html.replace('{{' + (i + 1) + '}}',
        '<input class="blank" data-i="' + i + '" aria-label="blank ' + (i + 1) + '">');
    }
    el.innerHTML = '<pre class="scrollx"><code>' + html + '</code></pre>' +
      '<div class="row"><button class="primary" data-act="checkfaded">Check the blanks</button>' +
      '<button data-act="showfaded">Show me</button></div><div data-role="fadedfb"></div>';

    function norm(s) { return String(s || '').trim().replace(/\s+/g, ' '); }

    el.querySelector('[data-act="checkfaded"]').onclick = function () {
      var inputs = el.querySelectorAll('.blank');
      var right = 0;
      for (var i = 0; i < inputs.length; i++) {
        var ok = norm(inputs[i].value) === norm(faded.blanks[i].answer);
        inputs[i].className = 'blank ' + (ok ? 'right' : 'wrong');
        if (ok) { right++; }
      }
      var fb = el.querySelector('[data-role="fadedfb"]');
      var all = right === inputs.length;
      var why = '';
      if (!all) {
        why = '<ul>';
        for (var j = 0; j < faded.blanks.length; j++) {
          why += '<li><b>Blank ' + (j + 1) + ':</b> ' + esc(faded.blanks[j].hint) + '</li>';
        }
        why += '</ul>';
      }
      fb.innerHTML = '<div class="fb ' + (all ? 'ok' : 'hm') + '"><b>' + right + ' of ' +
        inputs.length + ' right</b>' + (all ? 'That is the pattern. You now have it in your fingers, not just your eyes.' : 'Red boxes are wrong. Hints for every blank:') + why + '</div>';
    };

    el.querySelector('[data-act="showfaded"]').onclick = function () {
      var inputs = el.querySelectorAll('.blank');
      for (var i = 0; i < inputs.length; i++) {
        inputs[i].value = faded.blanks[i].answer;
        inputs[i].className = 'blank';
      }
    };
  }

  function mountExplainBack(L) {
    var btn = document.getElementById('ebsave');
    var out = document.getElementById('ebout');
    btn.onclick = function () {
      var text = document.getElementById('eb').value;
      LAB.progress.saveExplainBack(L.id, text);

      var words = text.trim() ? text.trim().split(/\s+/).length : 0;
      var rubric = '<h3>Grade yourself against this</h3><ul>';
      for (var i = 0; i < L.explainback.rubric.length; i++) {
        rubric += '<li>' + esc(L.explainback.rubric[i]) + '</li>';
      }
      rubric += '</ul>';

      out.innerHTML =
        '<div class="fb ok"><b>Saved (' + words + ' words)</b>' +
        'Explaining something in your own words is the hardest test there is, ' +
        'because you cannot fake your way through a sentence you do not understand.</div>' +
        '<h3>A model answer</h3><p>' + esc(L.explainback.model) + '</p>' + rubric +
        '<p class="small muted">If you missed a bullet, that is the exact thing to reread. ' +
        'One bullet, not the whole lesson.</p>';
    };
  }

  function mountCards(L) {
    var el = document.getElementById('cards');
    var all = LAB.srs.allCards();
    var mine = [];
    for (var i = 0; i < all.length; i++) {
      if (L.cards.indexOf(all[i].id) !== -1) { mine.push(all[i]); }
    }
    if (!mine.length) {
      el.innerHTML = '<p class="muted small">No cards are attached to this lesson yet.</p>';
      return;
    }
    var html = '<table><tr><th>Fact</th><th>Status</th></tr>';
    for (var j = 0; j < mine.length; j++) {
      var st = LAB.srs.stateFor(mine[j].id);
      html += '<tr><td>' + esc(mine[j].front) + '</td><td class="small">' +
              esc(LAB.srs.describe(st)) + '</td></tr>';
    }
    html += '</table><p class="small muted">Clear the review queue from the dashboard ' +
            'tomorrow before starting anything new. Five minutes there beats an hour here.</p>';
    el.innerHTML = html;
  }

  function mountConfidence(L) {
    var wrap = document.getElementById('conf');
    var out = document.getElementById('confout');

    wrap.addEventListener('click', function (ev) {
      var btn = ev.target.closest ? ev.target.closest('button') : null;
      if (!btn) { return; }
      var v = Number(btn.getAttribute('data-v'));

      LAB.progress.setConfidence(L.id, v);
      LAB.progress.markLessonDone(L.id);

      var btns = wrap.querySelectorAll('button');
      for (var i = 0; i < btns.length; i++) {
        btns[i].className = Number(btns[i].getAttribute('data-v')) === v ? 'primary' : '';
      }

      // Calibration: compare what you claimed against what you scored.
      var q = LAB.store.read().quiz[L.id];
      var cal = '';
      if (q && q.outOf) {
        var scorePct = Math.round((q.best / q.outOf) * 100);
        var claimPct = (v - 1) * 25;
        var gap = claimPct - scorePct;
        if (gap > 25) {
          cal = 'You rated yourself ' + v + ' out of 5 and scored ' + scorePct +
                '% on the recall quiz. That gap is overconfidence, and it is the ' +
                'normal direction for everyone. Worth one more pass at the recall beat.';
        } else if (gap < -25) {
          cal = 'You rated yourself ' + v + ' out of 5 but scored ' + scorePct +
                '% on the recall quiz. You know this better than you think you do. ' +
                'That pattern is worth noticing, because it is probably not limited to this lesson.';
        } else {
          cal = 'You rated yourself ' + v + ' out of 5 and scored ' + scorePct +
                '%. Well calibrated. Knowing what you know is a real skill and you just showed it.';
        }
      }

      out.innerHTML = '<div class="fb ok"><b>' + esc(L.win) + '</b>' +
        'Lesson ' + esc(L.id) + ' is marked done. ' + esc(cal) + '</div>' +
        (L.nav && L.nav.next
          ? '<p>Stop here if you have used your time. Tomorrow: review queue first, ' +
            'then <a href="' + esc(L.nav.next) + '">the next lesson</a>.</p>'
          : '<p>That is the last lesson in this module. Tomorrow, clear the review queue.</p>');
    });
  }

  LAB.lesson = { render: render };
})();
