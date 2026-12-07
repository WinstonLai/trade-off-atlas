// A rare failure happens e times today among thousands of requests. Cost is relative to keeping every trace (1.0).
// Head sampling keeps each trace with probability r, decided before the outcome is known: P(keep at least one of e) = 1 − (1 − r)^e, cost r.
// Tail sampling decides after the trace finishes: it keeps every error and slow trace plus a share r of the rest, and a stateful collector
// that buffers all traces costs extra: cost = min(1, r + 0.02 + 0.15). A collector drops 2% of what it should keep, so P(keep) ≈ 1 − 0.02^e.
// The slider is logarithmic: r = 0.1% · 1000^x. Each dot is one occurrence of the failure with a fixed random number u: head sampling keeps it if u < r.
(function (T) {
  var MAXE = 40, seed = 424242;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var U = []; for (var i = 0; i < MAXE; i++) U.push(rnd());
  var rOf = function (x) { return 0.001 * Math.pow(1000, x); };
  var catchP = function (x, e, m) { return m === "head" ? 1 - Math.pow(1 - rOf(x), e) : 1 - Math.pow(0.02, e); };
  var costOf = function (x, m) { return m === "head" ? rOf(x) : Math.min(1, rOf(x) + 0.17); };
  var pct = function (v) { return v < 0.1 ? (v * 100).toFixed(1) + "%" : Math.round(v * 100) + "%"; };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A grid of up to 40 occurrences of a rare failure, filled when a trace of it is kept, and curves of the chance of keeping at least one trace and the cost against the sample rate.",
    vars: [
      { key: "x", label: "Share of traces kept", min: 0, max: 1, step: 0.005, value: 0.333, color: "var(--s1)", fmt: function (v) { return pct(rOf(v)); } },
      { key: "e", label: "Times the rare failure happens today", min: 1, max: MAXE, step: 1, value: 10, color: "var(--s2)", fmt: function (v) { return Math.round(v); } },
      { key: "m", label: "When to decide", type: "choice", value: "head",
        options: [{ value: "head", label: "Before (head)" }, { value: "tail", label: "After (tail)" }] }
    ],
    scenario: [
      { caption: "Keep 1% of traces, chosen before anything happens. Cheap, but a failure that happens ten times has only about a 10% chance of leaving any trace.", set: { x: 0.333, e: 10, m: "head" }, hold: 5400 },
      { caption: "Keep 10% and the chance rises to about two in three, at ten times the cost.", set: { x: 0.667 }, dur: 2000, hold: 4600 },
      { caption: "Keep everything and you always have the trace, at the full price.", set: { x: 1 }, dur: 2000, hold: 4200 },
      { caption: "Decide after the trace finishes: keep every error and slow trace, and sample the rest at 1%. You almost always have the evidence, for a fraction of the price.", set: { x: 0.333, m: "tail" }, dur: 2000, hold: 5600 },
      { caption: "The cost is infrastructure: a collector that holds every trace until it ends, stays up, and sees all spans of a trace in one place.", set: { x: 0 }, dur: 2000, hold: 5200 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30;
      el("text", { x: x0, y: 30, "class": "t-label", text: "Occurrences of the rare failure" }, svg);
      var dots = [];
      for (var i = 0; i < MAXE; i++) dots.push(el("circle", { cx: x0 + 8 + (i % 20) * 16.5, cy: 58 + Math.floor(i / 20) * 24, r: 7 }, svg));
      el("text", { x: x0, y: 112, "class": "t-small", text: "filled: a trace was kept" }, svg);

      var big = el("text", { x: x0, y: 178, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 200, "class": "t-small" }, svg);
      var sub2 = el("text", { x: x0, y: 220, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 270, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 1], yDomain: [0, 1], xLabel: "traces kept →", yLabel: "share" });
      var pC = el("path", { fill: "none", stroke: "var(--s1)", "stroke-width": 3 }, C.g);
      var pK = el("path", { fill: "none", stroke: "var(--s2)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--s1)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--s2)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s1)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "failure kept" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s2)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "cost" }, svg);

      return function (s) {
        var e = Math.round(s.e), r = rOf(s.x), p = catchP(s.x, e, s.m), c = costOf(s.x, s.m), kept = 0;
        dots.forEach(function (d, i) {
          var on = i < e, k = on && (s.m === "tail" ? U[i] > 0.02 || r > 0.5 : U[i] < r);
          if (k) kept++;
          T.set(d, { opacity: on ? 1 : 0.15, fill: k ? "var(--s1)" : "none", stroke: on ? (k ? "var(--s1)" : "var(--bad)") : "var(--muted)", "stroke-width": 2 });
        });
        T.set(pC, { d: C.path(function (x) { return catchP(x, e, s.m); }, 0, 1, 40) });
        T.set(pK, { d: C.path(function (x) { return costOf(x, s.m); }, 0, 1, 40) });
        T.set(m1, { cx: C.px(s.x), cy: C.py(p) });
        T.set(m2, { cx: C.px(s.x), cy: C.py(c) });
        T.set(big, { text: pct(p) + " chance of a trace" });
        T.set(sub, { text: "kept " + kept + " of " + e + " occurrences today" });
        T.set(sub2, { text: "cost: " + pct(c) + " of keeping everything" });
        T.set(verdict, { text: p > 0.9 && c < 0.4 ? "Good evidence at a modest cost" : p > 0.9 ? "Good evidence, high cost" : c < 0.2 ? "Cheap, but likely to miss it" : "A middle that serves neither", fill: p > 0.9 && c < 0.4 ? "var(--good)" : p > 0.9 ? "var(--warn)" : c < 0.2 ? "var(--warn)" : "var(--muted)" });
      };
    }
  });
})(window.Tradeoff);
