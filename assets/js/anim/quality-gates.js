// 600 simulated daily batches (seeded). On 90% of days the share of bad rows is small and noisy, |N(0.4%, 0.3%)|. On 10% of days there is
// an incident: 3% · e^N(0.5, 0.6), median about 5%. Bad data "harms" users if a batch with 3% or more bad rows is delivered. The check
// measures the bad share on a sample, so it reads the true share plus noise N(0, 1%). It fires when the reading is above the tolerance.
// "Stop the pipeline": a fired batch is held back (a day with no data, even if the batch was fine). "Alert and keep going": nothing is held,
// an alert goes out, and a person stops the bad batch with probability max(0.1, 0.7 − 1.5 × the share of days that alert): the more
// often it fires, the more it is ignored (seeded). The strip shows the last 60 days.
(function (T) {
  var N = 600, SHOW = 60, HARM = 0.03, MAXT = 0.1, YM = 0.14;
  var seed = 90210;
  function rnd() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  var gauss = function () { return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd()); };
  var D = [];
  for (var i = 0; i < N; i++) {
    var inc = rnd() < 0.1, b = inc ? HARM * Math.exp(0.5 + 0.6 * gauss()) : Math.abs(0.004 + 0.003 * gauss());
    D.push({ b: b, m: Math.max(0, b + 0.01 * gauss()), u: rnd() });
  }
  // outcome of day d under tolerance t and mode: "ok" | "fired" (caught or held) | "harm" (bad data reached users) | "fired-harm" (alert ignored)
  var memo = { t: -1, p: 0 };
  function pAct(t) {
    if (memo.t !== t) { var n = 0; for (var i = 0; i < N; i++) if (D[i].m > t) n++; memo = { t: t, p: Math.max(0.1, 0.7 - 1.5 * n / N) }; }
    return memo.p;
  }
  function day(d, t, mode) {
    var fired = d.m > t, bad = d.b >= HARM;
    if (mode === "stop") return fired ? "held" : bad ? "harm" : "ok";
    if (!fired) return bad ? "harm" : "ok";
    return bad && d.u >= pAct(t) ? "harm" : "alert";
  }
  var stats = function (t, mode, a, b) {
    var h = 0, f = 0, n = b - a;
    for (var i = a; i < b; i++) { var o = day(D[i], t, mode); if (o === "harm") h++; if (o === "held" || o === "alert") f++; }
    return { harm: h / n, fire: f / n, h: h, f: f };
  };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "Sixty daily batches drawn as bars of the share of bad rows with a tolerance line, coloured by whether the check fired or bad data got through, and curves of days with bad data reaching users and days of disruption against the tolerance.",
    vars: [
      { key: "t", label: "Bad rows you tolerate", min: 0, max: MAXT, step: 0.0025, value: 0.002, color: "var(--s1)", fmt: function (v) { return (v * 100).toFixed(1) + "%"; } },
      { key: "m", label: "When the check fires", type: "choice", value: "stop",
        options: [{ value: "stop", label: "Stop the pipeline" }, { value: "alert", label: "Alert and keep going" }] }
    ],
    scenario: [
      { caption: "Tolerate almost nothing. Ordinary data is never perfectly clean, so the pipeline stops on most days. Nothing bad gets through, and not much of anything does.", set: { t: 0.002, m: "stop" }, hold: 5400 },
      { caption: "Tolerate 2%: the pipeline almost never stops for clean data, and most real incidents are held. A few milder ones, read low by the sample, slip through.", set: { t: 0.02 }, dur: 2400, hold: 5600 },
      { caption: "Tolerate 8%: the pipeline keeps running, and many incidents reach the dashboards.", set: { t: 0.08 }, dur: 2400, hold: 4600 },
      { caption: "Alert instead of stopping: data always flows, and bad batches get through whenever an alert is ignored or the check misses.", set: { t: 0.02, m: "alert" }, dur: 2200, hold: 5400 },
      { caption: "A strict alert is cheap to ignore. Alerts that fire often get ignored, and ignored alerts protect nobody.", set: { t: 0.006 }, dur: 2200, hold: 5200 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, top = 46, H = 100, bw = W / SHOW;
      var sy = function (v) { return top + H - Math.min(v, YM) / YM * H; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "Bad rows in each of the last 60 daily batches" }, svg);
      el("path", { d: "M" + x0 + " " + (top + H) + "h" + W, stroke: "var(--line)", "stroke-width": 1.5 }, svg);
      var bars = [];
      for (var i = 0; i < SHOW; i++) bars.push(el("rect", { x: x0 + i * bw + 0.8, width: bw - 1.6, rx: 1 }, svg));
      var tl = el("path", { stroke: "var(--ink)", "stroke-width": 2, "stroke-dasharray": "4 3" }, svg);
      el("text", { x: x0, y: top + H + 16, "class": "t-small", text: "60 days ago" }, svg);
      el("text", { x: x0 + W, y: top + H + 16, "text-anchor": "end", "class": "t-small", text: "today" }, svg);
      [["var(--muted)", "passes", 30], ["var(--s2)", "held or alerted", 110], ["var(--bad)", "bad data got through", 228]].forEach(function (l) {
        el("rect", { x: l[2], y: 180, width: 10, height: 10, rx: 2, fill: l[0] }, svg);
        el("text", { x: l[2] + 15, y: 189, "class": "t-small", text: l[1] }, svg);
      });

      var big = el("text", { x: x0, y: 232, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 252, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 292, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, MAXT], yDomain: [0, 1], xLabel: "tolerance →", yLabel: "share of days" });
      var pH = el("path", { fill: "none", stroke: "var(--bad)", "stroke-width": 3 }, C.g);
      var pF = el("path", { fill: "none", stroke: "var(--s2)", "stroke-width": 3 }, C.g);
      var m1 = el("circle", { r: 6, fill: "var(--bad)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      var m2 = el("circle", { r: 6, fill: "var(--s2)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--bad)", "stroke-width": 3 }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "bad data out" }, svg);
      el("path", { d: "M516 268h14", stroke: "var(--s2)", "stroke-width": 3 }, svg);
      el("text", { x: 536, y: 272, "class": "t-small", text: "disruption" }, svg);

      var cache = {};
      var curve = function (mode, which) {
        var key = mode + which;
        if (!cache[key]) { var pts = []; for (var k = 0; k <= 40; k++) pts.push(stats(MAXT * k / 40, mode, 0, N)[which]); cache[key] = pts; }
        return function (x) { var p = x / MAXT * 40, a = Math.floor(p), b = Math.min(40, a + 1); return cache[key][a] + (cache[key][b] - cache[key][a]) * (p - a); };
      };
      return function (s) {
        var lt = N - SHOW;
        for (var j = 0; j < SHOW; j++) {
          var d = D[lt + j], o = day(d, s.t, s.m), bh = Math.max(2, Math.min(H, d.b / YM * H));
          T.set(bars[j], { y: top + H - bh, height: bh, fill: o === "harm" ? "var(--bad)" : o === "ok" ? "var(--muted)" : "var(--s2)", opacity: o === "ok" ? 0.5 : 1 });
        }
        T.set(tl, { d: "M" + x0 + " " + sy(s.t) + "h" + W });
        var h = curve(s.m, "harm"), f = curve(s.m, "fire"), recent = stats(s.t, s.m, lt, N);
        T.set(pH, { d: C.path(h, 0, MAXT, 40) }); T.set(pF, { d: C.path(f, 0, MAXT, 40) });
        T.set(m1, { cx: C.px(s.t), cy: C.py(h(s.t)) }); T.set(m2, { cx: C.px(s.t), cy: C.py(f(s.t)) });
        T.set(big, { text: "Bad data out: " + recent.h + " of 60 days" });
        T.set(sub, { text: (s.m === "stop" ? "pipeline stopped on " : "alerts on ") + recent.f + " of 60 days" });
        var hs = h(s.t), fs = f(s.t);
        T.set(verdict, { text: hs < 0.01 && fs > 0.3 ? "Safe, but it rarely runs" : hs < 0.03 && fs < 0.25 ? "A workable balance" : hs >= 0.03 ? "Too much bad data gets through" : "Disruptive", fill: hs < 0.01 && fs > 0.3 ? "var(--warn)" : hs < 0.03 && fs < 0.25 ? "var(--good)" : hs >= 0.03 ? "var(--bad)" : "var(--warn)" });
      };
    }
  });
})(window.Tradeoff);
