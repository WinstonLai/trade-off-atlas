// An illustrative model, not a measurement. s is the share of information shared openly (0 to 1).
// Trust and alignment have diminishing returns: B = (1 − e^(−3s)) / (1 − e^(−3)).
// The cost grows faster than linearly: everyday information costs 0.3·s² (noise, overload, premature debate); sensitive information
// (individual pay, live deals, personal data) costs 1.6·s³ (leaks, harm to individuals, legal exposure). Net = B − cost.
(function (T) {
  var COLS = 10, N = 20;
  var gain = function (s) { return (1 - Math.exp(-3 * s)) / (1 - Math.exp(-3)); };
  var cost = function (s, k) { return k === "everyday" ? 0.3 * s * s : 1.6 * s * s * s; };
  var net = function (s, k) { return gain(s) - cost(s, k); };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Twenty information items, filled when shared openly, with bars for trust and for risk of harm, and curves of benefit, cost and net value against the share of information shared.",
    vars: [
      { key: "s", label: "Share of information shared openly", min: 0, max: 1, step: 0.01, value: 0.1, color: "var(--s1)", fmt: function (v) { return Math.round(v * 100) + "%"; } },
      { key: "k", label: "Kind of information", type: "choice", value: "everyday",
        options: [{ value: "everyday", label: "Everyday plans" }, { value: "sensitive", label: "Sensitive (pay, deals)" }] }
    ],
    scenario: [
      { caption: "Almost nothing is shared. People guess, and rumours fill the gaps. Trust and alignment are low.", set: { s: 0.1, k: "everyday" }, hold: 4200 },
      { caption: "Share plans, priorities and the reasons behind decisions. Trust and alignment rise quickly at first.", set: { s: 0.6 }, dur: 2200, hold: 4800 },
      { caption: "Share everything, every draft and every thread: more than anyone can read, a little more trust, and a lot more noise.", set: { s: 1 }, dur: 2200, hold: 4800 },
      { caption: "Apply the same openness to sensitive material, such as individual pay or a live negotiation, and the harm outweighs the benefit.", set: { k: "sensitive" }, hold: 5000 },
      { caption: "For sensitive items, share the principles and the process, keep the individual details closed, and say what is closed and why.", set: { s: 0.4 }, dur: 2200, hold: 5000 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330;
      el("text", { x: x0, y: 30, "class": "t-label", text: "20 pieces of information" }, svg);
      var cells = [];
      for (var i = 0; i < N; i++) cells.push(el("rect", { x: x0 + (i % COLS) * 33, y: 44 + Math.floor(i / COLS) * 28, width: 28, height: 22, rx: 4 }, svg));
      el("text", { x: x0, y: 112, "class": "t-small", text: "filled: shared openly" }, svg);

      el("text", { x: x0, y: 140, "class": "t-small", text: "Trust gained" }, svg);
      el("rect", { x: x0 + 130, y: 130, width: 200, height: 10, rx: 3, fill: "var(--line)", opacity: 0.5 }, svg);
      var bG = el("rect", { x: x0 + 130, y: 130, height: 10, rx: 3, fill: "var(--good)" }, svg);
      el("text", { x: x0, y: 162, "class": "t-small", text: "Harm and noise" }, svg);
      el("rect", { x: x0 + 130, y: 152, width: 200, height: 10, rx: 3, fill: "var(--line)", opacity: 0.5 }, svg);
      var bB = el("rect", { x: x0 + 130, y: 152, height: 10, rx: 3, fill: "var(--bad)" }, svg);

      var big = el("text", { x: x0, y: 214, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 236, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var YL = -0.6, C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 1], yDomain: [YL, 1], xLabel: "share open →", yLabel: "value" });
      el("path", { d: "M0 " + C.py(0) + "H" + C.w, stroke: "var(--line)", "stroke-width": 1, "stroke-dasharray": "3 3" }, C.g);
      el("path", { d: C.path(gain, 0, 1, 30), fill: "none", stroke: "var(--good)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      var pC = el("path", { fill: "none", stroke: "var(--bad)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      var pN = el("path", { fill: "none", stroke: "var(--ink)", "stroke-width": 3 }, C.g);
      var mk = el("circle", { r: 6.5, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--good)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "benefit" }, svg);
      el("path", { d: "M470 268h14", stroke: "var(--bad)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 490, y: 272, "class": "t-small", text: "cost" }, svg);
      el("path", { d: "M540 268h14", stroke: "var(--ink)", "stroke-width": 3 }, svg);
      el("text", { x: 560, y: 272, "class": "t-small", text: "net" }, svg);

      return function (s) {
        var sh = s.s, k = s.k, shared = Math.round(sh * N);
        cells.forEach(function (c, i) { T.set(c, { fill: i < shared ? "var(--s1)" : "none", stroke: i < shared ? "var(--s1)" : "var(--muted)", "stroke-width": 1.5, opacity: i < shared ? 1 : 0.6 }); });
        T.set(bG, { width: Math.max(2, gain(sh) * 200) });
        T.set(bB, { width: Math.max(2, Math.min(1, cost(sh, k)) * 200) });
        T.set(pC, { d: C.path(function (x) { return cost(x, k); }, 0, 1, 30) });
        T.set(pN, { d: C.path(function (x) { return net(x, k); }, 0, 1, 30) });
        T.set(mk, { cx: C.px(sh), cy: C.py(net(sh, k)) });
        var n = net(sh, k), best = 0, bs = 0;
        for (var x = 0; x <= 1.001; x += 0.01) if (net(x, k) > best) { best = net(x, k); bs = x; }
        T.set(big, { text: "Net value: " + (n >= 0 ? "+" : "−") + Math.abs(n * 100).toFixed(0) });
        T.set(sub, { text: "benefit minus cost  ·  best near " + Math.round(bs * 100) + "% open" });
        var gap = best - n;
        T.set(verdict, { text: gap < 0.05 ? "Near the best level of openness" : sh < bs ? "Too closed: guesses fill the gaps" : n < 0 ? "Harm outweighs the benefit" : "Too open: noise and risk", fill: gap < 0.05 ? "var(--good)" : n < 0 ? "var(--bad)" : "var(--warn)" });
      };
    }
  });
})(window.Tradeoff);
