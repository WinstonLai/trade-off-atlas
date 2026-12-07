// One day of traffic in 96 fifteen-minute steps, normalised to an average of 1: a daily swell of ±25% and three spikes (an instant
// +60%, an instant +90%, and a two-step ramp to +45%) with a little seeded noise. Spare capacity h is measured over the average load.
// Fixed fleet: capacity = 1 + h all day, cost 1 + h. Reactive autoscaling: capacity = (1 + h) × traffic two steps ago (it scales with the
// daily swell, but not with spikes that arrive faster than its lag), at an on-demand price 25% above a fixed fleet's.
// Dropped load = traffic above capacity as a share of all traffic.
(function (T) {
  var N = 96, LAG = 2, PREMIUM = 1.25;
  var seed = 5150;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var tr = [];
  for (var i = 0; i < N; i++) tr.push(1 + 0.25 * Math.sin(2 * Math.PI * (i - 24) / N) + (rnd() - 0.5) * 0.08);
  [[30, 0.6, 0], [58, 0.9, 0], [80, 0.45, 1]].forEach(function (sp) {
    for (var k = 0; k < 6; k++) tr[sp[0] + k + (sp[2] ? 0 : 0)] += sp[1] * (sp[2] && k === 0 ? 0.5 : 1) * Math.max(0, 1 - k / 6);
  });
  var mean = tr.reduce(function (a, b) { return a + b; }, 0) / N;
  tr = tr.map(function (v) { return v / mean; });
  var capAt = function (h, m, i) { return m === "fixed" ? 1 + h : (1 + h) * tr[Math.max(0, i - LAG)]; };
  var stats = function (h, m) {
    var over = 0, drop = 0, tot = 0, cap = 0;
    for (var i = 0; i < N; i++) { var c = capAt(h, m, i); cap += c; tot += tr[i]; if (tr[i] > c) { over++; drop += tr[i] - c; } }
    return { over: over / N, drop: drop / tot, cost: (cap / N) * (m === "fixed" ? 1 : PREMIUM) };
  };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A day of traffic with a capacity line over it and overloaded moments marked, and curves of cost and dropped load against the spare capacity held.",
    vars: [
      { key: "h", label: "Spare capacity above average load", min: 0, max: 1.5, step: 0.01, value: 0.1, color: "var(--s1)", fmt: function (v) { return Math.round(v * 100) + "%"; } },
      { key: "m", label: "Capacity is", type: "choice", value: "fixed",
        options: [{ value: "fixed", label: "Fixed fleet" }, { value: "auto", label: "Reactive autoscaling" }] }
    ],
    scenario: [
      { caption: "A fixed fleet only 10% above average load can't cover the daily peak, let alone the spikes. Load is dropped for hours.", set: { h: 0.1, m: "fixed" }, hold: 4800 },
      { caption: "35% spare covers the daily swell. The three spikes still get through the gaps.", set: { h: 0.35 }, dur: 2000, hold: 4600 },
      { caption: "Spare capacity equal to the biggest spike drops nothing, but for most of the day it sits idle and is paid for.", set: { h: 1 }, dur: 2200, hold: 5000 },
      { caption: "Autoscaling follows the daily swell, so the same spare capacity now only has to cover growth within its delay. The slow ramp is handled, and the sudden spikes still overrun it.", set: { h: 0.35, m: "auto" }, dur: 2000, hold: 6000 },
      { caption: "With autoscaling, headroom is bought for sharp spikes only. It costs 25% more per unit here, which is the price of flexibility.", set: { h: 0.9 }, dur: 2200, hold: 5000 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, top = 46, H = 100, YM = 2.4, bw = W / N;
      var sx = function (i) { return x0 + (i + 0.5) * bw; }, sy = function (v) { return top + H - Math.min(v, YM) / YM * H; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "One day of traffic" }, svg);
      el("path", { d: "M" + x0 + " " + (top + H) + "h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      var marks = [];
      for (var i = 0; i < N; i++) marks.push(el("rect", { x: x0 + i * bw, width: bw + 0.4, fill: "var(--bad)", opacity: 0.25 }, svg));
      var line = "";
      tr.forEach(function (v, i) { line += (i ? "L" : "M") + sx(i).toFixed(1) + " " + sy(v).toFixed(1); });
      var cap = el("path", { fill: "none", stroke: "var(--s1)", "stroke-width": 2.5 }, svg);
      el("path", { d: line, fill: "none", stroke: "var(--ink)", "stroke-width": 2 }, svg);
      el("text", { x: x0, y: top + H + 16, "class": "t-small", text: "00:00" }, svg);
      el("text", { x: x0 + W, y: top + H + 16, "text-anchor": "end", "class": "t-small", text: "24:00" }, svg);

      var big = el("text", { x: x0, y: 214, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 236, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);
      el("path", { d: "M30 296h14", stroke: "var(--ink)", "stroke-width": 2 }, svg);
      el("text", { x: 50, y: 300, "class": "t-small", text: "traffic" }, svg);
      el("path", { d: "M130 296h14", stroke: "var(--s1)", "stroke-width": 2.5 }, svg);
      el("text", { x: 150, y: 300, "class": "t-small", text: "capacity" }, svg);
      el("rect", { x: 236, y: 291, width: 14, height: 10, fill: "var(--bad)", opacity: 0.4 }, svg);
      el("text", { x: 256, y: 300, "class": "t-small", text: "overloaded" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 1.5], yDomain: [0, 1], xLabel: "spare capacity →", yLabel: "share" });
      var pD = el("path", { fill: "none", stroke: "var(--bad)", "stroke-width": 3 }, C.g);
      var pK = el("path", { fill: "none", stroke: "var(--s2)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--bad)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--s2)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--bad)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "dropped load" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s2)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "cost" }, svg);

      var CM = 3.2; // cost axis: cost / CM
      return function (s) {
        var st = stats(s.h, s.m), d = "";
        for (var i = 0; i < N; i++) {
          var c = capAt(s.h, s.m, i);
          d += (i ? "L" : "M") + sx(i).toFixed(1) + " " + sy(c).toFixed(1);
          var o = tr[i] > c;
          T.set(marks[i], { y: top, height: H, opacity: o ? 0.28 : 0 });
        }
        T.set(cap, { d: d });
        T.set(pD, { d: C.path(function (h) { return stats(h, s.m).drop; }, 0, 1.5, 30) });
        T.set(pK, { d: C.path(function (h) { return stats(h, s.m).cost / CM; }, 0, 1.5, 30) });
        T.set(m1, { cx: C.px(s.h), cy: C.py(st.drop) });
        T.set(m2, { cx: C.px(s.h), cy: C.py(st.cost / CM) });
        T.set(big, { text: (st.drop * 100).toFixed(st.drop < 0.1 ? 1 : 0) + "% of load dropped" });
        T.set(sub, { text: "overloaded " + Math.round(st.over * 100) + "% of day  ·  cost " + st.cost.toFixed(2) + "× average" });
        T.set(verdict, { text: st.drop < 0.001 ? (st.cost > 2 ? "Safe, and expensive" : "Safe at a fair price") : st.drop > 0.05 ? "Too lean: users feel it" : "Mostly fine, spikes still hurt", fill: st.drop < 0.001 ? (st.cost > 2 ? "var(--warn)" : "var(--good)") : st.drop > 0.05 ? "var(--bad)" : "var(--warn)" });
      };
    }
  });
})(window.Tradeoff);
