// A model is 92% accurate when freshly trained. As the world drifts it decays toward a 70% floor: acc(age) = 0.70 + 0.22·e^(−age/τ),
// with τ = 200, 60 or 20 days for slow, medium or fast drift. Retraining every I days resets the age to zero. Average accuracy over a cycle is
// 0.70 + 0.22·τ·(1 − e^(−I/τ)) / I. Each accuracy point lost costs $40 a day and each retraining costs $600 (compute, review, release),
// so cost per day = 40 · 100 · (0.92 − average accuracy) + 600 / I. Illustrative numbers, not measurements.
(function (T) {
  var A0 = 0.92, FLOOR = 0.7, VAL = 40, RETRAIN = 600, MAXI = 120, HOR = 180;
  var TAU = { slow: 200, mid: 60, fast: 20 };
  var avgAcc = function (I, tau) { return FLOOR + (A0 - FLOOR) * tau * (1 - Math.exp(-I / tau)) / I; };
  var lossOf = function (I, tau) { return VAL * 100 * (A0 - avgAcc(I, tau)); };
  var total = function (I, tau) { return lossOf(I, tau) + RETRAIN / I; };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A sawtooth of model accuracy over 180 days that decays and resets at each retraining, and curves of the cost of lost accuracy, the cost of retraining and their total against the retraining interval.",
    vars: [
      { key: "I", label: "Retrain every", min: 1, max: MAXI, step: 1, value: 60, color: "var(--s1)", fmt: function (v) { return Math.round(v) + " days"; } },
      { key: "d", label: "How fast the world drifts", type: "choice", value: "mid",
        options: [{ value: "slow", label: "Slowly" }, { value: "mid", label: "Moderately" }, { value: "fast", label: "Quickly" }] }
    ],
    scenario: [
      { caption: "Retrain every two months. Accuracy slides well below its peak between retrainings, and the lost accuracy is the main cost.", set: { I: 60, d: "mid" }, hold: 5000 },
      { caption: "Retrain daily: accuracy stays near its peak, but you pay for 180 retrainings. Most of the money goes on the retraining itself.", set: { I: 1 }, dur: 2400, hold: 5000 },
      { caption: "Somewhere in the middle, the two costs balance. Total cost is lowest, and flat enough that the exact number doesn't matter much.", set: { I: 10 }, dur: 2400, hold: 5000 },
      { caption: "If the world changes quickly, the same schedule loses far more accuracy between retrainings.", set: { d: "fast" }, hold: 4800 },
      { caption: "With slow drift, retraining less often costs little. Retrain on a schedule or when monitoring shows a drop, whichever comes first.", set: { d: "slow", I: 20 }, dur: 2400, hold: 5200 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, top = 46, H = 100, A_LO = 0.66, A_HI = 0.94;
      var sy = function (a) { return top + H - (a - A_LO) / (A_HI - A_LO) * H; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "Model accuracy over 180 days" }, svg);
      el("path", { d: "M" + x0 + " " + (top + H) + "h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      el("path", { d: "M" + x0 + " " + sy(FLOOR) + "h" + W, stroke: "var(--muted)", "stroke-width": 1, "stroke-dasharray": "3 3" }, svg);
      el("text", { x: x0 + W, y: sy(FLOOR) - 4, "text-anchor": "end", "class": "t-small", text: "floor: 70%" }, svg);
      var saw = el("path", { fill: "none", stroke: "var(--s1)", "stroke-width": 2 }, svg);
      var ticks = el("path", { stroke: "var(--s2)", "stroke-width": 2 }, svg);
      el("text", { x: x0, y: top + H + 16, "class": "t-small", text: "day 0" }, svg);
      el("text", { x: x0 + W, y: top + H + 16, "text-anchor": "end", "class": "t-small", text: "day 180" }, svg);

      var big = el("text", { x: x0, y: 210, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 232, "class": "t-small" }, svg);
      var sub2 = el("text", { x: x0, y: 252, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 292, "class": "t-mid" }, svg);

      var YM = 300, C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [1, MAXI], yDomain: [0, YM], xLabel: "days between retrains →", yLabel: "cost per day ($)" });
      var pL = el("path", { fill: "none", stroke: "var(--bad)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      el("path", { d: C.path(function (I) { return RETRAIN / I; }, 1, MAXI, 80), fill: "none", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      var pT = el("path", { fill: "none", stroke: "var(--ink)", "stroke-width": 3 }, C.g);
      var mk = el("circle", { r: 6.5, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--bad)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "lost accuracy" }, svg);
      el("path", { d: "M392 286h14", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 290, "class": "t-small", text: "retraining" }, svg);
      el("path", { d: "M500 286h14", stroke: "var(--ink)", "stroke-width": 3 }, svg);
      el("text", { x: 520, y: 290, "class": "t-small", text: "total" }, svg);

      return function (s) {
        var I = Math.round(s.I), tau = TAU[s.d], d = "", tk = "";
        for (var t0 = 0; t0 < HOR; t0 += I) {
          var end = Math.min(HOR, t0 + I);
          for (var k = 0; k <= 12; k++) {
            var t = t0 + (end - t0) * k / 12, a = FLOOR + (A0 - FLOOR) * Math.exp(-(t - t0) / tau);
            d += (d && k ? "L" : "M") + (x0 + t / HOR * W).toFixed(1) + " " + sy(a).toFixed(1);
          }
          tk += "M" + (x0 + t0 / HOR * W).toFixed(1) + " " + (top + H) + "v-6";
        }
        T.set(saw, { d: d }); T.set(ticks, { d: tk });
        T.set(pL, { d: C.path(function (x) { return lossOf(Math.round(x), tau); }, 1, MAXI, 80) });
        T.set(pT, { d: C.path(function (x) { return total(Math.round(x), tau); }, 1, MAXI, 80) });
        var tot = total(I, tau), best = Infinity, bi = 1;
        for (var i = 1; i <= MAXI; i++) if (total(i, tau) < best) { best = total(i, tau); bi = i; }
        T.set(mk, { cx: C.px(I), cy: C.py(Math.min(YM, tot)) });
        T.set(big, { text: "$" + Math.round(tot) + " a day" });
        T.set(sub, { text: "average accuracy " + (avgAcc(I, tau) * 100).toFixed(1) + "%  ·  lost accuracy $" + Math.round(lossOf(I, tau)) });
        T.set(sub2, { text: "retraining $" + Math.round(RETRAIN / I) + " a day  ·  cheapest near every " + bi + " days" });
        var gap = tot / best;
        T.set(verdict, { text: gap < 1.12 ? "Near the cheapest schedule" : I > bi ? "Too stale: accuracy is costing you" : "Too frequent: retraining is costing you", fill: gap < 1.12 ? "var(--good)" : "var(--warn)" });
      };
    }
  });
})(window.Tradeoff);
