/* =========================================================
   CUALTIX — ANIMATION LAYER
   Load AFTER your Script.js. It cooperates with your existing
   carousel code (it clicks your own arrow buttons), and only
   takes over the carousel if no other script is driving it.
   ========================================================= */
(function () {
  "use strict";

  var d = document;
  var root = d.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  root.classList.add("cx-js");

  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var make = function (tag, cls, html) {
    var el = d.createElement(tag);
    if (cls) el.className = cls;
    if (html) el.innerHTML = html;
    return el;
  };
  var raf = window.requestAnimationFrame.bind(window);

  /* ------------------------------------------------------
     Run after DOMContentLoaded so your Script.js has
     initialised first (its listeners are registered earlier).
     ------------------------------------------------------ */
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", init);
  else init();

  function init() {
    accent();
    year();
    pageTransitions();
    progressAndTop();
    header();
    headlines();
    reveals();
    serviceCards();
    portfolioCards();
    rollCards();
    intro();
    marquee();
    buttons();
    heroExtras();
    forms();
    cursor();
    baseDecor();
    smoothScroll();
    pauseOffscreen();
    setTimeout(carousels, 0);

    // lift the curtain
    raf(function () { raf(function () { root.classList.add("cx-loaded"); }); });
  }

  /* ---------- pull the accent colour from your headlines ---------- */
  function accent() {
    var s = $("h1 span, h2 span");
    if (!s) return;
    var c = getComputedStyle(s).color;
    if (c && c !== getComputedStyle(s.parentElement).color) root.style.setProperty("--cx-accent", c);
  }

  function year() {
    var y = d.getElementById("year");
    if (y) y.textContent = new Date().getFullYear();
  }

  /* ---------- curtain transition between pages ---------- */
  function pageTransitions() {
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest("a[href]");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.target === "_blank" || a.hasAttribute("download")) return;
      var href = a.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/i.test(href)) return;
      var url;
      try { url = new URL(a.href, location.href); } catch (err) { return; }
      if (url.protocol !== location.protocol || url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.hash) return;
      if (reduce) return;
      e.preventDefault();
      root.classList.add("cx-leaving");
      setTimeout(function () { location.href = a.href; }, 600);
    });
    window.addEventListener("pageshow", function (e) {
      if (e.persisted) { root.classList.remove("cx-leaving"); root.classList.add("cx-loaded"); }
    });
  }

  /* ---------- scroll progress bar + back-to-top ring ---------- */
  function progressAndTop() {
    var bar = make("div", "cx-progress");
    d.body.appendChild(bar);

    var top = make("button", "cx-top",
      '<svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"></circle></svg>↑');
    top.type = "button";
    top.setAttribute("aria-label", "Back to top");
    d.body.appendChild(top);
    var ring = $("circle", top);
    top.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

    var ticking = false;
    function update() {
      var h = d.documentElement.scrollHeight - innerHeight;
      var p = h > 0 ? Math.min(1, scrollY / h) : 0;
      bar.style.transform = "scaleX(" + p + ")";
      ring.setAttribute("stroke-dashoffset", String(100 - p * 100));
      top.classList.toggle("is-on", scrollY > innerHeight * 0.6);
      ticking = false;
    }
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; raf(update); } }, { passive: true });
    update();
  }

  /* ---------- header shrink / hide on scroll ---------- */
  function header() {
    var h = $(".header");
    if (!h) return;
    $$(".header .logo, .nav .nav-link, .header .talk-btn").forEach(function (el, i) { el.style.setProperty("--i", i); });
    var last = scrollY, glassT;
    var toggle = $(".menu-toggle");
    window.addEventListener("scroll", function () {
      var y = scrollY;
      h.classList.toggle("cx-scrolled", y > 40);
      var menuOpen = toggle && toggle.getAttribute("aria-expanded") === "true";
      // header stays stuck at the top; it turns glassy only while scrolling DOWN
      if (y > last + 1 && y > 10) {
        h.classList.add("cx-glass");
        clearTimeout(glassT);
        glassT = setTimeout(function () { h.classList.remove("cx-glass"); }, 260);   // stopped scrolling → solid again
      } else if (y < last - 1) {
        clearTimeout(glassT);
        h.classList.remove("cx-glass");
      }
      last = y;
    }, { passive: true });
  }

  /* ---------- split headlines into words ---------- */
  function splitWords(el) {
    if (el.dataset.cxSplit) return;
    el.dataset.cxSplit = "1";
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/);
          var frag = d.createDocumentFragment();
          parts.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(p)); return; }
            var w = d.createElement("cx-w");
            var inner = d.createElement("cx-wi");
            inner.style.setProperty("--i", i++);
            inner.textContent = p;
            w.appendChild(inner);
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    })(el);
    el.classList.add("cx-split");
  }

  function headlines() {
    $$("main h1, main h2").forEach(splitWords);
    $$(".hero h1, .page-hero h1").forEach(function (h) { h.style.setProperty("--base", "900ms"); });
    $$(".eyebrow").forEach(function (e) {
      e.style.setProperty("--cx-ls", getComputedStyle(e).letterSpacing);
      e.classList.add("cx-eyebrow");
    });
  }

  /* ---------- generic intersection reveals ---------- */
  var io = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add("cx-in");
            en.target.dispatchEvent(new CustomEvent("cx:in"));
            io.unobserve(en.target);
          }
        });
      }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" })
    : null;

  function watch(el) {
    if (!io || reduce) { el.classList.add("cx-in"); return; }
    io.observe(el);
  }

  function reveals() {
    $$(".cx-split, .cx-eyebrow").forEach(watch);

    var groups = [
      [".hero-description, .hero-content .primary-btn", "cx-reveal"],
      [".page-hero > p:not(.eyebrow)", "cx-reveal"],
      [".section-heading > p:not(.eyebrow)", "cx-reveal"],
      [".about-content > p:not(.eyebrow), .contact-intro > p:not(.eyebrow)", "cx-reveal"],
      [".section > .primary-btn, .section > .text-link, .cta-section .primary-btn", "cx-reveal cx-reveal-scale"],
      [".brand-marquee-heading", "cx-reveal"],
      [".footer > *", "cx-reveal"],
      [".contact-intro .info-card", "cx-reveal cx-reveal-left"],
      [".founder-role", "cx-reveal"]
    ];
    groups.forEach(function (g) {
      $$(g[0]).forEach(function (el, i) {
        if (el.classList.contains("cx-reveal")) return;
        el.className += " " + g[1];
        el.style.setProperty("--d", el.parentElement.classList.contains("footer") ? i : 2);
        watch(el);
      });
    });

    $$(".about-points").forEach(function (wrap) {
      $$(".info-card", wrap).forEach(function (c, i) {
        c.classList.add("cx-reveal");
        c.style.setProperty("--d", i * 1.5);
        c.appendChild(make("div", "cx-spot"));
        trackMouse(c);
        watch(c);
      });
    });

    $$(".contact-form").forEach(function (f) {
      Array.prototype.slice.call(f.children).forEach(function (el, i) {
        el.classList.add("cx-reveal", "cx-reveal-right");
        el.style.setProperty("--d", i * 0.6);
        watch(el);
      });
    });
  }

  /* ---------- shared: mouse position → CSS vars ---------- */
  function trackMouse(el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  }

  /* ---------- shared: 3D tilt ---------- */
  function tilt(el, max) {
    if (!fine || reduce) return;
    var frame;
    el.addEventListener("pointerenter", function () { el.classList.add("cx-tilting"); });
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width;
      var y = (e.clientY - r.top) / r.height;
      cancelAnimationFrame(frame);
      frame = raf(function () {
        el.style.transform = "perspective(1000px) rotateX(" + ((0.5 - y) * max).toFixed(2) +
          "deg) rotateY(" + ((x - 0.5) * max).toFixed(2) + "deg) scale(1.02)";
      });
    });
    el.addEventListener("pointerleave", function () {
      cancelAnimationFrame(frame);
      el.classList.remove("cx-tilting");
      el.style.transform = "";
    });
  }

  /* ---------- number scramble (01 → 12) ---------- */
  function scramble(el) {
    var final = el.textContent.trim();
    if (!/^\d+$/.test(final) || reduce) return;
    var n = 0, steps = 14;
    var t = setInterval(function () {
      n++;
      el.textContent = n >= steps ? final
        : String(Math.floor(Math.random() * 99)).padStart(final.length, "0");
      if (n >= steps) clearInterval(t);
    }, 45);
  }

  /* ---------- SERVICE CARDS ---------- */
  function serviceCards() {
    $$(".service-grid").forEach(function (grid) {
      var cards = $$(".service-card", grid);
      var cols = Math.max(1, Math.round(grid.clientWidth / (cards[0] ? cards[0].offsetWidth || 1 : 1)));
      cards.forEach(function (card, i) {
        card.classList.add("cx-card");
        // stagger diagonally across the grid
        var row = Math.floor(i / cols), col = i % cols;
        card.style.setProperty("--d", row + col);
        card.appendChild(make("div", "cx-spot"));
        card.appendChild(make("div", "cx-border"));
        card.appendChild(make("div", "cx-sweep"));
        trackMouse(card);
        var num = $(":scope > span", card);
        card.addEventListener("cx:in", function () {
          if (num) setTimeout(function () { scramble(num); }, (row + col) * 110 + 200);
        });
        card.addEventListener("pointerenter", function () { if (num && fine) scramble(num); });
        watch(card);
      });
    });
  }

  /* ---------- PORTFOLIO CARDS ---------- */
  function portfolioCards() {
    $$(".portfolio-list").forEach(function (list) {
      var cards = $$(".portfolio-card", list);
      var first = cards[0];
      var cols = first ? Math.max(1, Math.round(list.clientWidth / (first.offsetWidth || 1))) : 1;
      cards.forEach(function (card, i) {
        card.classList.add("cx-pcard");
        card.style.setProperty("--d", i % cols);
        var art = $(".portfolio-art", card);
        if (art && !art.classList.contains("logo-carousel") && !art.querySelector("img")) {
          art.classList.add("cx-live-art");
          art.insertBefore(make("div", "cx-orbs", "<i></i><i></i><i></i>"), art.firstChild);
        }
        watch(card);
      });
    });
  }

  /* ---------- 3D ROLLING WHEEL (scroll-pinned) ----------
     The card section pins to the screen and the cards sit around a 3D
     drum that rolls toward you as you scroll: each card rolls up from
     below, faces you flat, then rolls away over the top. A counter and
     progress bar show which card you're on. Scrolling up rolls it back. */
  function rollCards() {
    if (reduce) return;
    var head = $(".header");
    var hh = function () { return head ? head.offsetHeight : 0; };
    root.style.setProperty("--cx-hh", hh() + "px");

    var wheels = [];
    [[".service-grid", ".service-card", "svc"], [".portfolio-list", ".portfolio-card", "port"]].forEach(function (cfg) {
      $$(cfg[0]).forEach(function (grid) {
        var cards = $$(cfg[1], grid);
        if (cards.length < 2) return;
        var wrap = make("div", "cx-roll cx-roll-" + cfg[2]);
        var sticky = make("div", "cx-roll-sticky");
        var meter = make("div", "cx-roll-meter",
          '<span class="cx-roll-now">01</span><span class="cx-roll-bar"><i></i></span><span class="cx-roll-total"></span>');
        grid.parentNode.insertBefore(wrap, grid);
        wrap.appendChild(sticky);
        sticky.appendChild(grid);
        sticky.appendChild(meter);
        grid.classList.add("cx-roll-cyl");
        // dark overlay per card (cheap opacity fade instead of a costly CSS filter)
        cards.forEach(function (c) { c._dim = make("i", "cx-dim"); c.appendChild(c._dim); });
        $(".cx-roll-total", meter).textContent = String(cards.length).padStart(2, "0");
        wheels.push({
          kind: cfg[2],
          wrap: wrap, sticky: sticky, grid: grid, cards: cards, n: cards.length,
          now: $(".cx-roll-now", meter), bar: $(".cx-roll-bar i", meter), last: -1
        });
      });
    });
    if (!wheels.length) return;

    function measure() {
      root.style.setProperty("--cx-hh", hh() + "px");
      wheels.forEach(function (w) {
        w.wrap.style.height = (w.n * 48 + 100) + "vh";      // scroll distance for the whole roll
        var ch = w.cards[0].offsetHeight || 220;
        w.step = 360 / Math.max(w.n, 9);                    // degrees between cards
        w.R = Math.round((ch / 2 + 14) / Math.tan(w.step / 2 * Math.PI / 180));
        w.grid.style.transform = w.kind === "svc" ? "translateZ(" + (-w.R) + "px)" : "";   // front card at true size
        var y = 0, el = w.wrap;
        while (el) { y += el.offsetTop; el = el.offsetParent; }
        w.top = y;
        w.range = w.wrap.offsetHeight - w.sticky.offsetHeight;   // cached → no layout reads while scrolling
        if (w.kind === "port") {
          var c0 = w.cards[0];
          w.c0 = "translate(" + (-Math.round(c0.offsetWidth / 2)) + "px," + (-Math.round(c0.offsetHeight / 2)) + "px)";
        }
      });
      update();
    }

    function update() {
      var sy = scrollY;
      wheels.forEach(function (w) {
        var range = w.range;
        var p = range > 0 ? Math.min(1, Math.max(0, (sy + hh() - w.top) / range)) : 0;
        var turn = p * (w.n - 1);                          // which card is facing you (fractional)
        if (w.kind === "port") {
          // each box pauses flat & front-facing for half of its scroll slot (crisp, readable)
          var base = Math.floor(turn), fr = turn - base;
          var e = Math.min(1, Math.max(0, (fr - 0.25) / 0.5));
          turn = Math.min(w.n - 1, base + e * e * (3 - 2 * e));
          deck(w, turn);
        }
        else w.cards.forEach(function (c, i) {
          var a = (i - turn) * w.step;                     // >0 = still below, <0 = rolled over the top
          var cos = Math.cos(a * Math.PI / 180);
          var vis = Math.abs(a) < 100;
          c.style.transform = "translate(-50%,-50%) rotateX(" + (-a).toFixed(2) + "deg) translateZ(" + w.R + "px)";
          c.style.opacity = vis ? Math.max(0, (cos - 0.05) / 0.95).toFixed(3) : "0";
          c.style.visibility = vis ? "visible" : "hidden";
          c.style.zIndex = String(Math.round(cos * 100) + 100);
          c._dim.style.opacity = (0.55 * (1 - Math.max(0, cos))).toFixed(3);
          c.classList.toggle("is-front", Math.abs(a) < w.step / 2);
        });
        var idx = Math.min(w.n - 1, Math.round(turn));
        if (idx !== w.last) {
          w.now.textContent = String(idx + 1).padStart(2, "0");
          w.now.classList.remove("cx-bump"); void w.now.offsetWidth; w.now.classList.add("cx-bump");
          w.last = idx;
        }
        w.bar.style.transform = (innerWidth <= 600 ? "scaleX(" : "scaleY(") + p.toFixed(4) + ")";
      });
    }

    /* PORTFOLIO: "deck of cards". The boxes sit in a fanned stack; as you
       scroll, the top card lifts, flips over in 3D and gets tossed away
       to the side, revealing the next one underneath. Scroll up and the
       cards fly back onto the deck. */
    function deck(w, turn) {
      w.cards.forEach(function (c, i) {
        var dd = i - turn;                      // >0 still in the deck, <0 already tossed
        var side = i % 2 ? 1 : -1;
        var t, op, z, vis = true;
        if (dd >= 0) {
          var k = Math.min(dd, 5);
          t = (w.c0 || "translate(-50%,-50%)") + " translate3d(" + (side * k * 14).toFixed(1) + "px," + (-k * 30).toFixed(1) + "px," + (-k * 110).toFixed(1) + "px)" +
              " rotateZ(" + (side * k * 3.2).toFixed(2) + "deg)";
          op = dd > 4.5 ? Math.max(0, 5.5 - dd) : 1;
          z = 500 - Math.round(dd * 10);
          c._dim.style.opacity = (Math.min(k, 4) * 0.13).toFixed(3);
        } else {
          var f = Math.min(1, -dd), e = f * f * (3 - 2 * f);
          t = (w.c0 || "translate(-50%,-50%)") + " translate3d(" + (side * e * 520).toFixed(1) + "px," + (-e * 260 + Math.sin(e * Math.PI) * -120).toFixed(1) + "px," + (e * 160).toFixed(1) + "px)" +
              " rotateY(" + (side * e * 180).toFixed(1) + "deg) rotateZ(" + (side * e * 28).toFixed(1) + "deg) scale(" + (1 - e * 0.25).toFixed(3) + ")";
          op = 1 - e;
          z = 600 + Math.round(f * 10);
          vis = f < 1;
          c._dim.style.opacity = "0";
        }
        if (Math.abs(dd) < 0.001) t = w.c0 || "translate(-50%,-50%)";   // front & resting → plain 2D = razor sharp
        c.style.transform = t;
        c.style.opacity = op.toFixed(3);
        c.style.visibility = vis && op > 0.01 ? "visible" : "hidden";
        c.style.zIndex = String(z);
        c.classList.toggle("is-front", Math.abs(dd) < 0.5);
      });
    }

    var ticking = false;
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; raf(function () { update(); ticking = false; }); }
    }, { passive: true });
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(measure, 120); });
    window.addEventListener("load", measure);
    measure();
  }

  /* ---------- OPENING INTRO (home page) ---------- */
  function intro() {
    var screen = $(".cx-intro-screen");
    if (!screen) return;
    if (!root.classList.contains("cx-intro")) { screen.remove(); return; }

    var head = $(".header");
    var setHH = function () { if (head) root.style.setProperty("--cx-hh", head.offsetHeight + "px"); };
    setHH();
    window.scrollTo(0, 0);

    // ruler numbers + moving pen markers
    var top = $(".cx-ruler-top", screen), left = $(".cx-ruler-left", screen);
    var w = innerWidth, h = innerHeight, k;
    for (k = 100; k < w; k += 100) { var t = make("b"); t.textContent = k; t.style.left = (k - 26) + "px"; top.appendChild(t); }
    for (k = 100; k < h; k += 100) { var l = make("b"); l.textContent = k; l.style.top = (k - 26) + "px"; left.appendChild(l); }
    var mx = make("i"), my = make("i");
    top.appendChild(mx); left.appendChild(my);

    // the pen markers trace the logo's corners while it draws
    var logo = $(".cx-intro-logo", screen);
    var pts = [[739, 1], [10, 1592], [741, 1164], [739, 1], [1473, 1588], [741, 1164]];   // logo corners (viewBox coords)
    var start = 1200; // same moment the CSS outline drawing begins
    function trace(now) {
      if (!screen.isConnected) return;
      var r = logo.getBoundingClientRect(), sr = screen.getBoundingClientRect();
      var tt = Math.max(0, Math.min(1, (now - start) / 1500));
      var seg = tt * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), f = seg - i;
      var x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f;
      var y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f;
      mx.style.left = (r.left - sr.left - 26 + x / 1482 * r.width) + "px";
      my.style.top = (r.top - sr.top - 26 + y / 1600 * r.height) + "px";
      if (tt < 1) raf(trace);
      else { mx.style.opacity = my.style.opacity = "0"; mx.style.transition = my.style.transition = "opacity .5s"; }
    }
    raf(trace);

    var done = false;
    function finish() {
      if (done) return;
      done = true;
      screen.classList.add("is-drawn", "is-out");
      root.classList.remove("cx-intro-playing");      // hero animations start now
      setTimeout(function () { screen.remove(); }, 1200);
    }
    setTimeout(function () { screen.classList.add("is-drawn"); }, 2700);
    // timed from page start so it stays in sync with the CSS timeline
    setTimeout(finish, Math.max(400, 4000 - performance.now()));
    // no skipping, and nothing scrolls until the intro has finished
    var keys = { " ": 1, ArrowDown: 1, ArrowUp: 1, PageDown: 1, PageUp: 1, Home: 1, End: 1, Spacebar: 1 };
    function block(e) { if (!done && (e.type !== "keydown" || keys[e.key])) e.preventDefault(); }
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", block, { passive: false });
    window.addEventListener("scroll", function () { if (!done && scrollY !== 0) window.scrollTo(0, 0); });
  }

  /* ---------- CAROUSELS ---------- */
  var lightbox;
  function carousels() {
    $$(".logo-carousel").forEach(function (car, ci) {
      var imgs = $$(".logo-carousel-image", car);
      if (imgs.length < 2) return;
      var prev = $(".logo-carousel-prev", car);
      var next = $(".logo-carousel-next", car);
      var count = $(".logo-carousel-count", car);
      var len = imgs.length;
      var idx = function () {
        for (var i = 0; i < len; i++) if (imgs[i].classList.contains("is-active")) return i;
        return 0;
      };

      // Is your Script.js already driving this carousel? Probe once.
      var native = false;
      if (next && prev) {
        var before = idx();
        next.click();
        native = idx() !== before;
        if (native) prev.click();
      }

      function show(n) {
        n = (n % len + len) % len;
        imgs.forEach(function (im, i) { im.classList.toggle("is-active", i === n); });
        if (count) count.textContent = (n + 1) + " / " + len;
      }
      function go(n, dir) {
        var cur = idx();
        n = (n % len + len) % len;
        if (n === cur) return;
        car.dataset.dir = dir || (((n - cur + len) % len) <= len / 2 ? "next" : "prev");
        if (native) {
          var fwd = (n - cur + len) % len, back = (cur - n + len) % len;
          var btn = fwd <= back ? next : prev, k = Math.min(fwd, back);
          for (var j = 0; j < k; j++) btn.click();
        } else {
          show(n);
        }
      }

      if (!native) {
        if (next) next.addEventListener("click", function () { car.dataset.dir = "next"; show(idx() + 1); });
        if (prev) prev.addEventListener("click", function () { car.dataset.dir = "prev"; show(idx() - 1); });
      } else {
        if (next) next.addEventListener("pointerdown", function () { car.dataset.dir = "next"; });
        if (prev) prev.addEventListener("pointerdown", function () { car.dataset.dir = "prev"; });
      }
      [next, prev].forEach(function (b) { if (b) b.addEventListener("click", function () { restart(); }); });

      // dots
      var dots = make("div", "cx-dots");
      imgs.forEach(function (_, i) {
        var b = make("button");
        b.type = "button";
        b.setAttribute("aria-label", "Show image " + (i + 1));
        b.addEventListener("click", function (e) { e.stopPropagation(); go(i); restart(); });
        dots.appendChild(b);
      });
      car.appendChild(dots);

      // autoplay progress
      var bar = make("div", "cx-car-progress", "<i></i>");
      var dur = 4200 + ci * 350;
      bar.style.setProperty("--cx-dur", dur + "ms");
      car.appendChild(bar);
      var fill = bar.firstChild;

      // animate on every change (no matter who changed it)
      var last = idx();
      function sync() {
        var n = idx();
        Array.prototype.forEach.call(dots.children, function (b, i) { b.classList.toggle("is-on", i === n); });
        if (n === last) return;
        if (!car.dataset.dir) car.dataset.dir = ((n - last + len) % len) <= len / 2 ? "next" : "prev";
        var old = imgs[last];
        imgs.forEach(function (im) { im.classList.remove("cx-enter", "cx-leave"); });
        void imgs[n].offsetWidth;
        imgs[n].classList.add("cx-enter");
        if (old) {
          old.classList.add("cx-leave");
          setTimeout(function () { old.classList.remove("cx-leave"); }, 1000);
        }
        if (count) {
          count.classList.remove("cx-bump");
          void count.offsetWidth;
          count.classList.add("cx-bump");
        }
        last = n;
        setTimeout(function () { car.dataset.dir = ""; }, 50);
      }
      new MutationObserver(sync).observe(car, { subtree: true, attributes: true, attributeFilter: ["class"] });
      sync();

      // autoplay: only while visible, pauses on hover / focus / lightbox
      var timer = null, visible = false, hovering = false;
      function restart() {
        clearTimeout(timer);
        bar.classList.remove("is-running");
        if (reduce || !visible || hovering || (lightbox && lightbox.isOpen())) return;
        void fill.offsetWidth;
        bar.classList.add("is-running");
        timer = setTimeout(function () { go(idx() + 1, "next"); restart(); }, dur);
      }
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (en) {
          visible = en[0].isIntersecting;
          restart();
        }, { threshold: 0.4 }).observe(car);
      }
      car.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") { hovering = true; clearTimeout(timer); } });
      car.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { hovering = false; restart(); } });
      car.addEventListener("cx:restart", restart);

      // swipe / drag
      var sx = null, sy = 0, moved = false;
      car.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button")) return;
        sx = e.clientX; sy = e.clientY; moved = false;
      });
      car.addEventListener("pointerup", function (e) {
        if (sx === null) return;
        var dx = e.clientX - sx, dy = e.clientY - sy;
        sx = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          moved = true;
          go(idx() + (dx < 0 ? 1 : -1), dx < 0 ? "next" : "prev");
          restart();
        }
      });

      // keyboard
      car.tabIndex = 0;
      car.addEventListener("keydown", function (e) {
        if (e.key === "ArrowRight") { e.preventDefault(); go(idx() + 1, "next"); restart(); }
        if (e.key === "ArrowLeft")  { e.preventDefault(); go(idx() - 1, "prev"); restart(); }
        if (e.key === "Enter" && e.target === car) openLB();
      });

      // lightbox on click
      function openLB() {
        if (!lightbox) lightbox = buildLightbox();
        lightbox.open(imgs, idx(), function (n) { go(n); }, restart);
        clearTimeout(timer);
        bar.classList.remove("is-running");
      }
      imgs.forEach(function (im) {
        im.addEventListener("click", function () { if (!moved) openLB(); moved = false; });
      });

      car.setAttribute("data-cursor", "view");
    });
  }

  function buildLightbox() {
    var box = make("div", "cx-lightbox",
      '<img alt="">' +
      '<button class="cx-lb-close" type="button" aria-label="Close">✕</button>' +
      '<button class="cx-lb-prev" type="button" aria-label="Previous">‹</button>' +
      '<button class="cx-lb-next" type="button" aria-label="Next">›</button>' +
      '<span class="cx-lb-count"></span>');
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    d.body.appendChild(box);
    var img = $("img", box), cnt = $(".cx-lb-count", box);
    var list = [], i = 0, onGo = null, onClose = null, open = false;

    function render(anim) {
      img.src = list[i].currentSrc || list[i].src;
      img.alt = list[i].alt;
      cnt.textContent = (i + 1) + " / " + list.length;
      if (anim) { img.classList.remove("cx-swap"); void img.offsetWidth; img.classList.add("cx-swap"); }
    }
    function step(n) { i = (i + n + list.length) % list.length; render(true); if (onGo) onGo(i); }
    function close() {
      open = false;
      box.classList.remove("is-open");
      d.body.style.overflow = "";
      if (onClose) onClose();
    }
    $(".cx-lb-close", box).addEventListener("click", close);
    $(".cx-lb-prev", box).addEventListener("click", function () { step(-1); });
    $(".cx-lb-next", box).addEventListener("click", function () { step(1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    d.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    });
    return {
      isOpen: function () { return open; },
      open: function (imgs, start, go, closed) {
        list = imgs; i = start; onGo = go; onClose = closed; open = true;
        render(false);
        box.classList.add("is-open");
        d.body.style.overflow = "hidden";
        $(".cx-lb-close", box).focus({ preventScroll: true });
      }
    };
  }

  /* ---------- MARQUEE: skews with scroll speed ---------- */
  function marquee() {
    var win = $(".brand-marquee-window");
    if (!win || reduce) return;
    var lastY = scrollY, skew = 0, target = 0;
    window.addEventListener("scroll", function () {
      target = Math.max(-10, Math.min(10, (scrollY - lastY) * 0.4));
      lastY = scrollY;
    }, { passive: true });
    (function loop() {
      skew += (target - skew) * 0.12;
      target *= 0.9;
      win.style.transform = Math.abs(skew) > 0.05 ? "skewX(" + (-skew).toFixed(2) + "deg)" : "";
      raf(loop);
    })();
  }

  /* ---------- BUTTONS: magnetic + shine + ripple ---------- */
  function buttons() {
    $$(".primary-btn, .talk-btn").forEach(function (b) {
      b.appendChild(make("span", "cx-shine"));
      if (fine && !reduce) {
        b.addEventListener("pointermove", function (e) {
          var r = b.getBoundingClientRect();
          var x = (e.clientX - r.left - r.width / 2) * 0.25;
          var y = (e.clientY - r.top - r.height / 2) * 0.35;
          b.style.translate = x.toFixed(1) + "px " + y.toFixed(1) + "px";
        });
        b.addEventListener("pointerleave", function () { b.style.translate = ""; });
      }
    });
    $$(".primary-btn, .talk-btn, .service-card, .logo-carousel-arrow").forEach(function (b) {
      b.addEventListener("pointerdown", function (e) {
        if (reduce) return;
        var r = b.getBoundingClientRect();
        var s = make("span", "cx-ripple");
        s.style.left = (e.clientX - r.left) + "px";
        s.style.top = (e.clientY - r.top) + "px";
        b.appendChild(s);
        setTimeout(function () { s.remove(); }, 700);
      });
    });
  }

  /* ---------- HERO / PAGE HERO / CTA ---------- */
  function heroExtras() {
    if (reduce) return;
    var hero = $(".hero"), logo = $(".glass-logo");
    if (hero && logo && fine) {
      hero.addEventListener("pointermove", function (e) {
        var r = hero.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        logo.style.translate = (x * 30).toFixed(1) + "px " + (y * 30).toFixed(1) + "px";
      });
      hero.addEventListener("pointerleave", function () { logo.style.translate = ""; });
    }

    $$(".page-hero, .cta-section").forEach(function (sec) {
      var orb = make("div", "cx-orb");
      orb.style.left = "75%";
      orb.style.top = "40%";
      sec.insertBefore(orb, sec.firstChild);
      if (fine) {
        sec.addEventListener("pointermove", function (e) {
          var r = sec.getBoundingClientRect();
          orb.style.left = (e.clientX - r.left) + "px";
          orb.style.top = (e.clientY - r.top) + "px";
        });
      }
    });

    // giant outlined text that drifts as you scroll
    $$(".cta-section, .page-hero").forEach(function (sec, k) {
      var h = $("h1, h2", sec);
      if (!h) return;
      var word = (h.textContent || "").replace(/\s+/g, " ").trim();
      var t = make("div", "cx-bg-text");
      t.setAttribute("aria-hidden", "true");
      t.textContent = (word + " · ").repeat(4);
      sec.insertBefore(t, sec.firstChild);
      var dir = k % 2 ? 1 : -1;
      function move() {
        var r = sec.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          var p = (innerHeight - r.top) / (innerHeight + r.height);
          t.style.transform = "translateX(" + (dir * (p * 40 - 20) - 10).toFixed(2) + "%)";
        }
      }
      window.addEventListener("scroll", function () { raf(move); }, { passive: true });
      move();
    });
  }

  /* ---------- CONTACT FORM ---------- */
  function forms() {
    $$(".contact-form").forEach(function (f) {
      $$("input, select, textarea", f).forEach(function (field) {
        var lab = field.id && f.querySelector('label[for="' + field.id + '"]');
        if (!lab) return;
        field.addEventListener("focus", function () { lab.classList.add("cx-focus"); });
        field.addEventListener("blur", function () { lab.classList.remove("cx-focus"); });
      });
      f.addEventListener("submit", function () {
        f.classList.remove("cx-sent");
        void f.offsetWidth;
        f.classList.add("cx-sent");
      });
    });
  }

  /* ---------- BASE DECOR (same colours, more depth) ----------
     - giant outlined section words that drift sideways as you scroll
     - soft green spotlights that slowly breathe in each section
     - faint design-grid column lines + a light that follows the mouse
     - fine film grain over everything */
  function baseDecor() {
    var words = [
      [".about-content", "ABOUT"], [".services-section", "SERVICES"],
      [".portfolio-section", "PORTFOLIO"], [".contact-layout", "CONTACT"],
      ["main > .section:not(.about-content):not(.services-section):not(.portfolio-section):not(.contact-layout)", "SERVICES"]
    ];
    var marks = [];
    words.forEach(function (wd) {
      $$(wd[0]).forEach(function (sec, k) {
        if (sec.querySelector(":scope > .cx-wm")) return;
        sec.classList.add("cx-deco");
        var wm = make("div", "cx-wm");
        wm.setAttribute("aria-hidden", "true");
        wm.textContent = wd[1];
        sec.insertBefore(wm, sec.firstChild);
        var glow = make("div", "cx-sec-glow");
        glow.setAttribute("aria-hidden", "true");
        sec.insertBefore(glow, sec.firstChild);
        marks.push({ sec: sec, el: wm, dir: marks.length % 2 ? -1 : 1 });
      });
    });
    function measureMarks() {
      marks.forEach(function (m) {
        var r = m.sec.getBoundingClientRect();
        m.top = r.top + scrollY; m.h = r.height;
      });
    }
    function drift() {
      var sy = scrollY, vh = innerHeight;
      marks.forEach(function (m) {
        var top = m.top - sy;
        if (top + m.h < 0 || top > vh) return;
        var p = (vh - top) / (vh + Math.min(m.h, vh * 2));
        m.el.style.transform = "translate3d(" + (m.dir * (p * 22 - 11)).toFixed(2) + "%,0,0)";
      });
    }
    measureMarks();
    window.addEventListener("load", function () { measureMarks(); drift(); });
    window.addEventListener("resize", function () { measureMarks(); drift(); });
    setTimeout(function () { measureMarks(); drift(); }, 1500);
    if (!reduce) {
      var tk = false;
      window.addEventListener("scroll", function () { if (!tk) { tk = true; raf(function () { drift(); tk = false; }); } }, { passive: true });
    }
    drift();

    // fixed layers: column lines, mouse light, grain
    var cols = make("div", "cx-cols", "<i></i><i></i><i></i><i></i><i></i>");
    var light = make("div", "cx-light");
    [cols, light].forEach(function (el) { el.setAttribute("aria-hidden", "true"); });
    d.body.insertBefore(cols, d.body.firstChild);
    d.body.insertBefore(light, d.body.firstChild);
    if (fine && !reduce) {
      var lx = innerWidth / 2, ly = innerHeight / 2, tx = lx, ty = ly, on = false;
      d.addEventListener("pointermove", function (e) {
        tx = e.clientX; ty = e.clientY;
        light.classList.add("is-on");
        if (!on) { on = true; raf(loop); }
      }, { passive: true });
      function loop() {
        lx += (tx - lx) * 0.08; ly += (ty - ly) * 0.08;
        light.style.transform = "translate3d(" + lx.toFixed(1) + "px," + ly.toFixed(1) + "px,0)";
        if (Math.abs(tx - lx) > 0.3 || Math.abs(ty - ly) > 0.3) raf(loop); else on = false;
      }
    }
  }

  /* ---------- BUTTERY SMOOTH SCROLL ----------
     Mouse-wheel scrolling glides to its target instead of jumping
     (runs at your screen's full refresh rate — 60, 120, 144 Hz…).
     Anchor links (#portfolio, #contact …) glide the same way. */
  /* pause decorative animations that are off-screen → more frames for scrolling */
  function pauseOffscreen() {
    if (!("IntersectionObserver" in window)) return;
    var ob = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("cx-off", !e.isIntersecting); });
    }, { rootMargin: "100px 0px" });
    $$(".hero, .brand-marquee, main > section, .footer").forEach(function (el) { ob.observe(el); });
  }

  function smoothScroll() {
    if (reduce) return;                        // (touch screens never send wheel events, so phones keep native scroll)
    root.style.scrollBehavior = "auto";        // the JS does the smoothing now
    var cur = scrollY, target = scrollY, running = false, lastT = 0;
    var ease = 0.075;                          // lower = silkier/longer glide
    function maxY() { return d.documentElement.scrollHeight - innerHeight; }
    function clamp(v) { return Math.max(0, Math.min(maxY(), v)); }
    function start() { if (!running) { running = true; lastT = performance.now(); raf(loop); } }
    function loop(now) {
      var dt = Math.min(64, now - lastT); lastT = now;
      var k = 1 - Math.pow(1 - ease, dt / 16.667);   // same feel at any refresh rate
      cur += (target - cur) * k;
      if (Math.abs(target - cur) < 0.4) { cur = target; running = false; }
      window.scrollTo(0, cur);
      if (running) raf(loop);
    }
    function scrollable(el) {
      while (el && el !== d.body && el !== root) {
        var oy = getComputedStyle(el).overflowY;
        if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) return true;
        el = el.parentElement;
      }
      return false;
    }
    window.addEventListener("wheel", function (e) {
      if (e.defaultPrevented || e.ctrlKey) return;
      if (root.classList.contains("cx-intro-playing") || d.body.style.overflow === "hidden") return;
      if (scrollable(e.target)) return;
      e.preventDefault();
      var dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      dy = Math.max(-260, Math.min(260, dy)) * 1.1;   // even, consistent steps per wheel notch
      if (!running) cur = target = scrollY;
      target = clamp(target + dy);
      start();
    }, { passive: false });
    // keyboard / scrollbar drag / back-to-top: keep in sync
    window.addEventListener("scroll", function () { if (!running) cur = target = scrollY; }, { passive: true });
    // smooth anchor links
    d.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.defaultPrevented) return;
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var t = d.querySelector(id);
      if (!t) return;
      e.preventDefault();
      var off = parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
      cur = scrollY;
      target = clamp(t.getBoundingClientRect().top + scrollY - off);
      ease = 0.06;
      start();
      setTimeout(function () { ease = 0.075; }, 1800);
      if (history.pushState) history.pushState(null, "", id);
    });
  }

  /* ---------- CUSTOM CURSOR ---------- */
  function cursor() {
    if (!fine || reduce) return;
    var ring = make("div", "cx-cursor is-hidden", "<span>VIEW</span>");
    var dot = make("div", "cx-cursor-dot is-hidden");
    d.body.appendChild(ring);
    d.body.appendChild(dot);
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    d.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = "translate(" + mx + "px," + my + "px)";
      ring.classList.remove("is-hidden"); dot.classList.remove("is-hidden");
      var t = e.target;
      var view = t.closest && t.closest("[data-cursor='view']") && !t.closest("button");
      var link = t.closest && t.closest("a, button, select, input, textarea, label");
      ring.classList.toggle("is-view", !!view);
      ring.classList.toggle("is-link", !view && !!link);
    });
    d.addEventListener("pointerleave", function () { ring.classList.add("is-hidden"); dot.classList.add("is-hidden"); });
    (function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = "translate(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px)";
      raf(loop);
    })();
  }
})();
