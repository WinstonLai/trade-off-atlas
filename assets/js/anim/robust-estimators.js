// Estimating a true value of 0 from samples of 25 observations, repeated 400 times (seeded). A clean observation is N(0, 1).
// With outlier share p, each observation is an outlier with probability p: "both directions" outliers are N(0, 5²) (noisy but unbiased),
// "one direction" outliers are N(6, 1) (a stuck sensor, a unit error: biased). Estimators: mean, 10%-trimmed mean (drop the 2 lowest and
// 2 highest), median. The panel shows how the 400 estimates spread; error is the root mean square distance from 0 (bias and spread together).
(function (T) {
  var R = 400, N = 25, NB = 40, LO = -1.5, HI = 2.5, ROWS = 3, TRIM = 2;
  var seed = 31415;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var gauss = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); };
  var Z = [], V = [], W = [];
  for (var r = 0; r < R; r++) { var z = [], v = [], w = []; for (var j = 0; j < N; j++) { z.push(gauss()); v.push(rnd()); w.push(gauss()); } Z.push(z); V.push(v); W.push(w); }
  function estimates(p, kind) {
    var out = [[], [], []];
    for (var r = 0; r < R; r++) {
      var x = [], sum = 0;
      for (var j = 0; j < N; j++) { var o = V[r][j] < p, val = !o ? Z[r][j] : kind === "both" ? 5 * W[r][j] : 6 + W[r][j]; x.push(val); sum += val; }
      x.sort(function (a, b) { return a - b; });
      var tm = 0; for (var k = TRIM; k < N - TRIM; k++) tm += x[k];
      out[0].push(sum / N); out[1].push(tm / (N - 2 * TRIM)); out[2].push(x[(N - 1) / 2]);
    }
    return out;
  }
  var rmse = function (a) { var s = 0; a.forEach(function (v) { s += v * v; }); return Math.sqrt(s / a.length); };
  var cache = {}, curve = function (kind, e) {
    var key = kind + e;
    if (!cache[key]) { cache[key] = []; for (var i = 0; i <= 20; i++) cache[key].push(rmse(estimates(0.2 * i / 20, kind)[e])); }
    return function (p) { var q = p / 0.2 * 20, a = Math.floor(q), b = Math.min(20, a + 1); return cache[key][a] + (cache[key][b] - cache[key][a]) * (q - a); };
  };
  var NAMES = ["Mean", "Trimmed mean", "Median"], COLORS = ["var(--s1)", "var(--s2)", "var(--good)"];

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Three histograms showing how 400 estimates from the mean, the trimmed mean and the median spread around the true value, and curves of the error of each against the share of outliers.",
    vars: [
      { key: "p", label: "Share of outliers", min: 0, max: 0.2, step: 0.005, value: 0, color: "var(--s1)", fmt: function (v) { return Math.round(v * 1000) / 10 + "%"; } },
      { key: "k", label: "Outliers go", type: "choice", value: "both",
        options: [{ value: "both", label: "Both ways" }, { value: "up", label: "One way (biased)" }] }
    ],
    scenario: [
      { caption: "Clean data. The mean is the steadiest estimate. The median spreads about a quarter more, because it ignores most of the information in the values.", set: { p: 0, k: "both" }, hold: 5400 },
      { caption: "One observation in ten is wild, in either direction. The mean wobbles about 50% more than before, while the trimmed mean and median hold steadier.", set: { p: 0.1 }, dur: 2400, hold: 5200 },
      { caption: "Now the wild values all point one way, like a stuck sensor. The mean is dragged furthest off target, the trimmed mean part of the way, and the median least.", set: { k: "up" }, hold: 5400 },
      { caption: "With a fifth of the data bad, the trimmed mean gives up (it only drops 2 values at each end) and even the median is pulled off. Robust doesn't mean immune.", set: { p: 0.2 }, dur: 2400, hold: 4800 },
      { caption: "A trimmed mean is a common compromise: close to the mean on clean data, and much of the median's protection when a little goes wrong.", set: { p: 0.03 }, dur: 2400, hold: 5400 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, bw = W / NB, XV = function (v) { return x0 + (v - LO) / (HI - LO) * W; };
      var rows = [];
      for (var e = 0; e < ROWS; e++) {
        var base = 98 + e * 58, label = el("text", { x: x0, y: base - 40, "class": "t-small", fill: COLORS[e] }, svg);
        el("path", { d: "M" + x0 + " " + base + "h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
        var bars = []; for (var b = 0; b < NB; b++) bars.push(el("rect", { x: x0 + b * bw + 0.6, width: bw - 1.2, fill: COLORS[e], opacity: 0.75 }, svg));
        el("path", { d: "M" + XV(0) + " " + (base - 34) + "V" + base, stroke: "var(--ink)", "stroke-width": 1.5, "stroke-dasharray": "3 3" }, svg);
        rows.push({ base: base, label: label, bars: bars });
      }
      [LO, 0, 1, 2].forEach(function (v) { el("text", { x: XV(v), y: 98 + 2 * 58 + 18, "text-anchor": "middle", "class": "t-small", text: v === 0 ? "0 = true" : v }, svg); });
      var big = el("text", { x: x0, y: 286, "class": "t-mid" }, svg);
      el("text", { x: x0, y: 30, "class": "t-label", text: "Where 400 repeated estimates land" }, svg);

      var YM = 1.5, C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 0.2], yDomain: [0, YM], xLabel: "share of outliers →", yLabel: "typical error" });
      var paths = [0, 1, 2].map(function (e) { return el("path", { fill: "none", stroke: COLORS[e], "stroke-width": 2.5 }, C.g); });
      var marks = [0, 1, 2].map(function (e) { return el("circle", { r: 5.5, fill: COLORS[e], stroke: "var(--surface)", "stroke-width": 2 }, C.g); });
      [["Mean", 392, 0], ["Trimmed", 462, 1], ["Median", 540, 2]].forEach(function (l) {
        el("path", { d: "M" + l[1] + " 268h14", stroke: COLORS[l[2]], "stroke-width": 2.5 }, svg);
        el("text", { x: l[1] + 20, y: 272, "class": "t-small", text: l[0] }, svg);
      });

      return function (s) {
        var kind = s.k === "both" ? "both" : "up", est = estimates(s.p, kind), errs = est.map(rmse);
        est.forEach(function (arr, e) {
          var counts = new Array(NB).fill(0);
          arr.forEach(function (v) { var b = Math.floor((v - LO) / (HI - LO) * NB); if (b >= 0 && b < NB) counts[b]++; });
          var mx = 60; // fixed height scale so rows are comparable
          rows[e].bars.forEach(function (bar, b) { var h = Math.min(34, counts[b] / mx * 34); T.set(bar, { y: rows[e].base - h, height: h }); });
          T.set(rows[e].label, { text: NAMES[e] + ": typical error " + errs[e].toFixed(2) });
        });
        [0, 1, 2].forEach(function (e) {
          var f = curve(kind, e);
          T.set(paths[e], { d: C.path(f, 0, 0.2, 40) });
          T.set(marks[e], { cx: C.px(s.p), cy: C.py(Math.min(YM, errs[e])) });
        });
        var best = errs.indexOf(Math.min.apply(null, errs));
        T.set(big, { text: "Steadiest here: " + NAMES[best].toLowerCase(), fill: COLORS[best] });
      };
    }
  });
})(window.Tradeoff);
