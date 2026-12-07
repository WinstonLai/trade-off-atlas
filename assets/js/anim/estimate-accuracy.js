// The cone of uncertainty as a model, not a law. A project's estimate is 20 weeks. If the team keeps resolving unknowns (learning = 1)
// the range of likely outcomes narrows from 0.25x–4x of the estimate at the idea stage to 1x when the work is done: ln-range = 4^(1 − learning·t),
// symmetric on a log axis. With learning = 0 nothing is resolved and the range stays 0.25x–4x however long you wait. The cost of waiting is
// the share of the project that has gone by before anyone has a committed date.
(function (T) {
  var EST = 20, LO = 5, HI = 80;
  var hiOf = function (t, L) { return Math.pow(4, 1 - L * t); };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A bar on a log scale showing the range of likely project durations around a 20-week estimate, a bar showing how much of the project has passed before the estimate is committed, and curves of uncertainty falling and waiting time rising as the commit point moves later.",
    vars: [
      { key: "t", label: "When you commit to a date (share of project done)", min: 0, max: 0.9, step: 0.01, value: 0.05, color: "var(--s1)", fmt: function (v) { return Math.round(v * 100) + "%"; } },
      { key: "L", label: "How much you resolve unknowns along the way", min: 0, max: 1, step: 0.05, value: 1, color: "var(--s2)", fmt: function (v) { return Math.round(v * 100) + "%"; } }
    ],
    scenario: [
      { caption: "At the idea stage a 20-week estimate is a guess. The real answer could be a quarter of it or four times it: roughly 5 to 75 weeks.", set: { t: 0.05, L: 1 }, hold: 4600 },
      { caption: "Commit after a prototype and the range tightens to roughly 9 to 46 weeks. But the sponsor has waited 40% of the project for a date.", set: { t: 0.4 }, dur: 2200, hold: 4800 },
      { caption: "Wait until the work is nearly done and the range is tight, but the date is no use for planning anything.", set: { t: 0.85 }, dur: 2200, hold: 4200 },
      { caption: "The cone only narrows if the team works to resolve unknowns. If it doesn't, waiting buys nothing: the range stays wide.", set: { L: 0.1, t: 0.5 }, dur: 2400, hold: 5200 },
      { caption: "In practice: commit early to a range, name the biggest unknowns, and re-estimate when each one is resolved.", set: { L: 0.9, t: 0.25 }, dur: 2200, hold: 4600 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, lx = Math.log(HI / LO);
      var X = function (w) { return x0 + W * Math.log(w / LO) / lx; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "Range of likely outcomes (weeks)" }, svg);
      el("path", { d: "M" + x0 + " 80H" + (x0 + W), stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      [5, 10, 20, 40, 80].forEach(function (w) {
        el("path", { d: "M" + X(w) + " 76v8", stroke: "var(--line)", "stroke-width": 1.5 }, svg);
        el("text", { x: X(w), y: 98, "text-anchor": "middle", "class": "t-small", text: w }, svg);
      });
      var range = el("rect", { y: 62, height: 18, rx: 4, fill: "var(--s1)", opacity: 0.35 }, svg);
      el("path", { d: "M" + X(EST) + " 54V86", stroke: "var(--ink)", "stroke-width": 2.5 }, svg);
      el("text", { x: X(EST), y: 48, "text-anchor": "middle", "class": "t-small", text: "estimate: 20" }, svg);

      el("text", { x: x0, y: 134, "class": "t-label", text: "Time before you have a date" }, svg);
      el("rect", { x: x0, y: 144, width: W, height: 16, rx: 4, fill: "var(--line)", opacity: 0.5 }, svg);
      var wait = el("rect", { x: x0, y: 144, height: 16, rx: 4, fill: "var(--s2)" }, svg);

      var big = el("text", { x: x0, y: 214, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 236, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 0.9], yDomain: [0, 1], xLabel: "commit later →", yLabel: "relative level" });
      var pUnc = el("path", { fill: "none", stroke: "var(--s1)", "stroke-width": 3 }, C.g);
      el("path", { d: C.path(function (t) { return t; }, 0, 0.9, 2), fill: "none", stroke: "var(--s2)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--s1)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--s2)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s1)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "uncertainty" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s2)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "waiting" }, svg);

      return function (s) {
        var hi = hiOf(s.t, s.L), lo = EST / hi, up = EST * hi;
        T.set(range, { x: X(lo), width: X(up) - X(lo) });
        T.set(wait, { width: Math.max(4, W * s.t) });
        T.set(pUnc, { d: C.path(function (t) { return Math.log(hiOf(t, s.L)) / Math.log(4); }, 0, 0.9, 30) });
        T.set(m1, { cx: C.px(s.t), cy: C.py(Math.log(hi) / Math.log(4)) });
        T.set(m2, { cx: C.px(s.t), cy: C.py(s.t) });
        T.set(big, { text: Math.round(lo) + " to " + Math.round(up) + " weeks" });
        T.set(sub, { text: "range is " + (up / lo).toFixed(1) + "× wide  ·  " + Math.round(s.t * 100) + "% of the project gone" });
        var narrow = hi < 1.6, wide = hi > 2.6;
        T.set(verdict, { text: s.L < 0.3 && s.t > 0.2 ? "Waiting doesn't help if nothing is learned" : narrow ? "Accurate, but late" : wide ? "Early, but a wide range" : "A workable middle", fill: s.L < 0.3 && s.t > 0.2 ? "var(--bad)" : narrow ? "var(--warn)" : wide ? "var(--warn)" : "var(--good)" });
      };
    }
  });
})(window.Tradeoff);
