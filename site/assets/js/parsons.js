/* parsons.js - the reassemble-the-code engine.
 *
 * DESIGN DECISIONS WORTH KNOWING
 *
 * Tap to move, not drag. You read this on a phone, and HTML5 drag-and-drop on
 * touch is genuinely awful. Tap a line in the pool and it joins your answer, tap
 * a line in your answer and it goes back. Two arrows reorder. Every target is a
 * full-width row, which is a much bigger tap area than a drag handle.
 *
 * The feedback is deliberately stingy. On Check it tells you how many lines from
 * the top are correct and marks the FIRST wrong slot, not every wrong slot.
 * Marking them all turns the puzzle into a colour-matching exercise you can brute
 * force without thinking. Telling you where the first divergence is makes you
 * reason about that one line.
 *
 * Distractors are reported as a count, not identified. "One line in your answer
 * does not belong" is a useful nudge. Pointing at it is doing the work for you.
 *
 * Blank lines in the source arrays are formatting only. They are stripped from
 * the puzzle, because a blank tile is not a decision.
 */
window.LAB = window.LAB || {};
LAB.esc = LAB.esc || function (s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};

(function () {
  var esc = LAB.esc;

  /* ---------- progress, kept separate from the flashcard scheduler ---------- */

  /* A Parsons problem takes two to four minutes, which is far too long to sit in
     a flashcard queue between two ten-second cards. So these get their own
     tracking with the same spacing idea: anything you needed help with comes back
     in three days. */
  function status(id) {
    var s = LAB.store.read();
    var rec = (s.parsons || {})[id];
    return rec || { state: 'todo', attempts: 0, due: null, firstTry: false };
  }

  function setStatus(id, state, firstTry) {
    return LAB.store.update(function (s) {
      if (!s.parsons) { s.parsons = {}; }
      var rec = s.parsons[id] || { state: 'todo', attempts: 0, due: null, firstTry: false };
      rec.state = state;
      rec.attempts = rec.attempts + 1;
      rec.at = LAB.store.today();
      if (state === 'solved') {
        rec.firstTry = rec.firstTry || !!firstTry;
        rec.due = LAB.store.addDays(LAB.store.today(), firstTry ? 10 : 3);
      } else {
        rec.due = LAB.store.addDays(LAB.store.today(), 1);
      }
      s.parsons[id] = rec;
      s.days[LAB.store.today()] = true;
      return rec;
    });
  }

  function isDue(id) {
    var rec = status(id);
    if (rec.state === 'todo') { return true; }
    if (!rec.due) { return true; }
    return LAB.store.compareDays(rec.due, LAB.store.today()) <= 0;
  }

  function counts() {
    var all = window.LAB_PARSONS || [];
    var res = { total: all.length, solved: 0, redo: 0, todo: 0, due: 0 };
    for (var i = 0; i < all.length; i++) {
      var rec = status(all[i].id);
      if (rec.state === 'solved') { res.solved++; }
      else if (rec.state === 'redo') { res.redo++; }
      else { res.todo++; }
      if (isDue(all[i].id)) { res.due++; }
    }
    return res;
  }

  /* ---------- the puzzle ---------- */

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function mount(el, p, opts) {
    opts = opts || {};

    var correct = p.lines.filter(function (l) { return l.trim().length > 0; });
    var pool = shuffle(correct.concat(p.distractors || []).slice());
    var answer = [];
    var checks = 0;
    var revealed = false;

    function tile(text, where, i) {
      return '<button class="ptile" data-where="' + where + '" data-i="' + i + '">' +
             '<code>' + esc(text) + '</code></button>';
    }

    function render(feedback) {
      var html = '';

      html += '<div class="pgrid">';

      html += '<div><h3 class="psub">Your answer' +
              (answer.length ? ' (' + answer.length + ' line' + (answer.length === 1 ? '' : 's') + ')' : '') +
              '</h3>';
      if (!answer.length) {
        html += '<p class="small muted">Empty. Tap lines on the ' +
                '<span class="nomob">right</span><span class="mobonly">list below</span> to add them here.</p>';
      }
      for (var i = 0; i < answer.length; i++) {
        var mark = '';
        if (feedback && feedback.firstWrong === i) { mark = ' wrong'; }
        else if (feedback && feedback.firstWrong > i) { mark = ' right'; }
        else if (feedback && feedback.firstWrong === -1) { mark = ' right'; }
        html += '<div class="prow' + mark + '">' +
                '<span class="pnum">' + (i + 1) + '</span>' +
                tile(answer[i], 'answer', i) +
                '<span class="pmove">' +
                '<button class="small" data-act="up" data-i="' + i + '" aria-label="move up">&#9650;</button>' +
                '<button class="small" data-act="down" data-i="' + i + '" aria-label="move down">&#9660;</button>' +
                '</span></div>';
      }
      html += '</div>';

      html += '<div><h3 class="psub">Available lines</h3>';
      if (!pool.length) { html += '<p class="small muted">All used.</p>'; }
      for (var j = 0; j < pool.length; j++) {
        html += '<div class="prow">' + tile(pool[j], 'pool', j) + '</div>';
      }
      html += '</div>';

      html += '</div>';

      html += '<div class="row">' +
              '<button class="primary" data-act="check">Check my answer</button>' +
              '<button data-act="clear">Start over</button>' +
              '<button data-act="reveal">Show me</button>' +
              '</div>';

      html += '<div id="pfb">' + (feedback ? feedback.html : '') + '</div>';

      el.innerHTML = html;
      wire();
    }

    function wire() {
      var tiles = el.querySelectorAll('.ptile');
      for (var i = 0; i < tiles.length; i++) {
        tiles[i].onclick = function (ev) {
          var b = ev.target.closest('.ptile');
          var where = b.getAttribute('data-where');
          var idx = Number(b.getAttribute('data-i'));
          if (where === 'pool') { answer.push(pool.splice(idx, 1)[0]); }
          else { pool.push(answer.splice(idx, 1)[0]); }
          render(null);
        };
      }

      var moves = el.querySelectorAll('[data-act="up"],[data-act="down"]');
      for (var m = 0; m < moves.length; m++) {
        moves[m].onclick = function (ev) {
          var b = ev.target.closest('button');
          var idx = Number(b.getAttribute('data-i'));
          var to = b.getAttribute('data-act') === 'up' ? idx - 1 : idx + 1;
          if (to < 0 || to >= answer.length) { return; }
          var t = answer[idx]; answer[idx] = answer[to]; answer[to] = t;
          render(null);
        };
      }

      el.querySelector('[data-act="check"]').onclick = check;
      el.querySelector('[data-act="clear"]').onclick = function () {
        pool = shuffle(correct.concat(p.distractors || []).slice());
        answer = [];
        render(null);
      };
      el.querySelector('[data-act="reveal"]').onclick = reveal;
    }

    function check() {
      checks++;

      var used = {};
      var extras = 0;
      for (var i = 0; i < answer.length; i++) {
        if (correct.indexOf(answer[i]) === -1) { extras++; }
        used[answer[i]] = true;
      }

      var firstWrong = -1;
      var limit = Math.max(answer.length, correct.length);
      for (var k = 0; k < limit; k++) {
        if (answer[k] !== correct[k]) { firstWrong = k; break; }
      }

      if (firstWrong === -1 && answer.length === correct.length) {
        var firstTry = checks === 1 && !revealed;
        setStatus(p.id, 'solved', firstTry);
        render({
          firstWrong: -1,
          html: '<div class="fb ok"><b>' + (firstTry ? 'Correct, first try' : 'Correct') + '</b>' +
                esc(p.why) + '</div>' +
                '<p class="small muted">' + (firstTry
                  ? 'Back in 10 days. A first-try solve earns a longer gap.'
                  : 'Back in 3 days, because it took ' + checks + ' attempts. That is the point of the gap.') +
                '</p>' +
                (opts.onSolved ? '<div class="row"><button data-act="next" class="primary">Next problem</button></div>' : '')
        });
        var nb = el.querySelector('[data-act="next"]');
        if (nb) { nb.onclick = function () { opts.onSolved(p.id); }; }
        return;
      }

      var msg = '';
      if (answer.length < correct.length && firstWrong >= answer.length) {
        msg = 'The first ' + answer.length + ' lines are right, and there are more to place.';
      } else if (firstWrong === 0) {
        msg = 'The very first line is not the one that starts this. What has to exist before anything else can?';
      } else {
        msg = 'The first ' + firstWrong + ' line' + (firstWrong === 1 ? '' : 's') +
              ' are right. Line ' + (firstWrong + 1) + ' is where it diverges.';
      }
      if (extras) {
        msg += extras === 1
          ? ' Also, one line in your answer does not belong in the solution at all.'
          : ' Also, ' + extras + ' lines in your answer do not belong in the solution at all.';
      }

      render({
        firstWrong: firstWrong,
        html: '<div class="fb hm"><b>Not yet, attempt ' + checks + '</b>' + esc(msg) + '</div>'
      });
    }

    function reveal() {
      revealed = true;
      setStatus(p.id, 'redo', false);
      el.innerHTML =
        '<div class="fb no"><b>The correct order</b>Read it, then press Start over and ' +
        'rebuild it from memory. Rebuilding is the part that teaches; reading it is not.</div>' +
        '<pre class="scrollx"><code>' + esc(p.lines.join('\n')) + '</code></pre>' +
        '<div class="fb"><b>Why</b>' + esc(p.why) + '</div>' +
        '<div class="row"><button class="primary" data-act="again">Start over and rebuild it</button></div>';
      el.querySelector('[data-act="again"]').onclick = function () {
        pool = shuffle(correct.concat(p.distractors || []).slice());
        answer = [];
        checks = 0;
        render(null);
      };
    }

    render(null);
  }

  LAB.parsons = {
    mount: mount,
    status: status,
    setStatus: setStatus,
    isDue: isDue,
    counts: counts
  };
})();
