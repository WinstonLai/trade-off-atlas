// A pipeline refreshed every i minutes (1 minute to 1 day, logarithmic: i = 1440^x). Each run has a fixed start-up cost of $0.40 and
// a processing cost of $0.002 per minute of data it covers, so cost per day = 1440/i · (0.40 + 0.002·i) = 576/i + 2.88 dollars.
// A run takes 2 + 0.01·i minutes. The worst-case age of the data is i + run time, and the average age is i/2 + run time.
// Three consumers need data no older than 15 minutes (fraud alerts), 2 hours (ops dashboard) and 36 hours (finance report).
(function (T) {
  var C0 = 0.4, C1 = 0.002, MAXI = 1440;
  var iOf = function (x) { return Math.pow(MAXI, x); };
  var run = function (i) { return 2 + 0.01 * i; };
  var costOf = function (i) { return 1440 / i * (C0 + C1 * i); };
  var NEED = [{ name: "Fraud alerts", m: 15, label: "15 min" }, { name: "Ops dashboard", m: 120, label: "2 h" }, { name: "Finance report", m: 2160, label: "36 h" }];
  var fmtT = function (m) { return m < 60 ? Math.round(m) + " min" : m < 1440 ? (m / 60).toFixed(m < 600 ? 1 : 0) + " h" : (m / 1440).toFixed(1) + " days"; };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Three consumers with the oldest data each can accept and bars showing how old the data can get, and curves of cost falling and data age rising as the refresh interval grows.",
    vars: [
      { key: "x", label: "Refresh interval", min: 0, max: 1, step: 0.005, value: 0, color: "var(--s1)", fmt: function (v) { return fmtT(iOf(v)); } }
    ],
    scenario: [
      { caption: "Refresh every minute: the data is nearly live, and the bill is high. Most of it is the fixed cost of starting 1,440 runs a day.", set: { x: 0 }, hold: 4800 },
      { caption: "Every 10 minutes is fresh enough for fraud alerts, and costs about a tenth as much.", set: { x: 0.317 }, dur: 2200, hold: 4600 },
      { caption: "Hourly suits the ops dashboard and costs a fifth of that again. Fraud alerts now get data that is too old.", set: { x: 0.5624 }, dur: 2200, hold: 5000 },
      { caption: "Daily is the cheapest, and is enough for a finance report. Cost has nearly hit its floor, since the data still has to be processed.", set: { x: 1 }, dur: 2600, hold: 5000 },
      { caption: "Pick the interval from the slowest decision that really depends on the data, and pay for speed only where it changes something.", set: { x: 0.5624 }, dur: 2400, hold: 4800 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, LO = 1, HI = 2880, lx = Math.log(HI / LO);
      var X = function (m) { return x0 + W * Math.log(Math.max(m, LO) / LO) / lx; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "How old the data can get" }, svg);
      var rows = NEED.map(function (n, r) {
        var y = 50 + r * 38;
        el("text", { x: x0, y: y + 8, "class": "t-small", text: n.name + " (needs " + n.label + ")" }, svg);
        el("rect", { x: x0, y: y + 14, width: W, height: 10, rx: 3, fill: "var(--line)", opacity: 0.5 }, svg);
        var bar = el("rect", { x: x0, y: y + 14, height: 10, rx: 3 }, svg);
        el("path", { d: "M" + X(n.m) + " " + (y + 10) + "V" + (y + 28), stroke: "var(--ink)", "stroke-width": 2 }, svg);
        return bar;
      });
      el("text", { x: x0, y: 170, "class": "t-small", text: "1 min" }, svg);
      el("text", { x: x0 + W, y: 170, "text-anchor": "end", "class": "t-small", text: "2 days" }, svg);
      el("text", { x: x0 + W / 2, y: 170, "text-anchor": "middle", "class": "t-small", text: "log scale" }, svg);

      var big = el("text", { x: x0, y: 214, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 236, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var lg = function (v, a, b) { return (Math.log10(v) - Math.log10(a)) / (Math.log10(b) - Math.log10(a)); };
      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 1], yDomain: [0, 1], xLabel: "interval →", yLabel: "relative (log scale)" });
      el("path", { d: C.path(function (x) { return lg(costOf(iOf(x)), 2.5, 600); }, 0, 1, 40), fill: "none", stroke: "var(--s2)", "stroke-width": 3 }, C.g);
      el("path", { d: C.path(function (x) { var i = iOf(x); return lg(i + run(i), 1, 1600); }, 0, 1, 40), fill: "none", stroke: "var(--s1)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--s2)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--s1)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s2)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "cost per day" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s1)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "data age" }, svg);

      return function (s) {
        var i = iOf(s.x), worst = i + run(i), avg = i / 2 + run(i), cost = costOf(i), met = 0;
        NEED.forEach(function (n, r) { var ok = worst <= n.m; if (ok) met++; T.set(rows[r], { width: Math.max(3, W * Math.log(Math.max(worst, LO) / LO) / lx), fill: ok ? "var(--good)" : "var(--bad)" }); });
        T.set(m1, { cx: C.px(s.x), cy: C.py(lg(cost, 2.5, 600)) });
        T.set(m2, { cx: C.px(s.x), cy: C.py(lg(worst, 1, 1600)) });
        T.set(big, { text: "$" + (cost < 10 ? cost.toFixed(2) : Math.round(cost)) + " per day" });
        T.set(sub, { text: "data up to " + fmtT(worst) + " old  ·  " + Math.round(1440 / i) + (Math.round(1440 / i) === 1 ? " run a day" : " runs a day") });
        T.set(verdict, { text: met === 3 ? "Fresh enough for everyone, at a high price" : met === 0 ? "Too stale for any of them" : met + " of 3 consumers served", fill: met === 3 ? "var(--warn)" : met === 0 ? "var(--bad)" : "var(--good)" });
      };
    }
  });
})(window.Tradeoff);
