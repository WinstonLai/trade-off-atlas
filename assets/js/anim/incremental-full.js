// A 30-day table. A full reload processes every row (cost 1 per day). An incremental load processes only what changed, 2% of the rows
// (cost 0.02), but it misses deletes and edits that arrive behind its filter: d % of the rows go wrong per day since the last full reload.
// With a full reload every k days: average cost per day = (1 + 0.02·(k − 1)) / k, wrong rows on day j after a reload = d·j,
// average over the cycle = d·(k − 1)/2, worst = d·(k − 1). d is a slider (0.1% to 1% of rows per day).
(function (T) {
  var DAYS = 30, MAXK = 30, INC = 0.02;
  var cost = function (k) { return (1 + INC * (k - 1)) / k; };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Daily bars of work done over 30 days, tall on full reload days and short on incremental days, a line of how many rows are wrong, and curves of cost and average wrong rows against the days between full reloads.",
    vars: [
      { key: "k", label: "Days between full reloads", min: 1, max: MAXK, step: 1, value: 1, color: "var(--s1)", fmt: function (v) { return Math.round(v) === 1 ? "every day" : "every " + Math.round(v) + " days"; } },
      { key: "d", label: "Rows that change behind the filter's back", min: 0.1, max: 1, step: 0.05, value: 0.2, color: "var(--s2)", fmt: function (v) { return v.toFixed(2) + "% a day"; } }
    ],
    scenario: [
      { caption: "Reload everything every day: the target is always right, and you pay full price every day.", set: { k: 1, d: 0.2 }, hold: 4000 },
      { caption: "Reload fully once a week and load only changes in between. Cost falls to about a sixth, and a small share of rows is wrong by the end of each week.", set: { k: 7 }, dur: 2200, hold: 5200 },
      { caption: "Reload monthly: very cheap, but deletes and late edits pile up until the last days before the reload.", set: { k: 30 }, dur: 2400, hold: 4800 },
      { caption: "If many rows change behind the filter's back, such as backfills and deletes, the drift grows faster and the same schedule is no longer good enough.", set: { d: 0.8, k: 7 }, dur: 2400, hold: 5200 },
      { caption: "Better to fix the cause: capture deletes and late edits, so incremental loads stay right and the reload is only a safety net.", set: { d: 0.1, k: 14 }, dur: 2400, hold: 5200 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, bw = W / DAYS;
      var sx = function (j) { return x0 + (j + 0.5) * bw; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "Work done each day" }, svg);
      el("path", { d: "M" + x0 + " 92h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      var bars = [];
      for (var i = 0; i < DAYS; i++) bars.push(el("rect", { x: x0 + i * bw + 1, width: bw - 2, rx: 1 }, svg));
      el("text", { x: x0, y: 130, "class": "t-label", text: "Rows that are wrong" }, svg);
      el("path", { d: "M" + x0 + " 190h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      var area = el("path", { fill: "var(--bad)", opacity: 0.25 }, svg);
      var line = el("path", { fill: "none", stroke: "var(--bad)", "stroke-width": 2 }, svg);
      el("text", { x: x0, y: 206, "class": "t-small", text: "day 1" }, svg);
      el("text", { x: x0 + W, y: 206, "text-anchor": "end", "class": "t-small", text: "day 30" }, svg);

      var big = el("text", { x: x0, y: 240, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 260, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 296, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [1, MAXK], yDomain: [0, 1], xLabel: "days between reloads →", yLabel: "share of maximum" });
      var pC = el("path", { fill: "none", stroke: "var(--s1)", "stroke-width": 3 }, C.g);
      var pD = el("path", { fill: "none", stroke: "var(--bad)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--s1)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--bad)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s1)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "cost per day" }, svg);
      el("path", { d: "M510 268h14", stroke: "var(--bad)", "stroke-width": 3 }, svg);
      el("text", { x: 530, y: 272, "class": "t-small", text: "avg wrong rows" }, svg);

      return function (s) {
        var k = Math.round(s.k), d = s.d / 100, DM = 0.01 * (MAXK - 1) / 2; // chart scale: average drift at 1%/day and k = 30
        var dd = "", ar = "M" + x0 + " 190";
        for (var j = 0; j < DAYS; j++) {
          var full = j % k === 0, v = full ? 1 : INC, h = Math.max(2, v * 56);
          T.set(bars[j], { y: 92 - h, height: h, fill: full ? "var(--s1)" : "var(--s2)" });
          var w = d * (j % k) / 0.08; // wrong share, 8% fills the panel
          var y = 190 - Math.min(1, w) * 50;
          dd += (j ? "L" : "M") + sx(j).toFixed(1) + " " + y.toFixed(1);
          ar += "L" + sx(j).toFixed(1) + " " + y.toFixed(1);
        }
        T.set(line, { d: dd }); T.set(area, { d: ar + "L" + sx(DAYS - 1) + " 190Z" });
        T.set(pC, { d: C.path(cost, 1, MAXK, 29) });
        T.set(pD, { d: C.path(function (x) { return d * (Math.round(x) - 1) / 2 / DM; }, 1, MAXK, 29) });
        T.set(m1, { cx: C.px(k), cy: C.py(cost(k)) });
        T.set(m2, { cx: C.px(k), cy: C.py(d * (k - 1) / 2 / DM) });
        var avg = d * (k - 1) / 2 * 100, worst = d * (k - 1) * 100;
        T.set(big, { text: "Cost: " + Math.round(cost(k) * 100) + "% of a daily reload" });
        T.set(sub, { text: "wrong rows: " + avg.toFixed(1) + "% on average  ·  " + worst.toFixed(1) + "% on the worst day" });
        T.set(verdict, { text: k === 1 ? "Always right, always full price" : avg < 0.7 ? "Cheap, and close enough" : avg < 2 ? "Noticeable drift between reloads" : "Too much drift", fill: k === 1 ? "var(--muted)" : avg < 0.7 ? "var(--good)" : avg < 2 ? "var(--warn)" : "var(--bad)" });
      };
    }
  });
})(window.Tradeoff);
