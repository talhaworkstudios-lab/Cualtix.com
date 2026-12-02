/* =========================================================
   CUALTIX — MAIN SCRIPT
   Mobile menu, portfolio carousels, contact form, footer year.
   (All extra motion lives in animations.js)
   ========================================================= */
(function () {
  "use strict";

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      toggle.textContent = open ? "✕" : "☰";
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      });
    });
  }

  /* ---------- seamless brand marquee (duplicate the list once) ---------- */
  document.querySelectorAll(".brand-marquee-track").forEach(function (track) {
    var group = track.querySelector(".brand-marquee-group");
    if (group && track.children.length === 1) {
      var clone = group.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      track.appendChild(clone);
    }
  });

  /* ---------- carousels ---------- */
  document.querySelectorAll(".logo-carousel").forEach(function (car) {
    var imgs = Array.prototype.slice.call(car.querySelectorAll(".logo-carousel-image"));
    var count = car.querySelector(".logo-carousel-count");
    var prev = car.querySelector(".logo-carousel-prev");
    var next = car.querySelector(".logo-carousel-next");
    if (!imgs.length) return;
    var i = Math.max(0, imgs.findIndex(function (im) { return im.classList.contains("is-active"); }));

    function show(n) {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach(function (im, k) { im.classList.toggle("is-active", k === i); });
      if (count) count.textContent = (i + 1) + " / " + imgs.length;
    }
    if (next) next.addEventListener("click", function () { show(i + 1); });
    if (prev) prev.addEventListener("click", function () { show(i - 1); });

    // friendly placeholder if image files are missing
    function check() {
      var broken = imgs.filter(function (im) { return im.complete && im.naturalWidth === 0; });
      imgs.forEach(function (im) { im.classList.toggle("is-broken", im.complete && im.naturalWidth === 0); });
      car.classList.toggle("img-missing", broken.length === imgs.length);
    }
    imgs.forEach(function (im) {
      im.addEventListener("error", check);
      im.addEventListener("load", check);
    });
    check();
  });

  /* ---------- contact form → sends the details straight to info@cualtix.com ----------
     Uses FormSubmit (free, no account needed). The very first time someone
     submits, FormSubmit sends an "Activate Form" email to info@cualtix.com —
     open it and click ACTIVATE once. After that every message arrives in
     that inbox automatically. */
  var FORM_EMAIL = "info@cualtix.com";
  var form = document.getElementById("contactForm");
  if (form) {
    // hidden trap field: real people never fill it, spam bots do
    var trap = document.createElement("input");
    trap.type = "text"; trap.name = "_honey"; trap.tabIndex = -1; trap.autocomplete = "off";
    trap.setAttribute("aria-hidden", "true");
    trap.style.cssText = "position:absolute;left:-9999px;width:1px;height:1px;opacity:0";
    form.appendChild(trap);

    /* ---- preselect the service when arriving from a service card (?service=...) ---- */
    try {
      var wanted = new URLSearchParams(location.search).get("service");
      if (wanted && form.service) {
        for (var oi = 0; oi < form.service.options.length; oi++) {
          if (form.service.options[oi].text === wanted) { form.service.selectedIndex = oi; break; }
        }
      }
    } catch (e) {}

    /* ---- validation: every box must be filled, email must look real ---- */
    form.setAttribute("novalidate", "");           // we show our own error messages below
    var checks = [
      { el: form.name,    msg: "Please enter your name." },
      { el: form.email,   msg: "Please enter your email.", bad: "Please enter a valid email (e.g. name@gmail.com)." },
      { el: form.service, msg: "Please choose a service." },
      { el: form.message, msg: "Please tell us about your project." }
    ];
    checks.forEach(function (c) {
      c.err = document.createElement("small");
      c.err.className = "field-error";
      c.err.setAttribute("aria-live", "polite");
      c.el.insertAdjacentElement("afterend", c.err);
      var clear = function () {
        if (c.el.classList.contains("is-invalid") && fieldError(c) === "") {
          c.el.classList.remove("is-invalid"); c.err.textContent = "";
          if (!form.querySelector(".is-invalid")) {
            var n = document.getElementById("formNotice");
            if (n && n.classList.contains("is-error")) { n.textContent = ""; n.classList.remove("is-error"); }
          }
        }
      };
      c.el.addEventListener("input", clear);
      c.el.addEventListener("change", clear);
    });
    function fieldError(c) {
      var v = c.el.value.trim();
      if (!v) return c.msg;
      if (c.bad && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return c.bad;
      return "";
    }
    function validate() {
      var first = null;
      checks.forEach(function (c) {
        var m = fieldError(c);
        c.err.textContent = m;
        c.el.classList.toggle("is-invalid", !!m);
        if (m && !first) first = c.el;
      });
      var n = document.getElementById("formNotice");
      if (first) {
        if (n) { n.textContent = "⚠ Please fill in all the fields before sending your message."; n.classList.add("is-error"); }
        form.classList.remove("cx-shake"); void form.offsetWidth; form.classList.add("cx-shake");
        first.focus({ preventScroll: false });
        return false;
      }
      if (n) n.classList.remove("is-error");
      return true;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var notice = document.getElementById("formNotice");
      var btn = form.querySelector('button[type="submit"]');
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var service = form.service.value;
      var msg = form.message.value.trim();
      if (trap.value) return;                       // bot → silently ignore
      if (!validate()) return;                      // something missing → show errors, don't send

      var label = btn ? btn.innerHTML : "";
      if (btn) { btn.disabled = true; btn.textContent = "SENDING…"; }
      if (notice) notice.textContent = "";

      fetch("https://formsubmit.co/ajax/" + FORM_EMAIL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        body: JSON.stringify({
          name: name,
          email: email,
          service: service,
          message: msg,
          _replyto: email,
          _subject: "New project enquiry — " + service + " (" + name + ")",
          _template: "table",
          _captcha: "false"
        })
      })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (res) {
        if (!res.ok || String(res.j.success) === "false") throw new Error(res.j.message || "failed");
        if (notice) notice.textContent = "Thanks, " + name + "! Your message has been sent — we'll get back to you soon.";
        form.reset();
      })
      .catch(function () {
        // no internet / service down → fall back to the visitor's email app
        if (notice) notice.textContent = "Couldn't send right now — opening your email app instead.";
        var body = "Name: " + name + "\nEmail: " + email + "\nService: " + service + "\n\n" + msg;
        window.location.href = "mailto:" + FORM_EMAIL + "?subject=" +
          encodeURIComponent("New project enquiry — " + service) + "&body=" + encodeURIComponent(body);
      })
      .then(function () {
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
      });
    });
  }

  /* ---------- hide any image that fails to load (no broken icons) ---------- */
  document.querySelectorAll("img").forEach(function (im) {
    function hide() { im.classList.add("is-broken"); }
    if (im.complete && im.naturalWidth === 0) hide();
    im.addEventListener("error", hide);
  });

  /* ---------- footer year ---------- */
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
