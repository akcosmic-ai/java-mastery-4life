/* srs.js - the spaced repetition scheduler. SM-2, the algorithm behind Anki.
 *
 * WHAT IT DOES, PLAINLY
 * Each flashcard keeps three numbers:
 *   interval : how many days until you should see it again
 *   ease     : how easy this card has been for you, starting at 2.5
 *   reps     : how many times in a row you have got it right
 *
 * You grade yourself 0 to 5. Anything 3 or above counts as recalled.
 *
 *   got it right : reps goes up, and the interval grows.
 *                  1st time -> 1 day, 2nd -> 6 days, after that
 *                  previous interval x ease. So 6, 15, 37, 92 days and so on.
 *   got it wrong : reps resets to 0 and you see it tomorrow. The ease drops a
 *                  little, so this card will keep coming round more often than
 *                  cards you never miss.
 *
 * That is the entire trick. Reviewing a fact just before you would have
 * forgotten it is worth far more per minute than reviewing it while it is still
 * fresh, and this arithmetic is a cheap way to aim at that moment.
 *
 * Ease never drops below 1.3, otherwise a card you keep failing would end up
 * scheduled every single day forever and crowd out everything else.
 */
window.LAB = window.LAB || {};
window.LAB_DECKS = window.LAB_DECKS || [];

(function () {
  var MIN_EASE = 1.3;
  var START_EASE = 2.5;

  function freshState() {
    return {
      ease: START_EASE,
      interval: 0,
      reps: 0,
      lapses: 0,
      due: LAB.store.today(),   // brand new cards are due immediately
      last: null
    };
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
          // The question banks add these. Module 01's flashcards leave them
          // null. Renderers show them only when present, so one review runner
          // handles both card shapes without knowing where a card came from.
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
    var s = LAB.store.read();
    return s.cards[cardId] || freshState();
  }

  /**
   * Record a review.
   * @param {string} cardId
   * @param {number} quality 0 to 5. Below 3 means you did not recall it.
   */
  function review(cardId, quality) {
    return LAB.store.update(function (s) {
      var c = s.cards[cardId] || freshState();
      var q = Math.max(0, Math.min(5, Math.round(quality)));

      if (q < 3) {
        c.reps = 0;
        c.interval = 1;
        c.lapses = c.lapses + 1;
        // Failing a card makes it a bit "harder" forever after, so it keeps
        // coming back sooner than cards you have never missed.
        c.ease = Math.max(MIN_EASE, c.ease - 0.2);
      } else {
        c.reps = c.reps + 1;
        if (c.reps === 1) {
          c.interval = 1;
        } else if (c.reps === 2) {
          c.interval = 6;
        } else {
          c.interval = Math.round(c.interval * c.ease);
        }
        // The standard SM-2 ease adjustment. A grade of 4 leaves ease alone,
        // 5 nudges it up, 3 nudges it down.
        c.ease = c.ease + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
        if (c.ease < MIN_EASE) { c.ease = MIN_EASE; }
      }

      c.last = LAB.store.today();
      c.due = LAB.store.addDays(c.last, c.interval);
      s.cards[cardId] = c;
      return c;
    });
  }

  /** Cards that are due today or overdue, oldest due date first. */
  function due(limit) {
    var today = LAB.store.today();
    var cards = allCards();
    var s = LAB.store.read();
    var out = [];

    for (var i = 0; i < cards.length; i++) {
      var st = s.cards[cards[i].id];
      var dueDay = st ? st.due : today;
      if (LAB.store.compareDays(dueDay, today) <= 0) {
        out.push({ card: cards[i], state: st || freshState(), dueDay: dueDay });
      }
    }

    out.sort(function (a, b) {
      // Overdue longest first, then interleave modules by shuffling ties.
      if (a.dueDay !== b.dueDay) { return a.dueDay < b.dueDay ? -1 : 1; }
      return Math.random() - 0.5;
    });

    // INTERLEAVING. Reviewing all of module 01 then all of module 02 in blocks
    // feels smoother and produces worse recall than mixing them. So once the
    // queue is built we deliberately spread it across modules.
    out = interleaveByModule(out);

    if (limit && out.length > limit) { return out.slice(0, limit); }
    return out;
  }

  function interleaveByModule(items) {
    var buckets = {};
    var order = [];
    for (var i = 0; i < items.length; i++) {
      var k = items[i].card.module;
      if (!buckets[k]) { buckets[k] = []; order.push(k); }
      buckets[k].push(items[i]);
    }
    var out = [];
    var added = true;
    while (added) {
      added = false;
      for (var j = 0; j < order.length; j++) {
        var b = buckets[order[j]];
        if (b.length) { out.push(b.shift()); added = true; }
      }
    }
    return out;
  }

  function counts() {
    var cards = allCards();
    var s = LAB.store.read();
    var today = LAB.store.today();
    var res = { total: cards.length, seen: 0, dueToday: 0, newCards: 0, mature: 0 };

    for (var i = 0; i < cards.length; i++) {
      var st = s.cards[cards[i].id];
      if (!st) {
        res.newCards++;
        res.dueToday++;
        continue;
      }
      res.seen++;
      if (st.interval >= 21) { res.mature++; }
      if (LAB.store.compareDays(st.due, today) <= 0) { res.dueToday++; }
    }
    return res;
  }

  /** Plain English version of when this card comes back. */
  function describe(state) {
    if (!state || !state.last) { return 'new, due now'; }
    if (state.interval === 1) { return 'back tomorrow'; }
    if (state.interval < 30) { return 'back in ' + state.interval + ' days'; }
    var months = Math.round(state.interval / 30);
    return 'back in about ' + months + (months === 1 ? ' month' : ' months');
  }

  LAB.srs = {
    freshState: freshState,
    allCards: allCards,
    stateFor: stateFor,
    review: review,
    due: due,
    counts: counts,
    describe: describe
  };
})();
