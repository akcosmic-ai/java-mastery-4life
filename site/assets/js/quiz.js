/* quiz.js - the active recall engine.
 *
 * Three question types, on purpose:
 *
 *   free    You write the answer from memory with nothing on screen to help,
 *           THEN reveal the model answer and grade yourself against a checklist.
 *           This is the strongest of the three, because producing an answer from
 *           nothing is the thing that actually strengthens the memory. It comes
 *           first in every quiz for that reason.
 *
 *   mc      Multiple choice. Weaker, because recognising the right answer is
 *           easier than producing it, but fast and good for boundaries and
 *           vocabulary. Every option gets an explanation, including the wrong
 *           ones, so a lucky guess still teaches you something.
 *
 *   predict Given a snippet, type what it prints. This is the closest thing to
 *           the real skill of reading unfamiliar code, which is why it appears
 *           in every module.
 *
 * Feedback is immediate and always says WHY. A grade with no reason is just a
 * score, and scores do not teach.
 */
window.LAB = window.LAB || {};
LAB.esc = LAB.esc || function (s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};

(function () {
  var esc = LAB.esc;

  /** Loose comparison for predict-the-output answers.
   *  Trims each line, collapses runs of spaces, ignores case and blank lines.
   *  Being forgiving here is deliberate: the lesson is the output, not typing. */
  function normalize(text) {
    return String(text || '')
      .replace(/\r/g, '')
      .split('\n')
      .map(function (line) { return line.trim().replace(/\s+/g, ' '); })
      .filter(function (line) { return line.length > 0; })
      .join('\n')
      .toLowerCase();
  }

  function mount(el, opts) {
    var questions = opts.questions || [];
    var lessonId = opts.lessonId || 'unknown';
    var idx = 0;
    var score = 0;
    var graded = [];

    if (!questions.length) {
      el.innerHTML = '<p class="muted">No questions for this lesson yet.</p>';
      return;
    }

    function gradeCard(q, quality) {
      if (q.card) {
        var st = LAB.srs.review(q.card, quality);
        graded.push({ card: q.card, state: st });
      }
    }

    function nextButton() {
      var last = idx === questions.length - 1;
      return '<div class="row"><button class="primary" data-act="next">' +
             (last ? 'See how I did' : 'Next question') + '</button></div>';
    }

    function head() {
      return '<p class="small muted">Question ' + (idx + 1) + ' of ' + questions.length +
             ' &middot; ' + score + ' right so far</p>';
    }

    function render() {
      if (idx >= questions.length) { return summary(); }
      var q = questions[idx];

      var html = head();
      html += '<h3>' + esc(q.q) + '</h3>';
      if (q.code) { html += '<pre class="scrollx"><code>' + esc(q.code) + '</code></pre>'; }

      if (q.type === 'free') {
        html += '<label class="block">Write it from memory first. Do not scroll up. ' +
                'A rough answer you produced yourself beats a perfect one you read.</label>' +
                '<textarea data-role="mine" placeholder="Your answer, in your own words"></textarea>' +
                '<div class="row"><button class="primary" data-act="reveal">Show the model answer</button></div>';
      } else if (q.type === 'mc') {
        html += '<div class="choices">';
        for (var i = 0; i < q.options.length; i++) {
          html += '<button class="choice" data-act="pick" data-i="' + i + '">' +
                  '<span class="mark">' + 'ABCDEFG'.charAt(i) + '</span>' +
                  '<span>' + esc(q.options[i]) + '</span></button>';
        }
        html += '</div>';
      } else if (q.type === 'predict') {
        html += '<label class="block">What does it print? One line per line of output.</label>' +
                '<textarea data-role="mine" placeholder="Type the expected output"></textarea>' +
                '<div class="row"><button class="primary" data-act="check">Check my answer</button>' +
                '<button data-act="dunno">I do not know, show me</button></div>';
      }

      html += '<div data-role="fb"></div>';
      el.innerHTML = html;
      wire(q);
    }

    function wire(q) {
      var fb = el.querySelector('[data-role="fb"]');

      el.addEventListener('click', function handler(ev) {
        var btn = ev.target.closest ? ev.target.closest('button') : null;
        if (!btn || !el.contains(btn)) { return; }
        var act = btn.getAttribute('data-act');
        if (!act) { return; }

        if (act === 'next') {
          el.removeEventListener('click', handler);
          idx++;
          render();
          return;
        }

        if (act === 'reveal') {
          btn.disabled = true;
          fb.innerHTML =
            '<div class="fb hm"><b>Model answer</b>' + esc(q.model) + '</div>' +
            (q.checklist ? checklistHtml(q.checklist) : '') +
            '<p class="small muted">Now grade yourself honestly. Nobody sees this. ' +
            'Overrating yourself only means the card comes back later than it should.</p>' +
            '<div class="row">' +
            '<button data-act="self" data-q="5">I had it</button>' +
            '<button data-act="self" data-q="3">Partly</button>' +
            '<button data-act="self" data-q="1">I missed it</button>' +
            '</div>';
          return;
        }

        if (act === 'self') {
          var qual = Number(btn.getAttribute('data-q'));
          if (qual >= 4) { score++; }
          gradeCard(q, qual);
          var st = q.card ? LAB.srs.stateFor(q.card) : null;
          fb.innerHTML += '<div class="fb ' + (qual >= 4 ? 'ok' : (qual >= 3 ? 'hm' : 'no')) + '">' +
            '<b>Recorded</b>' + (st ? 'This card is ' + esc(LAB.srs.describe(st)) + '.' :
            'Noted.') + '</div>' + nextButton();
          var sel = el.querySelectorAll('[data-act="self"]');
          for (var i = 0; i < sel.length; i++) { sel[i].disabled = true; }
          return;
        }

        if (act === 'pick') {
          var picked = Number(btn.getAttribute('data-i'));
          var right = picked === q.answer;
          var choices = el.querySelectorAll('.choice');
          for (var c = 0; c < choices.length; c++) {
            choices[c].disabled = true;
            if (c === q.answer) { choices[c].className = 'choice right'; }
            else if (c === picked) { choices[c].className = 'choice wrong'; }
          }
          if (right) { score++; }
          gradeCard(q, right ? 5 : 2);
          fb.innerHTML = '<div class="fb ' + (right ? 'ok' : 'no') + '"><b>' +
            (right ? 'Right' : 'Not this time') + '</b>' + esc(q.why) + '</div>' + nextButton();
          return;
        }

        if (act === 'check' || act === 'dunno') {
          var mine = el.querySelector('[data-role="mine"]');
          var right2 = act === 'check' && normalize(mine.value) === normalize(q.answer);
          if (right2) { score++; }
          gradeCard(q, right2 ? 5 : 2);
          fb.innerHTML = '<div class="fb ' + (right2 ? 'ok' : 'no') + '"><b>' +
            (right2 ? 'Exactly right' : 'Here is the real output') + '</b>' +
            '<pre class="scrollx"><code>' + esc(q.answer) + '</code></pre>' +
            esc(q.why) + '</div>' + nextButton();
          var cbtns = el.querySelectorAll('[data-act="check"],[data-act="dunno"]');
          for (var k = 0; k < cbtns.length; k++) { cbtns[k].disabled = true; }
          return;
        }
      });
    }

    function checklistHtml(items) {
      var html = '<p class="small muted">Did your answer contain these? Tick honestly.</p><ul>';
      for (var i = 0; i < items.length; i++) { html += '<li>' + esc(items[i]) + '</li>'; }
      return html + '</ul>';
    }

    function summary() {
      LAB.progress.recordQuiz(lessonId, score, questions.length);

      var pct = Math.round((score / questions.length) * 100);
      var tone = pct >= 80 ? 'ok' : (pct >= 50 ? 'hm' : 'no');
      var msg;
      if (pct >= 80) {
        msg = 'Solid. The cards you got right just moved further out in the schedule, ' +
              'so you will not waste time on them tomorrow.';
      } else if (pct >= 50) {
        msg = 'That is a normal first pass. The ones you missed are now scheduled for ' +
              'tomorrow, which is exactly what you want. Missing things here is the ' +
              'mechanism working, not a bad sign.';
      } else {
        msg = 'This one has not landed yet, and that is useful information rather than ' +
              'a verdict. Reread the explain and worked-example beats, then retake this. ' +
              'Nothing is lost.';
      }

      var html = '<div class="fb ' + tone + '"><b>' + score + ' out of ' + questions.length +
                 '</b>' + msg + '</div>';

      if (graded.length) {
        html += '<h3>Cards scheduled</h3><table><tr><th>Card</th><th>Next review</th></tr>';
        var seen = {};
        for (var i = 0; i < graded.length; i++) {
          if (seen[graded[i].card]) { continue; }
          seen[graded[i].card] = true;
          html += '<tr><td class="mono small">' + esc(graded[i].card) + '</td><td>' +
                  esc(LAB.srs.describe(graded[i].state)) + '</td></tr>';
        }
        html += '</table>';
      }

      html += '<div class="row"><button data-act="again">Retake this quiz</button></div>';
      el.innerHTML = html;

      var again = el.querySelector('[data-act="again"]');
      again.addEventListener('click', function () {
        idx = 0; score = 0; graded = [];
        render();
      });

      if (opts.onComplete) { opts.onComplete(score, questions.length); }
    }

    render();
  }

  LAB.quiz = { mount: mount, normalize: normalize };
})();
