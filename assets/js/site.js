
const KAHEL_CONFIG = {
  // Where Log in goes: the Kahel web app (sign-in by emailed code)
  loginUrl: "https://app.librongkahel.online",

  // Your Telegram bot's username, without the @ (example: KahelBot)
  telegramBot: "kahel_app_bot",

  // Your Facebook page for Messenger (page username or page id)
  facebookPage: "1599409729912227",

  // Limited offer: lifetime access for the first clients on each plan.
  // Update "claimed" whenever a lifetime slot on that plan is sold.
  // When claimed reaches total, that plan switches back to "annual plan".
  lifetime: {
    starter: { total: 20, claimed: 8 },
    duo:     { total: 20, claimed: 4 },
    pro:     { total: 20, claimed: 5 }
  },

  // Optional public email shown in the footer; leave "" to hide it
  contactEmail: ""
};

(function () {
  const C = KAHEL_CONFIG;
  document.documentElement.classList.add("js");

  /* ---------- Login button ---------- */
  document.querySelectorAll("[data-signin]").forEach(function (a) {
    if (C.loginUrl) {
      a.href = C.loginUrl;
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); alertMissing("Login link"); });
    }
  });

  /* ---------- Get access: opens the payment form ----------
     ?plan=<plan> preselects the plan the visitor tapped.
     The Custom plan goes to the message form instead. */
  const siteRoot = (document.currentScript && document.currentScript.src)
    ? new URL("../../", document.currentScript.src).href : "/";
  document.querySelectorAll("[data-getaccess]").forEach(function (a) {
    const plan = (a.getAttribute("data-plan") || "").toLowerCase();
    if (plan === "custom") { a.href = siteRoot + "index.html#contact"; return; }
    a.href = siteRoot + "get-access.html" +
      (/^(starter|duo|pro)$/.test(plan) ? "?plan=" + plan : "");
  });

  /* ---------- Message us on Telegram: opens the Telegram bot ---------- */
  document.querySelectorAll("[data-telegram]").forEach(function (a) {
    const bot = (C.telegramBot || "").replace(/^@/, "").trim();
    if (bot) {
      const plan = a.getAttribute("data-plan") || "website";
      a.href = "https://t.me/" + bot + "?start=" + encodeURIComponent(plan);
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); alertMissing("Telegram bot"); });
    }
  });

  /* ---------- Message us on Facebook: opens the page's Messenger ---------- */
  document.querySelectorAll("[data-messenger]").forEach(function (a) {
    const page = (C.facebookPage || "").trim();
    if (page) {
      a.href = "https://m.me/" + encodeURIComponent(page);
      a.target = "_blank";
      a.rel = "noopener";
    } else {
      a.addEventListener("click", function (e) { e.preventDefault(); alertMissing("Facebook page"); });
    }
  });

  function alertMissing(what) {
    // Only shows while the site is not yet connected (see KAHEL_CONFIG above).
    window.alert("Almost there: the " + what + " is not connected yet. Add it in assets/js/site.js.");
  }

  /* ---------- Email in footer ---------- */
  document.querySelectorAll("[data-email]").forEach(function (a) {
    if (C.contactEmail) {
      a.href = "mailto:" + C.contactEmail;
      a.textContent = C.contactEmail;
    } else {
      (a.closest("li") || a).hidden = true;
    }
  });

  /* ---------- Lifetime offer counters (one per plan) ---------- */
  document.querySelectorAll("[data-plan-card]").forEach(function (card) {
    const cfg = (C.lifetime || {})[card.getAttribute("data-plan-card")];
    const offer = card.querySelector("[data-offer]");
    const annual = card.querySelector("[data-annual]");
    const term = card.querySelector("[data-term]");
    if (!cfg || !offer) return;
    const total = Math.max(1, Number(cfg.total) || 20);
    const claimed = Math.min(total, Math.max(0, Number(cfg.claimed) || 0));
    if (claimed >= total) {
      // Offer is over: show the normal annual plan, without strikethrough.
      offer.hidden = true;
      if (term) term.hidden = true;
      if (annual) annual.outerHTML = "<span>annual plan</span>";
      return;
    }
    const meter = offer.querySelector("[data-meter]");
    meter.setAttribute("aria-valuemax", String(total));
    meter.setAttribute("aria-valuenow", String(claimed));
    meter.querySelector("span").style.width = (claimed / total * 100) + "%";
    offer.querySelector("[data-total]").textContent = String(total);
    offer.querySelector("[data-offer-count]").textContent =
      claimed + " of " + total + " claimed, " + (total - claimed) + " left";
  });

  /* ---------- Year in footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Mobile menu ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); }
    });
  }

  /* ---------- Audience switch (owners / accountants) ---------- */
  document.querySelectorAll("[data-switch]").forEach(function (sw) {
    const target = document.getElementById(sw.getAttribute("data-switch"));
    sw.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sw.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b === btn)); });
        target.setAttribute("data-audience", btn.value);
      });
    });
  });
})();

/* Moving hero for the blog and tour pages, the same look as the homepage:
   a slow warm gradient, drifting glows, rising dots and squares that fly in
   and assemble into one sheet, then drift apart and come back. */
(function () {
  var targets = [];
  document.querySelectorAll(".tour-hero").forEach(function (el) { targets.push({ box: el, head: el }); });
  document.querySelectorAll("article.post").forEach(function (el) {
    var head = el.querySelector(".post-head");
    if (head) targets.push({ box: el, head: head });
  });
  if (!targets.length) return;
  var RM = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  targets.forEach(function (t) {
    var box = t.box, head = t.head;
    box.classList.add("has-hfx");
    var fx = document.createElement("div");
    fx.className = "hfx";
    fx.setAttribute("aria-hidden", "true");
    fx.innerHTML = '<canvas></canvas><i class="hb hb1"></i><i class="hb hb2"></i>';
    box.insertBefore(fx, box.firstChild);

    // On a post the moving band stops just under the title, so the article text sits on plain white.
    function fit() {
      if (head === box) return;
      var bottom = head.getBoundingClientRect().bottom - box.getBoundingClientRect().top;
      fx.style.bottom = "auto";
      fx.style.height = Math.round(bottom + 8) + "px";
    }
    fit();

    // Headline words rise in one by one.
    var h1 = head.querySelector("h1");
    if (h1 && !RM && !h1.querySelector("*")) {
      var words = h1.textContent.split(/(\s+)/), i = 0;
      h1.setAttribute("aria-label", h1.textContent);
      h1.textContent = "";
      words.forEach(function (w) {
        if (!w || /^\s+$/.test(w)) { h1.appendChild(document.createTextNode(w)); return; }
        var sp = document.createElement("span");
        sp.className = "wd"; sp.setAttribute("aria-hidden", "true");
        sp.textContent = w; sp.style.animationDelay = (i++ * 60) + "ms";
        h1.appendChild(sp);
      });
    }

    if (!RM) {
      for (var n = 0; n < 10; n++) {
        var d = document.createElement("i"), z = 4 + Math.random() * 6;
        d.className = "spark";
        d.style.left = (Math.random() * 100) + "%";
        d.style.bottom = (Math.random() * 30) + "%";
        d.style.width = d.style.height = z + "px";
        d.style.animationDelay = (-Math.random() * 7) + "s";
        d.style.animationDuration = (6 + Math.random() * 5) + "s";
        fx.appendChild(d);
      }
    }

    var cv = fx.querySelector("canvas"), cx = cv.getContext && cv.getContext("2d");
    if (!cx) return;
    var S = 56, W = 0, H = 0, T = [], t0 = performance.now(), run = true;
    function ease(x) { return x < 0 ? 0 : x > 1 ? 1 : 1 - Math.pow(1 - x, 3); }
    // Orange gradient across the sheet: light peach at the top left, Kahel orange at the bottom right.
    var G = [[255, 226, 203], [255, 178, 122], [232, 98, 15]];
    function tone(t) {
      t = Math.max(0, Math.min(1, t * 1.15));
      var i = t < .5 ? 0 : 1, f = t < .5 ? t * 2 : (t - .5) * 2, A = G[i], B = G[i + 1];
      return "rgb(" + A.map(function (v, j) { return Math.round(v + (B[j] - v) * f); }).join(",") + ")";
    }
    function build() {
      fit();
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = fx.clientWidth; H = fx.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var fxp = W > 940 ? .78 : .7, fyp = .5; T = [];
      for (var y = 0; y < H + S; y += S) for (var x = 0; x < W + S; x += S) {
        var nx = (x + S / 2 - W * fxp) / (W * .45), ny = (y + S / 2 - H * fyp) / (H * .8), dd = Math.sqrt(nx * nx + ny * ny), a = 1 - dd;
        if (a <= 0) continue;
        var ang = Math.random() * Math.PI * 2, r = 160 + Math.random() * 380;
        T.push({ x: x, y: y, c: tone((x / W + y / H) / 2), a: Math.min(.9, a * 1.5), dx: Math.cos(ang) * r, dy: Math.sin(ang) * r, rot: (Math.random() - .5) * 2.4, del: dd * 1.1 + Math.random() * .5 });
      }
    }
    function draw(now) {
      if (!run) return;
      var c = ((now - t0) / 1000) % 13;
      cx.clearRect(0, 0, W, H);
      T.forEach(function (q) {
        var p = RM ? 1 : c < 4 ? ease((c - q.del) / 1.6) : c < 10.5 ? 1 : 1 - ease((c - 10.5 - q.del * .4) / 1.6);
        var k = 1 - p, sc = .35 + .65 * p;
        cx.save();
        cx.globalAlpha = q.a * (.15 + .85 * p);
        cx.translate(q.x + q.dx * k + S / 2, q.y + q.dy * k + S / 2);
        cx.rotate(q.rot * k); cx.scale(sc, sc);
        cx.fillStyle = q.c; cx.strokeStyle = "rgba(255,255,255,.8)"; cx.lineWidth = 1.5;
        cx.beginPath();
        if (cx.roundRect) cx.roundRect(-S / 2 + .5, -S / 2 + .5, S - 1, S - 1, 3 + 6 * k); else cx.rect(-S / 2 + .5, -S / 2 + .5, S - 1, S - 1);
        cx.fill(); cx.stroke(); cx.restore();
      });
      if (!RM) requestAnimationFrame(draw);
    }
    build();
    window.addEventListener("resize", function () { build(); if (RM) draw(0); });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (e) {
        var v = e[0].isIntersecting;
        if (v && !run) { run = true; requestAnimationFrame(draw); }
        run = v || RM;
      }).observe(fx);
    }
    requestAnimationFrame(draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  });
})();
