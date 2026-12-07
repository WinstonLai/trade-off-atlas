// Weekly output as a function of hours, shaped after Pencavel's munitions-worker data (illustrative, not a forecast): proportional up to
// 49 hours, then a concave curve that peaks at 63 hours (out = 49 + x − x²/28, x = hours − 49, so 56 and 70 hours give the same output).
// On top of that, fatigue compounds: output falls by q per week, q = 0.0006·(hours − 40)^1.5 above 40 hours (errors, rework, sick days,
// attrition). Average output over w weeks = out · (1 − (1 − q)^w) / (q · w).
(function (T) {
  var MAXW = 26, HMIN = 30, HMAX = 80;
  var out = function (h) { if (h <= 49) return h; var x = h - 49; return 49 + x - x * x / 28; };
  var qOf = function (h) { return h > 40 ? 0.0006 * Math.pow(h - 40, 1.5) : 0; };
  var avg = function (h, w) { var q = qOf(h); return q < 1e-9 ? out(h) : out(h) * (1 - Math.pow(1 - q, w)) / (q * w); };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Bars of weekly output over up to 26 weeks at the chosen hours, and curves of first-week output and average output against hours worked per week.",
    vars: [
      { key: "h", label: "Hours worked per week", min: HMIN, max: HMAX, step: 1, value: 40, color: "var(--s1)", fmt: function (v) { return Math.round(v) + " h"; } },
      { key: "w", label: "How many weeks you keep it up", min: 1, max: MAXW, step: 1, value: 8, color: "var(--s2)", fmt: function (v) { return Math.round(v) + " wk"; } }
    ],
    scenario: [
      { caption: "A steady 40-hour week: 40 hours of useful output, week after week.", set: { h: 40, w: 8 }, hold: 3600 },
      { caption: "Fifty hours buys about ten more hours of output in week one, but fatigue eats into it. Over eight weeks the gain is smaller.", set: { h: 50 }, dur: 1800, hold: 4800 },
      { caption: "At 60 hours the first weeks look great. Averaged over eight weeks you are no better off than at 50 hours.", set: { h: 60 }, dur: 1800, hold: 4800 },
      { caption: "Keep 60 hours up for half a year and the average falls below a plain 40-hour week.", set: { w: 26 }, dur: 2600, hold: 5200 },
      { caption: "A short sprint at 70 hours can pay off, if the team really does recover afterwards.", set: { h: 70, w: 3 }, dur: 2400, hold: 4800 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, top = 54, H = 100, bw = W / MAXW, YM = 64;
      var sy = function (v) { return top + H - v / YM * H; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "Output per week, week by week" }, svg);
      el("path", { d: "M" + x0 + " " + (top + H) + "h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      var bars = [];
      for (var i = 0; i < MAXW; i++) bars.push(el("rect", { x: x0 + i * bw + 1, width: bw - 2, rx: 1.5 }, svg));
      el("path", { d: "M" + x0 + " " + sy(40) + "h" + W, stroke: "var(--ink)", "stroke-width": 1.5, "stroke-dasharray": "4 3" }, svg);
      el("text", { x: x0 + W, y: sy(40) - 5, "text-anchor": "end", "class": "t-small", text: "40-hour week" }, svg);
      el("text", { x: x0, y: top + H + 16, "class": "t-small", text: "week 1" }, svg);
      el("text", { x: x0 + W, y: top + H + 16, "text-anchor": "end", "class": "t-small", text: "week 26" }, svg);

      var big = el("text", { x: x0, y: 214, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 236, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [HMIN, HMAX], yDomain: [0, YM], xLabel: "hours per week →", yLabel: "output" });
      el("path", { d: C.path(out, HMIN, HMAX, 50), fill: "none", stroke: "var(--muted)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      var pAvg = el("path", { fill: "none", stroke: "var(--ink)", "stroke-width": 3 }, C.g);
      var mk = el("circle", { r: 6.5, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--muted)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "first week" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--ink)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "average" }, svg);

      return function (s) {
        var h = Math.round(s.h), w = Math.round(s.w), q = qOf(h), a = avg(h, w);
        bars.forEach(function (b, i) {
          var v = out(h) * Math.pow(1 - q, i);
          T.set(b, { y: sy(v), height: top + H - sy(v), fill: v < 40 ? "var(--bad)" : "var(--s1)", opacity: i < w ? 1 : 0.18 });
        });
        T.set(pAvg, { d: C.path(function (x) { return avg(Math.round(x), w); }, HMIN, HMAX, 50) });
        T.set(mk, { cx: C.px(h), cy: C.py(a) });
        T.set(big, { text: "Output: " + a.toFixed(0) + " h per week" });
        T.set(sub, { text: "average over " + w + " weeks  ·  " + (a / h * 100).toFixed(0) + "% of hours become output" });
        var d = a - 40;
        T.set(verdict, { text: h <= 40 ? "Baseline: sustainable" : d > 3 ? "Extra hours pay off, for now" : d > -1 ? "Extra hours barely pay" : "Worse than a 40-hour week", fill: h <= 40 ? "var(--muted)" : d > 3 ? "var(--good)" : d > -1 ? "var(--warn)" : "var(--bad)" });
      };
    }
  });
})(window.Tradeoff);
