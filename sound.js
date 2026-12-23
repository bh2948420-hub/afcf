/* الصوت: أغنية واحدة تعمل بعد فتح الغلاف، وزرّ صغير للصمت في زاوية الصفحة.
   لا شيء يُطلب من الشبكة قبل أن تلمس الصفحة، ولا شيء يظهر إن لم يكن هناك ملف. */
(function () {
  "use strict";
  var A = (window.CONTENT || {}).audio || {};
  var el = null, btn = null, started = false, dead = false;

  function build() {
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "soundbtn is-on";
    btn.id = "soundBtn";
    btn.hidden = true;
    btn.setAttribute("aria-pressed", "false");
    btn.setAttribute("aria-label", A.on || "إسكات الموسيقى");
    btn.innerHTML = '<span class="soundbtn__bars"><i></i><i></i><i></i></span>';
    btn.addEventListener("click", toggle);
    document.body.appendChild(btn);
  }

  function toggle() {
    if (!el || !btn) return;
    var off = !el.muted;
    el.muted = off;
    btn.classList.toggle("is-off", off);
    btn.classList.toggle("is-on", !off);
    btn.setAttribute("aria-pressed", off ? "true" : "false");
    btn.setAttribute("aria-label", off ? (A.off || "تشغيل الموسيقى") : (A.on || "إسكات الموسيقى"));
  }

  /* لا ملف أو ملف تالف: يختفي الزرّ بهدوء، ولا رسالة في الطرفية */
  function fail() {
    if (dead) return;
    dead = true;
    if (btn && btn.parentNode) btn.parentNode.removeChild(btn);
    btn = null;
    if (el && el.parentNode) el.parentNode.removeChild(el);
    el = null;
  }

  function start() {
    if (started || dead) return;
    started = true;
    if (!A.src) return;
    el = document.createElement("audio");
    el.id = "song";
    el.loop = true;
    el.preload = "none";
    el.setAttribute("playsinline", "");
    el.volume = typeof A.volume === "number" ? A.volume : 0.45;
    el.addEventListener("error", fail);
    el.addEventListener("playing", function () {
      if (dead) return;
      if (!btn) build();
      btn.hidden = false;
    });
    el.src = A.src;
    document.body.appendChild(el);
    var p = el.play();
    if (p && typeof p.catch === "function") p.catch(fail);
  }

  window.SOUND = { start: start };
})();
