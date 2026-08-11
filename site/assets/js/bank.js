/* bank.js - plugs the question banks into the existing SM-2 scheduler.
 *
 * The banks in site/banks/ use a richer card shape than Module 01's flashcards:
 * they carry a `why` (the mechanism) and a `think` (the transferable habit) on
 * top of the plain question and answer. Those two fields are the most valuable
 * part, so this adapter preserves them rather than flattening the card down to
 * front and back.
 *
 * One deck per TOPIC rather than one deck for all of them. That matters because
 * the review queue interleaves across decks, so splitting by topic means a
 * session mixes Java Core, Spring, Concurrency, SQL and Module 01 instead of
 * marching through one subject at a time. Mixed practice feels harder and
 * produces better recall, which is the whole reason for the split.
 *
 * Load order: this file must come AFTER srs.js and after the bank data files.
 */
window.LAB = window.LAB || {};
window.LAB_DECKS = window.LAB_DECKS || [];
window.BANK = window.BANK || [];

(function () {

  // Short codes so the review runner can say "module SP, lesson Transactions"
  // without a wall of text on a phone screen.
  var CODES = {
    'Java Core': 'JC',
    'Java': 'JC',
    'Modern Java': 'MJ',
    'Collections': 'CL',
    'Concurrency': 'CO',
    'JVM': 'JV',
    'Spring': 'SP',
    'Spring Boot': 'SB',
    'JPA & Hibernate': 'JP',
    'REST & API': 'RA',
    'SQL': 'SQ',
    'SQL & DB': 'SQ',
    'System Design': 'SD',
    'System': 'SD',
    'Architecture': 'SD',
    'Security & IAM': 'SE',
    'Security': 'SE',
    'Identity': 'SE',
    'Mixed': 'MX',
    'Career': 'CA',
    'Future': 'CA'
  };

  // Several source topics mean the same subject, for example "SQL" and "SQL & DB",
  // or "Security", "Identity" and "Security & IAM". They share a code so they
  // become ONE deck, otherwise the dashboard lists the same subject three times
  // and the interleaver treats them as three separate streams.
  var TITLES = {
    JC: 'Java Core', MJ: 'Modern Java', CL: 'Collections', CO: 'Concurrency',
    JV: 'JVM', SP: 'Spring', SB: 'Spring Boot', JP: 'JPA & Hibernate',
    RA: 'REST & API', SQ: 'SQL & databases', SD: 'System design & architecture',
    SE: 'Security & identity', MX: 'Mixed review', CA: 'Career', DS: 'Data structures',
    CR: 'Craft & practice', DE: 'Deep dive'
  };

  function codeFor(topic) {
    return CODES[topic] || topic.slice(0, 2).toUpperCase();
  }

  function titleFor(code) {
    return TITLES[code] || code;
  }

  function register() {
    if (!window.BANK.length) { return; }

    var byTopic = {};
    var order = [];

    for (var i = 0; i < window.BANK.length; i++) {
      var c = window.BANK[i];
      var key = codeFor(c.topic);
      if (!byTopic[key]) { byTopic[key] = []; order.push(key); }
      byTopic[key].push({
        id: c.id,
        lesson: c.sub,          // the runner shows this as the "lesson"
        front: c.q,
        back: c.a,
        why: c.why || null,
        think: c.think || null,
        tags: c.tags || [],
        diff: c.diff || 2,
        topic: c.topic,
        // These cards contain intentional HTML (<code>, <b>) written by the
        // author of this repo. Renderers check this flag and insert them as
        // markup. Never set it on anything that came from outside.
        raw: true
      });
    }

    for (var j = 0; j < order.length; j++) {
      window.LAB_DECKS.push({
        module: order[j],
        title: titleFor(order[j]),
        cards: byTopic[order[j]]
      });
    }
  }

  /** Everything, flat, for the drills page to filter over. */
  function all() {
    return window.BANK.slice();
  }

  /** Distinct values of a field, in first-seen order, for filter dropdowns. */
  function distinct(field) {
    var seen = {};
    var out = [];
    for (var i = 0; i < window.BANK.length; i++) {
      var v = window.BANK[i][field];
      if (v === undefined || v === null) { continue; }
      if (!seen[v]) { seen[v] = true; out.push(v); }
    }
    return out;
  }

  function subsFor(topic) {
    var seen = {};
    var out = [];
    for (var i = 0; i < window.BANK.length; i++) {
      var c = window.BANK[i];
      if (topic !== 'all' && c.topic !== topic) { continue; }
      if (!seen[c.sub]) { seen[c.sub] = true; out.push(c.sub); }
    }
    return out;
  }

  function counts() {
    var s = LAB.store.read();
    var today = LAB.store.today();
    var res = { total: window.BANK.length, seen: 0, due: 0, byTopic: {} };

    for (var i = 0; i < window.BANK.length; i++) {
      var c = window.BANK[i];
      if (!res.byTopic[c.topic]) { res.byTopic[c.topic] = { total: 0, seen: 0 }; }
      res.byTopic[c.topic].total++;

      var st = s.cards[c.id];
      if (st) {
        res.seen++;
        res.byTopic[c.topic].seen++;
        if (LAB.store.compareDays(st.due, today) <= 0) { res.due++; }
      } else {
        res.due++;
      }
    }
    return res;
  }

  register();

  LAB.bank = {
    all: all,
    distinct: distinct,
    subsFor: subsFor,
    counts: counts,
    codeFor: codeFor
  };
})();
