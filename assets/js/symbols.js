/* Symbol reader: identify each furniture symbol on the studio plan; each answer reveals that piece in the render */
(function () {
  var S = window.SYMS; var root = document.getElementById("symsim"); if (!S || !root) return;
  var NS = "http://www.w3.org/2000/svg";
  function qs(s) { return root.querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  var QA = window.__QA = window.__QA || {};
  var reveal = qs(".sy-reveal"), hl = qs(".sy-hl"), stepsEl = qs(".sy-steps"), brief = qs(".sy-brief"), opts = qs(".sy-opts"), feed = qs(".sy-feed"),
      prog = qs(".sy-prog"), tag = qs(".sy-tag"), mix = qs(".sy-mix"), mixWrap = qs(".sy-mixwrap"), full = qs(".sy-full"), stage = qs(".sy-stage");
  var LET = ["أ", "ب", "ج"], cur = 0;
  function el(n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; }
  function renderSteps() {
    stepsEl.innerHTML = S.steps.map(function (s, i) { return '<li class="' + (i < cur ? "is-done" : i === cur ? "is-cur" : "") + '"><b class="ltr">' + (i + 1) + "</b>" + (i < cur ? s.name : "؟") + "</li>"; }).join("");
    prog.innerHTML = 'الرموز: <span class="ltr">' + cur + " / " + S.steps.length + "</span>";
  }
  function setFeed(c, h) { feed.className = "feedback sy-feed" + (c ? " " + c : ""); feed.innerHTML = h; }
  function highlight() {
    hl.innerHTML = "";
    if (cur >= S.steps.length) return;
    S.steps[cur].box.forEach(function (b) { hl.appendChild(el("rect", { x: b[0] - 6, y: b[1] - 6, width: b[2] - b[0] + 12, height: b[3] - b[1] + 12, rx: 8 })); });
  }
  function draw() {
    renderSteps(); highlight();
    if (cur >= S.steps.length) {
      brief.innerHTML = "<p class='sy-k'>قرأتِ جميع الرموز</p><p>" + S.doneMsg + "</p>"; opts.innerHTML = ""; mixWrap.hidden = false; tag.textContent = "المخطط مقروءاً"; return;
    }
    mixWrap.hidden = true;
    var s = S.steps[cur], n = s.opts.length, ord = []; for (var k = 0; k < n; k++) ord.push((k + cur) % n);
    brief.innerHTML = "<p class='sy-k'>الرمز <span class='ltr'>" + (cur + 1) + "</span>: ما هذا الرمز؟</p><p>" + s.brief + "</p>";
    opts.innerHTML = ord.map(function (k, j) { return '<button type="button" class="opt" data-k="' + k + '"><b>' + LET[j] + ": " + s.opts[k].t + "</b>" + s.opts[k].d + "</button>"; }).join("");
    qsa(".opt", opts).forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-k")); }); });
  }
  function choose(k) {
    var s = S.steps[cur], o = s.opts[k];
    if (!o.ok) {
      setFeed("is-bad", "<b>ليس هذا الرمز.</b> " + o.why);
      qsa('.opt[data-k="' + k + '"]', opts).forEach(function (b) { b.classList.add("is-bad"); setTimeout(function () { b.classList.remove("is-bad"); }, 700); });
      return;
    }
    s.box.forEach(function (b, j) {
      var id = "syc-" + cur + "-" + j, cp = el("clipPath", { id: id });
      cp.appendChild(el("rect", { x: b[0] - 4, y: b[1] - 4, width: b[2] - b[0] + 8, height: b[3] - b[1] + 8, rx: 6 }));
      reveal.appendChild(cp);
      var im = el("image", { href: S.render, x: 0, y: 0, width: 1024, height: 576, "clip-path": "url(#" + id + ")", "class": "sy-img", preserveAspectRatio: "none" });
      reveal.appendChild(im);
    });
    setFeed("is-ok", "<b>صحيح: " + s.name + ".</b> " + s.done); tag.textContent = s.name;
    cur++; draw();
  }
  function setMix(v) { full.style.opacity = v / 100; mix.value = v; }
  mix.addEventListener("input", function () { setMix(+mix.value); });
  var cmp = qs(".sy-compare");
  function on(e) { if (e) e.preventDefault(); stage.classList.add("is-compare"); }
  function off() { stage.classList.remove("is-compare"); }
  cmp.addEventListener("pointerdown", on);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { cmp.addEventListener(t, off); });
  qs(".sy-reset").addEventListener("click", function () { reveal.innerHTML = ""; cur = 0; setMix(0); tag.textContent = "مخطط استوديو"; setFeed("", S.first); draw(); });
  QA.symTo = function (n) { while (cur < n && cur < S.steps.length) { var k = 0; S.steps[cur].opts.forEach(function (o, j) { if (o.ok) k = j; }); choose(k); } };
  QA.symWrong = function () { var l = S.steps[cur].opts; for (var j = 0; j < l.length; j++) if (!l[j].ok) { choose(j); return; } };
  QA.symMix = setMix;
  setMix(0); setFeed("", S.first); draw();
})();
