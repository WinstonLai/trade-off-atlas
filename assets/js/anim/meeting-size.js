// A 60-minute decision meeting. Buy-in (the share of affected perspectives in the room) has diminishing returns: 1 − e^(−n/5).
// Decision effectiveness follows Bain's "rule of 7" rule of thumb: full up to 7 people, then 10% lost per extra head, reaching zero at 17.
// Airtime per person is 60/n minutes. Links between people are n(n−1)/2. All three are illustrative, not measured.
(function (T) {
  var MIN = 2, MAX = 20, LEN = 60;
  var buyIn = function (n) { return 1 - Math.exp(-n / 5); };
  var decide = function (n) { return Math.max(0, Math.min(1, 1 - 0.1 * (n - 7))); };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Twenty seats in a room filled to the chosen number of attendees, and curves of buy-in rising and decision effectiveness falling as the meeting grows.",
    vars: [
      { key: "n", label: "People in the meeting", min: MIN, max: MAX, step: 1, value: 4, color: "var(--s1)", fmt: function (v) { return Math.round(v); } }
    ],
    scenario: [
      { caption: "Four people: everyone speaks for about 15 minutes and the decision is quick. But only four voices went into it.", set: { n: 4 }, hold: 4200 },
      { caption: "Seven: more perspectives are in the room, and decisions are still full strength. Bain's rule of thumb says this is about where groups start to slow.", set: { n: 7 }, dur: 1800, hold: 4800 },
      { caption: "Twelve: each extra person now costs about a tenth of the group's ability to decide, and buy-in has nearly stopped growing.", set: { n: 12 }, dur: 2000, hold: 4800 },
      { caption: "Twenty: plenty of people agree in principle, 190 pairs could disagree, and nobody has more than three minutes. This is a briefing, not a decision meeting.", set: { n: 20 }, dur: 2200, hold: 5200 },
      { caption: "Decide in a small group, consult the others before, and share the result after. Buy-in comes from being heard, not from sitting in the room.", set: { n: 6 }, dur: 2200, hold: 4800 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330;
      el("text", { x: x0, y: 30, "class": "t-label", text: "Who is in the room" }, svg);
      var seats = [];
      for (var i = 0; i < MAX; i++) seats.push(el("circle", { cx: x0 + 14 + (i % 10) * 33, cy: 62 + Math.floor(i / 10) * 34, r: 11 }, svg));
      el("text", { x: x0, y: 134, "class": "t-small", text: "blue: can still decide  ·  orange: past 7" }, svg);

      var big = el("text", { x: x0, y: 190, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 214, "class": "t-small" }, svg);
      var sub2 = el("text", { x: x0, y: 234, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [MIN, MAX], yDomain: [0, 1], xLabel: "people →", yLabel: "share" });
      el("path", { d: C.path(buyIn, MIN, MAX, 36), fill: "none", stroke: "var(--s2)", "stroke-width": 3 }, C.g);
      el("path", { d: C.path(decide, MIN, MAX, 36), fill: "none", stroke: "var(--s1)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--s2)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--s1)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s2)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "buy-in" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s1)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "can decide" }, svg);

      return function (s) {
        var n = Math.round(s.n), d = decide(n), b = buyIn(n);
        seats.forEach(function (c, i) {
          T.set(c, { fill: i < n ? (i < 7 ? "var(--s1)" : "var(--s2)") : "var(--line)", opacity: i < n ? 1 : 0.5 });
        });
        T.set(m1, { cx: C.px(n), cy: C.py(b) });
        T.set(m2, { cx: C.px(n), cy: C.py(d) });
        T.set(big, { text: "Decision strength: " + Math.round(d * 100) + "%" });
        T.set(sub, { text: "airtime each: " + (LEN / n).toFixed(1) + " min  ·  buy-in: " + Math.round(b * 100) + "%" });
        T.set(sub2, { text: n * (n - 1) / 2 + " pairs of people  ·  " + n + " person-hours" });
        T.set(verdict, { text: n <= 7 ? "Small enough to decide" : d > 0.4 ? "Decisions are slowing" : "A briefing, not a decision", fill: n <= 7 ? "var(--good)" : d > 0.4 ? "var(--warn)" : "var(--bad)" });
      };
    }
  });
})(window.Tradeoff);
