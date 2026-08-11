/* progress.js - completion, confidence, streaks.
 *
 * The point of this file is dopamine. Learning that never visibly accumulates
 * feels like standing still even when it is not, and "I know nothing" is
 * exactly what standing still feels like. So every lesson you finish, every
 * confidence rating you give and every day you show up gets recorded and shown
 * back to you.
 *
 * The confidence numbers do double duty. Rating yourself before you see whether
 * you were right, then comparing the two, is called calibration. Getting better
 * calibrated is itself a skill, and watching it improve is good evidence against
 * the feeling that nothing is changing.
 */
window.LAB = window.LAB || {};

(function () {

  function lessonState(lessonId) {
    var s = LAB.store.read();
    return s.lessons[lessonId] || { done: false, confidence: 0, explainBack: '', at: null };
  }

  function markLessonDone(lessonId) {
    return LAB.store.update(function (s) {
      var l = s.lessons[lessonId] || { done: false, confidence: 0, explainBack: '', at: null };
      l.done = true;
      l.at = LAB.store.today();
      s.lessons[lessonId] = l;
      s.days[LAB.store.today()] = true;
      return l;
    });
  }

  function setConfidence(lessonId, value) {
    return LAB.store.update(function (s) {
      var l = s.lessons[lessonId] || { done: false, confidence: 0, explainBack: '', at: null };
      l.confidence = value;
      s.lessons[lessonId] = l;
      s.confidenceLog.push({ day: LAB.store.today(), lesson: lessonId, value: value });
      s.days[LAB.store.today()] = true;
      return l;
    });
  }

  function saveExplainBack(lessonId, text) {
    return LAB.store.update(function (s) {
      var l = s.lessons[lessonId] || { done: false, confidence: 0, explainBack: '', at: null };
      l.explainBack = text;
      s.lessons[lessonId] = l;
      return l;
    });
  }

  function touchDay() {
    LAB.store.update(function (s) {
      s.days[LAB.store.today()] = true;
    });
  }

  function recordQuiz(lessonId, score, outOf) {
    return LAB.store.update(function (s) {
      var q = s.quiz[lessonId] || { runs: 0, best: 0, outOf: outOf };
      q.runs = q.runs + 1;
      q.outOf = outOf;
      if (score > q.best) { q.best = score; }
      s.quiz[lessonId] = q;
      s.days[LAB.store.today()] = true;
      return q;
    });
  }

  function sortedDays() {
    var days = LAB.store.read().days;
    var out = [];
    for (var k in days) {
      if (Object.prototype.hasOwnProperty.call(days, k) && days[k]) { out.push(k); }
    }
    out.sort();
    return out;
  }

  /**
   * Current streak counts back from today, or from yesterday if you have not
   * done anything yet today. That way opening the site in the morning does not
   * show your streak as broken before you have had a chance to work.
   */
  function streak() {
    var s = LAB.store.read();
    var today = LAB.store.today();
    var cursor = s.days[today] ? today : LAB.store.addDays(today, -1);
    var current = 0;

    while (s.days[cursor]) {
      current++;
      cursor = LAB.store.addDays(cursor, -1);
    }

    // Longest run anywhere in the history.
    var all = sortedDays();
    var longest = 0;
    var run = 0;
    for (var i = 0; i < all.length; i++) {
      if (i > 0 && LAB.store.addDays(all[i - 1], 1) === all[i]) { run++; } else { run = 1; }
      if (run > longest) { longest = run; }
    }

    return { current: current, longest: Math.max(longest, current), daysActive: all.length };
  }

  /** How many of the given lesson ids are done. */
  function moduleProgress(lessonIds) {
    var s = LAB.store.read();
    var done = 0;
    var confidenceSum = 0;
    var confidenceCount = 0;
    for (var i = 0; i < lessonIds.length; i++) {
      var l = s.lessons[lessonIds[i]];
      if (l && l.done) { done++; }
      if (l && l.confidence) { confidenceSum += l.confidence; confidenceCount++; }
    }
    return {
      done: done,
      total: lessonIds.length,
      percent: lessonIds.length ? Math.round((done / lessonIds.length) * 100) : 0,
      avgConfidence: confidenceCount ? (confidenceSum / confidenceCount) : 0
    };
  }

  /** Average confidence per day, oldest first, for the sparkline. */
  function confidenceSeries() {
    var log = LAB.store.read().confidenceLog;
    var byDay = {};
    var order = [];
    for (var i = 0; i < log.length; i++) {
      var d = log[i].day;
      if (!byDay[d]) { byDay[d] = []; order.push(d); }
      byDay[d].push(log[i].value);
    }
    order.sort();
    var out = [];
    for (var j = 0; j < order.length; j++) {
      var vals = byDay[order[j]];
      var sum = 0;
      for (var k = 0; k < vals.length; k++) { sum += vals[k]; }
      out.push({ day: order[j], avg: sum / vals.length, n: vals.length });
    }
    return out;
  }

  /** Inline SVG sparkline. No chart library, because none is needed for this. */
  function sparklineSvg(series, width, height) {
    if (!series.length) {
      return '<p class="muted small">Rate your confidence on a lesson and this ' +
             'chart starts filling in. It plots your average rating per day, so ' +
             'you can see the trend rather than guess at it.</p>';
    }
    var w = width || 320;
    var h = height || 70;
    var pad = 6;
    var n = series.length;
    var pts = [];
    for (var i = 0; i < n; i++) {
      var x = n === 1 ? w / 2 : pad + (i * (w - pad * 2)) / (n - 1);
      // Confidence runs 1 to 5. Invert, because SVG y grows downward.
      var y = pad + ((5 - series[i].avg) / 4) * (h - pad * 2);
      pts.push(x.toFixed(1) + ',' + y.toFixed(1));
    }
    var line = '<polyline fill="none" stroke="var(--accent)" stroke-width="2" points="' + pts.join(' ') + '"/>';
    var dots = '';
    for (var j = 0; j < pts.length; j++) {
      var xy = pts[j].split(',');
      dots += '<circle cx="' + xy[0] + '" cy="' + xy[1] + '" r="2.5" fill="var(--accent)"/>';
    }
    return '<svg class="diagram" viewBox="0 0 ' + w + ' ' + h + '" role="img" ' +
           'aria-label="Average confidence per day">' +
           '<line x1="' + pad + '" y1="' + (h - pad) + '" x2="' + (w - pad) + '" y2="' + (h - pad) +
           '" stroke="var(--line)" stroke-width="1"/>' + line + dots + '</svg>' +
           '<p class="small muted">' + n + (n === 1 ? ' day' : ' days') + ' of ratings. ' +
           'Higher is more confident, on a 1 to 5 scale.</p>';
  }

  LAB.progress = {
    lessonState: lessonState,
    markLessonDone: markLessonDone,
    setConfidence: setConfidence,
    saveExplainBack: saveExplainBack,
    recordQuiz: recordQuiz,
    touchDay: touchDay,
    streak: streak,
    moduleProgress: moduleProgress,
    confidenceSeries: confidenceSeries,
    sparklineSvg: sparklineSvg
  };
})();
