// Planning fallacy. 40 past projects (seeded) overran their plans by a lognormal factor with median 1.6x and sigma 0.25 on the log scale.
// The inside view says "20 weeks" (overrun 1x). The outside view says "20 × the typical overrun". The forecast blends the two in log space:
// ln(forecast ratio) = w · ln(1.6). A typical project really does follow the reference class (mean log overrun = ln 1.6). An unusual
// project is better understood and overruns only 40% as much on the log scale. The miss is the mean absolute log error of the forecast
// over the 40 draws, shown as exp(miss) − 1.
(function (T) {
  var MU = Math.log(1.6), SIG = 0.25, N = 40, UNUSUAL = 0.4;
  var seed = 7311;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var Z = []; for (var i = 0; i < N; i++) Z.push(Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()));
  var mean = Z.reduce(function (a, b) { return a + b; }, 0) / N;
  Z = Z.map(function (z) { return z - mean; }); // centre the sample so dots sit around the stated median
  var mOf = function (c) { return c === "typical" ? MU : UNUSUAL * MU; };
  var miss = function (w, c) { var m = mOf(c), s = 0; for (var i = 0; i < N; i++) s += Math.abs(m + SIG * Z[i] - w * MU); return s / N; };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A strip of 40 past projects' overruns on a log scale with the 1x plan and the blended forecast marked, and curves of the typical forecast miss against how much weight is put on past projects, for a typical and an unusual project.",
    vars: [
      { key: "w", label: "Weight on how similar projects went", min: 0, max: 1, step: 0.01, value: 0, color: "var(--s1)", fmt: function (v) { return Math.round(v * 100) + "%"; } },
      { key: "c", label: "This project is", type: "choice", value: "typical",
        options: [{ value: "typical", label: "Typical" }, { value: "unusual", label: "Unusually well understood" }] }
    ],
    scenario: [
      { caption: "Inside view: build the plan from this project's own details. It says 20 weeks. Similar past projects took about 1.6 times their plan, so the typical miss is around 60%.", set: { w: 0, c: "typical" }, hold: 5200 },
      { caption: "Outside view: take the typical overrun of similar projects. For a typical project this is far more accurate. What is left is real project-to-project variation.", set: { w: 1 }, dur: 2400, hold: 4800 },
      { caption: "But suppose this project really is different, with well-understood work. The outside view now overshoots, because it ignores what you know.", set: { c: "unusual" }, hold: 5000 },
      { caption: "Blend: start from the base rate, then adjust only for differences you can name and defend.", set: { w: 0.4 }, dur: 2200, hold: 4600 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, LOR = 0.5, HIR = 3.2, lx = Math.log(HIR / LOR);
      var X = function (r) { return x0 + W * Math.log(r / LOR) / lx; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "40 past projects: actual ÷ plan" }, svg);
      el("path", { d: "M" + x0 + " 112H" + (x0 + W), stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      [0.5, 1, 2, 3].forEach(function (r) {
        el("path", { d: "M" + X(r) + " 108v8", stroke: "var(--line)", "stroke-width": 1.5 }, svg);
        el("text", { x: X(r), y: 130, "text-anchor": "middle", "class": "t-small", text: r + "×" }, svg);
      });
      // stack dots in bins so they do not overlap
      var bins = {};
      Z.forEach(function (z) {
        var r = Math.exp(MU + SIG * z), key = Math.round(X(r) / 9), n = bins[key] || 0; bins[key] = n + 1;
        el("circle", { cx: X(r), cy: 100 - n * 9, r: 4, fill: "var(--muted)", opacity: 0.6 }, svg);
      });
      el("path", { d: "M" + X(1) + " 46V112", stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "3 3" }, svg);
      el("text", { x: X(1) - 4, y: 54, "text-anchor": "end", "class": "t-small", text: "plan" }, svg);
      var fc = el("path", { stroke: "var(--s1)", "stroke-width": 3 }, svg);
      var fcT = el("text", { y: 46, "class": "t-small", fill: "var(--s1)" }, svg);
      var tr = el("path", { stroke: "var(--s2)", "stroke-width": 2.5 }, svg);
      var trT = el("text", { y: 150, "text-anchor": "middle", "class": "t-small", fill: "var(--s2)", text: "this project's likely outcome" }, svg);

      var big = el("text", { x: x0, y: 214, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 236, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var YM = 0.6;
      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 1], yDomain: [0, YM], xLabel: "weight on past projects →", yLabel: "typical miss" });
      el("path", { d: C.path(function (w) { return miss(w, "typical"); }, 0, 1, 20), fill: "none", stroke: "var(--s1)", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, C.g);
      el("path", { d: C.path(function (w) { return miss(w, "unusual"); }, 0, 1, 20), fill: "none", stroke: "var(--s2)", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, C.g);
      var mk = el("circle", { r: 6.5, stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s1)", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "typical" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s2)", "stroke-width": 2.5, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "unusual" }, svg);

      return function (s) {
        var fr = Math.exp(s.w * MU), m = Math.exp(mOf(s.c)), e = miss(s.w, s.c);
        T.set(fc, { d: "M" + X(fr) + " 52V112" });
        T.set(fcT, { x: X(fr) + 5, text: "forecast " + (20 * fr).toFixed(0) + " wk" });
        T.set(tr, { d: "M" + X(m) + " 114V138" });
        T.set(trT, { x: Math.min(x0 + W - 80, Math.max(x0 + 80, X(m))) });
        var best = s.c === "typical" ? 1 : UNUSUAL;
        T.set(mk, { cx: C.px(s.w), cy: C.py(Math.min(YM, e)), fill: s.c === "typical" ? "var(--s1)" : "var(--s2)" });
        T.set(big, { text: "Typical miss: ±" + Math.round((Math.exp(e) - 1) * 100) + "%" });
        T.set(sub, { text: "forecast " + (20 * fr).toFixed(0) + " weeks  ·  likely outcome " + (20 * m).toFixed(0) + " weeks" });
        var gap = Math.abs(s.w - best);
        T.set(verdict, { text: s.w < 0.15 ? "Inside view: ignores the base rate" : gap < 0.2 ? "Close to the best blend" : s.c === "unusual" && s.w > best ? "Over-corrects for a different project" : "Under-uses the base rate", fill: s.w < 0.15 ? "var(--bad)" : gap < 0.2 ? "var(--good)" : "var(--warn)" });
      };
    }
  });
})(window.Tradeoff);
