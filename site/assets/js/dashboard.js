/* dashboard.js - the front page, and the review runner that lives on it.
 *
 * The order of things on this page is a deliberate nudge. Due reviews are ABOVE
 * new lessons, because five minutes of review is worth more than an hour of new
 * material, and whatever is at the top is what actually gets done.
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
    renderReview();
    renderDrills();
    renderModules();
    renderConfidence();
    wireData();
  }

  /* The question banks, if they have been loaded on this page. Kept optional so
     a page that does not include them still works. */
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
      'you the answer, the mechanism behind it, and the habit to carry forward. ' +
      'They share this review schedule, so the queue above already mixes them in.</p>' +
      '<table><tr><th>Topic</th><th>Seen</th></tr>' + rows + '</table>' +
      '<div class="row"><a class="btn primary" href="drills/index.html">Open the drills</a></div>';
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

    var lessonsDone = 0;
    var lessonsTotal = 0;
    for (var i = 0; i < window.LAB_CURRICULUM.length; i++) {
      var m = window.LAB_CURRICULUM[i];
      var ids = m.lessons.map(function (l) { return l.id; });
      lessonsTotal += ids.length;
      lessonsDone += LAB.progress.moduleProgress(ids).done;
    }

    document.getElementById('stats').innerHTML =
      '<div class="grid g3">' +
      stat(st.current, st.current === 1 ? 'day streak' : 'day streak') +
      stat(c.dueToday, 'cards due') +
      stat(lessonsDone + '/' + lessonsTotal, 'lessons done') +
      '</div>' +
      '<p class="small muted">' + c.total + ' cards exist, ' + c.seen + ' seen at least once, ' +
      c.mature + ' now on a schedule longer than three weeks. Longest streak: ' +
      st.longest + '.</p>';
  }

  function stat(n, k) {
    return '<div class="stat"><span class="n">' + esc(n) + '</span><span class="k">' + esc(k) + '</span></div>';
  }

  /* ---------- the review runner ---------- */

  function renderReview() {
    var el = document.getElementById('review');
    var queue = LAB.srs.due(30);

    if (!queue.length) {
      el.innerHTML = '<h2>Nothing due today</h2>' +
        '<p>The queue is empty, which means everything you have learned is still ' +
        'inside its schedule. Go do a new lesson, or stop for the day guilt free.</p>';
      return;
    }

    var i = 0;
    var done = 0;

    function draw() {
      if (i >= queue.length) {
        el.innerHTML = '<h2>Review done</h2><div class="fb ok"><b>' + done +
          ' cards reviewed</b>That is the highest-value five minutes available to you ' +
          'today, and it is already finished.</div>' +
          '<div class="row"><button data-act="more">Check for more</button></div>';
        el.querySelector('[data-act="more"]').onclick = renderReview;
        renderStats();
        return;
      }

      var item = queue[i];
      var c = item.card;
      var overdue = LAB.store.compareDays(item.dueDay, LAB.store.today()) < 0;

      // Bank cards carry intentional first-party HTML. Module 01 cards are
      // plain text and must be escaped. `raw` decides which.
      var txt = function (s) { return c.raw ? String(s == null ? '' : s) : esc(s); };

      el.innerHTML =
        '<h2>Due for review</h2>' +
        '<p class="small muted">Card ' + (i + 1) + ' of ' + queue.length +
        ' &middot; ' + esc(c.moduleTitle) + ', ' + esc(c.lesson) +
        (c.diff ? ' &middot; difficulty ' + c.diff + ' of 3' : '') +
        (overdue ? ' &middot; overdue since ' + esc(c.dueDay || item.dueDay) : '') + '</p>' +
        '<div class="card tight"><p><b>' + txt(c.front) + '</b></p>' +
        (c.code ? '<pre class="scrollx"><code>' + esc(c.code) + '</code></pre>' : '') +
        '<div id="ans"></div></div>' +
        '<div class="row" id="ctl"><button class="primary" data-act="show">Show the answer</button>' +
        '<button data-act="skip">Skip for now</button></div>';

      el.querySelector('[data-act="show"]').onclick = function () {
        var ans = '<div class="fb hm"><b>Answer</b>' + txt(c.back) + '</div>';
        // The why and the habit are the parts that make a card pay off on a
        // question it was not written for, so they are shown every time rather
        // than hidden behind another click.
        if (c.why) { ans += '<div class="fb"><b>Why</b>' + txt(c.why) + '</div>'; }
        if (c.think) { ans += '<div class="fb ok"><b>Next time</b>' + txt(c.think) + '</div>'; }
        document.getElementById('ans').innerHTML = ans;
        document.getElementById('ctl').innerHTML =
          '<button data-act="g" data-q="1">Missed it</button>' +
          '<button data-act="g" data-q="3">Hard</button>' +
          '<button data-act="g" data-q="4">Good</button>' +
          '<button data-act="g" data-q="5">Easy</button>';

        var btns = document.querySelectorAll('#ctl [data-act="g"]');
        for (var b = 0; b < btns.length; b++) {
          btns[b].onclick = function (ev) {
            var q = Number(ev.target.getAttribute('data-q'));
            LAB.srs.review(item.card.id, q);
            done++;
            i++;
            draw();
          };
        }
      };

      el.querySelector('[data-act="skip"]').onclick = function () { i++; draw(); };
    }

    draw();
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
      else if (m.state === 'catalog') { pill = 'catalog'; }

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

    // Lesson list for whichever module is ready, so the next click is obvious.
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
            '<span class="s">about ' + l.minutes + ' minutes' +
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
