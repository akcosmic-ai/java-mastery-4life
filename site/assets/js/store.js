/* store.js - everything that has to survive closing the tab.
 *
 * All of it goes in localStorage under one key, as one JSON blob. That is
 * deliberate: one key means export and import are trivial, which matters here
 * because progress does not sync between your phone and your laptop and you
 * will occasionally want to move it by hand.
 *
 * If localStorage is unavailable (some browsers block it on file:// URLs, and
 * private windows block it entirely) we fall back to an in-memory object and
 * set LAB.store.persistent = false. The site keeps working for the session and
 * the dashboard shows a warning, rather than silently losing your work.
 */
window.LAB = window.LAB || {};

(function () {
  var KEY = 'jml.v1';

  var memory = null;        // fallback when localStorage will not cooperate
  var persistent = true;

  function blank() {
    return {
      version: 1,
      cards: {},            // cardId -> SM-2 state
      lessons: {},          // lessonId -> { done, confidence, explainBack, at }
      quiz: {},             // lessonId -> { runs, best }
      confidenceLog: [],    // [{ day, lesson, value }]
      days: {},             // 'YYYY-MM-DD' -> true, for the streak
      leetcode: {},         // problem slug -> { status, at }
      parsons: {},          // parsons id -> { state, attempts, due, firstTry }

      // How many BRAND NEW cards to introduce per day. This is the single most
      // important number in the whole system. Without a cap, every card is due
      // on day one, which is how a review queue becomes something you avoid.
      settings: { newPerDay: 8 },

      // 'YYYY-MM-DD' -> how many new cards were introduced that day, so the cap
      // survives a page reload.
      intro: {}
    };
  }

  function probe() {
    try {
      var t = '__jml_probe__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return true;
    } catch (e) {
      return false;
    }
  }

  persistent = probe();

  function read() {
    if (!persistent) {
      if (!memory) { memory = blank(); }
      return memory;
    }
    try {
      var raw = window.localStorage.getItem(KEY);
      if (!raw) { return blank(); }
      var parsed = JSON.parse(raw);
      var base = blank();
      // Merge onto a blank, so a state saved by an older version of the site
      // never arrives missing a whole section.
      for (var k in base) {
        if (!Object.prototype.hasOwnProperty.call(parsed, k)) { parsed[k] = base[k]; }
      }
      return parsed;
    } catch (e) {
      return blank();
    }
  }

  function write(state) {
    if (!persistent) { memory = state; return false; }
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
      return true;
    } catch (e) {
      persistent = false;
      memory = state;
      return false;
    }
  }

  /** Read, hand the state to fn, then save whatever fn changed. */
  function update(fn) {
    var s = read();
    var out = fn(s);
    write(s);
    return out;
  }

  function today() {
    var d = new Date();
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) { m = '0' + m; }
    if (day.length < 2) { day = '0' + day; }
    return d.getFullYear() + '-' + m + '-' + day;
  }

  function addDays(isoDay, n) {
    var parts = isoDay.split('-');
    var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    d.setDate(d.getDate() + Math.round(n));
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    if (m.length < 2) { m = '0' + m; }
    if (day.length < 2) { day = '0' + day; }
    return d.getFullYear() + '-' + m + '-' + day;
  }

  /** Negative when a is before b. Whole days. */
  function compareDays(a, b) {
    if (a === b) { return 0; }
    return a < b ? -1 : 1;
  }

  function exportJson() {
    return JSON.stringify(read(), null, 2);
  }

  function importJson(text) {
    var parsed = JSON.parse(text);           // throws on bad input, on purpose
    if (!parsed || typeof parsed !== 'object') { throw new Error('not an object'); }
    write(parsed);
    return true;
  }

  function reset() {
    write(blank());
  }

  /** Read a setting, or write it when a value is passed. */
  function setting(key, value) {
    if (value === undefined) {
      var s = read();
      var def = blank().settings;
      return s.settings && s.settings[key] !== undefined ? s.settings[key] : def[key];
    }
    return update(function (s) {
      if (!s.settings) { s.settings = blank().settings; }
      s.settings[key] = value;
      return value;
    });
  }

  LAB.store = {
    read: read,
    write: write,
    update: update,
    today: today,
    addDays: addDays,
    compareDays: compareDays,
    exportJson: exportJson,
    importJson: importJson,
    reset: reset,
    setting: setting,
    get persistent() { return persistent; }
  };
})();
