/* محرّك الحركة — لا مكتبات. كل شيء يُدار من motion.config.js و content.js */
(function () {
  "use strict";
  var M = window.MOTION || {};
  var C = window.CONTENT || { sections: [] };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);
  var off = params.get("motion") === "off";
  var isMobile = window.matchMedia("(max-width: 700px)").matches;
  function on(cfg) { return !off && M.enabled !== false && !(M.respectReducedMotion && reduced) && cfg !== false; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function deferArt() {
    var scenes = $$(".scene");
    function load(sc) {
      sc.classList.add("is-near");
      $$("img[data-src]", sc).forEach(function (im) { im.src = im.getAttribute("data-src"); im.removeAttribute("data-src"); });
    }
    if (!("IntersectionObserver" in window)) { scenes.forEach(load); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px" });
    scenes.forEach(function (s) { io.observe(s); });
  }

  /* الصور لا تُطلب قبل أن تُفتح الستارة: تغطية الافتتاح تأخذ النطاق أولًا */
  function gateArt() {
    if (document.documentElement.classList.contains("is-open")) { deferArt(); return; }
    var mo = new MutationObserver(function () {
      if (document.documentElement.classList.contains("is-open")) { mo.disconnect(); deferArt(); }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }

  /* ---------------- 1. build the scenes from content ---------------- */
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt) n.textContent = txt;
    return n;
  }
  function build() {
    var root = $("#scenes"), dots = $("#dots");
    if (!root) return;
    var W = C.wording || {}, NM = C.names || {}, DT = C.date || {};

    /* خانة صورة: تحمل PNG بمجرد وضع مساره في content.js */
    function art(a, extra) {
      if (!a) return el("span");
      var box = el("div", "artslot artslot--" + (a.kind || "slot") + (extra ? " " + extra : ""));
      box.setAttribute("data-art", a.kind || "slot");
      if (a.ratio) box.style.aspectRatio = a.ratio;
      if (a.src) {
        var im = el("img", "artslot__img");
        im.alt = ""; im.decoding = "async";
        /* الغلاف والمنزل فقط في البداية؛ الباقي عند الاقتراب */
        if (a.kind === "manor") { im.src = a.src; im.fetchPriority = "high"; }
        else im.setAttribute("data-src", a.src);
        im.style.objectFit = a.fit || "cover";
        box.appendChild(im);
      } else {
        box.appendChild(el("span", "artslot__label", a.label || a.kind || "art"));
        if (a.kind === "bird") box.appendChild(bird());
      }
      return box;
    }
    function slot(name, label) {
      var d = el("div", "art-slot art-slot--" + name);
      d.setAttribute("data-art", name);
      d.appendChild(el("span", null, label || name));
      return d;
    }
    function names(cls) {
      var p = el("p", "nameplate " + (cls || ""));
      p.appendChild(document.createTextNode((NM.first || "").toUpperCase()));
      var em = el("em", "amp"); em.textContent = NM.joiner || "&";
      p.appendChild(em);
      p.appendChild(document.createTextNode((NM.second || "").toUpperCase()));
      return p;
    }
    function dateLine(cls) {
      if (DT.display) return el("p", "value value--date " + (cls || ""), DT.display);
      var ph = el("div", "ph ph--date"); ph.setAttribute("aria-label", "التاريخ");
      return ph;
    }
    function sun() {
      var s = el("div", "sun"); s.setAttribute("aria-hidden", "true");
      s.appendChild(el("span", "sun__halo"));
      s.appendChild(el("span", "sun__disc"));
      return s;
    }
    function bird() {
      var b = el("div", "bird"); b.setAttribute("aria-hidden", "true");
      b.innerHTML = '<svg viewBox="0 0 64 48" width="64" height="48" fill="none" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">' +
        '<g class="bird__body">' +
          '<path d="M10 41c1-7 6-12 13-13 3-6 9-9 14-6 3 2 3 6 1 8 3 2 3 6 0 8-5 3-13 4-19 3"/>' +
          '<path d="M10 41h44"/><path d="M20 30l-6-5"/><path d="M23 34l-5 4"/>' +
        '</g>' +
        '<g class="bird__head">' +
          '<path d="M36 21l6-3"/>' +
          '<circle class="bird__eye" cx="41" cy="18" r="1.15" fill="currentColor" stroke="none"/>' +
        '</g></svg>';
      return b;
    }
    function heart() {
      var h = el("span", "heart");
      h.setAttribute("aria-hidden", "true");
      h.innerHTML = '<svg viewBox="0 0 24 22" width="13" height="12">' +
        '<path d="M12 20.6C12 20.6 1.7 14.2 1.7 7.7 1.7 4.6 4.1 2.3 7.1 2.3c2 0 3.7 1.1 4.9 3 1.2-1.9 2.9-3 4.9-3 3 0 5.4 2.3 5.4 5.4 0 6.5-10.3 12.9-10.3 12.9Z" fill="#d9a3a4" stroke="#a06a6c" stroke-width=".9"/>' +
        '<path d="M12 4.7v13.2" stroke="#8f5c60" stroke-width=".7" stroke-dasharray="1.7 1.9" opacity=".45"/>' +
        '<path d="M7.4 5.7c-1.4.5-2.2 1.6-2.4 3" stroke="#f6d2d0" stroke-width="1" opacity=".85" fill="none" stroke-linecap="round"/>' +
        '</svg>';
      return h;
    }
    function pearls(cls) { var p = el("div", "pearls pearls--row pearls--fade " + (cls || "")); p.setAttribute("aria-hidden", "true"); return p; }

  function labelled(label, field) {
    var w = el("label", "rsvp__field");
    w.appendChild(el("span", "rsvp__label", label));
    w.appendChild(field);
    return w;
  }
  function option(v, text, checked) {
    var w = el("label", "rsvp__opt");
    var i = document.createElement("input"); i.type = "radio"; i.name = "attend"; i.value = v; i.checked = !!checked;
    w.appendChild(i); w.appendChild(el("span", "", text));
    return w;
  }

    (C.sections || []).forEach(function (s, i) {
      var sec = el("section", "scene scene--" + (s.type || "plain"));
      sec.id = s.id || "scene-" + (i + 1);
      sec.dataset.scene = String(i);
      var inner = el("div", "scene__inner");

      if (s.type === "hero") {
        sec.classList.add("scene--wide");
        var stage = el("div", "hero-stage");

        /* الأسماء كبيرة في وسط الفرجة، والتاريخ سطر صغير تحتها */
        var nmBox = el("div", "hero-names");
        var nslot = el("div", "names-panel");
        nslot.setAttribute("data-art", "names-panel");
        if (s.panel) {
          var pim = document.createElement("img");
          pim.setAttribute("data-src", s.panel);
          pim.alt = ((NM.first || "") + " " + (NM.joiner || "&") + " " + (NM.second || "")).trim();
          pim.width = 680; pim.height = 703; pim.decoding = "async";
          nslot.appendChild(pim);
        } else {
          nslot.appendChild(names("names-panel__type"));
        }
        nmBox.appendChild(nslot);
        nmBox.appendChild(dateLine("hero-date"));
        stage.appendChild(nmBox);

        /* البيت كبير: سقفه تحت حاشية الستارة مباشرة، وينزل إلى إطار اللؤلؤ */
        if (s.art) {
          var hbox = el("div", "hero-house");
          var hslot = art(s.art);
          hbox.appendChild(hslot);
          /* ماء النافورة: حلقات على سطح الحوض ونبض خفيف في النافورة، فوق الصورة نفسها */
          var wtr = el("div", "hero-water");
          wtr.setAttribute("aria-hidden", "true");
          wtr.innerHTML = '<span class="hw hw--jet"></span><span class="hw hw--ring hw--r1"></span><span class="hw hw--ring hw--r2"></span><span class="hw hw--ring hw--r3"></span>';
          hslot.appendChild(wtr);
          stage.appendChild(hbox);
        }

        /* الستارة: حالتان، المغلقة تنزلق وتتلاشى والمفتوحة تستقر عند الحافتين */
        var cw = el("div", "hero-curtain");
        cw.setAttribute("aria-hidden", "true");
        cw.innerHTML =
          '<div class="hc hc--closed">' +
            '<div class="hc__p hc__p--l"><span class="hc__hem"></span><span class="hc__seam"></span></div>' +
            '<div class="hc__p hc__p--r"><span class="hc__hem"></span><span class="hc__seam"></span></div>' +
          '</div>' +
          '<div class="hc hc--open">' +
            '<div class="hc__p hc__p--l"></div>' +
            '<div class="hc__p hc__p--r"></div>' +
          '</div>' +
          '<svg class="hc__trim" viewBox="0 0 390 440" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M164,0 C162,18 159,38 153,60 C147,85 139,111 129,138 C119,167 108,197 96,227 C84,258 72,289 60,321 C47,351 35,382 24,411" fill="none" stroke="#f7efdf" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M164,0 C162,18 159,38 153,60 C147,85 139,111 129,138 C119,167 108,197 96,227 C84,258 72,289 60,321 C47,351 35,382 24,411" fill="none" stroke="#d3c6ab" stroke-width="9" stroke-dasharray="0.1 9" stroke-linecap="round"/>' +
          '<path d="M226,0 C228,18 231,38 237,60 C243,85 251,111 261,138 C271,167 282,197 294,227 C306,258 318,289 330,321 C343,351 355,382 366,411" fill="none" stroke="#f7efdf" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M226,0 C228,18 231,38 237,60 C243,85 251,111 261,138 C271,167 282,197 294,227 C306,258 318,289 330,321 C343,351 355,382 366,411" fill="none" stroke="#d3c6ab" stroke-width="9" stroke-dasharray="0.1 9" stroke-linecap="round"/>' +
          '</svg>';
        stage.appendChild(cw);

        /* الفالانس: سواج عميق ثابت */
        var hv = el("div", "hero-valance");
        hv.setAttribute("aria-hidden", "true");
        stage.appendChild(hv);

        sec.appendChild(stage);
      }

      if (s.type === "rsvp") {
        var R = C.rsvp || {};
        inner.appendChild(el("h2", "title", R.title || ""));
        var f = el("form", "rsvp");
        var fName = el("input", "rsvp__input"); fName.type = "text"; fName.name = "name"; fName.required = true;
        fName.autocomplete = "name";
        f.appendChild(labelled("الاسم", fName));
        var row = el("div", "rsvp__row");
        row.appendChild(option("yes", "سأحضر بكل سرور", true));
        row.appendChild(option("no", "أعتذر عن الحضور", false));
        f.appendChild(labelled("حالة الحضور", row));
        var note = el("textarea", "rsvp__input rsvp__note"); note.name = "note"; note.rows = 3;
        f.appendChild(labelled("كلمة للعروسين", note));
        var btn = el("button", "rsvp__btn", "إرسال التأكيد"); btn.type = "submit";
        f.appendChild(btn);
        var done = el("p", "rsvp__done", "وصلتنا — شكرًا لكم.");
        f.addEventListener("submit", function (ev) {
          ev.preventDefault();
          if (!fName.value.trim()) { fName.focus(); return; }
          var yes = f.querySelector('input[name="attend"]:checked').value === "yes";
          var lines = [
            "الاسم: " + fName.value.trim(),
            "الحضور: " + (yes ? "سأحضر بكل سرور" : "أعتذر عن الحضور")
          ];
          if (note.value.trim()) lines.push("رسالة للعروسين: " + note.value.trim());
          var msg = lines.join("\n");
          window.open("https://wa.me/" + (R.waNumber || "") + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
          f.classList.add("is-sent"); done.hidden = false;
        });
        done.hidden = true;
        inner.appendChild(f); inner.appendChild(done);
        sec.appendChild(inner); sec.appendChild(pearls("scene__band"));
      }

      if (s.type === "welcome") {
        if (s.art && s.art.top) sec.appendChild(art(s.art.top, "scene__top"));
        if (s.art && s.art.left) sec.appendChild(art(s.art.left, "is-left"));
        if (s.art && s.art.right) sec.appendChild(art(s.art.right, "is-right"));
        if (s.kicker) inner.appendChild(el("p", "label", s.kicker));
        if (s.title) inner.appendChild(el("h2", "title", s.title));
        (s.block || []).forEach(function (b) {
          if (b.kind === "names") { inner.appendChild(names("nameplate--sm wline wline--names")); return; }
          var ln = el("p", "wline wline--" + (b.kind || "body"), b.t || "");
          if (b.heart) ln.appendChild(heart());
          inner.appendChild(ln);
        });
        (s.lines || []).forEach(function (t) { inner.appendChild(el("p", "line-soft", t)); });
        sec.appendChild(inner);
        if (s.art && s.art.bottom) {
          if (s.art.bottom.kind === "swans") {
            /* البجعان: يبدآن متباعدين ثم يقتربان عند دخول القسم إلى الشاشة */
            var sw = el("div", "swans swans--armed");
            var sl = el("div", "swans__h swans__h--l"); sl.setAttribute("aria-hidden", "true");
            var sr = el("div", "swans__h swans__h--r"); sr.setAttribute("aria-hidden", "true");
            sw.appendChild(sl); sw.appendChild(sr);
            sec.appendChild(sw);
            if ("IntersectionObserver" in window) {
              var sio = new IntersectionObserver(function (ents) {
                for (var i = 0; i < ents.length; i++) {
                  if (ents[i].isIntersecting) { sw.classList.remove("swans--armed"); sio.disconnect(); }
                }
              }, { threshold: 0.4, rootMargin: "0px 0px -8% 0px" });
              sio.observe(sw);
            } else { sw.classList.remove("swans--armed"); }
          } else {
            sec.appendChild(art(s.art.bottom, "scene__bottom"));
          }
        }
        sec.appendChild(pearls("scene__band"));
      }

      if (s.type === "countdown") {
        if (s.art && s.art.top) sec.appendChild(art(s.art.top, "scene__top"));
        if (s.art && s.art.motif) inner.appendChild(art(s.art.motif, "artslot--motif"));
        var band = el("div", "cd-band"); band.setAttribute("aria-hidden", "true");
        sec.appendChild(band);
        var gar = el("div", "cd-garland"); gar.setAttribute("aria-hidden", "true");
        var NS = "http://www.w3.org/2000/svg";
        var sw = document.createElementNS(NS, "svg");
        sw.setAttribute("viewBox", "0 0 300 62"); sw.setAttribute("class", "cd-swag");
        [[4, 148], [152, 296]].forEach(function (seg) {
          for (var i = 0; i <= 11; i++) {
            var t = i / 11, cx = seg[0] + (seg[1] - seg[0]) * t, cy = 8 + Math.sin(Math.PI * t) * 34;
            var cir = document.createElementNS(NS, "circle");
            cir.setAttribute("cx", cx.toFixed(1)); cir.setAttribute("cy", cy.toFixed(1));
            cir.setAttribute("r", i % 3 === 0 ? 3 : 2.4);
            cir.setAttribute("fill", "#fffdf7"); cir.setAttribute("stroke", "#cfc2a6"); cir.setAttribute("stroke-width", "0.9");
            sw.appendChild(cir);
          }
        });
        gar.appendChild(sw);
        sec.appendChild(gar);
        if (s.kicker) inner.appendChild(el("p", "label", s.kicker));
        if (s.title) inner.appendChild(el("h2", "title", s.title));
        var cd = el("div", "count"), cells = {};
        ["days", "hours", "minutes", "seconds"].forEach(function (k) {
          var c = el("div", "count__cell");
          var n = el("span", "count__num", "—");
          cells[k] = n;
          c.appendChild(n);
          c.appendChild(el("span", "label", (s.labels || {})[k] || k));
          cd.appendChild(c);
        });
        inner.appendChild(cd);
        if (s.calendar) {
          var DTk = C.date || {}, CALk = C.calendar || {};
          var kcard = el("div", "cal");
          kcard.appendChild(el("p", "cal__month", DTk.month || ""));
          kcard.appendChild(el("div", "gold-rule gold-rule--tick"));
          var kg = el("div", "cal__grid");
          (CALk.weekdays || []).forEach(function (w) { kg.appendChild(el("span", "cal__dow", w)); });
          var kiso = (DTk.iso || "").split("-").map(Number);
          if (kiso.length === 3 && kiso[0]) {
            var ky = kiso[0], km = kiso[1];
            var klead = (new Date(Date.UTC(ky, km - 1, 1)).getUTCDay() + 1) % 7;
            var ktot = new Date(Date.UTC(ky, km, 0)).getUTCDate();
            for (var kb = 0; kb < klead; kb++) kg.appendChild(el("span", "cal__day is-blank", ""));
            for (var kd = 1; kd <= ktot; kd++) {
              var kday = el("span", "cal__day", "");
              kday.appendChild(el("span", "cal__num", String(kd)));
              if (kd === (DTk.day || 0)) kday.classList.add("is-on");
              kg.appendChild(kday);
            }
          }
          kcard.appendChild(kg);
          inner.appendChild(kcard);
        }
        sec.appendChild(inner);
        startCountdown(cells);
      }

      if (s.type === "invitation") {
        inner.appendChild(art((s.art && s.art.bird) || { kind: "bird" }, "artslot--motif artslot--bird"));
        var disp = el("h2", "display", W[s.display] || "");
        inner.appendChild(disp);
        inner.appendChild(el("div", "gold-rule gold-rule--tick"));
        if (W[s.verse]) inner.appendChild(el("p", "verse", W[s.verse]));
        var panel = el("div", "invite-foot");
        panel.appendChild(names("nameplate--sm"));
        panel.appendChild(dateLine());
        inner.appendChild(panel);
        sec.appendChild(inner);
      }

      if (s.type === "ceremony") {
        var pnl = el("div", "panel lace stitch stitch--rose");
        ["tl", "tr", "bl", "br"].forEach(function (k) {
          var sp = art((s.art && s.art.corner) || { kind: "corner" }, "panel__corner panel__corner--" + k);
          sp.setAttribute("aria-hidden", "true");
          pnl.appendChild(sp);
        });
        if (s.kicker) pnl.appendChild(el("p", "label", s.kicker));
        if (s.title) pnl.appendChild(el("h2", "title", s.title));
        var rows = el("div", "rows");
        if (s.date) rows.appendChild(dateLine("rows__date"));
        (s.rows || []).forEach(function (r) {
          var row = el("div", "rows__row");
          if (r.label) row.appendChild(el("span", "label", r.label));
          if (r.value) row.appendChild(el("span", "value", r.value));
          else { var ph = el("div", "ph ph--line"); row.appendChild(ph); }
          rows.appendChild(row);
        });
        if (rows.childNodes.length) pnl.appendChild(rows);
        (s.closing || []).forEach(function (k, j) {
          if (!W[k]) return;
          pnl.appendChild(el("p", j === 0 ? "closing" : "blessing", W[k]));
        });
        if (W[s.foot]) pnl.appendChild(el("p", "foot", W[s.foot]));
        inner.appendChild(pnl);
        sec.appendChild(inner);
      }

      /* ---------- التقويم: بطاقة الشهر واليوم المحاط ---------- */
      if (s.type === "calendar") {
        var DTc = C.date || {}, CAL = C.calendar || {};
        var card = el("div", "cal panel");
        card.appendChild(el("p", "cal__month", DTc.month || ""));
        card.appendChild(el("div", "gold-rule gold-rule--tick"));
        var grid = el("div", "cal__grid");
        (CAL.weekdays || []).forEach(function (w) { grid.appendChild(el("span", "cal__dow", w)); });
        var iso = (DTc.iso || "").split("-").map(Number);
        if (iso.length === 3 && iso[0]) {
          var y = iso[0], m = iso[1];
          var lead = (new Date(Date.UTC(y, m - 1, 1)).getUTCDay() + 1) % 7;
          var total = new Date(Date.UTC(y, m, 0)).getUTCDate();
          for (var b = 0; b < lead; b++) grid.appendChild(el("span", "cal__day is-blank", ""));
          for (var d = 1; d <= total; d++) {
            var day = el("span", "cal__day", String(d));
            if (d === (DTc.day || 0)) day.classList.add("is-on");
            grid.appendChild(day);
          }
        }
        card.appendChild(grid);
        inner.appendChild(card);
        sec.appendChild(inner); sec.appendChild(pearls("scene__band"));
      }

      /* ---------- حكايتنا: بطاقة تنقلب — وجهها الأول الورد، ووجهها الثاني صورتهم ---------- */
      if (s.type === "attendance") {
        var AT = C.attendance || {};
        if (AT.title) inner.appendChild(el("h2", "title", AT.title));
        var ARCH_SVG =
          '<svg viewBox="0 0 340 460" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M26 456V196C26 104 84 30 170 30s144 74 144 166v260" fill="none" stroke="#f7efdf" stroke-width="13" stroke-linecap="round"/>' +
          '<path d="M26 456V196C26 104 84 30 170 30s144 74 144 166v260" fill="none" stroke="#cbbda0" stroke-width="11" stroke-dasharray="0.1 10" stroke-linecap="round"/>' +
          '<path d="M38 456V198C38 110 92 42 170 42s132 68 132 156v258" fill="none" stroke="#e6dcc4" stroke-width="1.4"/>' +
          '</svg>';
        function archFace() {
          var a = el("div", "wreath__arch");
          a.setAttribute("aria-hidden", "true");
          a.innerHTML = ARCH_SVG;
          return a;
        }
        var wr = el("div", "wreath");
        var flip = el("button", "flip");
        flip.type = "button";
        flip.setAttribute("aria-pressed", "false");
        flip.setAttribute("aria-label", "اقلبوا البطاقة لرؤية صورتنا");
        var fi = el("div", "flip__inner");
        var fRose = el("div", "flip__face flip__face--f");
        var roses = el("div", "flip__roses");
        if (AT.label) roses.appendChild(el("p", "flip__label", AT.label));
        var single = document.createElement("img");
        single.className = "flip__single"; single.src = "rose.webp";
        single.alt = ""; single.decoding = "async";
        roses.appendChild(single);
        fRose.appendChild(roses); fRose.appendChild(archFace());
        var fPhoto = el("div", "flip__face flip__face--b");
        if (AT.photo) {
          var ph = el("div", "wreath__photo");
          var pim = document.createElement("img");
          pim.src = AT.photo; pim.alt = ""; pim.decoding = "async";
          ph.appendChild(pim);
          fPhoto.appendChild(ph);
        }
        fPhoto.appendChild(archFace());
        fi.appendChild(fRose); fi.appendChild(fPhoto);
        flip.appendChild(fi);
        wr.appendChild(flip);
        var crown = el("div", "wreath__crown");
        crown.setAttribute("aria-hidden", "true");
        crown.style.backgroundImage = 'url("wisteria390.webp")';
        wr.appendChild(crown);
        var wtxt = el("div", "wreath__txt");
        (AT.lines || []).forEach(function (t) { wtxt.appendChild(el("p", "wreath__line", t)); });
        inner.appendChild(wtxt);
        inner.appendChild(wr);
        /* طيور مطرّزة تعبر الفراغ حول القوس — خلف النص تمامًا */
        var birds = el("div", "birds");
        birds.setAttribute("aria-hidden", "true");
        [[1, 44, "1%", "4%", "D", "24s", "-6s", "3.1s", ""],
         [2, 28, "86%", "6%", "E", "31s", "-17s", "3.8s", "r"],
         [3, 22, "87%", "31%", "D", "19s", "-9s", "2.7s", ""],
         [4, 30, "2%", "42%", "E", "36s", "-28s", "4.2s", "r"],
         [5, 20, "89%", "56%", "D", "27s", "-13s", "3.4s", ""]
        ].forEach(function (b) {
          var d = el("div", "bird bird--" + b[0] + " bird--p" + b[4] + (b[8] ? " bird--r" : ""));
          d.style.width = b[1] + "px";
          d.style.left = b[2]; d.style.top = b[3];
          d.style.animationName = "cross" + b[4];
          d.style.animationDuration = b[5]; d.style.animationDelay = b[6];
          var fl = el("div", "bird__flap");
          fl.style.animationName = "beat";
          fl.style.animationDuration = b[7];
          fl.style.animationDelay = b[6];
          var im = document.createElement("img");
          im.src = "bird-embroidered.webp"; im.alt = ""; im.decoding = "async";
          fl.appendChild(im); d.appendChild(fl); birds.appendChild(d);
        });
        sec.appendChild(birds);
        var hint = el("p", "flip__hint", "اقلبوا البطاقة");
        hint.hidden = true;
        inner.appendChild(hint);
        (function (card, hintEl) {
          var sx = 0, sy = 0, moved = false;
          function turn() {
            var on = card.classList.toggle("is-turned");
            card.setAttribute("aria-pressed", on ? "true" : "false");
          }
          card.classList.add("is-live");
          hintEl.hidden = false;
          card.addEventListener("click", function (e) { e.preventDefault(); turn(); });
          card.addEventListener("touchstart", function (e) {
            var t = e.changedTouches[0]; sx = t.clientX; sy = t.clientY; moved = false;
          }, { passive: true });
          card.addEventListener("touchmove", function (e) {
            var t = e.changedTouches[0];
            if (Math.abs(t.clientX - sx) > 12) moved = true;
          }, { passive: true });
          card.addEventListener("touchend", function (e) {
            var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
            if (moved && Math.abs(dx) > 28 && Math.abs(dx) > Math.abs(dy) * 1.4) turn();
          }, { passive: true });
        })(flip, hint);
        sec.appendChild(inner); sec.appendChild(pearls("scene__band"));
      }

      /* ---------- ألبوم الصور: قوس وسهمان ---------- */
      if (s.type === "gallery") {
        var G = C.gallery || {}, photos = G.photos || [];
        if (G.title) inner.appendChild(el("h2", "title", G.title));
        inner.appendChild(el("div", "gold-rule gold-rule--tick"));
        var wrapG = el("div", "arch");
        var prev = el("button", "arch__arrow arch__arrow--prev"); prev.type = "button";
        prev.setAttribute("aria-label", "السابق"); prev.innerHTML = "&#8249;";
        var next = el("button", "arch__arrow arch__arrow--next"); next.type = "button";
        next.setAttribute("aria-label", "التالي"); next.innerHTML = "&#8250;";
        var stage = el("div", "arch__stage");
        if (photos.length) {
          var gimg = el("img", "arch__img");
          gimg.alt = ""; gimg.decoding = "async"; gimg.src = photos[0];
          stage.appendChild(gimg);
        } else {
          stage.classList.add("is-empty");
        }
        wrapG.appendChild(stage);
        wrapG.appendChild(prev); wrapG.appendChild(next);
        inner.appendChild(wrapG);
        var dotsG = el("div", "arch__dots");
        var n = Math.max(photos.length, 3);
        for (var q = 0; q < n; q++) dotsG.appendChild(el("span", "arch__dot" + (q === 0 ? " is-on" : "")));
        inner.appendChild(dotsG);
        if (!photos.length) { prev.disabled = true; next.disabled = true; }
        sec.appendChild(inner); sec.appendChild(pearls("scene__band"));
      }

      /* ---------- شكراً لكم ---------- */
      if (s.type === "thanks") {
        var TH = C.thanks || {};
        var tp = el("div", "thanks panel");
        var bw = el("span", "thanks__bow");
        bw.setAttribute("aria-hidden", "true");
        bw.innerHTML = '<svg viewBox="0 0 96 44" width="96" height="44" xmlns="http://www.w3.org/2000/svg">' +
          '<path d="M48 16C40 6 24 2 14 6c-9 4-9 18 2 22 10 3 24-2 32-12Z" fill="#fbf4e6" stroke="#dcc9a4" stroke-width="1.4"/>' +
          '<path d="M48 16C56 6 72 2 82 6c9 4 9 18-2 22-10 3-24-2-32-12Z" fill="#fbf4e6" stroke="#dcc9a4" stroke-width="1.4"/>' +
          '<path d="M42 18 30 40M54 18l12 22" stroke="#dcc9a4" stroke-width="1.4" stroke-linecap="round"/>' +
          '<ellipse cx="48" cy="16" rx="7" ry="6" fill="#f3e8d2" stroke="#dcc9a4" stroke-width="1.4"/>' +
          '</svg>';
        tp.appendChild(bw);
        tp.appendChild(el("h2", "thanks__title", TH.title || ""));
        tp.appendChild(el("div", "gold-rule gold-rule--tick"));
        (TH.lines || []).forEach(function (t) { tp.appendChild(el("p", "thanks__line", t)); });
        tp.appendChild(names("nameplate--sm thanks__names"));
        tp.appendChild(el("p", "thanks__date", TH.date || ""));
        inner.appendChild(tp);
        sec.appendChild(inner); sec.appendChild(pearls("scene__band"));
      }

      /* ---------- شريط المشاركة ---------- */
      if (s.type === "share") {
        var SH = C.share || {};
        if (W.closing) inner.appendChild(el("p", "share__closing", W.closing));
        inner.appendChild(el("p", "label share__label", SH.label || ""));
        var strip = el("div", "share");
        var NM2 = C.names || {}, DT2 = C.date || {};
        var invite = [NM2.first, NM2.second].join(" & ") + " — " + (DT2.display || "");
        var link = location.href.split("#")[0];
        var wa = el("a", "share__btn", SH.whatsapp || "واتساب");
        wa.href = "https://wa.me/?text=" + encodeURIComponent(invite + "\n" + link);
        wa.target = "_blank"; wa.rel = "noopener";
        var cp = el("button", "share__btn", SH.copy || "نسخ الرابط"); cp.type = "button";
        cp.addEventListener("click", function () {
          var done = function () { cp.textContent = SH.copied || "تم النسخ"; cp.classList.add("is-done"); };
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(done, done);
          else done();
        });
        strip.appendChild(wa); strip.appendChild(cp);
        inner.appendChild(strip);
        sec.appendChild(inner); sec.appendChild(pearls("scene__band"));
      }

      sec.querySelectorAll("[data-reveal], .nameplate, .display, .verse, .closing, .blessing, .foot, .count, .panel, .label, .gold-rule")
        .forEach(function (n, k) { n.setAttribute("data-reveal", ""); n.style.setProperty("--i", k); });

      root.appendChild(sec);
      if (dots) {
        var d = el("a", "dot");
        d.href = "#" + sec.id;
        d.setAttribute("aria-label", s.id || ("قسم " + (i + 1)));
        dots.appendChild(d);
      }
    });
    if (dots) dots.classList.toggle("is-hidden", (C.sections || []).length < 2);
    if (C.meta && C.meta.title) document.title = C.meta.title;
  }

  /* ---------------- العدّ التنازلي إلى التاريخ ---------------- */
  function cairoOffset(ts) {
    var tz = (CONTENT.date && CONTENT.date.tz) || "Africa/Cairo";
    try {
      var f = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour12: false,
        year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      var o = {}; f.formatToParts(new Date(ts)).forEach(function (p) { o[p.type] = p.value; });
      var asUTC = Date.UTC(+o.year, +o.month - 1, +o.day, (+o.hour) % 24, +o.minute, +o.second);
      return asUTC - Math.floor(ts / 1000) * 1000;
    } catch (e) { return 2 * 3600 * 1000; }
  }
  function targetTime() {
    var DT = CONTENT.date || {};
    if (!DT.iso) return 0;
    var d = DT.iso.split("-").map(Number);
    var h = (DT.hour || "00:00").split(":").map(Number);
    var wall = Date.UTC(d[0], d[1] - 1, d[2], h[0] || 0, h[1] || 0);
    var t = wall - cairoOffset(wall);
    t = wall - cairoOffset(t);
    return t;
  }
  function startCountdown(cells) {
    var t0 = targetTime();
    if (!t0) return;
    function tick() {
      var left = Math.max(0, t0 - Date.now());
      var sec = Math.floor(left / 1000);
      var v = { days: Math.floor(sec / 86400), hours: Math.floor(sec % 86400 / 3600), minutes: Math.floor(sec % 3600 / 60), seconds: sec % 60 };
      Object.keys(cells).forEach(function (k) {
        var txt = (k === "days") ? String(v[k]) : ("0" + v[k]).slice(-2);
        if (cells[k].textContent !== txt) cells[k].textContent = txt;
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------------- 2. reveal on enter ---------------- */
  function reveal() {
    var items = $$("[data-reveal]");
    var cfg = M.reveal || {};
    document.documentElement.style.setProperty("--reveal-dist", (cfg.distance || 26) + "px");
    document.documentElement.style.setProperty("--reveal-dur", (cfg.duration || 1100) + "ms");
    document.documentElement.style.setProperty("--reveal-stagger", (cfg.stagger || 90) + "ms");
    if (cfg.easing) document.documentElement.style.setProperty("--reveal-ease", cfg.easing);
    if (!on(cfg.enabled) || !("IntersectionObserver" in window)) {
      items.forEach(function (n) { n.classList.add("is-in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.22, rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (n) { io.observe(n); });
  }

  /* ---------------- 3. rotate ---------------- */
  function rotate() {
    var cfg = M.rotate || {};
    if (!on(cfg.enabled)) return;
    var dur = (cfg.duration || 90) + "s";
    $$("[data-rotate]").forEach(function (n) {
      n.style.setProperty("--rot-dur", dur);
      n.classList.add("is-rotating");
      if (cfg.pauseOffscreen && "IntersectionObserver" in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { e.target.classList.toggle("is-paused", !e.isIntersecting); });
        }, { threshold: 0 }).observe(n);
      }
    });
  }

  /* ---------------- 4. parallax ---------------- */
  function parallax() {
    var cfg = M.parallax || {};
    if (!on(cfg.enabled) || (isMobile && cfg.mobile === false)) return;
    var nodes = $$("[data-parallax]").map(function (n) {
      return { n: n, k: parseFloat(n.getAttribute("data-parallax")) || 0.15, y: 0, target: 0 };
    });
    if (!nodes.length) return;
    var smooth = typeof cfg.smooth === "number" ? cfg.smooth : 0.12;
    var maxShift = cfg.maxShift || 0.35;
    var vh = window.innerHeight, running = false;

    function frame() {
      running = false;
      var vhNow = window.innerHeight;
      nodes.forEach(function (o) {
        var r = o.n.parentElement.getBoundingClientRect();
        if (r.bottom < -vhNow || r.top > vhNow * 2) return;
        var centre = r.top + r.height / 2 - vhNow / 2;
        o.target = clamp(-centre * o.k, -vhNow * maxShift, vhNow * maxShift);
      });
      step();
    }
    function step() {
      var moving = false;
      nodes.forEach(function (o) {
        o.y += (o.target - o.y) * (smooth || 1);
        if (Math.abs(o.target - o.y) > 0.1) moving = true;
        o.n.style.transform = "translate3d(0," + o.y.toFixed(2) + "px,0)";
      });
      if (moving) requestAnimationFrame(step);
    }
    function onScroll() { if (!running) { running = true; requestAnimationFrame(frame); } }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", function () { vh = window.innerHeight; onScroll(); }, { passive: true });
    frame();
  }

  /* ---------------- 5. flock / particles ---------------- */
  function flock() {
    var cfg = M.flock || {};
    var cv = $("#flock");
    if (!cv || !on(cfg.enabled)) { if (cv) cv.style.display = "none"; return; }
    var ctx = cv.getContext("2d");
    var dpr = Math.min(window.devicePixelRatio || 1, cfg.dpr || 2);
    var W = 0, H = 0, parts = [], raf = 0, last = 0, visible = true;
    var count = isMobile ? (cfg.countMobile || cfg.count) : cfg.count;

    function size() {
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function seed() {
      parts = [];
      for (var i = 0; i < count; i++) {
        parts.push({
          x: Math.random() * W, y: Math.random() * H,
          s: rand(cfg.size[0], cfg.size[1]),
          v: (cfg.speed || 0.1) * rand(0.6, 1.5),
          sway: (cfg.sway || 10) * rand(0.4, 1.2),
          ph: Math.random() * Math.PI * 2,
          o: rand(cfg.opacity[0], cfg.opacity[1]),
          dir: Math.random() < 0.5 ? -1 : 1
        });
      }
    }
    function bird(p, t) {
      var w = p.s * 3.4, f = Math.sin(t * 0.002 + p.ph) * 0.5 + 0.5;
      ctx.beginPath();
      ctx.moveTo(p.x - w, p.y + f * w * 0.5);
      ctx.quadraticCurveTo(p.x - w * 0.45, p.y - w * 0.45, p.x, p.y);
      ctx.quadraticCurveTo(p.x + w * 0.45, p.y - w * 0.45, p.x + w, p.y + f * w * 0.5);
      ctx.stroke();
    }
    function draw(t) {
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = cfg.color; ctx.fillStyle = cfg.color; ctx.lineWidth = 1;
      var dt = Math.min(64, t - last || 16); last = t;
      parts.forEach(function (p) {
        p.x += p.v * p.dir * dt * 0.06;
        p.y -= (cfg.rise || 0) * dt * 0.02;
        if (p.x < -20) p.x = W + 20; if (p.x > W + 20) p.x = -20;
        if (p.y < -20) p.y = H + 20; if (p.y > H + 20) p.y = -20;
        var yy = p.y + Math.sin(t * 0.0006 + p.ph) * p.sway;
        ctx.globalAlpha = p.o;
        if (cfg.shape === "bird") bird(p, t);
        else { ctx.beginPath(); ctx.arc(p.x, yy, p.s, 0, Math.PI * 2); ctx.fill(); }
      });
      ctx.globalAlpha = 1;
      if (visible) raf = requestAnimationFrame(draw);
    }
    size(); seed();
    window.addEventListener("resize", function () { size(); seed(); }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { cancelAnimationFrame(raf); raf = 0; }
      else if (!raf) raf = requestAnimationFrame(draw);
    });
    raf = requestAnimationFrame(draw);
  }

  /* ---------------- 6. scroll snapping + dots ---------------- */
  function scrollMode() {
    var cfg = M.scroll || {};
    var root = document.documentElement;
    root.style.setProperty("--scene-min", cfg.sectionMinHeight || "100svh");
    if (cfg.snap && cfg.snap !== "none") root.style.setProperty("--snap", cfg.snap);
    var dots = $$("#dots .dot");
    if (!dots.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) {
          var i = +(e.target.dataset.scene || 0);
          dots.forEach(function (d, k) { d.classList.toggle("is-on", k === i); });
        }
      });
    }, { threshold: 0.55 });
    $$(".scene").forEach(function (s) { io.observe(s); });
  }

  function init() { build(); gateArt(); reveal(); rotate(); parallax(); flock(); scrollMode(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
