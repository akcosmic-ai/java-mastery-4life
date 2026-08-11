/* dashboard.js - the front page, and the study session that lives on it.
 *
 * The session is deliberately two different things wearing one button.
 *
 *   LEARNING a new card is not a memory test. You have never seen it. So it is
 *   shown WITH its answer, its mechanism and its habit, and the only decision at
 *   the end is "start the schedule on this" or "not today". No grading, because
 *   grading yourself on material you have never met produces a meaningless number
 *   and a bad afternoon.
 *
 *   REVIEWING is a memory test, so it is graded. But the grade buttons say what
 *   they will actually do in days, computed live from that specific card, rather
 *   than asking you to trust four abstract words.
 *
 * Reviews come first, then new cards, because a review you skip is something you
 * are actively forgetting while a new card can always wait for tomorrow.
 */
window.LAB = window.LAB || {};
LAB.esc = LAB.esc || function (s) {
  return String(s === null || s === undefined ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
};

(function () {
  var esc = LAB.esc;

  function boot() {
    LAB.progress.touchDay();
    renderWarning();
    renderStats();
    renderPlan();
    renderDrills();
    renderModules();
    renderConfidence();
    wireData();
  }

  function renderWarning() {
    if (LAB.store.persistent) { return; }
    document.getElementById('warning').innerHTML =
      '<div class="warn"><b>This browser will not let this page save anything.</b> ' +
      'Some browsers block storage for pages opened directly from a file. Your work ' +
      'this session still works, but it disappears when you close the tab. Fix it by ' +
      'using the GitHub Pages URL, or by serving the folder with ' +
      '<code>npx --yes serve site</code>.</div>';
  }

  function renderStats() {
    var st = LAB.progress.streak();
    var c = LAB.srs.counts();
    var plan = LAB.srs.sessionPlan();

    var lessonsDone = 0;
    var lessonsTotal = 0;
    for (var i = 0; i < window.LAB_CURRICULUM.length; i++) {
      var ids = window.LAB_CURRICULUM[i].lessons.map(function (l) { return l.id; });
      lessonsTotal += ids.length;
      lessonsDone += LAB.progress.moduleProgress(ids).done;
    }

    document.getElementById('stats').innerHTML =
      '<div class="grid g3">' +
      stat(st.current, 'day streak') +
      stat(plan.total, 'cards today') +
      stat(lessonsDone + '/' + lessonsTotal, 'lessons done') +
      '</div>' +
      '<p class="small muted">' + c.seen + ' of ' + c.total + ' cards met at least once. ' +
      c.mature + ' are now on a schedule longer than three weeks' +
      (c.struggling ? ', and ' + c.struggling + ' keep tripping you up, which is exactly ' +
        'what the schedule is for' : '') +
      '. Longest streak: ' + st.longest + '.</p>';
  }

  function stat(n, k) {
    return '<div class="stat"><span class="n">' + esc(n) + '</span><span class="k">' + esc(k) + '</span></div>';
  }

  /* ---------- the session plan ---------- */

  function renderPlan() {
    var el = document.getElementById('review');
    var plan = LAB.srs.sessionPlan();
    var c = LAB.srs.counts();
    var cap = LAB.store.setting('newPerDay');

    if (plan.total === 0) {
      el.innerHTML = '<h2>Nothing to do today</h2>' +
        '<p>No reviews are due and you have already met today\'s ' + esc(cap) +
        ' new cards. ' + (c.unseen ? c.unseen + ' cards are still waiting, and they will ' +
        'come to you a few at a time. ' : '') +
        'Go do a lesson, or stop for the day with a clear conscience.</p>' +
        capPicker(cap);
      wireCap();
      return;
    }

    var rebuilds = LAB.parsons ? LAB.parsons.counts().due : 0;

    el.innerHTML =
      '<h2>Today</h2>' +
      '<div class="grid g3">' +
      stat(plan.review, plan.review === 1 ? 'to review' : 'to review') +
      stat(plan.learn, 'new to learn') +
      stat('~' + plan.minutes, 'minutes') +
      '</div>' +
      '<p class="small muted"><b>Reviews</b> are cards you have met before, so they are ' +
      'graded. <b>New</b> cards are shown to you with the answer, because being tested ' +
      'on something you have never seen teaches nothing. Reviews come first.' +
      (rebuilds ? ' After the cards there ' + (rebuilds === 1 ? 'is 1 code rebuild' :
        'are ' + rebuilds + ' code rebuilds') + ' waiting, which is the drill that ' +
        'actually trains writing from scratch.' : '') + '</p>' +
      '<div class="row">' +
      '<button class="primary" data-act="start">Start, ' + plan.total + ' cards</button>' +
      (plan.review ? '<button data-act="revonly">Reviews only</button>' : '') +
      (plan.learn ? '<button data-act="newonly">New only</button>' : '') +
      '</div>' +
      capPicker(cap);

    el.querySelector('[data-act="start"]').onclick = function () { runSession('both'); };
    var r = el.querySelector('[data-act="revonly"]');
    if (r) { r.onclick = function () { runSession('review'); }; }
    var n = el.querySelector('[data-act="newonly"]');
    if (n) { n.onclick = function () { runSession('new'); }; }
    wireCap();
  }

  function capPicker(cap) {
    var opts = [5, 8, 12, 20, 'all'];
    var html = '<p class="small muted" style="margin-top:1rem">New cards per day. ' +
      'Lower is not slower: it is the difference between a queue you clear and one you ' +
      'avoid. Reviews are never capped.</p><div class="row">';
    for (var i = 0; i < opts.length; i++) {
      var on = String(opts[i]) === String(cap);
      html += '<button class="small' + (on ? ' primary' : '') + '" data-cap="' + opts[i] + '">' +
              (opts[i] === 'all' ? 'no limit' : opts[i]) + '</button>';
    }
    return html + '</div>';
  }

  function wireCap() {
    var btns = document.querySelectorAll('#review [data-cap]');
    for (var i = 0; i < btns.length; i++) {
      btns[i].onclick = function (ev) {
        var v = ev.target.getAttribute('data-cap');
        LAB.store.setting('newPerDay', v === 'all' ? 'all' : Number(v));
        renderStats();
        renderPlan();
      };
    }
  }

  /* ---------- the session itself ---------- */

  function runSession(mode) {
    var el = document.getElementById('review');
    var queue = [];

    if (mode === 'both' || mode === 'review') {
      var revs = LAB.srs.reviewQueue();
      for (var i = 0; i < revs.length; i++) { queue.push({ kind: 'review', card: revs[i].card, dueDay: revs[i].dueDay }); }
    }
    if (mode === 'both' || mode === 'new') {
      var news = LAB.srs.newQueue();
      for (var j = 0; j < news.length; j++) { queue.push({ kind: 'learn', card: news[j] }); }
    }

    var i2 = 0;
    var learned = 0;
    var reviewed = 0;
    var postponed = 0;

    function finish() {
      // One next action, not a menu. If a rebuild is waiting, that is the single
      // most valuable next four minutes available, so it gets the primary button.
      var rebuilds = LAB.parsons ? LAB.parsons.counts().due : 0;

      el.innerHTML =
        '<h2>Session done</h2>' +
        '<div class="fb ok"><b>' + reviewed + ' reviewed, ' + learned + ' learned' +
        (postponed ? ', ' + postponed + ' put off' : '') + '</b>' +
        'Everything you graded has moved to a new date. The ones you found hard come ' +
        'back sooner, the ones you found easy come back much later, and that gap is the ' +
        'entire mechanism.</div>' +
        (rebuilds
          ? '<p>Cards test whether you can recognise an answer. A rebuild tests whether ' +
            'you can produce one, which is the harder and more useful thing. Four minutes.</p>' +
            '<div class="row"><a class="btn primary" href="parsons/index.html">Do one rebuild</a>' +
            '<button data-act="more">Not now</button></div>'
          : '<div class="row"><button data-act="more">Back to today</button></div>');

      var m = el.querySelector('[data-act="more"]');
      if (m) { m.onclick = function () { renderStats(); renderPlan(); }; }
      renderStats();
      renderDrills();
    }

    function draw() {
      if (i2 >= queue.length) { return finish(); }

      var item = queue[i2];
      var c = item.card;
      var txt = function (s) { return c.raw ? String(s == null ? '' : s) : esc(s); };
      var isLearn = item.kind === 'learn';
      var st = LAB.srs.stateFor(c.id);

      var head = (isLearn ? 'New card' : 'Review') + ' &middot; ' + (i2 + 1) + ' of ' + queue.length +
        ' &middot; ' + esc(c.moduleTitle) + (c.lesson ? ', ' + esc(c.lesson) : '') +
        (c.diff ? ' &middot; difficulty ' + c.diff + ' of 3' : '');
      if (!isLearn && item.dueDay && LAB.store.compareDays(item.dueDay, LAB.store.today()) < 0) {
        head += ' &middot; overdue since ' + esc(item.dueDay);
      }
      if (!isLearn) { head += ' &middot; ' + st.reps + ' right in a row'; }

      el.innerHTML =
        '<h2>' + (isLearn ? 'Learn this one' : 'Do you still have it?') + '</h2>' +
        '<p class="small muted">' + head + '</p>' +
        (isLearn
          ? '<p class="small muted">Nothing to score here. Read it, then decide whether to ' +
            'start the schedule on it.</p>'
          : '') +
        '<div class="card tight"><p><b>' + txt(c.front) + '</b></p>' +
        (c.code ? '<pre class="scrollx"><code>' + esc(c.code) + '</code></pre>' : '') +
        '<div id="ans"></div></div>' +
        '<div class="row" id="ctl">' +
        (isLearn
          ? '<button class="primary" data-act="show">Show me the answer</button>'
          : (c.think ? '<button data-act="nudge">Nudge me first</button>' : '') +
            '<button class="primary" data-act="show">Show the answer</button>') +
        '<button data-act="later">Not today</button>' +
        '</div>';

      var nudge = el.querySelector('[data-act="nudge"]');
      if (nudge) {
        nudge.onclick = function () {
          nudge.disabled = true;
          document.getElementById('ans').innerHTML =
            '<div class="fb hm"><b>A nudge, not the answer</b>' + txt(c.think) + '</div>';
        };
      }

      el.querySelector('[data-act="later"]').onclick = function () {
        LAB.srs.postpone(c.id, 3);
        postponed++;
        i2++;
        draw();
      };

      el.querySelector('[data-act="show"]').onclick = function () {
        var ans = '<div class="fb hm"><b>Answer</b>' + txt(c.back) + '</div>';
        if (c.why) { ans += '<div class="fb"><b>Why</b>' + txt(c.why) + '</div>'; }
        if (c.think) { ans += '<div class="fb ok"><b>Next time</b>' + txt(c.think) + '</div>'; }
        document.getElementById('ans').innerHTML = ans;

        if (isLearn) {
          document.getElementById('ctl').innerHTML =
            '<button class="primary" data-act="got">Got it, schedule it</button>' +
            '<button data-act="later2">Too much right now, not today</button>';
          document.getElementById('ctl').querySelector('[data-act="got"]').onclick = function () {
            LAB.srs.review(c.id, 4);
            learned++;
            i2++;
            draw();
          };
          document.getElementById('ctl').querySelector('[data-act="later2"]').onclick = function () {
            LAB.srs.postpone(c.id, 3);
            postponed++;
            i2++;
            draw();
          };
          return;
        }

        // A graded review. The buttons state their real consequence in days,
        // worked out from this card's own history rather than from averages.
        var d = LAB.srs.previewDays(c.id);
        document.getElementById('ctl').innerHTML =
          gradeBtn(1, 'Missed it', d[1]) +
          gradeBtn(3, 'Hard', d[3]) +
          gradeBtn(4, 'Good', d[4]) +
          gradeBtn(5, 'Easy', d[5]);

        var gs = document.querySelectorAll('#ctl [data-act="g"]');
        for (var b = 0; b < gs.length; b++) {
          gs[b].onclick = function (ev) {
            var btn = ev.target.closest ? ev.target.closest('button') : ev.target;
            LAB.srs.review(c.id, Number(btn.getAttribute('data-q')));
            reviewed++;
            i2++;
            draw();
          };
        }
      };
    }

    function gradeBtn(q, label, days) {
      var when = days === 1 ? 'tomorrow' : 'in ' + days + ' days';
      return '<button data-act="g" data-q="' + q + '"' + (q === 4 ? ' class="primary"' : '') + '>' +
             esc(label) + '<br><span class="small">' + esc(when) + '</span></button>';
    }

    draw();
  }

  /* ---------- drills panel ---------- */

  function renderDrills() {
    var el = document.getElementById('drills');
    if (!el) { return; }
    if (!LAB.bank) { el.style.display = 'none'; return; }

    var c = LAB.bank.counts();
    var rows = '';
    for (var t in c.byTopic) {
      if (!Object.prototype.hasOwnProperty.call(c.byTopic, t)) { continue; }
      rows += '<tr><td>' + esc(t) + '</td><td>' + c.byTopic[t].seen + ' of ' +
              c.byTopic[t].total + '</td></tr>';
    }

    el.innerHTML =
      '<h2>Drills</h2>' +
      '<p>' + c.total + ' questions on Java, Spring, concurrency and SQL. Each one gives ' +
      'you the answer, the mechanism behind it, and the habit to carry forward. They feed ' +
      'the same schedule as the lessons, a few new ones a day.</p>' +
      '<table><tr><th>Topic</th><th>Met at least once</th></tr>' + rows + '</table>' +
      '<div class="row"><a class="btn primary" href="drills/index.html">Open the drills</a></div>';
  }

  /* ---------- module map ---------- */

  function renderModules() {
    var html = '';
    for (var i = 0; i < window.LAB_CURRICULUM.length; i++) {
      var m = window.LAB_CURRICULUM[i];
      var ids = m.lessons.map(function (l) { return l.id; });
      var p = LAB.progress.moduleProgress(ids);

      var pill = 'soon';
      var pillClass = '';
      if (m.state === 'ready') { pill = p.done === p.total && p.total ? 'done' : 'ready'; pillClass = pill; }
      else if (m.state === 'catalog') { pill = 'browse'; }

      var href = m.lessons.length ? m.lessons[0].href : (m.id === '10' ? 'leetcode/index.html' : null);

      html += (href ? '<a class="modrow" href="' + esc(href) + '">' : '<div class="modrow">');
      html += '<span class="num">' + esc(m.id) + '</span><span class="body">' +
              '<span class="t">' + esc(m.title) + '</span><br>' +
              '<span class="s">' + esc(m.blurb) + '</span>';
      if (m.lessons.length) {
        html += '<div class="bar" style="margin-top:.45rem"><i style="width:' + p.percent + '%"></i></div>' +
                '<span class="s">' + p.done + ' of ' + p.total + ' lessons' +
                (p.avgConfidence ? ', average confidence ' + p.avgConfidence.toFixed(1) + ' out of 5' : '') +
                '</span>';
      }
      html += '</span><span class="pill ' + pillClass + '">' + pill + '</span>';
      html += (href ? '</a>' : '</div>');
    }

    document.getElementById('modules').innerHTML = html;

    var ready = null;
    for (var j = 0; j < window.LAB_CURRICULUM.length; j++) {
      if (window.LAB_CURRICULUM[j].lessons.length) { ready = window.LAB_CURRICULUM[j]; break; }
    }
    if (!ready) { return; }

    var lh = '<h2>Module ' + esc(ready.id) + ' lessons</h2>';
    var s = LAB.store.read();
    var nextUp = null;
    for (var k = 0; k < ready.lessons.length; k++) {
      var l = ready.lessons[k];
      var ls = s.lessons[l.id];
      var isDone = ls && ls.done;
      if (!isDone && !nextUp) { nextUp = l; }
      lh += '<a class="modrow" href="' + esc(l.href) + '">' +
            '<span class="num">' + (isDone ? '&#10003;' : '&middot;') + '</span>' +
            '<span class="body"><span class="t">' + esc(l.id) + ' ' + esc(l.title) + '</span><br>' +
            '<span class="s">about ' + l.minutes + ' minutes, 15 quiz questions' +
            (ls && ls.confidence ? ', you rated it ' + ls.confidence + ' out of 5' : '') + '</span></span>' +
            (isDone ? '<span class="pill done">done</span>' : '') +
            '</a>';
    }
    if (nextUp) {
      lh += '<div class="row"><a class="btn primary" href="' + esc(nextUp.href) + '">' +
            'Start lesson ' + esc(nextUp.id) + '</a></div>';
    }
    document.getElementById('lessons').innerHTML = lh;
  }

  function renderConfidence() {
    document.getElementById('confidence').innerHTML =
      '<h2>Confidence over time</h2>' +
      LAB.progress.sparklineSvg(LAB.progress.confidenceSeries(), 320, 70);
  }

  /* ---------- export and import ---------- */

  function wireData() {
    var out = document.getElementById('dataout');

    document.getElementById('export').onclick = function () {
      out.innerHTML = '<label class="block">Copy all of this. Paste it into the import ' +
        'box on your other device.</label><textarea id="dump" rows="8"></textarea>';
      document.getElementById('dump').value = LAB.store.exportJson();
      document.getElementById('dump').select();
    };

    document.getElementById('import').onclick = function () {
      out.innerHTML = '<label class="block">Paste an export here. This REPLACES ' +
        'everything currently stored in this browser.</label>' +
        '<textarea id="inbox" rows="8" placeholder="Paste the exported JSON"></textarea>' +
        '<div class="row"><button class="primary" id="doimport">Replace my progress</button></div>' +
        '<div id="importfb"></div>';
      document.getElementById('doimport').onclick = function () {
        try {
          LAB.store.importJson(document.getElementById('inbox').value);
          document.getElementById('importfb').innerHTML =
            '<div class="fb ok"><b>Imported</b>Reloading.</div>';
          window.setTimeout(function () { window.location.reload(); }, 700);
        } catch (e) {
          document.getElementById('importfb').innerHTML =
            '<div class="fb no"><b>That did not parse</b>It has to be the exact text from ' +
            'an export, starting with { and ending with }. Nothing was changed.</div>';
        }
      };
    };
  }

  LAB.dashboard = { boot: boot };
})();
