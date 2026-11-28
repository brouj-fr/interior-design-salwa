/* generic chapter engine: reads window.CH (set by <slug>-data.js) */
(function () {
  "use strict";
  var CH = window.CH || {};
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var ART = CH.art || "";
  var QA = window.__QA = window.__QA || {};

  /* ---------- wipes ---------- */
  function setWipe(el, pct) {
    pct = Math.max(4, Math.min(96, pct));
    var before = qs(".wipe-before", el);
    if (before) before.style.clipPath = "inset(0 0 0 " + pct + "%)";
    var handle = qs(".wipe-handle", el);
    if (handle) handle.style.left = pct + "%";
    el.classList.toggle("is-before-heavy", pct <= 55);
    el.classList.toggle("is-after-heavy", pct >= 45);
    var mb = qs(".wipe-mobile-notes", el.parentNode);
    if (mb) {
      var a = qs(".js-after-note", mb), b = qs(".js-before-note", mb);
      if (b) b.hidden = pct > 60;
      if (a) a.hidden = pct < 40;
    }
  }
  function bindWipe(el) {
    setWipe(el, 52);
    var drag = false;
    function pos(ev) { var r = el.getBoundingClientRect(); return ((ev.clientX - r.left) / r.width) * 100; }
    el.addEventListener("pointerdown", function (ev) { drag = true; setWipe(el, pos(ev)); ev.preventDefault(); });
    window.addEventListener("pointermove", function (ev) { if (drag) setWipe(el, pos(ev)); });
    window.addEventListener("pointerup", function () { drag = false; });
  }
  qsa("[data-wipe]").forEach(bindWipe);
  QA.setWipe = function (i, p) { var el = qsa("[data-wipe]")[i]; if (el) setWipe(el, p); };
  window.__setWipe = setWipe;

  /* ---------- hotspots ---------- */
  if (CH.spots) {
    qsa(".pin").forEach(function (pin) {
      pin.addEventListener("click", function () {
        var rec = CH.spots[pin.getAttribute("data-id")]; if (!rec) return;
        qsa(".pin").forEach(function (p) { p.classList.toggle("is-on", p === pin); });
        qs("#reveal-term").textContent = rec[0];
        qs("#reveal-def").textContent = rec[1];
        var h = qs("#reveal-hint"); if (h) h.hidden = true;
      });
    });
  }

  /* ---------- build simulation ---------- */
  var stage = qs("#build-stage");
  if (CH.steps && stage) (function () {
    var STEPS = CH.steps;
    var wrap = qs("#build-wrap"), stepEl = qs("#build-steps"), briefEl = qs("#brief"), optsEl = qs("#opts"), feedEl = qs("#build-feed");
    var progEl = qs("#build-progress"), tagEl = qs("#stage-tag"), sweep = qs("#build-sweep"), appliedEl = qs("#applied");
    var cur = 0, layers = [];
    var who = CH.client || "طلب العميلة";
    function bfeed(ok, html) { feedEl.className = "feedback " + (ok === true ? "is-ok" : ok === false ? "is-bad" : ""); feedEl.innerHTML = html; }
    function renderSteps() {
      stepEl.innerHTML = STEPS.map(function (s, i) {
        return '<li class="' + (i < cur ? "is-done" : i === cur ? "is-now" : "") + '"><b class="ltr">' + (i + 1) + "</b>" + s.el + "</li>";
      }).join("");
      progEl.textContent = cur + " / " + STEPS.length;
    }
    function renderStep() {
      renderSteps();
      if (cur >= STEPS.length) {
        wrap.classList.add("is-complete");
        appliedEl.innerHTML = STEPS.map(function (s) { return "<span>" + s.el + "</span>"; }).join("");
        tagEl.textContent = CH.endTag || "بعد التطبيق";
        qs("#drop-hint").hidden = true;
        return;
      }
      wrap.classList.remove("is-complete");
      qs("#drop-hint").hidden = false;
      var s = STEPS[cur];
      briefEl.innerHTML = "<small>" + who + " · الخطوة " + (cur + 1) + "</small>" + s.brief;
      optsEl.innerHTML = s.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '"><b>البطاقة ' + ["أ", "ب", "ج", "د"][i] + "</b>" + o.t + "</button>"; }).join("");
      qsa(".opt", optsEl).forEach(bindOpt);
    }
    function apply(i) {
      var s = STEPS[cur], o = s.opts[i];
      if (!o) return;
      if (!o.ok) {
        var b = qs('.opt[data-i="' + i + '"]', optsEl);
        if (b) { b.classList.remove("is-bad"); void b.offsetWidth; b.classList.add("is-bad"); }
        bfeed(false, (CH.wrongLead || "ليست البطاقة المناسبة. ") + o.why);
        return;
      }
      var img = document.createElement("img");
      img.className = "layer is-reveal"; img.alt = ""; img.src = s.img || (ART + "stage-" + (cur + 1) + ".jpg");
      stage.insertBefore(img, sweep);
      layers.push(img);
      sweep.classList.remove("is-run"); void sweep.offsetWidth; sweep.classList.add("is-run");
      tagEl.textContent = s.tag;
      var sr = stage.getBoundingClientRect();
      if (sr.top < 0 || sr.bottom > window.innerHeight) stage.scrollIntoView({ block: "center" });
      bfeed(true, "<b>" + s.el + "</b> — " + s.done);
      cur += 1;
      renderStep();
      if (cur >= STEPS.length && CH.doneMsg) bfeed(true, CH.doneMsg);
    }
    function overStage(x, y) { var r = stage.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
    function bindOpt(el) {
      var i = +el.getAttribute("data-i"), down = false, moved = false, sx = 0, sy = 0, ghost = null;
      el.addEventListener("pointerdown", function (ev) { down = true; moved = false; sx = ev.clientX; sy = ev.clientY; try { el.setPointerCapture(ev.pointerId); } catch (e) {} });
      el.addEventListener("pointermove", function (ev) {
        if (!down) return;
        if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 10) { moved = true; ghost = el.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost); }
        if (ghost) { ghost.style.left = ev.clientX - 130 + "px"; ghost.style.top = ev.clientY - 30 + "px"; stage.classList.toggle("is-drop", overStage(ev.clientX, ev.clientY)); }
        if (moved) ev.preventDefault();
      });
      function end(ev) {
        if (!down) return; down = false;
        if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); ghost = null;
        stage.classList.remove("is-drop");
        if (!moved) { apply(i); return; }
        if (overStage(ev.clientX, ev.clientY)) apply(i); else bfeed(null, "أفلتي البطاقة فوق الصورة لتطبيقها.");
      }
      el.addEventListener("pointerup", end);
      el.addEventListener("pointercancel", function () { down = false; if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); ghost = null; stage.classList.remove("is-drop"); });
    }
    var cmp = qs("#build-compare");
    function cmpOn(ev) { if (ev) ev.preventDefault(); var top = layers[layers.length - 1]; if (top) top.style.visibility = "hidden"; }
    function cmpOff() { layers.forEach(function (l) { l.style.visibility = ""; }); }
    cmp.addEventListener("pointerdown", cmpOn);
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { cmp.addEventListener(t, cmpOff); });
    qs("#build-reset").addEventListener("click", function () {
      layers.forEach(function (l) { l.parentNode.removeChild(l); }); layers = []; cur = 0;
      tagEl.textContent = CH.startTag || "";
      bfeed(null, CH.firstFeed || ""); renderStep();
    });
    renderStep();
    QA.apply = apply;
    QA.solveTo = function (n) { while (cur < n && cur < STEPS.length) { var k = 0; STEPS[cur].opts.forEach(function (o, j) { if (o.ok) k = j; }); apply(k); } };
    QA.reset = function () { qs("#build-reset").click(); };
  })();

  /* ---------- classify ---------- */
  var pool = qs("#cls-pool");
  if (CH.cls && pool) (function () {
    var items = CH.cls.items, clsSel = null, clsStat = qs("#cls-status");
    var order = items.map(function (_, i) { return i; });
    if (CH.cls.shuffle !== false) order.sort(function (a, b) { return ((a * 7 + 3) % items.length) - ((b * 7 + 3) % items.length); });
    pool.innerHTML = order.map(function (i) { return '<button type="button" data-i="' + i + '">' + items[i][0] + "</button>"; }).join("");
    function pick(b) { clsSel = b; qsa("button", pool).forEach(function (x) { x.classList.toggle("is-on", x === b); }); clsStat.textContent = "اضغطي الآن على المجموعة المناسبة."; }
    qsa("button", pool).forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
    function drop(bin) {
      if (!clsSel) { clsStat.textContent = "اختاري بطاقة أولاً."; return; }
      var c = items[+clsSel.getAttribute("data-i")];
      if (c[1] === bin.getAttribute("data-bin")) {
        qs(".got", bin).insertAdjacentHTML("beforeend", "<span>" + c[0] + "</span>");
        clsSel.hidden = true; clsSel.classList.remove("is-on"); clsSel = null;
        var left = qsa("button:not([hidden])", pool).length;
        clsStat.textContent = left ? "تصنيف صحيح، تابعي." : (CH.cls.done || "أحسنتِ، اكتمل التصنيف كما ورد في الكتاب.");
      } else {
        var s = clsSel; s.classList.add("is-bad"); setTimeout(function () { s.classList.remove("is-bad"); }, 700);
        clsStat.textContent = c[2] || "التصنيف غير صحيح، راجعي الشرح وحاولي مرة أخرى.";
      }
    }
    qsa(".cls-bin").forEach(function (bin) { bin.addEventListener("click", function () { drop(bin); }); });
    QA.solveCls = function () { qsa("button", pool).forEach(function (b) { if (b.hidden) return; pick(b); var c = items[+b.getAttribute("data-i")]; drop(qs('.cls-bin[data-bin="' + c[1] + '"]')); }); };
  })();

  /* ---------- matching (any number of .match-root) ---------- */
  qsa(".match-root").forEach(function (root) {
    var mTerm = null, st = qs(".match-status", root.parentNode);
    qsa(".mbtn", root).forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (btn.classList.contains("is-ok")) return;
        if (btn.getAttribute("data-kind") === "term") {
          qsa(".mbtn.is-on", root).forEach(function (b) { b.classList.remove("is-on"); });
          mTerm = btn; btn.classList.add("is-on"); return;
        }
        if (!mTerm) { st.textContent = "اختاري بطاقة من العمود الأول أولاً."; return; }
        if (mTerm.getAttribute("data-pair") === btn.getAttribute("data-pair")) {
          mTerm.classList.remove("is-on"); mTerm.classList.add("is-ok"); btn.classList.add("is-ok"); mTerm = null;
          st.textContent = qsa(".mbtn[data-kind='term']:not(.is-ok)", root).length ? "ربط صحيح." : "أحسنتِ، اكتمل الربط.";
        } else {
          btn.classList.add("is-bad"); st.textContent = "الربط غير صحيح، حاولي مرة أخرى.";
          setTimeout(function () { btn.classList.remove("is-bad"); }, 700);
        }
      });
    });
  });
  QA.solveMatch = function () {
    qsa(".match-root").forEach(function (root) {
      qsa(".mbtn[data-kind='term']", root).forEach(function (t) { t.click(); var d = qs(".mbtn[data-kind='def'][data-pair='" + t.getAttribute("data-pair") + "']", root); if (d) d.click(); });
    });
  };

  /* ---------- summary strip ---------- */
  var strip = qs("#el-strip");
  if (strip && CH.strip) CH.strip.forEach(function (s) {
    strip.insertAdjacentHTML("beforeend", '<figure><img src="' + s[0] + '" alt=""' + (s[3] ? ' style="object-position:' + s[3] + '"' : "") + '><figcaption><b>' + s[1] + "</b>" + s[2] + "</figcaption></figure>");
  });

  /* ---------- quiz ---------- */
  var Q = CH.quiz || [], qi = 0, ans = Q.map(function () { return null; }), mount = qs("#quiz-mount");
  function render() {
    if (!mount || !Q.length) return;
    if (qi >= Q.length) {
      var s = ans.reduce(function (t, v, i) { return t + (v === Q[i].a ? 1 : 0); }, 0);
      mount.innerHTML = '<div class="score-box"><div class="num"><span class="ltr">' + s + " / " + Q.length + '</span></div><p>انتهى الاختبار القصير. راجعي الإجابات غير الصحيحة بالعودة إلى شرح الدرس.</p><div class="q-nav" style="justify-content:center"><button type="button" id="quiz-retry">إعادة الاختبار</button></div></div>';
      qs("#quiz-retry").addEventListener("click", function () { qi = 0; ans = Q.map(function () { return null; }); render(); });
      return;
    }
    var it = Q[qi], h = '<div class="q-meta">سؤال <span class="ltr">' + (qi + 1) + " / " + Q.length + "</span></div><h3>" + it.q + '</h3><div class="choices">';
    it.c.forEach(function (c, i) {
      var cls = "choice";
      if (ans[qi] !== null) { if (i === it.a) cls += " is-ok"; else if (i === ans[qi]) cls += " is-bad"; }
      h += '<button type="button" class="' + cls + '" data-i="' + i + '">' + c + "</button>";
    });
    h += '</div><div class="q-feed" id="q-feed"></div><div class="q-nav"><button type="button" id="q-prev"' + (qi ? "" : " disabled") + '>السابق</button><button type="button" id="q-next">' + (qi === Q.length - 1 ? "عرض النتيجة" : "التالي") + "</button></div>";
    mount.innerHTML = h;
    if (ans[qi] !== null) qs("#q-feed").textContent = (ans[qi] === it.a ? "إجابة صحيحة. " : "إجابة غير صحيحة. ") + it.w;
    qsa(".choice", mount).forEach(function (b) { b.addEventListener("click", function () { if (ans[qi] !== null) return; ans[qi] = +b.getAttribute("data-i"); render(); }); });
    qs("#q-prev").addEventListener("click", function () { if (qi) { qi--; render(); } });
    qs("#q-next").addEventListener("click", function () { if (ans[qi] === null) { qs("#q-feed").textContent = "اختاري إجابة أولاً."; return; } qi++; render(); });
  }
  render();
  QA.quizAnswer = function (i) { ans[qi] = i; render(); };
  QA.quizFinish = function () { ans = Q.map(function (q) { return q.a; }); qi = Q.length; render(); };
  var pb = qs("#print-ws"); if (pb) pb.addEventListener("click", function () { window.print(); });
})();
