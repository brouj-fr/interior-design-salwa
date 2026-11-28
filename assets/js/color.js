/* colour wheel modules for chapters/color.html */
(function () {
  "use strict";
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var QA = window.__QA = window.__QA || {};
  // RYB wheel, red at top, going counter-clockwise (as in the book)
  var W = [
    ["#E3262B", "أحمر", "p"], ["#EE5A2A", "أحمر - برتقالي", "t"], ["#F5871F", "برتقالي", "s"], ["#F9AE2E", "أصفر - برتقالي", "t"],
    ["#F6DC24", "أصفر", "p"], ["#9BC53D", "أصفر - أخضر", "t"], ["#35A853", "أخضر", "s"], ["#13998F", "أزرق - أخضر", "t"],
    ["#1F6FB5", "أزرق", "p"], ["#3B3F98", "أزرق - بنفسجي", "t"], ["#6A2C91", "بنفسجي", "s"], ["#A6246A", "أحمر - بنفسجي", "t"]
  ];
  var TYPE = { p: "لون أساسي", s: "لون ثانوي", t: "لون من الألوان الثلاثية (الثالثة)" };
  function pt(r, a) { return [r * Math.sin(a), -r * Math.cos(a)]; }
  function seg(i, r1, r2) {
    var step = Math.PI * 2 / 12, a0 = -(i * step) - step / 2 + 0.012, a1 = -(i * step) + step / 2 - 0.012;
    var p1 = pt(r2, a0), p2 = pt(r2, a1), p3 = pt(r1, a1), p4 = pt(r1, a0);
    return "M" + p1[0].toFixed(2) + " " + p1[1].toFixed(2) + " A" + r2 + " " + r2 + " 0 0 1 " + p2[0].toFixed(2) + " " + p2[1].toFixed(2) +
      " L" + p3[0].toFixed(2) + " " + p3[1].toFixed(2) + " A" + r1 + " " + r1 + " 0 0 0 " + p4[0].toFixed(2) + " " + p4[1].toFixed(2) + " Z";
  }
  function wheel(opt) {
    opt = opt || {};
    var show = opt.show || function () { return true; }, h = '<svg viewBox="-110 -110 220 220" class="cw" role="img" aria-label="عجلة الألوان">';
    h += '<circle r="106" fill="#fff" stroke="#d9cdbb" stroke-width="1.2"/>';
    for (var i = 0; i < 12; i++) {
      var on = show(i);
      h += '<path class="seg" data-i="' + i + '" d="' + seg(i, 44, 100) + '" fill="' + (on ? W[i][0] : "#f6f1ea") + '" stroke="' + (on ? "#fff" : "#b9ab96") + '" stroke-width="' + (on ? 1.5 : 1) + '"' + (on ? "" : ' stroke-dasharray="3 3"') + '/>';
    }
    h += '<circle r="40" fill="#fff" stroke="#e5dccf"/><g class="cw-center"></g></svg>';
    return h;
  }
  QA.colors = W;

  /* --- hand-made wheel step illustrations --- */
  var stepShow = [function () { return false; }, function (i) { return W[i][2] === "p"; }, function (i) { return W[i][2] !== "t"; }, function () { return true; }];
  qsa("[data-wheel-step]").forEach(function (el) { el.innerHTML = wheel({ show: stepShow[+el.getAttribute("data-wheel-step")] }); });

  /* --- explorer --- */
  var ex = qs("#wheel-explore");
  if (ex) {
    var box = qs(".cw-box", ex), read = qs(".cw-read", ex), names = qs(".cw-names", ex);
    box.innerHTML = wheel();
    var base = 8, mode = "all";
    var REL = {
      all: [function () { return [0,1,2,3,4,5,6,7,8,9,10,11]; }, "عجلة الألوان", "عجلة الألوان هي الأساس في نظرية اللون، وتتكون من الألوان الأساسية والثانوية والثلاثية."],
      p: [function () { return [0, 4, 8]; }, "الألوان الأساسية", "الأحمر – الأزرق – الأصفر. توضع في ثلاث نقاط متساوية على الدائرة (تشكل مثلثاً متساوي الأضلاع)."],
      s: [function () { return [2, 6, 10]; }, "الألوان الثانوية", "البرتقالي – الأخضر – البنفسجي. تنتج من خلط لونين أساسيين."],
      t: [function () { return [1, 3, 5, 7, 9, 11]; }, "الألوان الثلاثية (الثالثة)", "مثل: أحمر-برتقالي، أزرق-بنفسجي، أصفر-أخضر. تُنتج من خلط لون أساسي مع لون ثانوي مجاور له."],
      mono: [function (b) { return [b]; }, "اللون الأحادي (Monochromatic)", "تدرجات من لون واحد: درجات متعددة من نفس اللون، تعطي مظهراً هادئاً ومتناسقاً."],
      comp: [function (b) { return [b, (b + 6) % 12]; }, "الألوان المتكاملة (Complementary)", "لونان متقابلان في العجلة (مثل الأزرق والبرتقالي)، تعطي تبايناً قوياً."],
      ana: [function (b) { return [(b + 11) % 12, b, (b + 1) % 12]; }, "الألوان المتقاربة (Analogous)", "ألوان متجاورة على العجلة (مثل الأزرق، الأزرق-أخضر، الأخضر)، تعطي شعوراً بالانسجام."],
      tri: [function (b) { return [b, (b + 4) % 12, (b + 8) % 12]; }, "الثلاثية (Triadic)", "ثلاثة ألوان متباعدة بالتساوي في العجلة (مثل الأحمر، الأزرق، الأصفر)، توازن حيوي."],
      split: [function (b) { return [b, (b + 5) % 12, (b + 7) % 12]; }, "التكميلية المنقسمة", "لون مع اللونين المجاورين لمقابله."],
      tetra: [function (b) { return [b, (b + 2) % 12, (b + 6) % 12, (b + 8) % 12]; }, "الرباعية", "مجموعتان من الألوان المتقابلة."]
    };
    function draw() {
      var r = REL[mode], on = r[0](base);
      qsa(".seg", box).forEach(function (p) {
        var i = +p.getAttribute("data-i"), hit = on.indexOf(i) >= 0;
        p.style.opacity = hit ? 1 : 0.16;
        p.setAttribute("stroke-width", i === base && mode.length > 1 && "pst".indexOf(mode) < 0 && mode !== "all" ? 4 : 1.5);
      });
      var c = qs(".cw-center", box), shades = "";
      if (mode === "mono") {
        [0.55, 0.3, 0, -0.25, -0.45].forEach(function (k, j) { shades += '<rect x="' + (-30 + j * 12) + '" y="-12" width="12" height="24" fill="' + tint(W[base][0], k) + '"/>'; });
      } else on.forEach(function (i, j) { shades += '<circle cx="' + ((j - (on.length - 1) / 2) * 15) + '" cy="0" r="6.5" fill="' + W[i][0] + '"/>'; });
      c.innerHTML = mode === "all" ? "" : shades;
      qs("h4", read).textContent = r[1];
      qs("p", read).textContent = r[2];
      names.innerHTML = (mode === "mono" ? [base] : on).map(function (i) { return '<span><i style="background:' + W[i][0] + '"></i>' + W[i][1] + "</span>"; }).join("");
      qsa("[data-rel]", ex).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-rel") === mode); });
    }
    function tint(hex, k) {
      var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
      function f(v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }
      return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
    }
    qsa("[data-rel]", ex).forEach(function (b) { b.addEventListener("click", function () { mode = b.getAttribute("data-rel"); draw(); }); });
    qsa(".seg", box).forEach(function (p) { p.style.cursor = "pointer"; p.addEventListener("click", function () { base = +p.getAttribute("data-i"); if ("pst".indexOf(mode) >= 0 || mode === "all") mode = "comp"; draw(); }); });
    draw();
    QA.wheelMode = function (m, b) { mode = m; if (b !== undefined) base = b; draw(); };
  }

  /* --- harmony gallery (same room) --- */
  var hg = qs("#harmony-gallery");
  if (hg) {
    var img2 = qs(".hg-top", hg), lab = qs(".hg-read", hg), mini = qs(".hg-wheel", hg);
    var G = {
      mono: ["../assets/color/art/mono.jpg", "اللون الأحادي", "درجات متعددة من الأخضر: فاتح للجدران، متوسط للأريكة، داكن للكرسي. تعطي مظهراً هادئاً ومتناسقاً.", [6]],
      ana: ["../assets/color/art/stage-2.jpg", "الألوان المتقاربة", "الأزرق، الأزرق-أخضر، الأخضر: ألوان متجاورة على العجلة تعطي شعوراً بالانسجام.", [7, 8, 6]],
      comp: ["../assets/color/art/stage-3.jpg", "الألوان المتكاملة", "الأزرق والبرتقالي: لونان متقابلان في العجلة يعطيان تبايناً قوياً.", [8, 2]],
      tri: ["../assets/color/art/tri.jpg", "الثلاثية", "الأحمر، الأزرق، الأصفر: ثلاثة ألوان متباعدة بالتساوي تعطي توازناً حيوياً.", [0, 4, 8]]
    };
    function show(k) {
      var g = G[k];
      img2.classList.remove("is-in"); void img2.offsetWidth;
      img2.src = g[0]; img2.classList.add("is-in");
      qs("h4", lab).textContent = g[1]; qs("p", lab).textContent = g[2];
      mini.innerHTML = wheel({ show: function (i) { return g[3].indexOf(i) >= 0; } });
      qsa("[data-hg]", hg).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-hg") === k); });
    }
    qsa("[data-hg]", hg).forEach(function (b) { b.addEventListener("click", function () { show(b.getAttribute("data-hg")); }); });
    show("comp");
    QA.harmony = show;
  }

  /* --- build-the-wheel activity --- */
  var wb = qs("#wheel-build");
  if (wb) {
    var svgBox = qs(".cw-box", wb), poolEl = qs(".wb-pool", wb), st = qs(".wb-status", wb), placed = { 0: true }, sel = null;
    svgBox.innerHTML = wheel({ show: function (i) { return i === 0; } });
    var order = [4, 8, 2, 6, 10, 1, 5, 9, 3, 7, 11];
    poolEl.innerHTML = order.slice().sort(function (a, b) { return ((a * 5) % 11) - ((b * 5) % 11); }).map(function (i) {
      return '<button type="button" data-i="' + i + '"><i style="background:' + W[i][0] + '"></i>' + W[i][1] + "</button>";
    }).join("");
    function pick(b) { sel = b; qsa("button", poolEl).forEach(function (x) { x.classList.toggle("is-on", x === b); }); st.textContent = "اضغطي الآن على موضع اللون في العجلة."; }
    qsa("button", poolEl).forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
    function place(p) {
      var i = +p.getAttribute("data-i");
      if (placed[i]) return;
      if (!sel) { st.textContent = "اختاري لوناً أولاً."; return; }
      var c = +sel.getAttribute("data-i");
      if (c === i) {
        placed[i] = true; p.setAttribute("fill", W[i][0]); p.setAttribute("stroke", "#fff"); p.removeAttribute("stroke-dasharray"); p.classList.add("pop");
        sel.hidden = true; sel = null;
        var left = qsa("button:not([hidden])", poolEl).length;
        st.textContent = left ? "موضع صحيح. " + TYPE[W[i][2]] + "." : "أحسنتِ، اكتملت عجلة الألوان: 12 لوناً تبدأ بالأحمر وتدور عكس عقارب الساعة.";
      } else {
        var k = W[c][2];
        st.textContent = k === "p" ? "الألوان الأساسية توضع في ثلاث نقاط متساوية على الدائرة (تشكل مثلثاً متساوي الأضلاع)." :
          k === "s" ? "الألوان الثانوية تنتج من خلط لونين أساسيين؛ ضعيها بين الألوان الأساسية المناسبة." :
          "اللون الثالث يُنتج من خلط لون أساسي مع لون ثانوي مجاور له؛ ضعيه بين اللونين اللذين يكوّنانه.";
        sel.classList.add("is-bad"); var s2 = sel; setTimeout(function () { s2.classList.remove("is-bad"); }, 700);
      }
    }
    qsa(".seg", svgBox).forEach(function (p) { p.style.cursor = "pointer"; p.addEventListener("click", function () { place(p); }); });
    QA.solveWheel = function () { order.forEach(function (i) { var b = qs('button[data-i="' + i + '"]', poolEl); if (b && !b.hidden) { pick(b); place(qs('.seg[data-i="' + i + '"]', svgBox)); } }); };
  }
})();
