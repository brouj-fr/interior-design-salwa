/* Style studio: build each of the 9 styles over the neutral room (styles chapter) */
(function () {
  var S = window.STYLES; var root = document.getElementById("style-studio"); if (!S || !root) return;
  function qs(s, r) { return (r || root).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || root).querySelectorAll(s)); }
  var QA = window.__QA = window.__QA || {};
  var CATS = [["colors", "الألوان"], ["furniture", "الأثاث"], ["lighting", "الإضاءة"]];
  var GROUP = { traditional: "a", classic: "a", modern: "b", contemporary: "b" };
  var rail = qs(".ss-rail"), top = qs(".ss-top"), tag = qs(".ss-tag"), brief = qs(".ss-brief"), opts = qs(".ss-opts"),
      feed = qs(".ss-feed"), prog = qs(".ss-prog"), next = qs(".ss-next"), picks = qs(".ss-picks"), bands = qsa(".ss-band");
  var cur = 0, part = 0, done = S.map(function () { return false; });
  function grp(i) { return GROUP[S[i].key] || S[i].key; }
  function choicesFor(i, c) {
    var others = []; S.forEach(function (s, j) { if (j !== i && grp(j) !== grp(i)) others.push(j); });
    var a = others[(i * 2 + c) % others.length], b = others[(i * 2 + c + 3) % others.length];
    var list = [{ i: i }, { i: a }, { i: b }];
    var rot = (i + c) % 3; return list.slice(rot).concat(list.slice(0, rot));
  }
  function setReveal(n, anim) {
    var pct = [100, 66.6, 33.3, 0][n];
    top.style.transition = anim ? "" : "none";
    top.style.clipPath = "inset(0 0 0 " + pct + "%)";
    bands.forEach(function (b, k) { b.classList.toggle("is-on", k < n); });
    if (!anim) { void top.offsetWidth; top.style.transition = ""; }
  }
  function renderRail() {
    rail.innerHTML = S.map(function (s, i) {
      return '<button type="button" data-i="' + i + '" class="' + (i === cur ? "is-cur " : "") + (done[i] ? "is-done" : "") + '"><i class="ltr">' + (i + 1) + "</i>" + s.name + "</button>";
    }).join("");
    qsa("button", rail).forEach(function (b) { b.addEventListener("click", function () { go(+b.getAttribute("data-i")); }); });
    var n = done.filter(Boolean).length;
    prog.innerHTML = 'الأنماط المكتملة: <span class="ltr">' + n + " / " + S.length + "</span>";
  }
  function renderPicks() {
    picks.innerHTML = CATS.map(function (c, k) {
      return '<span class="' + (k < part ? "is-on" : "") + '"><b>' + c[1] + "</b>" + (k < part ? S[cur][c[0]] : "…") + "</span>";
    }).join("");
  }
  function renderPart() {
    var s = S[cur];
    renderPicks();
    if (part >= 3) {
      opts.innerHTML = "";
      brief.innerHTML = '<p class="ss-k">اكتمل ' + s.name + ' <span class="en">(' + s.en + ")</span></p><ul>" + s.bullets.map(function (b) { return "<li>" + b + "</li>"; }).join("") + "</ul>";
      next.hidden = false;
      next.textContent = done.every(Boolean) ? "أحسنتِ، اكتملت الأنماط التسعة" : "النمط التالي ←";
      return;
    }
    next.hidden = true;
    var c = CATS[part];
    brief.innerHTML = '<p class="ss-k">العميلة تطلب: ' + s.name + ' <span class="en">(' + s.en + ")</span></p><p>" + s.brief + '</p><p class="ss-q">اختاري <b>' + c[1] + "</b> المناسبة لهذا النمط:</p>";
    opts.innerHTML = choicesFor(cur, part).map(function (o) {
      return '<button type="button" class="opt" data-i="' + o.i + '"><b>' + c[1] + "</b>" + S[o.i][c[0]] + "</button>";
    }).join("");
    qsa(".opt", opts).forEach(function (b) { b.addEventListener("click", function () { choose(+b.getAttribute("data-i"), b); }); });
  }
  function choose(j, btn) {
    var c = CATS[part];
    if (j !== cur) {
      feed.className = "feedback ss-feed is-bad";
      feed.innerHTML = "ليست مناسبة: هذه " + c[1] + " " + S[j].name + ". " + S[cur].name + ": " + S[cur].hint;
      if (btn) { btn.classList.add("is-bad"); setTimeout(function () { btn.classList.remove("is-bad"); }, 700); }
      return;
    }
    part++;
    setReveal(part, true);
    feed.className = "feedback ss-feed is-ok";
    feed.innerHTML = "صحيح. " + c[1] + " " + S[cur].name + ": " + S[cur][c[0]];
    if (part === 3) { done[cur] = true; renderRail(); feed.innerHTML = "<b>اكتمل " + S[cur].name + ".</b> " + S[cur].intro; }
    renderPart();
  }
  function go(i) {
    cur = i; part = done[i] ? 3 : 0;
    top.src = S[i].img; top.alt = "غرفة الجلوس بـ" + S[i].name;
    tag.textContent = S[i].name;
    setReveal(part, false);
    feed.className = "feedback ss-feed"; feed.innerHTML = done[i] ? "هذا النمط مكتمل. اضغطي مطوّلاً على زر المقارنة لرؤية الغرفة قبل التصميم." : "اختاري البطاقة المناسبة لتظهر الغرفة بالنمط المطلوب تدريجياً.";
    renderRail(); renderPart();
  }
  next.addEventListener("click", function () {
    var n = -1; for (var k = 1; k <= S.length; k++) { var j = (cur + k) % S.length; if (!done[j]) { n = j; break; } }
    if (n >= 0) go(n);
  });
  var cmp = qs(".ss-compare");
  function on(ev) { if (ev) ev.preventDefault(); top.style.visibility = "hidden"; }
  function off() { top.style.visibility = ""; }
  cmp.addEventListener("pointerdown", on);
  ["pointerup", "pointerleave", "pointercancel"].forEach(function (t) { cmp.addEventListener(t, off); });
  qs(".ss-reset").addEventListener("click", function () { done = S.map(function () { return false; }); go(0); });
  QA.styleGo = go;
  QA.styleSolve = function (n) {
    for (var i = 0; i < n && i < S.length; i++) { go(i); while (part < 3) choose(i); }
  };
  go(0);
})();
