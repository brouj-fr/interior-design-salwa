/* CAD drawer: draw the living-room plan layer by layer (plans chapter) */
(function () {
  var C = window.CAD; var root = document.getElementById("cad"); if (!C || !root) return;
  function qs(s) { return root.querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  var QA = window.__QA = window.__QA || {};
  var layersG = qs(".cad-layers"), stepsEl = qs(".cad-steps"), brief = qs(".cad-brief"), opts = qs(".cad-opts"), feed = qs(".cad-feed"),
      prog = qs(".cad-prog"), tag = qs(".cad-tag"), render = qs(".cad-render"), mix = qs(".cad-mix"), mixWrap = qs(".cad-mixwrap"), stage = qs(".cad-stage");
  var LET = ["أ", "ب", "ج"], cur = 0;
  function renderSteps() {
    stepsEl.innerHTML = C.steps.map(function (s, i) { return '<li class="' + (i < cur ? "is-done" : i === cur ? "is-cur" : "") + '"><b class="ltr">' + (i + 1) + "</b>" + s.el + "</li>"; }).join("");
    prog.innerHTML = 'الطبقات: <span class="ltr">' + cur + " / " + C.steps.length + "</span>";
  }
  function setFeed(c, h) { feed.className = "feedback cad-feed" + (c ? " " + c : ""); feed.innerHTML = h; }
  function render_() {
    renderSteps();
    if (cur >= C.steps.length) {
      brief.innerHTML = "<p class='cad-k'>اكتمل رسم المخطط</p><p>" + C.doneMsg + "</p>"; opts.innerHTML = ""; mixWrap.hidden = false; tag.textContent = "المخطط المكتمل"; return;
    }
    mixWrap.hidden = true;
    var s = C.steps[cur], n = s.opts.length, ord = []; for (var k = 0; k < n; k++) ord.push((k + cur) % n);
    brief.innerHTML = "<p class='cad-k'>الطبقة <span class='ltr'>" + (cur + 1) + "</span>: " + s.el + "</p><p>" + s.brief + "</p>";
    opts.innerHTML = ord.map(function (k, j) { return '<button type="button" class="opt" data-k="' + k + '"><b>البطاقة ' + LET[j] + "</b>" + (s.opts[k].sym ? '<svg viewBox="0 0 120 70" class="sym opt-sym">' + s.opts[k].sym + "</svg>" : "") + s.opts[k].t + "</button>"; }).join("");
    qsa(".opt", opts).forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-k")); }); });
  }
  function choose(k) {
    var s = C.steps[cur], o = s.opts[k];
    if (!o.ok) {
      setFeed("is-bad", "<b>ليس الرمز المناسب.</b> " + o.why);
      qsa('.opt[data-k="' + k + '"]', opts).forEach(function (b) { b.classList.add("is-bad"); setTimeout(function () { b.classList.remove("is-bad"); }, 700); });
      return;
    }
    var g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("class", "cad-l is-draw cad-l-" + s.key); g.innerHTML = s.svg; layersG.appendChild(g);
    setFeed("is-ok", "<b>صحيح.</b> " + s.done); tag.textContent = s.el;
    cur++; render_();
  }
  function setMix(v) { render.style.opacity = v / 100; mix.value = v; }
  mix.addEventListener("input", function () { setMix(+mix.value); });
  var cmp = qs(".cad-compare");
  function on(e) { if (e) e.preventDefault(); stage.classList.add("is-compare"); }
  function off() { stage.classList.remove("is-compare"); }
  cmp.addEventListener("pointerdown", on);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { cmp.addEventListener(t, off); });
  qs(".cad-reset").addEventListener("click", function () { layersG.innerHTML = ""; cur = 0; setMix(0); tag.textContent = "ورقة الرسم"; setFeed("", C.first); render_(); });
  QA.cadTo = function (n) { while (cur < n && cur < C.steps.length) { var k = 0; C.steps[cur].opts.forEach(function (o, j) { if (o.ok) k = j; }); choose(k); } };
  QA.cadWrong = function () { var l = C.steps[cur].opts; for (var j = 0; j < l.length; j++) if (!l[j].ok) { choose(j); return; } };
  QA.cadMix = setMix;
  QA.cadStatic = function () { qsa(".cad-l").forEach(function (g) { g.classList.remove("is-draw"); }); };
  setMix(0); setFeed("", C.first); render_();
})();
