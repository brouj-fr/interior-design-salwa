(function () {
  "use strict";
  function qs(s, r) { return (r || document).querySelector(s); }
  function qsa(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var ART = "../assets/elements/art/";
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


  /* ---------- room hotspots ---------- */
  var spots = {
    color: ["الألوان", "الألوان الباردة مثل الأزرق، الأخضر، البنفسجي: تبعث على الهدوء والسكينة. ومن دورها خلق توازن بصري بين الجدران، الأثاث، والإضاءة."],
    vertical: ["الخطوط العمودية", "تعطي إحساساً بالارتفاع والرسوخ. تظهر في الأعمدة، النوافذ الطويلة، والستائر."],
    organic: ["الأشكال العضوية", "غير منتظمة – مستوحاة من الطبيعة. تضفي إحساساً بالراحة، النعومة، والعفوية."],
    decorative: ["الإضاءة التجميلية", "تُستخدم كعنصر جمالي بحد ذاتها، مثل الثريات أو المصابيح ذات التصميم الفني."],
    functional: ["الإضاءة الوظيفية", "تُستخدم لأداء مهام محددة مثل القراءة، الطبخ، أو العمل، وتشمل الأضواء الموجهة والمصابيح المكتبية."],
    natural: ["الإضاءة الطبيعية", "الضوء الذي يأتي من مصادر طبيعية، وبشكل رئيسي من ضوء الشمس والسماء، ويتم إدخاله إلى الفراغ الداخلي من خلال النوافذ."],
    texture: ["الملمس الحقيقي", "هو الملمس الذي يمكن الإحساس به فعلياً عند لمسه، مثل الخشب الخام، الحجر، القماش الخشن، أو المخمل."],
    material: ["الخامات الطبيعية", "الخشب الطبيعي: الأثاث، الأرضيات، الجدران — دافئ، طبيعي، متجدد."],
    pattern: ["النمط", "هو تكرار منتظم لعناصر مرئية مثل الأشكال، الألوان، أو الخطوط، ويُستخدم لإضفاء طابع موحد وجمالي على الفراغ."],
    negative: ["المساحة السلبية", "هي المساحات الفارغة التي تُترك حول الأثاث وتُستخدم للحركة أو لإعطاء راحة بصرية (مثل الممرات بين قطع الأثاث)."],
    visual: ["الملمس البصري", "هو الملمس الذي يُرى ولكن لا يُلمس، ويُستخدم عادة في الصور أو الأسطح المطبوعة."]
  };
  qsa(".pin").forEach(function (pin) {
    pin.addEventListener("click", function () {
      var rec = spots[pin.getAttribute("data-id")]; if (!rec) return;
      qsa(".pin").forEach(function (p) { p.classList.toggle("is-on", p === pin); });
      qs("#reveal-term").textContent = rec[0];
      qs("#reveal-def").textContent = rec[1];
      var h = qs("#reveal-hint"); if (h) h.hidden = true;
    });
  });

  /* ---------- build simulation ---------- */
  var STEPS = [
    { el: "المساحة", tag: "المساحة: توزيع الأثاث",
      brief: "وزّعي أثاث غرفة الجلوس بحيث تبقى الحركة سهلة داخل الفراغ.",
      opts: [
        { t: "أريكة وطاولة دائرية وكرسي، مع ممرات فارغة حولها", ok: true },
        { t: "ملء الغرفة بأكبر عدد من القطع حتى الجدران", why: "المساحة السلبية هي المساحات الفارغة التي تُترك حول الأثاث وتُستخدم للحركة أو لإعطاء راحة بصرية." },
        { t: "وضع الأثاث كله أمام النافذة", why: "من أهمية المساحة أنها تحقق الراحة وسهولة التنقل وتساعد في تنظيم الحركة بشكل وظيفي." }
      ],
      done: "المساحة الإيجابية يشغلها الأثاث، والمساحة السلبية تُترك للحركة والراحة البصرية." },
    { el: "الألوان", tag: "الألوان: هدوء وسكينة",
      brief: "تريد العميلة غرفة هادئة تبعث على السكينة.",
      opts: [
        { t: "ألوان دافئة: الأحمر والبرتقالي والأصفر", why: "الألوان الدافئة تخلق إحساساً بالحيوية والطاقة، لا بالهدوء." },
        { t: "ألوان باردة: أخضر هادئ وأزرق رمادي", ok: true },
        { t: "ألوان داكنة على جميع الجدران", why: "الألوان الداكنة تعزز الشعور بالدفء، أما الهدوء والسكينة فتبعث عليهما الألوان الباردة." }
      ],
      done: "الألوان الباردة مثل الأزرق، الأخضر، البنفسجي: تبعث على الهدوء والسكينة." },
    { el: "الخطوط", tag: "الخطوط: إحساس بالارتفاع",
      brief: "تريد العميلة أن تبدو الغرفة أعلى وأكثر رسوخاً.",
      opts: [
        { t: "خطوط أفقية في الأرفف والجدار", why: "الخطوط الأفقية تمثل الاستقرار والهدوء، ولا تعطي إحساساً بالارتفاع." },
        { t: "خطوط مائلة جريئة", why: "الخطوط المائلة توحي بالحيوية والديناميكية، وتظهر في السلالم أو التصميمات الجريئة." },
        { t: "خطوط عمودية: ألواح خشبية رأسية وستائر طويلة", ok: true }
      ],
      done: "الخطوط العمودية تعطي إحساساً بالارتفاع والرسوخ، وتظهر في النوافذ الطويلة والستائر." },
    { el: "الخامات والملمس", tag: "الخامات والملمس: دفء طبيعي",
      brief: "تريد العميلة إحساساً دافئاً وطبيعياً في الأرضية والأثاث.",
      opts: [
        { t: "خشب طبيعي وقماش كتان وحجر، مع غطاء صوفي ملموس", ok: true },
        { t: "بلاستيك لامع للأثاث والأرضية", why: "البلاستيك خفيف، مقاوم للماء، رخيص؛ أما الدفء الطبيعي فيأتي من الخشب الطبيعي: دافئ، طبيعي، متجدد." },
        { t: "معادن (ألومنيوم، ستانلس ستيل) في كل الأسطح", why: "المعادن عصرية، قوية، مقاومة، وتُستخدم في الإكسسوارات والمطابخ، ولا تحقق الإحساس الدافئ المطلوب." }
      ],
      done: "الخشب الطبيعي دافئ، طبيعي، متجدد. والملمس الحقيقي يمكن الإحساس به فعلياً عند لمسه." },
    { el: "الإضاءة", tag: "الإضاءة: قراءة وجمال",
      brief: "تحتاج العميلة إلى إضاءة للقراءة بجانب الكرسي، مع عنصر إضاءة جمالي.",
      opts: [
        { t: "الاكتفاء بالإضاءة الطبيعية من النافذة", why: "الإضاءة الطبيعية تأتي من ضوء الشمس والسماء، ولا تكفي لأداء مهمة القراءة مساءً." },
        { t: "مصباح أرضي للقراءة، وثريا بتصميم فني، وإضاءة مخفية في السقف", ok: true },
        { t: "ثريا كبيرة فقط في وسط السقف", why: "الثريا إضاءة تجميلية؛ أما القراءة فتحتاج إضاءة وظيفية تُستخدم لأداء مهام محددة." }
      ],
      done: "الإضاءة الوظيفية لأداء مهام محددة مثل القراءة، والإضاءة التجميلية عنصر جمالي بحد ذاتها." },
    { el: "النمط", tag: "النمط: إيقاع بصري",
      brief: "أضيفي إيقاعاً بصرياً وشخصية مميزة للغرفة.",
      opts: [
        { t: "زخارف عشوائية مختلفة على كل سطح دون تكرار", why: "النمط هو تكرار منتظم لعناصر مرئية، والزخارف العشوائية لا تُضفي طابعاً موحداً." },
        { t: "ترك جميع الأسطح سادة", why: "النمط يخلق إيقاعاً بصرياً يُوجّه العين داخل الفراغ ويُضفي شخصية مميزة." },
        { t: "نمط هندسي متكرر في السجادة والوسائد", ok: true }
      ],
      done: "النمط تكرار منتظم لعناصر مرئية، يخلق إيقاعاً بصرياً ويُضفي شخصية مميزة." }
  ];
  var stage = qs("#build-stage"), wrap = qs("#build-wrap"), base = qs("#build-base");
  var stepEl = qs("#build-steps"), briefEl = qs("#brief"), optsEl = qs("#opts"), feedEl = qs("#build-feed");
  var progEl = qs("#build-progress"), tagEl = qs("#stage-tag"), sweep = qs("#build-sweep"), appliedEl = qs("#applied");
  var cur = 0, layers = [];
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
      tagEl.textContent = "الغرفة بعد تطبيق العناصر";
      qs("#drop-hint").hidden = true;
      return;
    }
    wrap.classList.remove("is-complete");
    qs("#drop-hint").hidden = false;
    var s = STEPS[cur];
    briefEl.innerHTML = "<small>طلب العميلة · الخطوة " + (cur + 1) + "</small>" + s.brief;
    optsEl.innerHTML = s.opts.map(function (o, i) { return '<button type="button" class="opt" data-i="' + i + '"><b>البطاقة ' + ["أ", "ب", "ج"][i] + "</b>" + o.t + "</button>"; }).join("");
    qsa(".opt", optsEl).forEach(bindOpt);
  }
  function apply(i) {
    var s = STEPS[cur], o = s.opts[i];
    if (!o.ok) {
      var b = qs('.opt[data-i="' + i + '"]', optsEl);
      if (b) { b.classList.remove("is-bad"); void b.offsetWidth; b.classList.add("is-bad"); }
      bfeed(false, "ليست البطاقة المناسبة لطلب العميلة. " + o.why);
      return;
    }
    var img = document.createElement("img");
    img.className = "layer is-reveal"; img.alt = ""; img.src = ART + "stage-" + (cur + 1) + ".jpg";
    stage.insertBefore(img, sweep);
    layers.push(img);
    sweep.classList.remove("is-run"); void sweep.offsetWidth; sweep.classList.add("is-run");
    tagEl.textContent = s.tag;
    var sr = stage.getBoundingClientRect();
    if (sr.top < 0 || sr.bottom > window.innerHeight) stage.scrollIntoView({ block: "center", behavior: "smooth" });
    bfeed(true, "<b>" + s.el + "</b> — " + s.done);
    cur += 1;
    renderStep();
    if (cur >= STEPS.length) bfeed(true, "<b>اكتمل التصميم.</b> اجتمعت المساحة والألوان والخطوط والخامات والإضاءة والنمط في غرفة واحدة، فتحقق الجمال والوظيفة معاً.");
  }
  function overStage(x, y) { var r = stage.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }
  function bindOpt(el) {
    var i = +el.getAttribute("data-i"), down = false, moved = false, sx = 0, sy = 0, ghost = null;
    el.addEventListener("pointerdown", function (ev) {
      down = true; moved = false; sx = ev.clientX; sy = ev.clientY;
      try { el.setPointerCapture(ev.pointerId); } catch (e) {}
    });
    el.addEventListener("pointermove", function (ev) {
      if (!down) return;
      if (!moved && Math.abs(ev.clientX - sx) + Math.abs(ev.clientY - sy) > 10) {
        moved = true; ghost = el.cloneNode(true); ghost.classList.add("ghost"); document.body.appendChild(ghost);
      }
      if (ghost) { ghost.style.left = ev.clientX - 130 + "px"; ghost.style.top = ev.clientY - 30 + "px"; stage.classList.toggle("is-drop", overStage(ev.clientX, ev.clientY)); }
      if (moved) ev.preventDefault();
    });
    function end(ev) {
      if (!down) return; down = false;
      if (ghost && ghost.parentNode) ghost.parentNode.removeChild(ghost); ghost = null;
      stage.classList.remove("is-drop");
      if (!moved) { apply(i); return; }
      if (overStage(ev.clientX, ev.clientY)) apply(i);
      else bfeed(null, "أفلتي البطاقة فوق الغرفة لتطبيق العنصر.");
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
    tagEl.textContent = "الغرفة قبل التصميم";
    bfeed(null, "ابدئي بالخطوة الأولى: المساحة."); renderStep();
  });
  renderStep();

  /* ---------- classify ---------- */
  var CLS = [["الألوان", "aes"], ["الأثاث", "func"], ["الزخارف", "aes"], ["النوافذ", "func"], ["الإضاءة الزخرفية", "aes"], ["الأبواب", "func"], ["القطع الفنية", "aes"], ["الإضاءة العامة", "func"], ["المواد الطبيعية", "aes"], ["تخطيط الفراغات", "func"]];
  var pool = qs("#cls-pool"), clsSel = null, clsStat = qs("#cls-status");
  pool.innerHTML = CLS.map(function (c, i) { return '<button type="button" data-i="' + i + '">' + c[0] + "</button>"; }).join("");
  qsa("button", pool).forEach(function (b) {
    b.addEventListener("click", function () { clsSel = b; qsa("button", pool).forEach(function (x) { x.classList.toggle("is-on", x === b); }); clsStat.textContent = "اضغطي الآن على المجموعة المناسبة."; });
  });
  qsa(".cls-bin").forEach(function (bin) {
    bin.addEventListener("click", function () {
      if (!clsSel) { clsStat.textContent = "اختاري عنصراً أولاً."; return; }
      var c = CLS[+clsSel.getAttribute("data-i")];
      if (c[1] === bin.getAttribute("data-bin")) {
        qs(".got", bin).insertAdjacentHTML("beforeend", "<span>" + c[0] + "</span>");
        clsSel.hidden = true; clsSel.classList.remove("is-on"); clsSel = null;
        var left = qsa("button:not([hidden])", pool).length;
        clsStat.textContent = left ? "تصنيف صحيح، تابعي." : "أحسنتِ، اكتمل التصنيف كما ورد في الكتاب.";
      } else {
        var s = clsSel; s.classList.add("is-bad"); setTimeout(function () { s.classList.remove("is-bad"); }, 700);
        clsStat.textContent = c[1] === "aes" ? "«" + c[0] + "» من أمثلة العناصر الجمالية في المسكن." : "«" + c[0] + "» من أمثلة العناصر الوظيفية في المسكن.";
      }
    });
  });

  /* summary strip */
  var STRIP = [["crop-space", "المساحة", "إيجابية وسلبية"], ["crop-color", "الألوان", "دافئة · باردة · محايدة"], ["crop-vertical", "الخطوط", "توجّه العين وتنظّم الفراغ"], ["crop-organic", "الأشكال", "هندسية وعضوية"], ["crop-actual", "الملمس", "حقيقي وبصري"], ["crop-materials", "الخامات", "طبيعية وصناعية"], ["crop-light", "الإضاءة", "وظيفية · تجميلية · طبيعية"], ["crop-space", "مسارات الحركة", "رئيسية وثانوية"], ["crop-pattern", "النمط", "تكرار منتظم"], ["crop-cushion", "الجمالي والوظيفي", "الجمال والوظيفة معاً"]];
  var strip = qs("#el-strip");
  STRIP.forEach(function (s, i) {
    var src = i === 7 ? "../assets/elements/book/circ-plans-a.jpg" : ART + s[0] + ".jpg";
    strip.insertAdjacentHTML("beforeend", '<figure><img src="' + src + '" alt=""><figcaption><b>' + s[1] + "</b>" + s[2] + "</figcaption></figure>");
  });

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
    { q: "المساحات الفارغة التي تُترك حول الأثاث وتُستخدم للحركة أو لإعطاء راحة بصرية هي:", c: ["المساحة الإيجابية", "المساحة السلبية", "مسارات الحركة الرئيسية"], a: 1, w: "المساحة السلبية: هي المساحات الفارغة التي تُترك حول الأثاث وتُستخدم للحركة أو لإعطاء راحة بصرية (مثل الممرات بين قطع الأثاث)." },
    { q: "الألوان الباردة مثل الأزرق والأخضر والبنفسجي:", c: ["تخلق إحساساً بالحيوية والطاقة", "تُستخدم كخلفية هادئة فقط", "تبعث على الهدوء والسكينة"], a: 2, w: "الألوان الباردة مثل الأزرق، الأخضر، البنفسجي: تبعث على الهدوء والسكينة." },
    { q: "الألوان الفاتحة تجعل الغرفة تبدو أكبر.", c: ["صواب", "خطأ"], a: 0, w: "من دور الألوان: الألوان الفاتحة تجعل الغرفة تبدو أكبر، والألوان الداكنة تعزز الشعور بالدفء." },
    { q: "الخطوط التي تعطي إحساساً بالارتفاع والرسوخ وتظهر في الأعمدة والنوافذ الطويلة والستائر هي:", c: ["الخطوط الأفقية", "الخطوط العمودية", "الخطوط المنحنية"], a: 1, w: "الخطوط العمودية: تعطي إحساساً بالارتفاع والرسوخ، تظهر في الأعمدة، النوافذ الطويلة، والستائر." },
    { q: "الأشكال غير المنتظمة المستوحاة من الطبيعة هي:", c: ["الأشكال العضوية", "الأشكال الهندسية", "الأنماط التجريدية"], a: 0, w: "الأشكال العضوية: غير منتظمة – مستوحاة من الطبيعة، تضفي إحساساً بالراحة، النعومة، والعفوية." },
    { q: "الملمس الذي يُرى ولكن لا يُلمس، ويُستخدم عادة في الصور أو الأسطح المطبوعة هو:", c: ["الملمس الحقيقي", "الخامة الطبيعية", "الملمس البصري"], a: 2, w: "الملمس البصري: هو الملمس الذي يُرى ولكن لا يُلمس، ويُستخدم عادة في الصور أو الأسطح المطبوعة." },
    { q: "الخشب الصناعي (MDF، HDF) من المواد:", c: ["الطبيعية", "الصناعية", "الطينية"], a: 1, w: "من المواد الصناعية: الخشب الصناعي (MDF، HDF، خشب رقائقي) ويُستخدم في الأثاث والمطابخ، اقتصادي وسهل التصنيع." },
    { q: "الإضاءة التي تُستخدم لأداء مهام محددة مثل القراءة أو الطبخ أو العمل هي:", c: ["الإضاءة الوظيفية", "الإضاءة التجميلية", "الإضاءة الطبيعية"], a: 0, w: "الإضاءة الوظيفية: تُستخدم لأداء مهام محددة مثل القراءة، الطبخ، أو العمل، وتشمل الأضواء الموجهة والمصابيح المكتبية." },
    { q: "الفراغات بين الأثاث في الغرفة الواحدة تُعد مسارات حركة رئيسية.", c: ["صواب", "خطأ"], a: 1, w: "المسارات الرئيسية مثل الممرات بين الغرف أو المدخل، أما الثانوية فمثل الفراغات بين الأثاث في الغرفة الواحدة." },
    { q: "التكرار المنتظم لعناصر مرئية مثل الأشكال أو الألوان أو الخطوط هو:", c: ["الملمس", "المساحة", "النمط"], a: 2, w: "النمط: هو تكرار منتظم لعناصر مرئية مثل الأشكال، الألوان، أو الخطوط، ويُستخدم لإضفاء طابع موحد وجمالي على الفراغ." }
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


  window.__elementsQA = {
    setWipe: function (i, p) { var el = qsa("[data-wipe]")[i]; if (el) setWipe(el, p); },
    apply: function (i) { apply(i); },
    solveTo: function (n) { while (cur < n && cur < STEPS.length) { var k = 0; STEPS[cur].opts.forEach(function (o, j) { if (o.ok) k = j; }); apply(k); } },
    reset: function () { qs("#build-reset").click(); },
    quizAnswer: function (i) { ans[qi] = i; render(); },
    quizFinish: function () { ans = Q.map(function (q) { return q.a; }); qi = Q.length; render(); }
  };
})();
