/* ==========================================================================
   الحياة — ماء النافورة، الطائر، البتلات.
   كل الحركة بـ transform و opacity فقط. مع prefers-reduced-motion: الصفحة ساكنة وكاملة.
   ========================================================================== */
(function () {
  "use strict";
  var C = window.CONTENT || {}, L = C.life || {};
  var RM = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };

  function el(t, c) { var n = document.createElement(t); if (c) n.className = c; return n; }

  /* ---------- 1. النافورة ---------- */
  function bezier(s, t) {
    var u = 1 - t;
    return {
      x: u * u * s.x0 + 2 * u * t * s.cx + t * t * s.x1,
      y: u * u * s.y0 + 2 * u * t * s.cy + t * t * s.y1
    };
  }

  function fountain() {
    var cfg = L.fountain || {}, streams = cfg.streams || [];
    var host = document.querySelector(".scene--hero .scene__art");
    if (!host || !streams.length) return;

    var box = el("div", "fountain");
    box.setAttribute("aria-hidden", "true");

    var dots = [];
    streams.forEach(function (s) {
      var n = s.n || 3, size = s.size || 2.4;
      for (var i = 0; i < n; i++) {
        var d = el("span", "fountain__dot");
        d.style.width = d.style.height = size + "px";
        d.style.marginLeft = d.style.marginTop = (-size / 2) + "px";
        box.appendChild(d);
        dots.push({ el: d, s: s, phase: i / n + Math.random() * 0.05, speed: s.speed || 0.4 });
      }
    });

    var basin = cfg.basin || { x: 50, y: 66, w: 30, h: 8 };
    var drops = [];
    for (var k = 0; k < (cfg.drops || 3); k++) {
      var dr = el("span", "fountain__drop"), sz = 2.1 + Math.random() * 1.3;
      dr.style.width = dr.style.height = sz + "px";
      box.appendChild(dr);
      drops.push({
        el: dr,
        x: basin.x + (Math.random() - 0.5) * basin.w * 0.4,
        y0: (cfg.spout || 36),
        y1: basin.y,
        delay: k * 0.62 + Math.random() * 0.25,
        dur: 1.15
      });
    }

    var pool = el("div", "fountain__basin");
    pool.style.left = basin.x + "%";
    pool.style.top = basin.y + "%";
    pool.style.width = basin.w + "%";
    pool.style.height = basin.h + "%";
    pool.appendChild(el("span", "fountain__shimmer"));
    pool.appendChild(el("span", "fountain__glint"));
    pool.appendChild(el("span", "fountain__glint fountain__glint--b"));
    box.appendChild(pool);
    host.appendChild(box);

    if (RM.matches) return;

    var W = box.clientWidth || 1, H = box.clientHeight || 1;
    function measure() { W = box.clientWidth || W; H = box.clientHeight || H; }
    window.addEventListener("resize", measure, { passive: true });

    var live = true;
    if ("IntersectionObserver" in window) {
      var hero = document.querySelector(".scene--hero");
      if (hero) new IntersectionObserver(function (es) { live = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
    }

    var t0 = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      if (!live) return;
      var t = (now - t0) / 1000;
      for (var i = 0; i < dots.length; i++) {
        var o = dots[i], p = (t * o.speed + o.phase) % 1;
        var q = bezier(o.s, p);
        var a = Math.sin(Math.PI * p);
        var u = 1 - p;
        var dx = 2 * u * (o.s.cx - o.s.x0) + 2 * p * (o.s.x1 - o.s.cx);
        var dy = 2 * u * (o.s.cy - o.s.y0) + 2 * p * (o.s.y1 - o.s.cy);
        var ang = Math.atan2(dy * H, dx * W) * 180 / Math.PI;
        o.el.style.transform = "translate3d(" + (q.x / 100 * W).toFixed(2) + "px," + (q.y / 100 * H).toFixed(2) + "px,0) rotate(" + ang.toFixed(1) + "deg)";
        o.el.style.opacity = (0.3 + 0.7 * a * a).toFixed(3);
      }
      for (var j = 0; j < drops.length; j++) {
        var d = drops[j];
        var cyc = (t + d.delay) % d.dur / d.dur;
        var y = d.y0 + (d.y1 - d.y0) * (cyc * cyc * (3 - 2 * cyc));
        var op = cyc < 0.08 ? cyc / 0.08 : (cyc > 0.86 ? (1 - cyc) / 0.14 : 1);
        d.el.style.transform = "translate3d(" + (d.x / 100 * W).toFixed(2) + "px," + (y / 100 * H).toFixed(2) + "px,0) translate(-50%,-50%) scale(" + (0.8 + cyc * 0.35).toFixed(2) + ")";
        d.el.style.opacity = (op * 0.9).toFixed(3);
      }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- 2. الطائر ---------- */
  function birdLife() {
    var slot = document.querySelector(".scene--invitation .artslot--bird");
    if (!slot) return;
    var img = slot.querySelector(".artslot__img");

    if (img) {
      var cfg = (L.bird && L.bird.head) || { x: 24, y: 0, w: 52, h: 46 };
      var piv = (L.bird && L.bird.pivot) || { x: 44, y: 40 };
      var wrap = el("div", "bird-life");
      img.parentNode.insertBefore(wrap, img);
      wrap.appendChild(img);
      var head = el("div", "bird-life__head");
      var inset = cfg.y + "% " + (100 - cfg.x - cfg.w) + "% " + (100 - cfg.y - cfg.h) + "% " + cfg.x + "%";
      head.style.clipPath = inset;
      head.style.webkitClipPath = inset;
      head.style.transformOrigin = piv.x + "% " + piv.y + "%";
      head.appendChild(img.cloneNode(true));
      wrap.appendChild(head);
    }
    slot.classList.add("is-alive");
  }

  /* ---------- 3. البتلات ---------- */
  function petals() {
    var cfg = L.petals || {}, n = cfg.count || 7;
    var sec = document.querySelector(".scene--welcome");
    if (!sec || !n) return;
    var box = el("div", "petals");
    box.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) {
      var p = el("span", "petal");
      var size = 15 + Math.random() * 9;
      p.style.width = size + "px";
      p.style.height = size * 1.24 + "px";
      /* البتلات في الشريطين الجانبيين فقط، بعيدًا عن عمود النص */
      var band = (i % 2 === 0) ? [2, 17] : [83, 98];
      p.style.left = (band[0] + Math.random() * (band[1] - band[0])).toFixed(1) + "%";
      p.style.animationDuration = (16 + Math.random() * 12).toFixed(1) + "s";
      p.style.animationDelay = (-Math.random() * 22).toFixed(1) + "s";
      p.style.opacity = "0";
      box.appendChild(p);
    }
    sec.insertBefore(box, sec.firstChild);
  }

  function boot() { try { fountain(); birdLife(); petals(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
