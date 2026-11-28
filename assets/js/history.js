(function () {
  "use strict";
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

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
    function pos(ev) {
      var t = ev.touches && ev.touches[0] ? ev.touches[0] : ev;
      var r = el.getBoundingClientRect();
      return ((t.clientX - r.left) / r.width) * 100;
    }
    el.addEventListener("pointerdown", function (ev) { drag = true; setWipe(el, pos(ev)); ev.preventDefault(); });
    window.addEventListener("pointermove", function (ev) { if (drag) { setWipe(el, pos(ev)); } });
    window.addEventListener("pointerup", function () { drag = false; });
  }
  qsa("[data-wipe]").forEach(bindWipe);

  /* ---------- fields hotspots ---------- */
  var fields = {
    home: ["التصميم السكني", "تصميم المنازل والشقق لخلق بيئة مريحة ومتكاملة وظيفياً."],
    shop: ["التصميم التجاري", "تصميم المحلات، المطاعم، والمولات التجارية لجذب الزبائن وتعزيز العلامة التجارية."],
    office: ["التصميم المكتبي", "تصميم الدوائر الرسمية والمرافق العامة بطريقة تعكس الهوية الوظيفية وتنظيم بيئة العمل لتحفيز الإنتاجية والراحة."],
    hotel: ["التصميم الترفيهي", "تصميم الفنادق والمنتجعات بطريقة تدمج بين الراحة والترف."],
    school: ["تصميم المساحات التعليمية", "مثل المدارس، الجامعات، المكتبات، لتعزيز بيئة التعلم."],
    clinic: ["التصميم الطبي", "تصميم المستشفيات والعيادات لتوفير بيئة علاجية هادئة وآمنة."]
  };
  qsa(".pin").forEach(function (pin) {
    pin.addEventListener("click", function () {
      var rec = fields[pin.getAttribute("data-id")];
      if (!rec) return;
      qsa(".pin").forEach(function (p) { p.classList.toggle("is-on", p === pin); });
      qs("#reveal-term").textContent = rec[0];
      qs("#reveal-def").textContent = rec[1];
      var h = qs("#reveal-hint"); if (h) h.hidden = true;
    });
  });

  /* ---------- eras (book text) ---------- */
  var ERAS = {
    egypt: { n: "العصر المصري القديم", d: "حوالي 3000 - 332 قبل الميلاد",
      t: "يتميز التصميم المصري القديم باستخدام مواد طبيعية وأثاث بسيط مزخرف بالذهب. اعتمد على ألوان زاهية وزخارف رمزية دينية (كاللوتس وعين حورس) ونقوش جدارية تحكي القصص. أما الفراغات فكانت منظمة بشكل هرمي يعكس السلطة والدين، مع إضاءة طبيعية نهاراً ومشاعل ليلاً.",
      f: ["التصميم الداخلي يخدم الغرض الروحي أكثر من الراحة اليومية.", "الاتجاه الرمزي في ترتيب الأثاث والعناصر، مثل توجيه الغرف نحو الشرق (رمز الشمس والحياة)."] },
    greek: { n: "العصر الإغريقي", d: "حوالي 800 - 146 قبل الميلاد",
      t: "اعتمد الإغريق في بناء منازلهم وتأثيثها على مواد طبيعية كالرخام والخشب والطين، وتميز أثاثهم بالبساطة والأناقة (مثل كراسي «كليسموس»). استخدموا ألواناً هادئة وزخارف هندسية ونباتية لتزيين الجدران، مع التركيز على الإضاءة الطبيعية عبر الأفنية الداخلية.",
      f: ["الفناء الداخلي (الأتريوم): قلب المنزل، يحيط به الأعمدة وغرف المنزل.", "الحرص على التناسق والنسبة الذهبية في الأبعاد.", "تصميم الأثاث مستوحى من الشكل البشري – خفيف وسهل النقل.", "دمج الفن مع الوظيفة في جميع العناصر."] },
    roman: { n: "العصر الروماني", d: "حوالي 146 قبل الميلاد - 476 ميلادية",
      t: "تميز هذا العصر باستخدام مواد فخمة كالرخام والفسيفساء والزجاج، مع أثاث ضخم وأنيق مثل الأرائك والكراسي المزخرفة. اعتمد الرومان ألواناً غنية وداكنة وزخارف معمارية كلاسيكية (مثل الأعمدة الكورنثية) ورسوماً جدارية واقعية.",
      f: ["الفسيفساء: زخرفة الأرضيات والجدران بأشكال معقدة ومليئة بالتفاصيل.", "الحمامات الرومانية داخل البيوت الثرية، مزودة بأنظمة تدفئة تحت الأرض.", "استخدام القناطر والقباب في البناء الداخلي لزيادة الاتساع والفخامة.", "التركيز على الراحة والجمال معاً."] },
    medieval: { n: "العصور الوسطى", d: "500 - 1400 ميلادية",
      t: "اعتمد التصميم في هذه الفترة على مواد قوية مثل الخشب الثقيل، الحجر، والحديد، مع أثاث يتميز بالضخامة والبساطة في البداية قبل أن يتطور ليصبح مزخرفاً. سادت الألوان الداكنة والمحدودة لصعوبة توفير الأصباغ، وكانت الإضاءة ضعيفة تعتمد على الشموع والمشاعل بسبب ضيق النوافذ.",
      f: ["التصميم يخدم الدفاع والحماية (القلاع).", "محدودية وسائل الراحة، وغلبة الطابع الريفي."] },
    renaissance: { n: "عصر النهضة", d: "1400 - 1600 ميلادية",
      t: "شهد هذا العصر عودة للفخامة باستخدام الرخام، الأخشاب الفاخرة مثل الجوز، والزجاج الملون. تميز الأثاث بالأناقة والزخرفة المحفورة، واستُخدمت ألوان غنية ومتوازنة كالقرمزي والذهبي، مع توفير إضاءة جيدة عبر نوافذ واسعة تسمح بمرور الضوء الطبيعي.",
      f: ["دمج الفن مع العمارة: كل فراغ داخلي كان يحمل رسالة فنية وثقافية.", "الاعتماد على النسبة الذهبية في توزيع العناصر.", "تزيين السقوف بلوحات.", "تنسيق المساحات بشكل هندسي وتناظري."] },
    baroque: { n: "الباروك", d: "1600 - 1750 ميلادية",
      t: "يتميز عصر الباروك بالتركيز على الفخامة والإبهار البصري، حيث استُخدمت مواد ثمينة كالرخام الملون، الذهب، الكريستال، والأخشاب المذهّبة. ويتسم الأثاث بالضخامة والزخارف البارزة والأرجل المنحنية، بينما اعتمدت الألوان على الدرجات الغنية والدرامية كالذهبي والبنفسجي.",
      f: ["الإبهار البصري: كل فراغ داخلي كان يبدو كلوحة متحركة.", "الحركة والدراما: عبر استخدام التكرار، الانحناءات، والتماثيل.", "التكامل بين الفنون: الرسم، النحت، العمارة، والأثاث."] },
    rococo: { n: "الروكوكو", d: "1730 - 1770 ميلادية",
      t: "تميز هذا النمط بالرقة والنعومة والتركيز على الراحة والخصوصية. اعتمد التصميم على مواد خفيفة مثل الخشب المذهب، الحرير، والخزف، مع أثاث ناعم ومقوس يتميز بأرجل منحنية وزخارف زهرية، واستُخدمت ألوان فاتحة وناعمة (مثل الوردي والأزرق السماوي).",
      f: ["الرقي: التصميم الداخلي يركّز على الراحة والنعومة والخصوصية.", "الديكور الخفيف: مقارنة بالباروك، يتميز بتصميم أقل ضخامة وأكثر بهجة.", "توظيف الطبيعة: من خلال الزخارف النباتية والزهور المرسومة على الجدران والأثاث."] },
    neoclassic: { n: "النيوكلاسيكية", d: "1750 - 1850 ميلادية",
      t: "يعكس عصر النيوكلاسيكية العودة إلى الرشاقة والبساطة المستوحاة من الحضارات القديمة. اعتمد هذا الطراز على الرخام والخشب المصقول والأقمشة الثقيلة، مع أثاث يتميز بالخطوط المستقيمة والأرجل المتناسقة، وسادت فيه الألوان المحايدة والأنيقة مثل الأبيض والرمادي.",
      f: ["الرشاقة والبساطة: خطوط مستقيمة وأشكال هندسية.", "التناظر والتوازن: في توزيع الأثاث والعناصر الزخرفية.", "استلهام العصور القديمة: مثل الأعمدة والتيجان والزخارف الرومانية."] },
    victorian: { n: "العصر الفيكتوري", d: "1837 - 1901 ميلادية",
      t: "تميز بالفخامة والدفء، حيث اعتمد التصميم على استخدام الأخشاب الثقيلة، الحديد، والمخمل. واتسم الأثاث بالضخامة والزخارف المحفورة مع نقوش نباتية، بينما سادت الألوان الغنية والداكنة كالأحمر العنابي والأخضر لخلق جو دافئ وثقيل.",
      f: ["الازدحام البصري: استخدام مكثف للزخارف والعناصر.", "التفاخر بالثروة والمكانة: يظهر من خلال وفرة الأثاث والتفاصيل.", "الانتقائية: خلط الأساليب القديمة مع الحديثة.", "تعدد الغرف والوظائف: كل غرفة لها وظيفة وديكور خاص."] },
    nouveau: { n: "فن الآرت نوفو", d: "1890 - 1910",
      t: "يعتمد طراز الآرت نوفو بشكل أساسي على الطبيعة العضوية كمصدر للإلهام، حيث تظهر الخطوط المنحنية والانسيابية في الأثاث بدلاً من الزوايا الحادة. استُخدمت مواد متنوعة وفخمة كالزجاج الملون، الخشب المنحني، الجلود، والأقمشة الفاخرة.",
      f: ["الانسيابية: استخدام الخطوط المنحنية بدلاً من الزوايا.", "الطبيعة العضوية مصدر الإلهام: أشكال نباتية وحيوانية.", "دمج الفنون: كل عنصر يُعد عملاً فنياً.", "الحرفية العالية: كل قطعة فنية فريدة، مصنوعة بدقة يدوية."] },
    deco: { n: "فن الآرت ديكو", d: "1920 - 1940",
      t: "يعتمد طراز الآرت ديكو على الفخامة والحداثة، حيث استخدم مواد براقة وقوية مثل الكروم، الفولاذ، الزجاج، والرخام. يتميز الأثاث بخطوط مستقيمة وحادة مع لمسات معدنية لامعة وأشكال هندسية قوية، واعتمد التصميم ألواناً درامية كالأسود والذهبي والفضي.",
      f: ["الفخامة والبريق: مستوحى من عالم السينما والموضة.", "الهندسية والدقة: الخطوط مستقيمة وحادة.", "التأثر بالعالم الحديث: يشبه التصاميم الصناعية وناطحات السحاب.", "استخدام التكنولوجيا الحديثة: خامات معدنية، إضاءة كهربائية."] },
    contemporary: { n: "التصميم المعاصر", d: "منذ 1990 حتى اليوم",
      t: "يعتمد هذا الطراز على مزيج من المواد التقليدية والحديثة كالزجاج، المعادن، البلاستيك، والمواد المستدامة مثل الخيزران. ويتميز الأثاث بالبساطة والخطوط النظيفة والتركيز العالي على الراحة والعملية بعيداً عن الزخرفة الزائدة، وتسود التصميم ألوان محايدة كالأبيض والرمادي مع لمسات لونية جريئة.",
      f: ["البساطة والأناقة: خطوط واضحة، أشكال هندسية بسيطة.", "الاهتمام بالفراغ أكثر من الامتلاء.", "الاستدامة: مواد صديقة للبيئة وتقنيات توفير الطاقة.", "التقنيات الحديثة: منازل ذكية، تحكم بالإضاءة والتكييف."] }
  };
  var NOSKETCH = { medieval: true };
  function showEra(id) {
    var e = ERAS[id]; if (!e) return;
    qsa(".era-chip").forEach(function (c) { c.classList.toggle("is-on", c.getAttribute("data-era") === id); });
    var base = "../assets/history/book/" + id;
    qs("#era-room").src = base + "-room.jpg";
    qs("#era-room").alt = "غرفة من " + e.n;
    qs("#era-chair").src = base + "-chair.jpg";
    qs("#era-chair").alt = "كرسي من " + e.n;
    var sw = qs("#era-sketch-wrap");
    if (NOSKETCH[id]) { sw.hidden = true; } else { sw.hidden = false; qs("#era-sketch").src = base + "-sketch.jpg"; }
    qs("#era-name").textContent = e.n;
    qs("#era-dates").textContent = e.d;
    qs("#era-desc").textContent = e.t;
    qs("#era-feat").innerHTML = e.f.map(function (x) { return "<span>" + x + "</span>"; }).join("");
  }
  qsa(".era-chip").forEach(function (c) { c.addEventListener("click", function () { showEra(c.getAttribute("data-era")); }); });
  if (qs("#era-card")) showEra("egypt");

  /* summary strip */
  var tl = qs("#tl-summary");
  if (tl) {
    ["egypt", "greek", "roman", "renaissance", "victorian", "contemporary"].forEach(function (id) {
      var e = ERAS[id];
      tl.insertAdjacentHTML("beforeend", '<figure><img src="../assets/history/book/' + id + '-room.jpg" alt=""><figcaption><b>' + e.n + "</b>" + e.f[0] + "</figcaption></figure>");
    });
  }

  /* ---------- simulation ---------- */
  var simHouse = qs("#sim-house");
  var tray = qs("#tray");
  var feed = qs("#sim-feed");
  var prog = qs("#sim-progress");
  var placed = {};
  var total = qsa(".piece", tray).length;
  var SIMTEXT = {
    egypt: "أثاث بسيط مزخرف بالذهب، وألوان زاهية وزخارف رمزية دينية (كاللوتس وعين حورس).",
    greek: "تميز أثاث الإغريق بالبساطة والأناقة، واستخدموا ألواناً هادئة وزخارف هندسية ونباتية.",
    roman: "أثاث ضخم وأنيق مثل الأرائك والكراسي المزخرفة، وألوان غنية وداكنة، والأعمدة الكورنثية والفسيفساء.",
    baroque: "الأثاث بالضخامة والزخارف البارزة والأرجل المنحنية، والدرجات الغنية والدرامية كالذهبي والبنفسجي.",
    deco: "خطوط مستقيمة وحادة مع لمسات معدنية لامعة، وألوان درامية كالأسود والذهبي والفضي.",
    contemporary: "البساطة والخطوط النظيفة والتركيز على الراحة والعملية، وألوان محايدة."
  };
  function layoutFurn() {
    if (!simHouse) return;
    var w = simHouse.clientWidth, h = simHouse.clientHeight;
    qsa(".item-clip", simHouse).forEach(function (clip) {
      var img = qs("img", clip); if (!img) return;
      img.style.width = w + "px"; img.style.height = h + "px";
      img.style.left = -clip.offsetLeft + "px"; img.style.top = -clip.offsetTop + "px";
    });
  }
  if (simHouse) {
    qsa("img", simHouse).forEach(function (im) { if (!im.complete) im.addEventListener("load", layoutFurn); });
    window.addEventListener("resize", layoutFurn);
    window.addEventListener("load", layoutFurn);
    layoutFurn();
  }
  function setFeed(ok, html) {
    if (!feed) return;
    feed.className = "feedback " + (ok === true ? "is-ok" : ok === false ? "is-bad" : "");
    feed.innerHTML = html;
  }
  function updateProgress() {
    var n = Object.keys(placed).length;
    if (prog) prog.textContent = n + " / " + total;
    if (simHouse) simHouse.classList.toggle("is-complete", n === total);
    if (n === total) setFeed(true, "<b>اكتمل متحف العصور.</b> لاحظي كيف تغيّر الطراز من الرمزية والفخامة إلى البساطة والوظيفة.");
  }
  function slotAt(x, y) {
    var hit = null;
    qsa(".slot", simHouse).forEach(function (s) {
      var id = s.getAttribute("data-id"); if (placed[id]) return;
      var r = s.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) hit = id;
    });
    return hit;
  }
  function hover(id) { qsa(".slot", simHouse).forEach(function (s) { s.classList.toggle("is-hover", !!id && s.getAttribute("data-id") === id); }); }
  function placeItem(id) {
    if (placed[id]) return;
    var layer = qs('.item-layer[data-id="' + id + '"]', simHouse);
    if (layer) { layer.classList.remove("is-placed"); void layer.offsetWidth; layer.classList.add("is-placed"); }
    placed[id] = true;
    setFeed(true, "<b>" + ERAS[id].n + "</b> (" + ERAS[id].d + ") — " + SIMTEXT[id]);
    var p = qs('.piece[data-id="' + id + '"]', tray);
    if (p) { p.classList.remove("is-armed"); p.classList.add("is-used"); }
    setArmed(null);
    updateProgress();
  }
  var armed = null;
  function setArmed(el) {
    armed = el && !el.classList.contains("is-used") ? el : null;
    qsa(".piece", tray).forEach(function (p) { p.classList.toggle("is-armed", p === armed); });
  }
  function tryPlace(id, x, y) {
    var hit = slotAt(x, y); hover(null);
    if (!hit) return false;
    if (hit === id) { placeItem(id); return true; }
    setFeed(false, "هذه القطعة لا تنتمي إلى طراز هذا العصر. راجعي مميزات العصور في الشرح، أو اضغطي «تلميح».");
    return true;
  }
  qsa(".piece", tray).forEach(function (el) {
    var id = el.getAttribute("data-id"), dragging = false, moved = false, sx = 0, sy = 0, ghost = null;
    function mv(x, y) { if (ghost) { ghost.style.left = x - 60 + "px"; ghost.style.top = y - 40 + "px"; } }
    el.addEventListener("pointerdown", function (ev) {
      if (el.classList.contains("is-used")) return;
      dragging = true; moved = false; sx = ev.clientX; sy = ev.clientY;
      ghost = el.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost); mv(sx, sy);
      if (simHouse) simHouse.classList.add("is-drag");
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      ev.preventDefault();
    });
    el.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      if (Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 8) moved = true;
      mv(ev.clientX, ev.clientY); hover(slotAt(ev.clientX, ev.clientY));
    });
    function end(ev) {
      if (!dragging) return; dragging = false;
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); ghost = null;
      if (simHouse) simHouse.classList.remove("is-drag");
      hover(null);
      if (!moved) { setArmed(el); setFeed(null, "اخترتِ قطعة؛ اضغطي الآن على غرفة عصرها، أو اضغطي «تلميح»."); return; }
      tryPlace(id, ev.clientX, ev.clientY);
    }
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
  });
  if (simHouse) simHouse.addEventListener("pointerup", function (ev) {
    if (!armed) return;
    if (!tryPlace(armed.getAttribute("data-id"), ev.clientX, ev.clientY)) setFeed(null, "اضغطي على إحدى الغرف المرقّمة.");
  });
  var hintBtn = qs("#sim-hint");
  if (hintBtn) hintBtn.addEventListener("click", function () {
    qsa(".slot", simHouse).forEach(function (s) { s.classList.remove("is-hint"); });
    if (!armed) { setFeed(null, "اختاري قطعة أثاث أولاً، ثم اضغطي «تلميح» لإظهار غرفة عصرها."); return; }
    var id = armed.getAttribute("data-id");
    var s = qs('.slot[data-id="' + id + '"]', simHouse);
    if (s) { void s.offsetWidth; s.classList.add("is-hint"); }
    setFeed(null, "غرفة هذه القطعة هي الغرفة التي تضيء الآن: " + ERAS[id].n + ".");
  });
  var resetBtn = qs("#sim-reset");
  if (resetBtn) resetBtn.addEventListener("click", function () {
    placed = {};
    qsa(".item-layer", simHouse).forEach(function (n) { n.classList.remove("is-placed"); });
    qsa(".piece", tray).forEach(function (p) { p.classList.remove("is-used"); });
    setArmed(null);
    setFeed(null, "ضعي كل قطعة أثاث في غرفة عصرها المرقّمة.");
    updateProgress();
  });
  updateProgress();

  /* ---------- ordering ---------- */
  var ORDER = ["egypt", "greek", "roman", "medieval", "renaissance", "baroque"];
  var shuffled = ["baroque", "roman", "egypt", "renaissance", "greek", "medieval"];
  var oSlots = qs("#order-slots"), oPool = qs("#order-pool"), oStat = qs("#order-status"), oi = 0;
  function buildOrder() {
    if (!oSlots) return;
    oi = 0;
    oSlots.innerHTML = ORDER.map(function (_, i) { return '<div class="order-slot"><span class="ltr">' + (i + 1) + "</span></div>"; }).join("");
    oPool.innerHTML = shuffled.map(function (id) { return '<button type="button" data-id="' + id + '">' + ERAS[id].n + "</button>"; }).join("");
    oStat.textContent = "ابدئي بالعصر الأقدم.";
    qsa("button", oPool).forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.getAttribute("data-id");
        if (id === ORDER[oi]) {
          var s = qsa(".order-slot", oSlots)[oi];
          s.textContent = ERAS[id].n + " · " + ERAS[id].d; s.classList.add("is-ok");
          b.hidden = true; oi += 1;
          oStat.textContent = oi === ORDER.length ? "أحسنتِ، الترتيب الزمني صحيح." : "صحيح، تابعي.";
        } else {
          b.classList.add("is-bad"); oStat.textContent = "ليس هذا العصر التالي زمنياً، راجعي التواريخ في الخط الزمني.";
          setTimeout(function () { b.classList.remove("is-bad"); }, 700);
        }
      });
    });
  }
  buildOrder();

  /* ---------- matching ---------- */
  var mTerm = null;
  qsa("#match-root .mbtn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.classList.contains("is-ok")) return;
      var st = qs("#match-status");
      if (btn.getAttribute("data-kind") === "term") {
        qsa("#match-root .mbtn.is-on").forEach(function (b) { b.classList.remove("is-on"); });
        mTerm = btn; btn.classList.add("is-on"); return;
      }
      if (!mTerm) { st.textContent = "اختاري العصر أولاً."; return; }
      if (mTerm.getAttribute("data-pair") === btn.getAttribute("data-pair")) {
        mTerm.classList.remove("is-on"); mTerm.classList.add("is-ok"); btn.classList.add("is-ok"); mTerm = null;
        st.textContent = qsa("#match-root .mbtn[data-kind='term']:not(.is-ok)").length ? "ربط صحيح." : "أحسنتِ، اكتمل الربط.";
      } else {
        btn.classList.add("is-bad"); st.textContent = "الربط غير صحيح، حاولي مرة أخرى.";
        setTimeout(function () { btn.classList.remove("is-bad"); }, 700);
      }
    });
  });

  /* ---------- quiz ---------- */
  var Q = [
    { q: "ما مفهوم التصميم الداخلي كما ورد في الكتاب؟", c: ["تخطيط الشكل العام والبنية الخارجية للمبنى فقط", "علم وفن يختص بتخطيط وتنظيم الفراغات الداخلية للمباني بشكل يحقق الراحة الجسدية والنفسية والجمالية للمستخدم", "اختيار الألوان دون مراعاة الوظيفة"], a: 1, w: "التصميم الداخلي هو علم وفن يختص بتخطيط وتنظيم الفراغات الداخلية للمباني بشكل يحقق الراحة الجسدية والنفسية والجمالية للمستخدم." },
    { q: "المهندس المعماري يُخطط البناء، أما المصمم الداخلي فيُخطط:", c: ["الشكل الخارجي للمبنى", "التجربة اليومية داخل الفراغ", "البنية الإنشائية"], a: 1, w: "المهندس المعماري يُخطط البناء، أما المصمم الداخلي يُخطط التجربة اليومية داخل الفراغ." },
    { q: "تصميم المحلات والمطاعم والمولات التجارية لجذب الزبائن وتعزيز العلامة التجارية هو:", c: ["التصميم السكني", "التصميم الطبي", "التصميم التجاري"], a: 2, w: "التصميم التجاري: تصميم المحلات، المطاعم، والمولات التجارية لجذب الزبائن وتعزيز العلامة التجارية." },
    { q: "تصميم المستشفيات والعيادات لتوفير بيئة علاجية هادئة وآمنة هو التصميم الطبي.", c: ["صواب", "خطأ"], a: 0, w: "التصميم الطبي: تصميم المستشفيات والعيادات لتوفير بيئة علاجية هادئة وآمنة." },
    { q: "النسبة الذهبية تساوي تقريباً:", c: ["3.14", "2.5", "1.618"], a: 2, w: "النسبة الذهبية نسبة رياضية تُستخدم لخلق توازن وانسجام بصري، يُرمز لها بالحرف اليوناني فاي وتساوي تقريباً 1.618." },
    { q: "كانت الإضاءة في العصور الوسطى ضعيفة تعتمد على الشموع والمشاعل بسبب ضيق النوافذ.", c: ["صواب", "خطأ"], a: 0, w: "كانت الإضاءة ضعيفة تعتمد على الشموع والمشاعل بسبب ضيق النوافذ." },
    { q: "الفسيفساء والحمامات المزودة بأنظمة تدفئة تحت الأرض من مميزات:", c: ["العصر الإغريقي", "العصر الروماني", "الروكوكو"], a: 1, w: "من مميزات العصر الروماني: الفسيفساء، والحمامات الرومانية المزودة بأنظمة تدفئة تحت الأرض." },
    { q: "الازدحام البصري والاستخدام المكثف للزخارف والعناصر من مميزات:", c: ["التصميم المعاصر", "العصر الفيكتوري", "النيوكلاسيكية"], a: 1, w: "من مميزات العصر الفيكتوري: الازدحام البصري، استخدام مكثف للزخارف والعناصر." },
    { q: "أي الطرازين يعتمد على الخطوط المستقيمة والحادة واللمسات المعدنية اللامعة؟", c: ["الآرت نوفو", "الآرت ديكو", "الباروك"], a: 1, w: "الآرت ديكو: خطوط مستقيمة وحادة مع لمسات معدنية لامعة وأشكال هندسية قوية، في تقابل تام مع الآرت نوفو العضوي." },
    { q: "يتميز الروكوكو مقارنة بالباروك بتصميم أقل ضخامة وأكثر بهجة.", c: ["صواب", "خطأ"], a: 0, w: "الديكور الخفيف: مقارنة بالباروك، يتميز الروكوكو بتصميم أقل ضخامة وأكثر بهجة." }
  ];
  var qi = 0, ans = Q.map(function () { return null; }), mount = qs("#quiz-mount");
  function render() {
    if (!mount) return;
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
  var pb = qs("#print-ws"); if (pb) pb.addEventListener("click", function () { window.print(); });

  window.__historyQA = {
    setWipe: function (i, p) { var el = qsa("[data-wipe]")[i]; if (el) setWipe(el, p); },
    place: function (ids) { ids.forEach(placeItem); },
    era: showEra,
    quizAnswer: function (i) { ans[qi] = i; render(); },
    quizFinish: function () { ans = Q.map(function (q) { return q.a; }); qi = Q.length; render(); }
  };
})();
