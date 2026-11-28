/* Space planner: furnish the top-down living-room plan step by step (space-planning chapter) */
(function () {
  var P = window.PLAN; var root = document.getElementById("planner"); if (!P || !root) return;
  var NS = "http://www.w3.org/2000/svg";
  function qs(s) { return root.querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  var QA = window.__QA = window.__QA || {};
  var stage = qs(".pl-stage"), svg = qs(".pl-svg"), zonesG = qs(".pl-zones"), extraG = qs(".pl-extra"), stepsEl = qs(".pl-steps"),
      brief = qs(".pl-brief"), opts = qs(".pl-opts"), feed = qs(".pl-feed"), prog = qs(".pl-prog"), tag = qs(".pl-tag");
  var LET = ["أ", "ب", "ج"], cur = 0, shown = [];
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function rects(z) { return typeof z.r[0] === "number" ? [z.r] : z.r; }
  function order(i) { var s = P.steps[i], n = (s.zones || s.opts).length, o = []; for (var k = 0; k < n; k++) o.push((k + i) % n); return o; }
  function addLayer(name, anim) {
    var m = P.layers[name], img = document.createElement("img");
    img.src = P.dir + name + ".png"; img.alt = ""; img.className = "pl-layer" + (name === "rug" ? " is-rug" : "") + (anim ? " is-drop" : "");
    img.style.left = m[0] + "%"; img.style.top = m[1] + "%"; img.style.width = m[2] + "%"; img.style.height = m[3] + "%";
    stage.insertBefore(img, svg); shown.push(img);
  }
  function drawExtra(kind, anim) {
    var g = el("g", { "class": "pl-x pl-x-" + kind + (anim ? " is-anim" : "") });
    if (kind === "walk") {
      g.appendChild(el("path", { d: P.walk.path, "class": "pl-path", pathLength: "100" }));
      P.walk.dims.forEach(function (d) {
        var x1 = d[0], y1 = d[1], x2 = d[2], y2 = d[3];
        g.appendChild(el("line", { x1: x1, y1: y1, x2: x2, y2: y2, "class": "pl-dim" }));
        [[x1, y1], [x2, y2]].forEach(function (p) { g.appendChild(el("line", { x1: p[0] - 7, y1: p[1] + 7, x2: p[0] + 7, y2: p[1] - 7, "class": "pl-tick" })); });
        var t = el("text", { x: d[4], y: d[5], "class": "pl-dimt" }); t.textContent = d[6]; g.appendChild(t);
      });
      var arrow = el("path", { d: P.walk.arrow, "class": "pl-arrow" }); g.appendChild(arrow);
    }
    if (kind === "sockets") {
      P.sockets.forEach(function (s, i) {
        var gg = el("g", { "class": "pl-sock", style: "animation-delay:" + (i * 0.18) + "s" });
        gg.appendChild(el("circle", { cx: s[0], cy: s[1], r: 11 }));
        if (s[2] === "sw") { gg.appendChild(el("rect", { x: s[0] - 3, y: s[1] - 6, width: 6, height: 12, rx: 1.5, "class": "pl-sw" })); }
        else { gg.appendChild(el("circle", { cx: s[0] - 3.5, cy: s[1], r: 1.9, "class": "pl-pin" })); gg.appendChild(el("circle", { cx: s[0] + 3.5, cy: s[1], r: 1.9, "class": "pl-pin" })); }
        g.appendChild(gg);
      });
    }
    extraG.appendChild(g);
  }
  function renderSteps() {
    stepsEl.innerHTML = P.steps.map(function (s, i) { return '<li class="' + (i < cur ? "is-done" : i === cur ? "is-cur" : "") + '"><b class="ltr">' + (i + 1) + "</b>" + s.el + "</li>"; }).join("");
    prog.innerHTML = 'الخطوات: <span class="ltr">' + Math.min(cur, P.steps.length) + " / " + P.steps.length + "</span>";
  }
  function setFeed(c, h) { feed.className = "feedback pl-feed" + (c ? " " + c : ""); feed.innerHTML = h; }
  function render() {
    renderSteps(); zonesG.innerHTML = "";
    if (cur >= P.steps.length) {
      brief.innerHTML = "<p class='pl-k'>اكتمل توزيع غرفة المعيشة</p><p>" + P.doneMsg + "</p>";
      opts.innerHTML = ""; tag.textContent = "المخطط بعد التوزيع"; return;
    }
    var s = P.steps[cur], list = s.zones || s.opts, ord = order(cur);
    brief.innerHTML = "<p class='pl-k'>الخطوة <span class='ltr'>" + (cur + 1) + "</span>: " + s.el + "</p><p>" + s.brief + "</p>";
    opts.innerHTML = ord.map(function (k, j) { return '<button type="button" class="opt" data-k="' + k + '"><b>' + (s.zones ? "الموضع " : "البطاقة ") + LET[j] + "</b>" + list[k].t + "</button>"; }).join("");
    qsa(".opt", opts).forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-k")); }); });
    if (s.zones) ord.forEach(function (k, j) {
      var g = el("g", { "class": "pl-zone", "data-k": k, tabindex: "0", role: "button", "aria-label": "الموضع " + LET[j] });
      rects(list[k]).forEach(function (r) { g.appendChild(el("rect", { x: r[0], y: r[1], width: r[2] - r[0], height: r[3] - r[1], rx: 6 })); });
      var r0 = rects(list[k])[0], t = el("text", { x: (r0[0] + r0[2]) / 2, y: (r0[1] + r0[3]) / 2 + 9 }); t.textContent = LET[j]; g.appendChild(t);
      g.addEventListener("click", function () { choose(k); });
      g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); choose(k); } });
      zonesG.appendChild(g);
    });
  }
  function choose(k) {
    var s = P.steps[cur], o = (s.zones || s.opts)[k];
    if (!o.ok) {
      setFeed("is-bad", "<b>ليس الاختيار المناسب.</b> " + o.why);
      qsa('.pl-zone[data-k="' + k + '"]', zonesG).forEach(function (z) { z.classList.add("is-bad"); setTimeout(function () { z.classList.remove("is-bad"); }, 800); });
      qsa('.opt[data-k="' + k + '"]', opts).forEach(function (b) { b.classList.add("is-bad"); setTimeout(function () { b.classList.remove("is-bad"); }, 700); });
      return;
    }
    (s.layers || []).forEach(function (n) { addLayer(n, true); });
    if (s.extra) drawExtra(s.extra, true);
    setFeed("is-ok", "<b>صحيح.</b> " + s.done);
    tag.textContent = s.el;
    cur++; render();
  }
  function reset() {
    shown.forEach(function (i) { i.parentNode.removeChild(i); }); shown = []; extraG.innerHTML = ""; cur = 0;
    tag.textContent = "المخطط قبل التوزيع"; setFeed("", P.first); render();
  }
  var cmp = qs(".pl-compare");
  function on(e) { if (e) e.preventDefault(); stage.classList.add("is-compare"); }
  function off() { stage.classList.remove("is-compare"); }
  cmp.addEventListener("pointerdown", on);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { cmp.addEventListener(t, off); });
  qs(".pl-reset").addEventListener("click", reset);
  QA.planTo = function (n) { while (cur < n && cur < P.steps.length) { var l = P.steps[cur].zones || P.steps[cur].opts, k = 0; l.forEach(function (o, j) { if (o.ok) k = j; }); choose(k); } };
  QA.planWrong = function () { var l = P.steps[cur].zones || P.steps[cur].opts; for (var j = 0; j < l.length; j++) if (!l[j].ok) { choose(j); return; } };
  reset();
})();
