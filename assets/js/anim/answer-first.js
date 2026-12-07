// A 400-word message with a 30-word answer. The reader reads in order and leaves at random: the chance they are still reading at
// word x is e^(−x / L), where L is their patience (busy decision-maker 120, skeptic 300, expert 500 words). "Context first" puts c words
// before the answer. The reader accepts the answer with probability base + (1 − base) · min(1, c / need): base is how much they believe
// you without reasons (0.85, 0.3, 0.6) and need is how much reasoning they want before the answer (30, 250, 120 words).
// The message works if they reach the answer and accept it. Illustrative numbers, not measurements.
(function (T) {
  var TOTAL = 400, ANS = 30, MAXC = TOTAL - ANS;
  var AUD = { exec: { L: 120, base: 0.85, need: 30 }, skeptic: { L: 300, base: 0.3, need: 250 }, expert: { L: 500, base: 0.6, need: 120 } };
  var reach = function (a, c) { return Math.exp(-c / AUD[a].L); };
  var accept = function (a, c) { var u = AUD[a]; return u.base + (1 - u.base) * Math.min(1, c / u.need); };
  var works = function (a, c) { return reach(a, c) * accept(a, c); };

  T.mount(document.getElementById("anim"), {
    viewBox: "0 0 640 330",
    label: "A message drawn as a strip with the context before the answer, the answer and the context after, over a curve of how many readers are still reading, and curves of reaching the answer, accepting it, and the message working against the amount of context placed first.",
    vars: [
      { key: "c", label: "Words of context before the answer", min: 0, max: MAXC, step: 10, value: 0, color: "var(--s1)", fmt: function (v) { return Math.round(v); } },
      { key: "a", label: "Reader", type: "choice", value: "exec",
        options: [{ value: "exec", label: "Busy decision-maker" }, { value: "skeptic", label: "Skeptic" }, { value: "expert", label: "Expert" }] }
    ],
    scenario: [
      { caption: "A busy decision-maker reads the answer first and acts on it. The reasons follow for anyone who wants them.", set: { c: 0, a: "exec" }, hold: 4200 },
      { caption: "Put 300 words of background first and most of them have stopped reading before they reach the point.", set: { c: 300 }, dur: 2400, hold: 4800 },
      { caption: "A skeptic who reads the answer first doesn't believe it without the reasons. Answer-first alone works poorly here.", set: { a: "skeptic", c: 0 }, dur: 1800, hold: 5000 },
      { caption: "Give a skeptic the key reasons before the answer, kept tight. They arrive convinced, as long as the reasons are short enough to finish.", set: { c: 200 }, dur: 2400, hold: 5200 },
      { caption: "An expert wants some of the method but not all: about 120 words before the answer is enough.", set: { a: "expert", c: 120 }, dur: 2000, hold: 4600 }
    ],
    setup: function (svg) {
      var el = T.el, x0 = 30, W = 330, sx = function (w) { return x0 + w / TOTAL * W; };
      el("text", { x: x0, y: 30, "class": "t-label", text: "The message, word by word" }, svg);
      var area = el("path", { fill: "var(--s2)", opacity: 0.25 }, svg);
      var line = el("path", { fill: "none", stroke: "var(--s2)", "stroke-width": 2 }, svg);
      el("text", { x: x0 + W, y: 44, "text-anchor": "end", "class": "t-small", text: "readers still reading" }, svg);
      var before = el("rect", { x: x0, y: 108, height: 20, rx: 3, fill: "var(--muted)", opacity: 0.5 }, svg);
      var ans = el("rect", { y: 108, height: 20, rx: 3, fill: "var(--s1)" }, svg);
      var after = el("rect", { y: 108, height: 20, rx: 3, fill: "var(--muted)", opacity: 0.25 }, svg);
      var ctxT = el("text", { y: 148, "text-anchor": "middle", "class": "t-small", text: "context first" }, svg);
      var ansT = el("text", { y: 148, "text-anchor": "middle", "class": "t-small", fill: "var(--s1)", text: "answer" }, svg);

      var big = el("text", { x: x0, y: 202, "class": "t-big" }, svg);
      var sub = el("text", { x: x0, y: 224, "class": "t-small" }, svg);
      var verdict = el("text", { x: x0, y: 276, "class": "t-mid" }, svg);

      var C = T.chart(svg, { x: 392, y: 48, w: 218, h: 190, xDomain: [0, MAXC], yDomain: [0, 1], xLabel: "context first →", yLabel: "share of readers" });
      var pR = el("path", { fill: "none", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      var pA = el("path", { fill: "none", stroke: "var(--s1)", "stroke-width": 2, "stroke-dasharray": "5 4" }, C.g);
      var pW = el("path", { fill: "none", stroke: "var(--ink)", "stroke-width": 3 }, C.g);
      var mk = el("circle", { r: 6.5, fill: "var(--ink)", stroke: "var(--surface)", "stroke-width": 2.5 }, C.g);
      el("path", { d: "M392 268h14", stroke: "var(--s2)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 412, y: 272, "class": "t-small", text: "reach it" }, svg);
      el("path", { d: "M470 268h14", stroke: "var(--s1)", "stroke-width": 2, "stroke-dasharray": "5 4" }, svg);
      el("text", { x: 490, y: 272, "class": "t-small", text: "accept it" }, svg);
      el("path", { d: "M548 268h14", stroke: "var(--ink)", "stroke-width": 3 }, svg);
      el("text", { x: 568, y: 272, "class": "t-small", text: "works" }, svg);

      return function (s) {
        var a = s.a, c = Math.round(s.c / 10) * 10, L = AUD[a].L, d = "M" + x0 + " 100";
        for (var i = 0; i <= 40; i++) { var w = i * 10; d += "L" + sx(w).toFixed(1) + " " + (100 - 48 * Math.exp(-w / L)).toFixed(1); }
        T.set(line, { d: d.replace("M" + x0 + " 100L", "M") });
        T.set(area, { d: d + "L" + (x0 + W) + " 100Z" });
        T.set(before, { width: Math.max(0.5, sx(c) - x0) });
        T.set(ans, { x: sx(c), width: ANS / TOTAL * W });
        T.set(after, { x: sx(c + ANS), width: Math.max(0.5, x0 + W - sx(c + ANS)) });
        T.set(ansT, { x: Math.max(x0 + 14, sx(c) + ANS / TOTAL * W / 2) });
        T.set(ctxT, { x: x0 + (sx(c) - x0) / 2, opacity: sx(c) - x0 > 150 ? 1 : 0 });
        T.set(pR, { d: C.path(function (x) { return reach(a, x); }, 0, MAXC, 37) });
        T.set(pA, { d: C.path(function (x) { return accept(a, x); }, 0, MAXC, 37) });
        T.set(pW, { d: C.path(function (x) { return works(a, x); }, 0, MAXC, 37) });
        var r = reach(a, c), ac = accept(a, c), w = r * ac;
        T.set(mk, { cx: C.px(c), cy: C.py(w) });
        T.set(big, { text: "Message works: " + Math.round(w * 100) + "%" });
        T.set(sub, { text: "reach the answer " + Math.round(r * 100) + "%  ·  accept it " + Math.round(ac * 100) + "%" });
        var best = 0, bc = 0; for (var x = 0; x <= MAXC; x += 10) if (works(a, x) > best) { best = works(a, x); bc = x; }
        var gap = best - w;
        T.set(verdict, { text: gap < 0.04 ? "Close to the best order for this reader" : c < bc ? "Needs more reasoning first" : "Too much before the point", fill: gap < 0.04 ? "var(--good)" : "var(--warn)" });
      };
    }
  });
})(window.Tradeoff);
