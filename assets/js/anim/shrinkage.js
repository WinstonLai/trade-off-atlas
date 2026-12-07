// Eight groups (stores, schools, players) with very different numbers of observations. Each group has a true level θ ~ N(30, 8²) points
// and each observation has noise sd 30 points, so a group's raw average has noise sd 30/√n. The estimate pulls the raw average toward the
// overall average: est = (1 − c)·raw + c·overall, with c = λ · (σ²/n) / (σ²/n + τ²). λ = 1 is partial pooling (the empirical-Bayes shrinkage
// of Efron and Morris); λ = 0 is the raw average. Expected squared error of a group: (1 − c)²·σ²/n + c²·τ².
// The dots come from one seeded draw, chosen so that the highest and the lowest raw averages both belong to small groups.
(function (T) {
  var NS = [4, 6, 10, 16, 25, 40, 80, 160], MU = 30, TAU = 8, SIG = 30, MAXL = 1.5;
  var seed;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var gauss = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); };
  var G, overall;
  for (var sd = 1; sd < 500; sd++) {
    seed = sd;
    G = NS.map(function (n) { var th = MU + TAU * gauss(); return { n: n, th: th, raw: th + SIG / Math.sqrt(n) * gauss() }; });
    var hi = 0, lo = 0; G.forEach(function (g, i) { if (g.raw > G[hi].raw) hi = i; if (g.raw < G[lo].raw) lo = i; });
    if (NS[hi] <= 10 && NS[lo] <= 10 && hi !== lo) break;
  }
  overall = G.reduce(function (a, g) { return a + g.n * g.raw; }, 0) / NS.reduce(function (a, b) { return a + b; }, 0);
  var cOf = function (n, L) { var v = SIG * SIG / n; return L * v / (v + TAU * TAU); };
  var err = function (n, L) { var c = cOf(n, L), v = SIG * SIG / n; return Math.sqrt((1 - c) * (1 - c) * v + c * c * TAU * TAU); };
  var avgErr = function (L) { return Math.sqrt(NS.reduce(function (a, n) { var e = err(n, L); return a + e * e; }, 0) / NS.length); };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Eight groups with different numbers of observations, each showing its true level, its raw average and its shrunken estimate on a line, and curves of expected error against shrinkage strength for the smallest group, the largest group and all groups.",
    vars: [
      { key: "L", label: "Shrinkage toward the overall average", min: 0, max: MAXL, step: 0.01, value: 0, color: "var(--s1)", fmt: function (v) { return v < 0.02 ? "none" : v > 0.98 && v < 1.02 ? "full partial pooling" : Math.round(v * 100) + "%"; } }
    ],
    scenario: [
      { caption: "Raw averages. The highest and lowest groups are both small ones, whose averages swing wildly on a handful of observations. Much of what looks like a difference is noise.", set: { L: 0 }, hold: 5600 },
      { caption: "Pull each average toward the overall average by an amount set by its sample size. Small groups move a lot, large groups barely at all.", set: { L: 1 }, dur: 2800, hold: 5400 },
      { caption: "Expected error falls most for the smallest group. The largest group, with plenty of data of its own, hardly changes.", set: { L: 1 }, dur: 600, hold: 4000 },
      { caption: "Pull too hard and every group looks like the average. You lose real differences, and the groups with good data get worse.", set: { L: 1.5 }, dur: 2600, hold: 5200 }
    ],
    setup: function (svg) {
      var el = T.el, lx = 76, x0 = 100, W = 260, V0 = 0, V1 = 70, top = 46, step = 17;
      var X = function (v) { return x0 + (T.clamp(v, V0, V1) - V0) / (V1 - V0) * W; };
      el("text", { x: 30, y: 30, "class": "t-label", text: "Each group's level (points)" }, svg);
      [0, 30, 60].forEach(function (v) {
        el("path", { d: "M" + X(v) + " " + (top - 4) + "V" + (top + step * 8 - 4), stroke: "var(--line)", "stroke-width": 1 }, svg);
        el("text", { x: X(v), y: top + step * 8 + 10, "text-anchor": "middle", "class": "t-small", text: v }, svg);
      });
      el("path", { d: "M" + X(overall) + " " + (top - 4) + "V" + (top + step * 8 - 4), stroke: "var(--ink)", "stroke-width": 1.5, "stroke-dasharray": "3 3" }, svg);
      var rows = G.map(function (g, i) {
        var y = top + i * step + 5;
        el("text", { x: 30, y: y + 4, "class": "t-small", text: "n = " + g.n }, svg);
        var ln = el("path", { stroke: "var(--s1)", "stroke-width": 2, opacity: 0.6 }, svg);
        el("path", { d: "M" + X(g.th) + " " + (y - 5) + "v10", stroke: "var(--ink)", "stroke-width": 2.5 }, svg);
        el("circle", { cx: X(g.raw), cy: y, r: 3.5, fill: "none", stroke: "var(--muted)", "stroke-width": 1.8 }, svg);
        return { y: y, g: g, ln: ln, est: el("circle", { cy: y, r: 4.5, fill: "var(--s1)" }, svg) };
      });
      el("text", { x: 30, y: top + step * 8 + 34, "class": "t-small", text: "│ true level   ○ raw average   ● estimate" }, svg);

      var big = el("text", { x: 30, y: 250, "class": "t-big" }, svg);
      var sub = el("text", { x: 30, y: 270, "class": "t-small" }, svg);
      var verdict = el("text", { x: 30, y: 304, "class": "t-mid" }, svg);

      var YM = 16, C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, MAXL], yDomain: [0, YM], xLabel: "shrinkage →", yLabel: "typical error" });
      var curves = [[NS[0], "var(--bad)"], [NS[NS.length - 1], "var(--s2)"]].map(function (c) {
        el("path", { d: C.path(function (L) { return err(c[0], L); }, 0, MAXL, 30), fill: "none", stroke: c[1], "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
        return el("circle", { r: 5, fill: c[1], stroke: "var(--surface)", "stroke-width": 2 }, C.g);
      });
      el("path", { d: C.path(avgErr, 0, MAXL, 30), fill: "none", stroke: "var(--ink)", "stroke-width": 3 }, C.g);
      var mk = el("circle", { r: 6.5, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--bad)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "n = 4" }, svg);
      el("path", { d: "M470 268h14", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 490, y: 272, "class": "t-small", text: "n = 160" }, svg);
      el("path", { d: "M548 268h14", stroke: "var(--ink)", "stroke-width": 3 }, svg);
      el("text", { x: 568, y: 272, "class": "t-small", text: "all" }, svg);

      return function (s) {
        var L = s.L;
        rows.forEach(function (r) {
          var c = cOf(r.g.n, L), e = (1 - c) * r.g.raw + c * overall;
          T.set(r.est, { cx: X(e) }); T.set(r.ln, { d: "M" + X(r.g.raw) + " " + r.y + "H" + X(e) });
        });
        T.set(curves[0], { cx: C.px(L), cy: C.py(err(NS[0], L)) });
        T.set(curves[1], { cx: C.px(L), cy: C.py(err(NS[NS.length - 1], L)) });
        var a = avgErr(L);
        T.set(mk, { cx: C.px(L), cy: C.py(a) });
        T.set(big, { text: "Typical error: " + a.toFixed(1) + " points" });
        T.set(sub, { text: "raw: " + avgErr(0).toFixed(1) + "  ·  smallest group: " + err(NS[0], L).toFixed(1) + " (raw " + err(NS[0], 0).toFixed(1) + ")" });
        T.set(verdict, { text: L < 0.05 ? "Raw averages: noisy where data is thin" : L <= 1.15 && L >= 0.85 ? "Best overall: noise traded for a little bias" : L < 0.85 ? "Some noise still left" : "Over-shrunk: real differences lost", fill: L < 0.05 ? "var(--warn)" : L <= 1.15 && L >= 0.85 ? "var(--good)" : L < 0.85 ? "var(--warn)" : "var(--bad)" });
      };
    }
  });
})(window.Tradeoff);
