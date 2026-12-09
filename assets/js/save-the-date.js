(function () {
  "use strict";

  var W = window.WEDDING;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var NS = "http://www.w3.org/2000/svg";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Small seeded random so the hand-drawn bits look the same on every visit.
  function rng(seed) {
    return function () {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
  }
  var f = function (n) { return Math.round(n * 10) / 10; };

  /* ════════════════  DRAWN ELEMENTS  ════════════════ */

  // Wax seal: a slightly irregular blob.
  (function drawSeal() {
    var r = rng(21082027), pts = [], n = 26;
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2;
      var rad = 53 + (r() - .5) * 4.5 + (i % 7 === 3 ? 2.6 : 0);
      pts.push([60 + Math.cos(a) * rad, 60 + Math.sin(a) * rad]);
    }
    $("#sealEdge").setAttribute("d", smoothClosed(pts));
  })();

  // Catmull-Rom through points -> closed bezier path
  function smoothClosed(p) {
    var d = "M" + f(p[0][0]) + " " + f(p[0][1]);
    for (var i = 0; i < p.length; i++) {
      var p0 = p[(i - 1 + p.length) % p.length], p1 = p[i], p2 = p[(i + 1) % p.length], p3 = p[(i + 2) % p.length];
      d += " C" + f(p1[0] + (p2[0] - p0[0]) / 6) + " " + f(p1[1] + (p2[1] - p0[1]) / 6) + " " +
        f(p2[0] - (p3[0] - p1[0]) / 6) + " " + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + f(p2[0]) + " " + f(p2[1]);
    }
    return d + "Z";
  }

  // Olive branch builder. stem(t) returns [x, y] for t in 0..1 (base -> tip).
  function branch(opts) {
    var r = rng(opts.seed || 7);
    var g = document.createElementNS(NS, "g");
    var step = 1 / 60, d = "";
    for (var t = 0; t <= 1.0001; t += step) {
      var p = opts.stem(t);
      d += (t ? " L" : "M") + f(p[0]) + " " + f(p[1]);
    }
    var stem = document.createElementNS(NS, "path");
    stem.setAttribute("d", d);
    stem.setAttribute("fill", "none");
    stem.setAttribute("stroke", opts.stemColor);
    stem.setAttribute("stroke-width", opts.stemWidth || 1.6);
    stem.setAttribute("stroke-linecap", "round");
    g.appendChild(stem);

    var count = opts.leaves;
    for (var i = 0; i < count; i++) {
      var tt = .07 + (i / (count - 1)) * .9;
      var a = opts.stem(tt), b = opts.stem(Math.min(1, tt + .01));
      var ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      var side = (i % 2 ? 1 : -1) * (opts.flip ? -1 : 1);
      var spread = 34 + r() * 18;
      var Lf = opts.leafLen * (1 - tt * .42) * (.85 + r() * .3);
      var Wd = Lf * .2;
      var leaf = document.createElementNS(NS, "path");
      leaf.setAttribute("d", "M0 0 C" + f(Lf * .28) + " " + f(-Wd) + " " + f(Lf * .72) + " " + f(-Wd) + " " + f(Lf) + " 0 C" +
        f(Lf * .72) + " " + f(Wd) + " " + f(Lf * .28) + " " + f(Wd) + " 0 0Z");
      leaf.setAttribute("transform", "translate(" + f(a[0]) + " " + f(a[1]) + ") rotate(" + f(ang + side * spread) + ")");
      leaf.setAttribute("fill", opts.leafColors[Math.floor(r() * opts.leafColors.length)]);
      g.appendChild(leaf);
      if (opts.vein) {
        var v = document.createElementNS(NS, "path");
        v.setAttribute("d", "M1 0 L" + f(Lf * .85) + " 0");
        v.setAttribute("transform", leaf.getAttribute("transform"));
        v.setAttribute("stroke", opts.vein);
        v.setAttribute("stroke-width", ".6");
        g.appendChild(v);
      }
    }
    (opts.olives || []).forEach(function (o) {
      var a = opts.stem(o.t);
      var cx = a[0] + o.dx, cy = a[1] + o.dy;
      var stalk = document.createElementNS(NS, "path");
      stalk.setAttribute("d", "M" + f(a[0]) + " " + f(a[1]) + " Q" + f(a[0] + o.dx * .4) + " " + f(cy - 2) + " " + f(cx) + " " + f(cy - 6));
      stalk.setAttribute("stroke", opts.stemColor);
      stalk.setAttribute("stroke-width", "1");
      stalk.setAttribute("fill", "none");
      g.appendChild(stalk);
      var e = document.createElementNS(NS, "ellipse");
      e.setAttribute("cx", f(cx)); e.setAttribute("cy", f(cy));
      e.setAttribute("rx", "5"); e.setAttribute("ry", "6.6");
      e.setAttribute("fill", o.color || "#4f5040");
      g.appendChild(e);
      var hl = document.createElementNS(NS, "ellipse");
      hl.setAttribute("cx", f(cx - 1.6)); hl.setAttribute("cy", f(cy - 2.4));
      hl.setAttribute("rx", "1.4"); hl.setAttribute("ry", "2");
      hl.setAttribute("fill", "rgba(255,255,255,.35)");
      g.appendChild(hl);
    });
    return g;
  }

  function cubic(p0, p1, p2, p3) {
    return function (t) {
      var u = 1 - t;
      return [
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ];
    };
  }

  // Olive vine tucked on the envelope corner (two crossed sprigs)
  (function () {
    var olive = ["#7b7a5f", "#6A6A53", "#8a8868", "#5c5d47", "#9B9879"];
    [
      { cls: "s1", seed: 11, stem: cubic([44, 396], [22, 280], [96, 160], [64, 8]), leaves: 22, len: 40,
        olives: [{ t: .42, dx: 10, dy: 12 }, { t: .47, dx: -11, dy: 13, color: "#5c5d47" }, { t: .62, dx: 9, dy: 11, color: "#4D342D" }] },
      { cls: "s2", seed: 23, stem: cubic([60, 396], [80, 300], [30, 170], [56, 30]), leaves: 16, len: 34,
        olives: [{ t: .55, dx: -10, dy: 12, color: "#4f5040" }] },
    ].forEach(function (o) {
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "0 0 120 400");
      svg.setAttribute("class", o.cls);
      svg.appendChild(branch({
        seed: o.seed, stem: o.stem, leaves: o.leaves, leafLen: o.len,
        stemColor: "#6A6A53", stemWidth: 1.8, leafColors: olive,
        vein: "rgba(241,235,225,.45)", olives: o.olives,
      }));
      $("#sprig").appendChild(svg);
    });

    // a few loose leaves on the "table"
    [[4, 34, -30, 1], [30, 70, 48, .85], [62, 22, 112, .75]].forEach(function (l, i) {
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", "-4 -10 48 20");
      svg.style.left = l[0] + "%";
      svg.style.top = l[1] + "%";
      svg.style.width = (34 * l[3]) + "%";
      svg.style.rotate = l[2] + "deg";
      svg.innerHTML = '<path d="M0 0 C11 -8 29 -8 40 0 C29 8 11 8 0 0Z" fill="' + olive[i] + '"/>' +
        '<path d="M2 0 L36 0" stroke="rgba(241,235,225,.45)" stroke-width=".7"/>';
      $("#leaves").appendChild(svg);
    });
  })();

  // Square "Save the Date" card: soft scalloped cream edge around a linen panel
  (function () {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    function scallops(a, n, depth) {
      var side = 200 - 2 * a, step = side / n, h = step / 2, k = depth, d = "M" + a + " " + a, i;
      for (i = 0; i < n; i++) d += " a" + f(h) + " " + f(k) + " 0 0 1 " + f(step) + " 0";
      for (i = 0; i < n; i++) d += " a" + f(k) + " " + f(h) + " 0 0 1 0 " + f(step);
      for (i = 0; i < n; i++) d += " a" + f(h) + " " + f(k) + " 0 0 1 " + f(-step) + " 0";
      for (i = 0; i < n; i++) d += " a" + f(k) + " " + f(h) + " 0 0 1 0 " + f(-step);
      return d + "Z";
    }
    var html =
      // one soft scalloped cream edge around a linen panel with a fine keyline
      '<path d="' + scallops(8, 10, 4.5) + '" fill="#FBF8F3"/>' +
      '<rect x="24" y="24" width="152" height="152" fill="#DDCCB7"/>' +
      '<rect x="31" y="31" width="138" height="138" fill="none" stroke="rgba(77,52,45,.28)" stroke-width=".8"/>';
    svg.innerHTML = html;
    $("#sdLace").appendChild(svg);
  })();

  // Extra olive vines that appear as the envelope opens
  (function () {
    var olive = ["#7b7a5f", "#6A6A53", "#8a8868", "#5c5d47", "#9B9879"];
    function vine(target, viewBox, opts) {
      var svg = document.createElementNS(NS, "svg");
      svg.setAttribute("viewBox", viewBox);
      svg.setAttribute("preserveAspectRatio", "xMidYMid meet");
      opts.forEach(function (o) {
        svg.appendChild(branch({
          seed: o.seed, stem: o.stem, leaves: o.leaves, leafLen: o.len, flip: o.flip,
          stemColor: "#6A6A53", stemWidth: o.w || 1.6, leafColors: olive,
          vein: "rgba(241,235,225,.45)", olives: o.olives || [],
        }));
      });
      $(target).appendChild(svg);
    }
    // long trailing vine down the right side of the envelope
    vine("#cascade", "0 0 140 560", [
      { seed: 41, stem: cubic([96, 6], [150, 150], [20, 300], [70, 552]), leaves: 34, len: 34, w: 1.8,
        olives: [{ t: .3, dx: 10, dy: 12 }, { t: .34, dx: -10, dy: 13, color: "#5c5d47" }, { t: .7, dx: 9, dy: 11, color: "#4D342D" }] },
      { seed: 43, stem: cubic([90, 40], [40, 120], [60, 200], [24, 262]), leaves: 14, len: 26, flip: true,
        olives: [{ t: .6, dx: -9, dy: 11, color: "#4f5040" }] },
    ]);
    // sprig tucked under the square card, reaching left
    vine("#sdSprig", "0 0 260 160", [
      { seed: 51, stem: cubic([250, 90], [180, 70], [90, 120], [8, 60]), leaves: 20, len: 30,
        olives: [{ t: .5, dx: 4, dy: 14, color: "#5c5d47" }] },
      { seed: 53, stem: cubic([240, 100], [180, 140], [120, 150], [60, 148]), leaves: 12, len: 24, flip: true },
    ]);
    // small sprig on the name card, peeking out from behind the photo
    vine("#cardSprig", "0 0 120 200", [
      { seed: 61, stem: cubic([90, 196], [80, 130], [30, 90], [40, 6]), leaves: 14, len: 28,
        olives: [{ t: .45, dx: 9, dy: 11 }] },
    ]);
  })();

  // Closing crest wreath
  (function () {
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    function arc(fromDeg, toDeg, mirror) {
      return function (t) {
        var a = (fromDeg + (toDeg - fromDeg) * t) * Math.PI / 180;
        var x = 100 + Math.cos(a) * 82, y = 100 + Math.sin(a) * 82;
        return [mirror ? 200 - x : x, y];
      };
    }
    [false, true].forEach(function (m, i) {
      svg.appendChild(branch({
        seed: 31 + i,
        stem: arc(102, 252, m),
        leaves: 18,
        leafLen: 24,
        flip: m,
        stemColor: "currentColor",
        stemWidth: 1.2,
        leafColors: ["currentColor"],
      }));
    });
    $$(".crest__wreath").forEach(function (el) { el.appendChild(svg.cloneNode(true)); });
  })();

  /* ════════════════  ENVELOPE  ════════════════ */

  var envelope = $("#envelope");
  // decode the photo in the envelope now, not at the moment the flap opens
  $$("img", envelope).forEach(function (img) { if (img.decode) img.decode().catch(function () {}); });
  var opened = false;

  var params = new URLSearchParams(location.search);

  // How the envelope opens: "photo" (into the lake photo) or "cards" (the original).
  // Set openStyle in config.js, or try one with ?open=cards / ?open=photo
  var openStyle = (params.get("open") || W.openStyle || "cards") === "photo" ? "photo" : "cards";
  document.body.classList.add("mode-" + openStyle);
  if (openStyle === "photo") {
    // the lake photo is already up top, so the closing footer gets a different one
    var cp = $("#closingPhoto");
    cp.src = "../assets/img/running-in-field.jpg";
    cp.alt = "Sara and Luca running hand in hand across the grass, laughing";
    cp.style.objectPosition = "50% 62%";
  }

  function finishOpening() {
    document.body.classList.remove("is-sealed");
    document.body.classList.add("is-open");
    window.scrollTo(0, 0);
    startReveals();
  }

  // Grow the photo out of the card until it fills the screen.
  function expandPhoto() {
    var reveal = $("#reveal");
    var r = $("#lettercard").getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    reveal.style.transition = "none";
    reveal.style.clipPath = "inset(" + [r.top, vw - r.right, vh - r.bottom, r.left]
      .map(function (n) { return Math.max(0, n) + "px"; }).join(" ") + " round 3px)";
    reveal.offsetWidth; // apply the starting clip before animating
    reveal.classList.add("is-expanding");
    reveal.style.transition = "clip-path 1.35s cubic-bezier(.65, 0, .2, 1)";
    reveal.style.clipPath = "inset(0px 0px 0px 0px round 0px)";
    setTimeout(function () {
      reveal.style.transition = "";
      reveal.style.clipPath = "";
      finishOpening();
    }, 1450);
  }

  function openEnvelope() {
    if (opened) return;
    opened = true;
    envelope.removeAttribute("role");
    envelope.removeAttribute("tabindex");
    document.body.classList.add("is-opening");
    if (openStyle === "photo") {
      if (reduceMotion) { $("#reveal").classList.add("is-expanding"); finishOpening(); }
      else setTimeout(expandPhoto, 2450);
      return;
    }
    // unlock scrolling once the last card has landed, so nothing changes mid-animation
    setTimeout(finishOpening, reduceMotion ? 0 : 3450);
  }
  envelope.addEventListener("click", function () {
    if (opened) scrollToDetails(); else openEnvelope();
  });

  // After it has opened: the "Scroll" cue (or tapping the envelope again) glides down to the details
  function scrollToDetails() {
    if (!document.body.classList.contains("is-open")) return; // still mid-animation
    $("#details").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  }
  $("#scrollCue").addEventListener("click", scrollToDetails);
  // the cue fades away for good once they start scrolling
  function markScrolled() {
    if (window.scrollY > 40 && document.body.classList.contains("is-open")) {
      document.body.classList.add("has-scrolled");
      window.removeEventListener("scroll", markScrolled);
    }
  }
  window.addEventListener("scroll", markScrolled, { passive: true });
  envelope.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEnvelope(); }
  });
  // Enter or Space opens it straight away (no focus ring drawn round the envelope)
  document.addEventListener("keydown", function (e) {
    if (opened || e.target !== document.body) return;
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openEnvelope(); }
  });

  /* ════════════════  SCROLL REVEALS  ════════════════ */

  function startReveals() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("is-visible");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el, i) {
      el.style.transitionDelay = (el.closest(".announce") ? Math.min(i, 8) * 70 : 0) + "ms";
      io.observe(el);
    });
  }

  /* ════════════════  COUNTDOWN  ════════════════ */

  var target = new Date(W.dateISO).getTime();
  var cd = { d: $("#cdDays"), h: $("#cdHours"), m: $("#cdMins"), s: $("#cdSecs") };
  function pad(n, l) { n = String(n); while (n.length < l) n = "0" + n; return n; }
  function tick() {
    var diff = Math.max(0, target - Date.now());
    var s = Math.floor(diff / 1000);
    cd.d.textContent = pad(Math.floor(s / 86400), 3);
    cd.h.textContent = pad(Math.floor((s % 86400) / 3600), 2);
    cd.m.textContent = pad(Math.floor((s % 3600) / 60), 2);
    cd.s.textContent = pad(s % 60, 2);
  }
  tick();
  setInterval(tick, 1000);

  /* ════════════════  CALENDAR  ════════════════ */

  var v = W.venue;
  var where = v.name + ", " + v.street + ", " + v.city + ", " + v.region + " " + v.postal;
  var title = W.couple.one.first + " & " + W.couple.two.first + "'s Wedding";
  var details = "Save the date! Formal invitation to follow.";

  $("#gcalLink").href = "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(title) +
    "&dates=20270821/20270822" +
    "&details=" + encodeURIComponent(details) +
    "&location=" + encodeURIComponent(where);

  $("#outlookLink").href = "https://outlook.live.com/calendar/0/deeplink/compose?path=%2Fcalendar%2Faction%2Fcompose&rru=addevent" +
    "&subject=" + encodeURIComponent(title) +
    "&startdt=2027-08-21&enddt=2027-08-22&allday=true" +
    "&body=" + encodeURIComponent(details) +
    "&location=" + encodeURIComponent(where);
  // Apple links to assets/sara-and-luca-wedding.ics, which opens straight into Calendar on iPhone and Mac

  // One "Add to calendar" button that opens a small menu
  var calToggle = $("#calToggle"), calMenu = $("#calMenu");
  function setCalMenu(open) {
    calMenu.hidden = !open;
    calToggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  calToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    setCalMenu(calMenu.hidden);
  });
  $$("a", calMenu).forEach(function (link) { link.addEventListener("click", function () { setCalMenu(false); }); });
  document.addEventListener("click", function (e) {
    if (!calMenu.hidden && !calMenu.contains(e.target)) setCalMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !calMenu.hidden) { setCalMenu(false); calToggle.focus(); }
  });

  if (W.websiteUrl) {
    var site = $("#siteLink");
    site.href = W.websiteUrl;
    site.hidden = false;
  }

  /* ════════════════  QUESTIONS FROM THE HOST  ════════════════ */

  var form = $("#hostForm");
  var STORE = "std-reply";

  $$('input[name="hotel"]', form).forEach(function (i) {
    i.addEventListener("change", function () {
      i.closest(".q").classList.remove("has-error");
    });
  });

  // Prefill from a previous reply on this device
  try {
    var prev = JSON.parse(localStorage.getItem(STORE) || "null");
    if (prev) {
      ["name", "partner", "street", "unit", "city", "region", "postal", "country"].forEach(function (k) {
        if (prev[k]) form.elements[k].value = prev[k];
      });
      if (prev.hotel) $$('input[name="hotel"]', form).forEach(function (i) { i.checked = i.value === prev.hotel; });
    }
  } catch (e) { /* storage unavailable: fine */ }

  $$(".field", form).forEach(function (el) {
    el.addEventListener("input", function () {
      el.classList.remove("is-invalid");
      var q = el.closest(".q");
      if (q && !$$(".field.is-invalid", q).length) q.classList.remove("has-error");
    });
  });

  function validate() {
    var firstBad = null;
    $$(".q", form).forEach(function (q) { q.classList.remove("has-error"); });
    $$("[required]", form).forEach(function (el) {
      var bad = !el.value.trim();
      el.classList.toggle("is-invalid", bad);
      if (bad) {
        el.closest(".q").classList.add("has-error");
        if (!firstBad) firstBad = el;
      }
    });
    if (!form.elements.hotel.value) {
      var hq = $('input[name="hotel"]', form).closest(".q");
      hq.classList.add("has-error");
      if (!firstBad) firstBad = $('input[name="hotel"]', form);
    }
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      firstBad.closest(".q").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      return false;
    }
    return true;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    $("#submitError").hidden = true;
    if (!validate()) return;

    var el = form.elements;
    var payload = {
      name: el.name.value.trim(),
      partner: el.partner.value.trim(),
      street: el.street.value.trim(),
      unit: el.unit.value.trim(),
      city: el.city.value.trim(),
      region: el.region.value.trim(),
      postal: el.postal.value.trim().toUpperCase(),
      country: el.country.value.trim(),
      hotel: el.hotel.value,
      website: el.website.value, // spam trap
    };

    var btn = $("#submitBtn");
    var label = btn.querySelector("span");
    var original = label.textContent;
    btn.disabled = true;
    label.textContent = "Sending…";

    send(payload).then(function () {
      try { localStorage.setItem(STORE, JSON.stringify(payload)); } catch (err) { /* fine */ }
      form.hidden = true;
      var t = $("#thanks");
      t.hidden = false;
      t.focus({ preventScroll: true });
      t.closest(".card").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    }).catch(function (err) {
      console.error(err);
      $("#submitError").hidden = false;
    }).then(function () {
      btn.disabled = false;
      label.textContent = original;
    });
  });

  function send(payload) {
    if (!W.formEndpoint) {
      // Test mode — nothing is sent anywhere until formEndpoint is set in config.js
      console.info("[save the date] Test mode, reply not sent:", payload);
      return new Promise(function (res) { setTimeout(res, 700); });
    }
    // Google Apps Script accepts a simple text/plain POST; the response is opaque (no-cors).
    return fetch(W.formEndpoint, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
    });
  }

  $("#againBtn").addEventListener("click", function () {
    $("#thanks").hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();
