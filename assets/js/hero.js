(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var LESSONS = [
    {
      frac: "01 / 04",
      title: "قراءة ورسم المخططات",
      href: "chapters/plans.html",
      kicker: "المخطط والجدران: يرتفع المخطط وتُبنى الجدران",
      page: "ص 123"
    },
    {
      frac: "02 / 04",
      title: "توزيع الفراغ الداخلي وتحليل المساحات",
      href: "chapters/space-planning.html",
      kicker: "يُوزَّع الأثاث بمقاسات الكتاب، مع ممرات بعرض 80 سم",
      page: "ص 101"
    },
    {
      frac: "03 / 04",
      title: "المواد والخامات المستخدمة في التشطيب",
      href: "chapters/finishes.html",
      kicker: "تُفرش الخامات على الأرضيات والجدران والأسطح",
      page: "ص 51"
    },
    {
      frac: "04 / 04",
      title: "الإضاءة العامة والوظيفية والتزيينية",
      href: "chapters/design-elements.html#el-light",
      kicker: "تعمل طبقات الإضاءة الثلاث داخل المجسم",
      page: "ص 23"
    }
  ];

  /* scroll progress waypoints */
  var T = {
    plan0: 0.03,
    plan1: 0.13,
    walls0: 0.11,
    walls1: 0.27,
    furn0: 0.33,
    furn1: 0.46,
    path0: 0.40,
    path1: 0.51,
    mat0: 0.52,
    mat1: 0.64,
    light0: 0.70,
    light1: 0.85
  };
  var ANCHORS = [0.26, 0.48, 0.66, 0.88];

  var track = document.getElementById("track");
  var hero = document.getElementById("hero");
  var sceneInner = document.getElementById("sceneInner");
  var layerPlan = document.getElementById("layerPlan");
  var layerWalls = document.getElementById("layerWalls");
  var layerFurniture = document.getElementById("layerFurniture");
  var layerMaterials = document.getElementById("layerMaterials");
  var layerLights = document.getElementById("layerLights");
  var paths = document.getElementById("paths");
  var pathEls = paths ? paths.querySelectorAll("path") : [];
  var glows = document.getElementById("glows");
  var card = document.getElementById("card");
  var cardInner = document.getElementById("cardInner");
  var stepnum = document.getElementById("stepnum");
  var titleEl = document.getElementById("title");
  var cardLink = document.getElementById("cardLink");
  var kickerEl = document.getElementById("kicker");
  var pageEl = document.getElementById("page");
  var hint = document.getElementById("hint");
  var stops = document.querySelectorAll("#rail .stop");

  var target = 0;
  var visual = 0;
  var lastStage = -1;
  var swapTimer = 0;

  function clamp(n, a, b) { return n < a ? a : n > b ? b : n; }
  function span(p, a, b) { return b <= a ? (p >= b ? 1 : 0) : clamp((p - a) / (b - a), 0, 1); }
  function ease(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }

  function stageOf(p) {
    if (p < 0.33) return 0;
    if (p < 0.52) return 1;
    if (p < 0.70) return 2;
    return 3;
  }

  function wallsClip(t) {
    t = ease(t);
    var full = [
      [12.2, 45],
      [22.0, 32],
      [36.0, 28.5],
      [47.5, 30],
      [55.5, 38],
      [56.5, 64],
      [12.4, 76]
    ];
    var x0 = 12.4, x1 = 56.5, y0 = 76, y1 = 64;
    var pts = [];
    var i, p, by, y;
    for (i = 0; i < full.length; i++) {
      p = full[i];
      by = y0 + (y1 - y0) * ((p[0] - x0) / (x1 - x0));
      y = by + (p[1] - by) * t;
      pts.push(p[0].toFixed(2) + "% " + y.toFixed(2) + "%");
    }
    return "polygon(" + pts.join(",") + ")";
  }

  function maskWipe(t, angle) {
    var w = ease(t) * 125;
    return "linear-gradient(" + angle + "deg, #000 " + (w - 12) + "%, transparent " + (w + 8) + "%)";
  }

  function setLesson(i) {
    var L = LESSONS[i];
    stepnum.innerHTML = '<span class="ltr">' + L.frac + "</span>";
    titleEl.textContent = L.title;
    kickerEl.textContent = L.kicker;
    pageEl.textContent = L.page;
    if (cardLink) cardLink.href = L.href;
    for (var s = 0; s < stops.length; s++) {
      var on = s === i;
      stops[s].classList.toggle("on", on);
      if (on) stops[s].setAttribute("aria-current", "true");
      else stops[s].removeAttribute("aria-current");
    }
  }

  function showCard(on) {
    card.classList.toggle("in", on);
  }

  function apply(p) {
    var plan = ease(span(p, T.plan0, T.plan1));
    var walls = span(p, T.walls0, T.walls1);
    var furn = ease(span(p, T.furn0, T.furn1));
    var pathT = ease(span(p, T.path0, T.path1));
    var mat = span(p, T.mat0, T.mat1);
    var light = ease(span(p, T.light0, T.light1));

    /* camera: gentle ease from a close look to a settled frame */
    var cam = 1.075 - 0.075 * ease(clamp(p / 0.92, 0, 1));
    var pan = (1 - ease(clamp(p / 0.5, 0, 1))) * -1.2;
    sceneInner.style.transform = "scale(" + cam.toFixed(4) + ") translate(" + pan.toFixed(2) + "%, 0)";

    if (plan <= 0.001) {
      layerPlan.style.opacity = "0";
      layerPlan.style.webkitMaskImage = "";
      layerPlan.style.maskImage = "";
    } else {
      layerPlan.style.opacity = "1";
      var pm = maskWipe(plan, 102);
      layerPlan.style.webkitMaskImage = pm;
      layerPlan.style.maskImage = pm;
    }

    if (walls <= 0.001) {
      layerWalls.style.opacity = "0";
    } else {
      layerWalls.style.opacity = "1";
      layerWalls.style.clipPath = wallsClip(walls);
      layerWalls.style.webkitClipPath = wallsClip(walls);
    }

    if (furn <= 0.001) {
      layerFurniture.style.opacity = "0";
      layerFurniture.style.transform = "translateY(-28px)";
    } else {
      layerFurniture.style.opacity = String(furn);
      layerFurniture.style.transform = "translateY(" + ((1 - furn) * 28).toFixed(1) + "px)";
    }

    if (paths) {
      var pathVis = pathT * (1 - ease(mat) * 0.95);
      paths.style.opacity = String(pathVis);
      for (var i = 0; i < pathEls.length; i++) {
        pathEls[i].style.strokeDashoffset = String(1 - pathT);
      }
    }

    if (mat <= 0.001) {
      layerMaterials.style.opacity = "0";
      layerMaterials.style.webkitMaskImage = "";
      layerMaterials.style.maskImage = "";
    } else {
      layerMaterials.style.opacity = "1";
      var mm = maskWipe(mat, 108);
      layerMaterials.style.webkitMaskImage = mm;
      layerMaterials.style.maskImage = mm;
    }

    layerLights.style.opacity = String(light);
    glows.style.opacity = String(light * 0.8);
    hero.classList.toggle("is-night", light > 0.42);

    var stage = stageOf(p);
    showCard(p > 0.15);
    if (stage !== lastStage) {
      lastStage = stage;
      setLesson(stage);
      card.classList.remove("swap");
      void card.offsetWidth;
      card.classList.add("swap");
      clearTimeout(swapTimer);
      swapTimer = setTimeout(function () { card.classList.remove("swap"); }, 500);
    }

    if (hint) hint.classList.toggle("show", p < 0.06);
  }

  function readScroll() {
    var range = track.offsetHeight - window.innerHeight;
    target = range > 0 ? clamp(window.scrollY / range, 0, 1) : 0;
  }

  function tick() {
    var k = reduce ? 1 : 0.15;
    visual += (target - visual) * k;
    if (Math.abs(target - visual) < 0.00035) visual = target;
    apply(visual);
    requestAnimationFrame(tick);
  }

  function jumpTo(i) {
    var range = track.offsetHeight - window.innerHeight;
    var y = ANCHORS[i] * Math.max(range, 0);
    window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
  }

  for (var s = 0; s < stops.length; s++) {
    (function (btn) {
      btn.addEventListener("click", function () {
        jumpTo(parseInt(btn.getAttribute("data-stage"), 10));
      });
    })(stops[s]);
  }

  window.addEventListener("scroll", readScroll, { passive: true });
  window.addEventListener("resize", readScroll);

  /* deterministic jumps for review / screenshots: ?stage=0..3 or ?p=0.42 */
  function snapTo(progress) {
    var range = track.offsetHeight - window.innerHeight;
    window.scrollTo(0, progress * Math.max(range, 0));
    readScroll();
    visual = target;
    apply(visual);
  }
  window.__heroSnap = snapTo;
  var bootStage = /(?:\?|&)stage=(\d)/.exec(location.search);
  var bootP = /(?:\?|&)p=([0-9.]+)/.exec(location.search);
  if (bootStage || bootP) {
    reduce = true;
    window.addEventListener("load", function () {
      var go = function () {
        if (bootP) snapTo(Math.max(0, Math.min(1, parseFloat(bootP[1]))));
        else {
          var si = parseInt(bootStage[1], 10);
          if (si < 0) si = 0;
          if (si > 3) si = 3;
          snapTo(ANCHORS[si]);
        }
        document.documentElement.setAttribute("data-hero-ready", "1");
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
      else go();
    });
  }

  setLesson(0);
  readScroll();
  apply(0);
  requestAnimationFrame(tick);
})();
