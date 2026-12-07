// A service call. 97% of calls answer with a lognormal latency (median 120 ms, sigma 0.7 on the log scale); 3% hang and never answer.
// A timeout t frees the caller's connection at t. Share answered in time = 0.97·Φ((ln t − ln 120) / 0.7).
// Connections in use (Little's law) = 600 calls/s × E[min(T, t)], where E[min(T,t)] = ∫₀ᵗ (1 − F(u)) du and hung calls never finish.
// The pool holds 100 connections. Past that, every call has to wait and the share that works shrinks by pool / in use.
// The slider is on a log scale: t = 50 ms · 60^x (50 ms to 3 s).
(function (T) {
  var MED = 120, SIG = 0.7, HANG = 0.03, RATE = 600, POOL = 100;
  var phi = function (z) { // standard normal CDF (Abramowitz & Stegun 7.1.26)
    var a = Math.abs(z) / Math.SQRT2, t = 1 / (1 + 0.3275911 * a);
    var e = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
    return z < 0 ? (1 - e) / 2 : (1 + e) / 2;
  };
  var F = function (ms) { return (1 - HANG) * phi((Math.log(ms) - Math.log(MED)) / SIG); };
  var tOf = function (x) { return 50 * Math.pow(60, x); };
  var held = function (t) { var s = 0, n = 200, du = t / n; for (var i = 0; i < n; i++) s += (1 - F((i + 0.5) * du)) * du; return s; };
  var stats = function (x) {
    var t = tOf(x), ok = F(t), conns = RATE * held(t) / 1000, load = conns / POOL;
    return { t: t, ok: ok, conns: conns, load: load, works: ok * Math.min(1, 1 / load) };
  };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A histogram of response times on a log scale with a movable timeout line, a gauge of connections in use against a pool of 100, and curves of calls answered, pool load and calls that work against the timeout.",
    vars: [
      { key: "x", label: "Timeout", min: 0, max: 1, step: 0.005, value: 0.2, color: "var(--s1)", fmt: function (v) { var t = tOf(v); return t < 1000 ? Math.round(t / 10) * 10 + " ms" : (t / 1000).toFixed(1) + " s"; } }
    ],
    scenario: [
      { caption: "An 80 ms timeout fails fast, but it also cuts off slow calls that were about to answer. Most good requests are lost.", set: { x: 0.12 }, hold: 4600 },
      { caption: "About 600 ms catches nearly every real answer, and the hung calls give back their connections quickly. Most requests work.", set: { x: 0.62 }, dur: 2400, hold: 5000 },
      { caption: "Three seconds waits for every slow call, but the 3% that hang hold a connection for the full time. The pool runs out and everything backs up.", set: { x: 1 }, dur: 2600, hold: 5400 },
      { caption: "Set the timeout just above the latency of calls you expect to succeed, not so high that failures pile up. Measure the tail and revisit it.", set: { x: 0.62 }, dur: 2400, hold: 4600 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, HW = 276, LO = 20, HI = 4000, lx = Math.log(HI / LO), base = 130, HH = 70;
      var X = function (ms) { return x0 + HW * Math.log(ms / LO) / lx; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "How long calls take" }, svg);
      el("path", { d: "M" + x0 + " " + base + "H" + (x0 + HW), stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      [20, 100, 500, 2000].forEach(function (ms) {
        el("text", { x: X(ms), y: base + 16, "text-anchor": "middle", "class": "t-small", text: ms < 1000 ? ms + " ms" : ms / 1000 + " s" }, svg);
      });
      var NB = 28, bins = [], mx = 0, dens = [];
      for (var i = 0; i < NB; i++) {
        var a = LO * Math.exp(lx * i / NB), b = LO * Math.exp(lx * (i + 1) / NB), p = F(b) - F(a);
        dens.push({ a: a, b: b, p: p }); if (p > mx) mx = p;
      }
      dens.forEach(function (d) {
        bins.push({ d: d, r: el("rect", { x: X(d.a) + 0.5, width: Math.max(1, X(d.b) - X(d.a) - 1), y: base - d.p / mx * HH, height: d.p / mx * HH }, svg) });
      });
      el("rect", { x: x0 + HW + 12, y: base - HANG / mx * HH * 0.55, width: 30, height: HANG / mx * HH * 0.55, fill: "var(--muted)", opacity: 0.6 }, svg);
      el("text", { x: x0 + HW + 27, y: base + 16, "text-anchor": "middle", "class": "t-small", text: "hung" }, svg);
      var tl = el("path", { stroke: "var(--ink)", "stroke-width": 2.5 }, svg);
      var tlT = el("text", { y: base - HH - 8, "text-anchor": "middle", "class": "t-small", fill: "var(--ink)", text: "timeout" }, svg);

      el("text", { x: x0, y: 178, "class": "t-small", text: "Connections in use (pool of 100)" }, svg);
      el("rect", { x: x0, y: 186, width: 330, height: 12, rx: 4, fill: "var(--line)", opacity: 0.5 }, svg);
      var gauge = el("rect", { x: x0, y: 186, height: 12, rx: 4 }, svg);
      el("path", { d: "M" + (x0 + 220) + " 182V202", stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "3 3" }, svg);

      var big = el("text", { x: x0, y: 236, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 256, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 292, "class": "t-mid" }, svg);

      var YM = 1.5, C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, 1], yDomain: [0, YM], xLabel: "timeout →", yLabel: "share / load" });
      el("path", { d: "M0 " + C.py(1) + "H" + C.w, stroke: "var(--ink)", "stroke-width": 1, "stroke-dasharray": "3 3", opacity: 0.6 }, C.g);
      el("path", { d: C.path(function (x) { return stats(x).ok; }, 0, 1, 30), fill: "none", stroke: "var(--s1)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      el("path", { d: C.path(function (x) { return stats(x).load; }, 0, 1, 30), fill: "none", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      el("path", { d: C.path(function (x) { return stats(x).works; }, 0, 1, 30), fill: "none", stroke: "var(--ink)", "stroke-width": 3 }, C.g);
      var mk = el("circle", { r: 6.5, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s1)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "answered" }, svg);
      el("path", { d: "M486 268h14", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 506, y: 272, "class": "t-small", text: "pool load" }, svg);
      el("path", { d: "M392 286h14", stroke: "var(--ink)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 290, "class": "t-small", text: "calls that work" }, svg);

      return function (s) {
        var r = stats(s.x);
        bins.forEach(function (b) { T.set(b.r, { fill: b.d.b <= r.t ? "var(--s1)" : "var(--bad)", opacity: b.d.b <= r.t ? 0.85 : 0.55 }); });
        T.set(tl, { d: "M" + X(r.t) + " " + (base - HH - 2) + "V" + (base + 2) });
        T.set(tlT, { x: Math.min(x0 + HW - 14, Math.max(x0 + 24, X(r.t))) });
        T.set(gauge, { width: Math.max(4, Math.min(1.5, r.load) * 220), fill: r.load > 1 ? "var(--bad)" : "var(--s2)" });
        T.set(mk, { cx: C.px(s.x), cy: C.py(Math.min(YM, r.works)) });
        T.set(big, { text: Math.round(r.works * 100) + "% of calls work" });
        T.set(sub, { text: "good calls cut off: " + (((1 - HANG) - r.ok) / (1 - HANG) * 100).toFixed(1) + "%  ·  connections: " + Math.round(r.conns) + " of " + POOL });
        T.set(verdict, { text: r.load > 1.02 ? "Pool exhausted: everything waits" : r.ok < 0.9 ? "Too short: good calls are lost" : "A workable timeout", fill: r.load > 1.02 ? "var(--bad)" : r.ok < 0.9 ? "var(--warn)" : "var(--good)" });
      };
    }
  });
})(window.Tradeoff);
