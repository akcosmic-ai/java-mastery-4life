/* srs.js - the spaced repetition scheduler. SM-2, the algorithm behind Anki,
 * with four deliberate additions that the plain algorithm does not give you.
 *
 * WHY THE ADDITIONS EXIST
 * Plain SM-2 says "every unseen card is due now". With 206 cards that produces a
 * queue of 206 on day one, and since 92% of them are medium or hard, the honest
 * description of that experience is punishment. A queue you avoid schedules
 * nothing. So:
 *
 *   1. A DAILY CAP on brand new cards. Default 8. Reviews are never capped,
 *      because a review you skip is a card you are actively forgetting, but a
 *      new card can always wait until tomorrow.
 *   2. EASIEST FIRST. New cards are introduced in difficulty order, so you meet
 *      the 15 warm-up cards before the 55 hard ones, rather than all at once.
 *   3. LEARN versus REVIEW. A card you have never seen is not a memory test, it
 *      is teaching. It gets shown to you with its answer, no grading pressure.
 *      Only cards you have actually met before get graded.
 *   4. POSTPONE WITH NO PENALTY. "Not today" pushes a card out without touching
 *      its ease or counting a lapse, so being early costs you nothing.
 *
 * WHAT SM-2 ITSELF DOES
 * Each card keeps three numbers: interval (days until next time), ease (how easy
 * this card has been for YOU, starting 2.5) and reps (correct answers in a row).
 * Grade 3 or above counts as recalled: reps goes up and the interval grows,
 * 1 day, then 6, then previous x ease. Below 3 resets reps and brings it back
 * tomorrow, and drops the ease a little so that card stays more frequent than
 * one you have never missed. Ease never falls below 1.3, or a card you keep
 * failing would crowd out everything else forever.
 */
window.LAB = window.LAB || {};
window.LAB_DECKS = window.LAB_DECKS || [];

(function () {
  var MIN_EASE = 1.3;
  var START_EASE = 2.5;

  // A year is far enough. Left uncapped, six straight "Easy" presses push a card
  // out past five years, which is indistinguishable from deleting it. Anything
  // you still recall after twelve months is yours; seeing it once a year costs
  // nothing and keeps it from vanishing.
  var MAX_INTERVAL = 365;

  function freshState() {
    return { ease: START_EASE, interval: 0, reps: 0, lapses: 0, due: LAB.store.today(), last: null };
  }

  /** Every card from every loaded deck, flattened. */
  function allCards() {
    var out = [];
    for (var i = 0; i < window.LAB_DECKS.length; i++) {
      var deck = window.LAB_DECKS[i];
      for (var j = 0; j < deck.cards.length; j++) {
        var card = deck.cards[j];
        out.push({
          id: card.id,
          module: deck.module,
          moduleTitle: deck.title || ('Module ' + deck.module),
          lesson: card.lesson,
          front: card.front,
          back: card.back,
          code: card.code || null,
          why: card.why || null,
          think: card.think || null,
          tags: card.tags || [],
          diff: card.diff || null,
          topic: card.topic || null,
          raw: card.raw === true
        });
      }
    }
    return out;
  }

  function stateFor(cardId) {
    return LAB.store.read().cards[cardId] || freshState();
  }

  /** A card is NEW until it has been graded once. */
  function isNew(cardId) {
    var st = LAB.store.read().cards[cardId];
    return !st || !st.last;
  }

  /**
   * The SM-2 step, as a pure function so the UI can preview what each button
   * would do before you press it. Nothing is saved here.
   */
  function nextState(state, quality) {
    var c = {
      ease: state.ease, interval: state.interval, reps: state.reps,
      lapses: state.lapses, due: state.due, last: state.last
    };
    var q = Math.max(0, Math.min(5, Math.round(quality)));

    if (q < 3) {
      c.reps = 0;
      c.interval = 1;
      c.lapses = c.lapses + 1;
      c.ease = Math.max(MIN_EASE, c.ease - 0.2);
    } else {
      c.reps = c.reps + 1;

      // Textbook SM-2 computes the interval from the OLD ease and only lets the
      // grade move the ease, which affects the interval AFTER next. The effect is
      // that Hard, Good and Easy all offer the same date today, so the choice you
      // are being asked to make appears to do nothing. Modern schedulers apply a
      // grade factor immediately, so we do too. The long-run curves still diverge
      // through ease as SM-2 intends; this just makes today's buttons honest.
      var factor = q === 3 ? 0.6 : (q === 5 ? 1.4 : 1.0);
      var base;
      if (c.reps === 1) { base = 1; }
      else if (c.reps === 2) { base = 6; }
      else { base = c.interval * c.ease; }

      c.interval = Math.min(MAX_INTERVAL, Math.max(1, Math.round(base * factor)));

      c.ease = c.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
      if (c.ease < MIN_EASE) { c.ease = MIN_EASE; }
    }

    c.last = LAB.store.today();
    c.due = LAB.store.addDays(c.last, c.interval);
    return c;
  }

  /** Record a review. Counts against today's new-card allowance if it was new. */
  function review(cardId, quality) {
    var wasNew = isNew(cardId);
    return LAB.store.update(function (s) {
      var cur = s.cards[cardId] || freshState();
      var next = nextState(cur, quality);
      s.cards[cardId] = next;
      s.days[LAB.store.today()] = true;
      if (wasNew) {
        var d = LAB.store.today();
        if (!s.intro) { s.intro = {}; }
        s.intro[d] = (s.intro[d] || 0) + 1;
      }
      return next;
    });
  }

  /**
   * Push a card out without penalty. No lapse, no ease change, and it does not
   * count against the day's new cards. For "I am not ready for this one yet",
   * which should never be punished.
   */
  function postpone(cardId, days) {
    return LAB.store.update(function (s) {
      var cur = s.cards[cardId] || freshState();
      cur.due = LAB.store.addDays(LAB.store.today(), days || 3);
      s.cards[cardId] = cur;
      return cur;
    });
  }

  /** What each grade button would do, in days, computed live. */
  function previewDays(cardId) {
    var st = stateFor(cardId);
    return {
      1: nextState(st, 1).interval,
      3: nextState(st, 3).interval,
      4: nextState(st, 4).interval,
      5: nextState(st, 5).interval
    };
  }

  /* ---------- the two queues ---------- */

  function introducedToday() {
    var s = LAB.store.read();
    return (s.intro && s.intro[LAB.store.today()]) || 0;
  }

  function remainingNewToday() {
    var cap = LAB.store.setting('newPerDay');
    if (cap === 'all') { return Number.MAX_SAFE_INTEGER; }
    return Math.max(0, Number(cap) - introducedToday());
  }

  /**
   * Brand new cards, easiest first, mixed across topics within each difficulty
   * band, capped by what is left of today's allowance.
   */
  function newQueue(limitOverride) {
    var cards = allCards();
    var bands = { 1: [], 2: [], 3: [] };
    var s = LAB.store.read();
    var today = LAB.store.today();

    for (var i = 0; i < cards.length; i++) {
      var st = s.cards[cards[i].id];
      if (st && st.last) { continue; }   // already met, so it is a review not a new card
      // A postponed new card has a state but no `last`. Respect its new due date,
      // otherwise "not today" would hand it straight back to you.
      if (st && LAB.store.compareDays(st.due, today) > 0) { continue; }
      var d = cards[i].diff;
      if (d !== 1 && d !== 3) { d = 2; }   // no difficulty recorded means medium
      bands[d].push(cards[i]);
    }

    // Easiest band first, but interleaved WITHIN the band so a session still
    // mixes Java, Spring, SQL and the lessons rather than blocking by subject.
    var ordered = interleaveByModule(bands[1])
      .concat(interleaveByModule(bands[2]))
      .concat(interleaveByModule(bands[3]));

    var limit = limitOverride === undefined ? remainingNewToday() : limitOverride;
    return ordered.slice(0, limit);
  }

  /** Cards you have met before and that are due today or overdue. */
  function reviewQueue() {
    var today = LAB.store.today();
    var cards = allCards();
    var s = LAB.store.read();
    var out = [];

    for (var i = 0; i < cards.length; i++) {
      var st = s.cards[cards[i].id];
      if (!st || !st.last) { continue; }                       // new, not a review
      if (LAB.store.compareDays(st.due, today) > 0) { continue; } // not due yet
      out.push({ card: cards[i], state: st, dueDay: st.due });
    }

    // Longest overdue first, so nothing rots at the back of the queue.
    out.sort(function (a, b) { return a.dueDay < b.dueDay ? -1 : (a.dueDay > b.dueDay ? 1 : 0); });
    return interleaveItemsByModule(out);
  }

  function interleaveByModule(items) {
    return interleave(items, function (x) { return x.module; });
  }

  function interleaveItemsByModule(items) {
    return interleave(items, function (x) { return x.card.module; });
  }

  function interleave(items, keyOf) {
    var buckets = {};
    var order = [];
    for (var i = 0; i < items.length; i++) {
      var k = keyOf(items[i]);
      if (!buckets[k]) { buckets[k] = []; order.push(k); }
      buckets[k].push(items[i]);
    }
    var out = [];
    var added = true;
    while (added) {
      added = false;
      for (var j = 0; j < order.length; j++) {
        if (buckets[order[j]].length) { out.push(buckets[order[j]].shift()); added = true; }
      }
    }
    return out;
  }

  /** Kept for anything still calling the old combined queue. */
  function due(limit) {
    var all = reviewQueue();
    return limit ? all.slice(0, limit) : all;
  }

  /** What today actually looks like, in plain numbers plus a time estimate. */
  function sessionPlan() {
    var learn = newQueue().length;
    var rev = reviewQueue().length;
    // Measured roughly: a new card takes about 25 seconds to read and absorb,
    // a review about 12 seconds. Rounded up so the estimate never flatters.
    var mins = Math.max(1, Math.ceil((learn * 25 + rev * 12) / 60));
    return { learn: learn, review: rev, total: learn + rev, minutes: mins };
  }

  function counts() {
    var cards = allCards();
    var s = LAB.store.read();
    var today = LAB.store.today();
    var res = { total: cards.length, seen: 0, unseen: 0, dueReviews: 0, mature: 0, struggling: 0 };

    for (var i = 0; i < cards.length; i++) {
      var st = s.cards[cards[i].id];
      if (!st || !st.last) { res.unseen++; continue; }
      res.seen++;
      if (st.interval >= 21) { res.mature++; }
      if (st.lapses >= 2) { res.struggling++; }
      if (LAB.store.compareDays(st.due, today) <= 0) { res.dueReviews++; }
    }
    return res;
  }

  /** Plain English, and it says "first time" rather than a misleading "due now". */
  function describe(state) {
    if (!state || !state.last) { return 'first time'; }
    if (state.interval === 1) { return 'back tomorrow'; }
    if (state.interval < 30) { return 'back in ' + state.interval + ' days'; }
    var months = Math.round(state.interval / 30);
    return 'back in about ' + months + (months === 1 ? ' month' : ' months');
  }

  LAB.srs = {
    freshState: freshState,
    allCards: allCards,
    stateFor: stateFor,
    isNew: isNew,
    nextState: nextState,
    review: review,
    postpone: postpone,
    previewDays: previewDays,
    newQueue: newQueue,
    reviewQueue: reviewQueue,
    due: due,
    sessionPlan: sessionPlan,
    introducedToday: introducedToday,
    remainingNewToday: remainingNewToday,
    counts: counts,
    describe: describe
  };
})();
