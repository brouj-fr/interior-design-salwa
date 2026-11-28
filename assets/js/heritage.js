(function () {
  "use strict";

  function qs(sel, root) { return (root || document).querySelector(sel); }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- before/after wipes ---------- */
  function setWipe(el, pct) {
    pct = Math.max(4, Math.min(96, pct));
    el.style.setProperty("--wipe", pct + "%");
    var before = qs(".wipe-before", el);
    if (before) before.style.clipPath = "inset(0 0 0 " + pct + "%)";
    var handle = qs(".wipe-handle", el);
    if (handle) handle.style.left = pct + "%";
    el.classList.toggle("is-before-heavy", pct <= 55);
    el.classList.toggle("is-after-heavy", pct >= 45);
    var mb = qs(".wipe-mobile-notes", el.parentNode);
    if (mb) {
      var a = qs(".js-after-note", mb);
      var b = qs(".js-before-note", mb);
      if (b) b.hidden = pct > 60;
      if (a) a.hidden = pct < 40;
    }
    el.setAttribute("data-pct", String(Math.round(pct)));
  }

  function bindWipe(el) {
    setWipe(el, 52);
    var dragging = false;
    function pos(ev) {
      var t = ev.touches && ev.touches[0] ? ev.touches[0] : ev;
      if (ev.changedTouches && ev.changedTouches[0] && ev.type.indexOf("end") >= 0) t = ev.changedTouches[0];
      var r = el.getBoundingClientRect();
      return ((t.clientX - r.left) / r.width) * 100;
    }
    function down(ev) {
      dragging = true;
      el.classList.add("is-drag");
      setWipe(el, pos(ev));
      ev.preventDefault();
    }
    function move(ev) {
      if (!dragging) return;
      setWipe(el, pos(ev));
      ev.preventDefault();
    }
    function up() {
      dragging = false;
      el.classList.remove("is-drag");
    }
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    el.addEventListener("touchstart", down, { passive: false });
    window.addEventListener("touchmove", move, { passive: false });
    window.addEventListener("touchend", up);
  }
  qsa("[data-wipe]").forEach(bindWipe);

  /* ---------- hotspots ---------- */
  var spots = {
    housh: {
      term: "الحوش",
      def: "الساحة الداخلية المفتوحة وتعتبر مركز النشاط العائلي، وتدور حولها الغرف، وكلما اتسعت مساحة البيت تعددت أحواشه. البيت الكويتي القديم من ثلاث أحواش: حوش الديوانية وحوش الحرم (حوش العائلة الرئيسي) وحوش المطبخ."
    },
    diwaniya: {
      term: "الديوانية",
      def: "غرفة استقبال الضيوف وغالباً مخصصة للرجال، وتعكس قيم الضيافة والكرم. ومكانها قريب من المدخل."
    },
    dar: {
      term: "الدار",
      def: "غرف النوم أو الجلوس، موزعة حول الحوش، وتوفر الخصوصية بين أفراد الأسرة. وغرف النساء والأطفال حول الفناء لضمان الخصوصية."
    },
    matbakh: {
      term: "المطبخ",
      def: "مكان إعداد الطعام، غالباً خارجي أو في زاوية بعيدة عن أماكن السكن."
    },
    sath: {
      term: "السطح",
      def: "سطح حوش الحرم، يحيطه جدار طيني (سور السطح) يغطي قامة الإنسان من الجهات التي تطل على الطريق والجيران."
    },
    dehriz: {
      term: "الدهريز",
      def: "في الأصل العربي الدهليز، ممر ضيق مسقوف يصل ما بين الباب الخارجي والحوش، ويغطى في الغالب إلى الليوان."
    },
    midirban: {
      term: "المدربان",
      def: "مدخل ضيق مسقوف يصل بين الدهليز وحوش المنزل، أو بين حوش الديوانية وحوش الحرم، وقد يصل بين بيت وبيت، وكان لبرودته يوضع فيه «حب الماء» أو «البِيب»، ويعد مكاناً مناسباً للنوم وقت الظهيرة أيام الصيف، وقد يوجد فيه درج يقود إلى السطح."
    },
    roshana: {
      term: "الروشنة",
      def: "كوة مربعة أو مستطيلة داخل أحد جدران الغرفة أثناء البناء (عمقها 25 سم وعرضها 90 سم وارتفاعها 60 سم تقريباً)، كانت تستخدم أحياناً من طابقين، وتوضع عليها أواني الزينة وغيرها من الحاجيات والأغراض الصغيرة."
    }
  };

  var revealTerm = qs("#reveal-term");
  var revealDef = qs("#reveal-def");
  var revealHint = qs("#reveal-hint");

  qsa(".pin").forEach(function (pin) {
    pin.addEventListener("click", function () {
      var id = pin.getAttribute("data-id");
      var rec = spots[id];
      if (!rec) return;
      qsa(".pin").forEach(function (p) { p.classList.toggle("is-on", p === pin); });
      if (revealTerm) revealTerm.textContent = rec.term;
      if (revealDef) revealDef.textContent = rec.def;
      if (revealHint) revealHint.hidden = true;
    });
  });

  /* ---------- simulation ---------- */
  var defs = {
    badgheer: {
      name: "الباقدير",
      text: "الباقدير برج كان يقام فوق أسطح بعض البيوت، وله فتحات واسعة لا تزيد على أربعة، يعلوها سقف مستطيل الشكل، ويمتد هذا البرج نازلاً عبر الجدار، وتنتهي فتحة داخل إحدى غرف المنزل على ارتفاع متر تقريباً عن أرضية الغرفة. الهواء يرتطم بهذه الفتحات العلوية فيتسرب خلال ممر التهوية إلى الغرفة فينعش جوها، وكانت هذه الفتحات تغلق في فصل الشتاء بأبواب خشبية أعدت لهذا الغرض."
    },
    liwan: {
      name: "الليوان",
      text: "الليوان سقف يظلل دور البيت ويبعد عنه حرارة الصيف ومياه الأمطار، يرتكز على جدران البيت من جهة وأعمدة خشبية أسطوانية أو مربعة يسمى الواحد منها (مندة) فوقها عمود قوي من جهة الحوش تستند عليه أخشاب الكندل، وهذا العمود المعترض يسمى (صور). والليوان يجعل واجهة دور البيت غير مكشوفة ويقيها شدة الحرارة."
    },
    door: {
      name: "باب بو خوخة",
      text: "الباب الخارجي هو المدخل الرئيسي. باب بو خوخة: باب كبير وفيه باب صغير قرب إحدى زواياه السفلية. أما الباب الداخلي فلكل غرفة مطلة على حوشه، وهو أصغر وأبسط وأقل زخرفة من الباب الخارجي. ويتم تصميم الأبواب لتُفتح نحو الداخل."
    },
    roshana: {
      name: "الروشنة",
      text: "الروشنة كوة مربعة أو مستطيلة داخل أحد جدران الغرفة أثناء البناء (عمقها 25 سم وعرضها 90 سم وارتفاعها 60 سم تقريباً)، كانت تستخدم أحياناً من طابقين، وتوضع عليها أواني الزينة وغيرها من الحاجيات والأغراض الصغيرة."
    },
    masnad: {
      name: "المسند",
      text: "المسند حشية قطنية توضع عادة في الديوانيات وغيرها ليتخذها الجالس وراء ظهره وليرتكز عليها."
    },
    takya: {
      name: "التكية",
      text: "التكية يقارب طولها المتر ويغلب عليها الشكل الأسطواني، يتكأ عليها الجالس أو يتخذها للنوم بديلاً للمخدة. وكانت تصنع من كيس من قماش «المركن» يحشى جيداً بالقطن ثم يخاط."
    },
    sahhara: {
      name: "سحارة الثياب",
      text: "سحارة الثياب صندوق خشبي أبعاده على وجه التقريب 100 سم طولاً، و40 سم عرضاً و50 سم ارتفاعاً، تزين واجهته وجانبيه زخارف ونقوش."
    },
    fanar: {
      name: "الفنر",
      text: "الفنر فانوس يحمي بقضبان معدنية حديدية للتنقل الخارجي. وكانت الإضاءة توضع على رفوف الجدران أو زوايا الحوش، ويُعلق الفانوس بسلاسل أو يُحمل باليد، والإضاءة خافتة ودافئة."
    }
  };

  /* hit boxes in % of the house image: [left, top, width, height] */
  var SIM_HITS = {
    badgheer: [[45.5, 3.0, 12.0, 25.0]],
    liwan: [
      [42.8, 26.2, 29.4, 15.2],
      [47.8, 34.2, 6.0, 22.0],
      [53.8, 34.8, 4.7, 22.4],
      [62.8, 33.8, 6.0, 23.0]
    ],
    door: [[37.8, 62.6, 8.8, 23.0]],
    roshana: [[31.4, 34.4, 8.8, 13.8]],
    masnad: [[25.6, 48.8, 14.4, 12.8]],
    takya: [[40.6, 50.4, 8.0, 11.6]],
    sahhara: [[40.6, 36.6, 8.4, 12.6]],
    fanar: [[57.5, 44.8, 7.2, 14.5]]
  };

  var simHouse = qs("#sim-house");
  var tray = qs("#tray");
  var feed = qs("#sim-feed");
  var prog = qs("#sim-progress");
  var placed = {};
  var totalPieces = 8;

  function layoutFurn() {
    if (!simHouse) return;
    var w = simHouse.clientWidth;
    var h = simHouse.clientHeight;
    qsa(".item-clip", simHouse).forEach(function (clip) {
      var img = qs("img", clip);
      if (!img) return;
      img.style.width = w + "px";
      img.style.height = h + "px";
      img.style.left = -clip.offsetLeft + "px";
      img.style.top = -clip.offsetTop + "px";
    });
  }
  if (simHouse) {
    var baseImg = qs("img.base", simHouse);
    if (baseImg) {
      if (baseImg.complete) layoutFurn();
      baseImg.addEventListener("load", layoutFurn);
    }
    qsa(".item-clip img", simHouse).forEach(function (img) {
      if (img.complete) return;
      img.addEventListener("load", layoutFurn);
    });
    window.addEventListener("resize", layoutFurn);
  }

  function updateProgress() {
    var n = Object.keys(placed).length;
    if (prog) prog.textContent = n + " / " + totalPieces;
    if (simHouse) simHouse.classList.toggle("is-complete", n === totalPieces);
    if (n === totalPieces && feed) {
      feed.className = "feedback is-ok";
      feed.innerHTML = "<b>اكتمل ترتيب البيت.</b> راجعي مواضع العناصر ووظائفها كما وردت في الدرس.";
    }
  }

  function setFeed(ok, html) {
    if (!feed) return;
    feed.className = "feedback " + (ok === true ? "is-ok" : ok === false ? "is-bad" : "");
    feed.innerHTML = html;
  }

  function pointToPct(x, y) {
    if (!simHouse) return null;
    var r = simHouse.getBoundingClientRect();
    return {
      x: ((x - r.left) / r.width) * 100,
      y: ((y - r.top) / r.height) * 100
    };
  }

  function hitIdAt(x, y) {
    var p = pointToPct(x, y);
    if (!p) return null;
    var found = [];
    Object.keys(SIM_HITS).forEach(function (id) {
      if (placed[id]) return;
      SIM_HITS[id].forEach(function (h) {
        if (p.x >= h[0] && p.x <= h[0] + h[2] && p.y >= h[1] && p.y <= h[1] + h[3]) {
          found.push({ id: id, area: h[2] * h[3] });
        }
      });
    });
    if (!found.length) return null;
    found.sort(function (a, b) { return a.area - b.area; });
    return found[0].id;
  }

  function highlightSlot(id) {
    qsa(".slot", simHouse).forEach(function (el) {
      el.classList.toggle("is-hover", id && el.getAttribute("data-id") === id);
    });
  }

  function placeItem(id) {
    if (!simHouse || !defs[id] || placed[id]) return;
    var layer = qs('.item-layer[data-id="' + id + '"]', simHouse);
    if (layer) {
      layer.classList.remove("is-placed");
      void layer.offsetWidth;
      layer.classList.add("is-placed");
    }
    placed[id] = true;
    var rec = defs[id];
    setFeed(true, "<b>" + rec.name + "</b> — " + rec.text);
    var trayItem = qs('.piece[data-id="' + id + '"]', tray);
    if (trayItem) trayItem.classList.remove("is-armed");
    if (trayItem) trayItem.classList.add("is-used");
    setArmed(null);
    updateProgress();
  }

  var armed = null;
  function setArmed(el) {
    armed = el && !el.classList.contains("is-used") ? el : null;
    qsa(".piece", tray).forEach(function (p) { p.classList.toggle("is-armed", p === armed); });
  }
  function tryPlace(id, src, x, y) {
    var hit = hitIdAt(x, y);
    highlightSlot(null);
    if (!hit) return false;
    if (hit === id) {
      placeItem(id);
      return true;
    }
    setFeed(false, "هذا الموضع لا يناسب هذا العنصر. راجعي وظيفة العنصر في البيت الكويتي القديم، أو اضغطي «تلميح» لإظهار موضعه.");
    return true;
  }

  function bindPiece(el) {
    var id = el.getAttribute("data-id");
    var dragging = false;
    var moved = false;
    var startX = 0, startY = 0;
    var ghost = null;

    function start(ev) {
      if (el.classList.contains("is-used")) return;
      var t = ev.touches && ev.touches[0] ? ev.touches[0] : ev;
      dragging = true;
      moved = false;
      startX = t.clientX; startY = t.clientY;
      ghost = el.cloneNode(true);
      ghost.classList.add("ghost");
      document.body.appendChild(ghost);
      moveGhost(t.clientX, t.clientY);
      if (simHouse) simHouse.classList.add("is-drag");
      if (ev.pointerId != null && el.setPointerCapture) {
        try { el.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      ev.preventDefault();
    }
    function moveGhost(x, y) {
      if (!ghost) return;
      ghost.style.left = x - 60 + "px";
      ghost.style.top = y - 40 + "px";
    }
    function move(ev) {
      if (!dragging) return;
      var t = ev.touches && ev.touches[0] ? ev.touches[0] : ev;
      if (Math.abs(t.clientX - startX) + Math.abs(t.clientY - startY) > 8) moved = true;
      moveGhost(t.clientX, t.clientY);
      highlightSlot(hitIdAt(t.clientX, t.clientY));
      ev.preventDefault();
    }
    function end(ev) {
      if (!dragging) return;
      dragging = false;
      var t = (ev.changedTouches && ev.changedTouches[0]) ? ev.changedTouches[0] : ev;
      var x = t.clientX, y = t.clientY;
      var src = (qs("img", el) || {}).src || "";
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost);
      ghost = null;
      if (simHouse) simHouse.classList.remove("is-drag");
      highlightSlot(null);
      if (!moved) {
        setArmed(el);
        setFeed(null, "اختيري العنصر ثم اضغطي موضعه في البيت، أو اسحبيه مباشرة.");
        return;
      }
      tryPlace(id, src, x, y);
    }
    el.addEventListener("pointerdown", start);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
  }

  if (simHouse) {
    simHouse.addEventListener("pointerup", function (ev) {
      if (!armed) return;
      var id = armed.getAttribute("data-id");
      var img = qs("img", armed);
      tryPlace(id, img ? img.getAttribute("src") : "", ev.clientX, ev.clientY);
    });
  }

  qsa(".piece", tray).forEach(bindPiece);

  var resetBtn = qs("#sim-reset");
  if (resetBtn) {
    resetBtn.addEventListener("click", function () {
      placed = {};
      qsa(".item-layer", simHouse).forEach(function (n) { n.classList.remove("is-placed"); });
      qsa(".slot", simHouse).forEach(function (s) { s.classList.remove("is-hint", "is-hover"); });
      qsa(".piece", tray).forEach(function (p) { p.classList.remove("is-used"); });
      setArmed(null);
      setFeed(null, "ضعي كل عنصر في موضعه المرقّم داخل البيت المفتوح.");
      updateProgress();
    });
  }

  var hintBtn = qs("#sim-hint");
  if (hintBtn) {
    hintBtn.addEventListener("click", function () {
      qsa(".slot", simHouse).forEach(function (s) { s.classList.remove("is-hint"); });
      var id = armed ? armed.getAttribute("data-id") : null;
      if (!id) {
        setFeed(null, "اختاري عنصراً أولاً، ثم اضغطي «تلميح» لإظهار موضعه المرقّم.");
        return;
      }
      if (placed[id]) return;
      var slot = qs('.slot[data-id="' + id + '"]', simHouse);
      if (slot) {
        void slot.offsetWidth;
        slot.classList.add("is-hint");
      }
      var rec = defs[id];
      setFeed(null, "موضع «" + rec.name + "» هو المربع المرقّم الذي يضيء الآن في البيت.");
    });
  }
  updateProgress();

  /* ---------- matching ---------- */
  var matchState = { term: null };
  function clearTemp() {
    qsa(".mbtn.is-on, .mbtn.is-bad").forEach(function (b) {
      if (!b.classList.contains("is-ok")) {
        b.classList.remove("is-on", "is-bad");
      }
    });
  }
  qsa("#match-root .mbtn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.classList.contains("is-ok")) return;
      var kind = btn.getAttribute("data-kind");
      var pair = btn.getAttribute("data-pair");
      if (kind === "term") {
        clearTemp();
        matchState.term = btn;
        btn.classList.add("is-on");
        return;
      }
      if (!matchState.term) {
        btn.classList.add("is-on");
        matchState.term = null;
        /* allow selecting definition first too */
        qsa('#match-root .mbtn[data-kind="term"]').forEach(function () {});
        btn.classList.add("is-on");
        matchState.def = btn;
        return;
      }
      if (matchState.term.getAttribute("data-pair") === pair) {
        matchState.term.classList.remove("is-on");
        matchState.term.classList.add("is-ok");
        btn.classList.add("is-ok");
        matchState.term = null;
        var left = qsa("#match-root .mbtn[data-kind='term']:not(.is-ok)");
        var status = qs("#match-status");
        if (status) {
          status.textContent = left.length === 0
            ? "أحسنتِ، اكتمل الربط بين المصطلحات وتعريفاتها."
            : "ربط صحيح.";
        }
      } else {
        btn.classList.add("is-bad");
        var status = qs("#match-status");
        if (status) status.textContent = "الربط غير صحيح، حاولي مرة أخرى.";
        setTimeout(function () {
          btn.classList.remove("is-bad");
          if (matchState.term) matchState.term.classList.remove("is-on");
          matchState.term = null;
        }, 700);
      }
    });
  });

  /* ---------- door explore ---------- */
  var doorText = {
    khokha: {
      name: "باب بو خوخة",
      text: "باب كبير وفيه باب صغير قرب إحدى زواياه السفلية."
    },
    one: {
      name: "باب بوصفاقة",
      text: "باب بمصراع واحد."
    },
    two: {
      name: "باب بوصفاقتين",
      text: "باب بمصراعين."
    }
  };
  qsa(".door-hit").forEach(function (hit) {
    hit.addEventListener("click", function () {
      qsa(".door-hit").forEach(function (h) { h.classList.toggle("is-on", h === hit); });
      var rec = doorText[hit.getAttribute("data-door")];
      var box = qs("#door-panel");
      if (rec && box) box.innerHTML = "<b>" + rec.name + "</b>" + rec.text + " أما الباب الداخلي فلكل غرفة مطلة على حوشه، وهو أصغر وأبسط وأقل زخرفة من الباب الخارجي.";
    });
  });

  /* ---------- quiz ---------- */
  var questions = [
    {
      q: "ممّ يتكون المنزل الكويتي عادة كما ورد في الدرس؟",
      choices: [
        "الحوش أو الحوشين المحيطين به الغرف المتعددة، والدهليز الذي يؤدي إلى الباب الخارجي",
        "قاعة واحدة واسعة دون فناء داخلي",
        "طابق علوي مكشوف على الطريق فقط"
      ],
      a: 0,
      why: "المنزل الكويتي يتكون عادة من الحوش أو الحوشين المحيطين به الغرف المتعددة، والدهليز الذي يؤدي إلى الباب الخارجي ليضمن تلك الخصوصية."
    },
    {
      q: "ما وظيفة الديوانية؟",
      choices: [
        "مكان إعداد الطعام في زاوية بعيدة",
        "غرفة استقبال الضيوف وغالباً مخصصة للرجال، وتعكس قيم الضيافة والكرم",
        "كوة داخل الجدار توضع عليها أواني الزينة"
      ],
      a: 1,
      why: "الديوانية غرفة استقبال الضيوف وغالباً مخصصة للرجال، وتعكس قيم الضيافة والكرم، ومكانها قريب من المدخل."
    },
    {
      q: "الليوان سقف يظلل دور البيت ويبعد عنه حرارة الصيف ومياه الأمطار.",
      choices: ["صواب", "خطأ"],
      a: 0,
      why: "الليوان سقف يظلل دور البيت ويبعد عنه حرارة الصيف ومياه الأمطار، ويجعل واجهة دور البيت غير مكشوفة ويقيها شدة الحرارة."
    },
    {
      q: "ما الدهريز في البيت الكويتي القديم؟",
      choices: [
        "برج يقام فوق السطح لتوجيه الهواء",
        "ممر ضيق مسقوف يصل ما بين الباب الخارجي والحوش، وفي الأصل العربي الدهليز",
        "سرير للنوم من الخشب أو الحديد"
      ],
      a: 1,
      why: "الدهريز في الأصل العربي الدهليز، ممر ضيق مسقوف يصل ما بين الباب الخارجي والحوش، ويغطى في الغالب إلى الليوان."
    },
    {
      q: "أي العبارات تصف الباقدير كما ورد في الكتاب؟",
      choices: [
        "نافذة للتهوية وزيادة الإضاءة والتجميل تُسمّى أيضاً الدريشة",
        "جدار طيني يحيط بالسطح ويغطي قامة الإنسان",
        "برج كان يقام فوق أسطح بعض البيوت، وله فتحات واسعة لا تزيد على أربعة، ويوجّه الهواء البارد نحو الغرف الداخلية"
      ],
      a: 2,
      why: "الباقدير برج كان يقام فوق أسطح بعض البيوت، وله فتحات واسعة لا تزيد على أربعة، والباقدير يوجّه الهواء البارد نحو الغرف الداخلية."
    },
    {
      q: "النوافذ تكون عالية لتوفير الضوء دون الكشف على الفراغ.",
      choices: ["صواب", "خطأ"],
      a: 0,
      why: "النوافذ تكون عالية لتوفير الضوء دون الكشف على الفراغ، والإضاءة على الفتحات الداخلية المطلة على الحوش."
    },
    {
      q: "ما المسند؟",
      choices: [
        "حشية قطنية توضع عادة في الديوانيات وغيرها ليتخذها الجالس وراء ظهره وليرتكز عليها",
        "صندوق خشبي تزين واجهته وجانبيه زخارف ونقوش",
        "وعاء صغير مكشوف يُملأ بالزيت ويوضع فيه فتيل من القطن"
      ],
      a: 0,
      why: "المسند حشية قطنية توضع عادة في الديوانيات وغيرها ليتخذها الجالس وراء ظهره وليرتكز عليها."
    },
    {
      q: "ما الفنر؟",
      choices: [
        "مصباح معدني يحتوي على فتيل وزجاجة فقط",
        "فانوس يحمي بقضبان معدنية حديدية للتنقل الخارجي",
        "حلقة من الحديد أو النحاس ليطرق بها القادم باب البيت"
      ],
      a: 1,
      why: "الفنر فانوس يحمي بقضبان معدنية حديدية للتنقل الخارجي."
    },
    {
      q: "من أين يُجلب خشب الكندل (الجندل) كما ورد في الدرس؟",
      choices: [
        "من بر الصليبية وبر الدوحة",
        "من سواحل الكويت أو مناطق قريبة",
        "من سواحل شرق أفريقيا مثل كينيا وزنجبار"
      ],
      a: 2,
      why: "خشب الكندل أو الجندل من سواحل شرق أفريقيا مثل كينيا وزنجبار، ويُستخدم في تسقيف الغرف والأبواب والنوافذ والأعمدة."
    },
    {
      q: "كانت فتحات الباقدير تغلق في فصل الشتاء بأبواب خشبية أعدت لهذا الغرض.",
      choices: ["صواب", "خطأ"],
      a: 0,
      why: "وكانت هذه الفتحات تغلق في فصل الشتاء بأبواب خشبية أعدت لهذا الغرض."
    }
  ];

  var qi = 0;
  var answers = new Array(questions.length).fill(null);
  var quizMount = qs("#quiz-mount");

  function renderQuiz() {
    if (!quizMount) return;
    if (qi >= questions.length) {
      var score = answers.reduce(function (s, v, i) {
        return s + (v === questions[i].a ? 1 : 0);
      }, 0);
      quizMount.innerHTML = '<div class="score-box"><div class="num"><span class="ltr">' + score + " / " + questions.length + '</span></div><p>انتهى الاختبار القصير. راجعي الإجابات غير الصحيحة بالعودة إلى شرح الدرس.</p><div class="q-nav" style="justify-content:center"><button type="button" id="quiz-retry">إعادة الاختبار</button></div></div>';
      qs("#quiz-retry").addEventListener("click", function () {
        qi = 0;
        answers = new Array(questions.length).fill(null);
        renderQuiz();
      });
      return;
    }
    var item = questions[qi];
    var html = '<div class="q-meta">سؤال <span class="ltr">' + (qi + 1) + " / " + questions.length + "</span></div>";
    html += "<h3>" + item.q + "</h3><div class='choices'>";
    item.choices.forEach(function (c, i) {
      var cls = "choice";
      if (answers[qi] !== null) {
        if (i === item.a) cls += " is-ok";
        else if (i === answers[qi] && i !== item.a) cls += " is-bad";
      }
      html += '<button type="button" class="' + cls + '" data-i="' + i + '">' + c + "</button>";
    });
    html += "</div>";
    html += '<div class="q-feed" id="q-feed"></div>';
    html += '<div class="q-nav"><button type="button" id="q-prev"' + (qi === 0 ? " disabled" : "") + ">السابق</button>";
    html += '<button type="button" id="q-next">' + (qi === questions.length - 1 ? "عرض النتيجة" : "التالي") + "</button></div>";
    quizMount.innerHTML = html;
    if (answers[qi] !== null) {
      qs("#q-feed").textContent = (answers[qi] === item.a ? "إجابة صحيحة. " : "إجابة غير صحيحة. ") + item.why;
    }
    qsa(".choice", quizMount).forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (answers[qi] !== null) return;
        answers[qi] = parseInt(btn.getAttribute("data-i"), 10);
        renderQuiz();
      });
    });
    qs("#q-prev").addEventListener("click", function () { if (qi > 0) { qi -= 1; renderQuiz(); } });
    qs("#q-next").addEventListener("click", function () {
      if (answers[qi] === null) {
        var f = qs("#q-feed");
        if (f) f.textContent = "اختاري إجابة أولاً.";
        return;
      }
      qi += 1;
      renderQuiz();
    });
  }
  renderQuiz();

  var printBtn = qs("#print-ws");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });

  window.__heritageQA = {
    setWipe: function (i, p) {
      var el = qsa("[data-wipe]")[i];
      if (el) setWipe(el, p);
    },
    snapAll: function () {
      Object.keys(defs).forEach(function (id) { placeItem(id); });
    },
    placeIds: function (ids) {
      ids.forEach(function (id) { placeItem(id); });
    },
    resetSim: function () {
      var btn = qs("#sim-reset");
      if (btn) btn.click();
    },
    quizIndex: function (i) { qi = i; renderQuiz(); },
    quizAnswer: function (i) {
      answers[qi] = i;
      renderQuiz();
    },
    quizFinish: function () {
      answers = questions.map(function (q) { return q.a; });
      qi = questions.length;
      renderQuiz();
    }
  };
})();
