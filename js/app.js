(function () {
  "use strict";

  var body = document.body;
  var isUpwork = body.dataset.variant === "upwork";
  var lang = "en";
  if (!isUpwork) {
    try { lang = localStorage.getItem("v2_lang") || "en"; } catch (e) {}
  }
  if (!window.I18N[lang]) lang = "en";
  var currentFilter = "all";

  /* ---------- Region & player auto-selection ---------- */
  var RU_TIMEZONES = [
    "Europe/Moscow", "Europe/Kaliningrad", "Europe/Samara", "Europe/Volgograd",
    "Europe/Saratov", "Europe/Astrakhan", "Europe/Ulyanovsk", "Europe/Kirov",
    "Asia/Yekaterinburg", "Asia/Omsk", "Asia/Novosibirsk", "Asia/Barnaul",
    "Asia/Tomsk", "Asia/Novokuznetsk", "Asia/Krasnoyarsk", "Asia/Irkutsk",
    "Asia/Chita", "Asia/Yakutsk", "Asia/Khandyga", "Asia/Vladivostok",
    "Asia/Ust-Nera", "Asia/Magadan", "Asia/Sakhalin", "Asia/Srednekolymsk",
    "Asia/Kamchatka", "Asia/Anadyr"
  ];
  var userTz = "";
  try { userTz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  var isRuTz = RU_TIMEZONES.indexOf(userTz) !== -1;
  var preferredPlayer = isRuTz ? "kinescope" : "youtube";
  var manualPlayerChoice = false;

  if (!isRuTz) {
    (function probeYouTube() {
      var done = false;
      var img = new Image();
      var timer = setTimeout(function () {
        if (done) return;
        done = true;
        if (!manualPlayerChoice) preferredPlayer = "kinescope";
      }, 3000);
      img.onload = function () { done = true; clearTimeout(timer); };
      img.onerror = function () {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (!manualPlayerChoice) preferredPlayer = "kinescope";
      };
      img.src = "https://i.ytimg.com/vi/khXdOyKE-Cg/default.jpg?_=" + Date.now();
    })();
  }

  function t(key) {
    var dict = window.I18N[lang] || window.I18N.en;
    return dict[key] != null ? dict[key] : (window.I18N.en[key] || key);
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------- i18n ---------- */
  function applyI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.lang === lang);
      btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
    });
    if (prevBtn) { prevBtn.setAttribute("aria-label", t("modal.prev")); prevBtn.title = t("modal.prev"); }
    if (nextBtn) { nextBtn.setAttribute("aria-label", t("modal.next")); nextBtn.title = t("modal.next"); }
    if (closeBtn) closeBtn.setAttribute("aria-label", t("modal.close"));
    renderGallery();
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lang = btn.dataset.lang;
      try { localStorage.setItem("v2_lang", lang); } catch (e) {}
      applyI18n();
    });
  });

  /* ---------- Gallery ---------- */
  var gridH = document.getElementById("grid-h");
  var gridV = document.getElementById("grid-v");
  var groupH = document.getElementById("group-h");
  var groupV = document.getElementById("group-v");
  var workCount = document.getElementById("work-count");

  function watchUrl(v) {
    if (!v.yt) return "";
    return v.format === "v"
      ? "https://www.youtube.com/shorts/" + v.yt
      : "https://www.youtube.com/watch?v=" + v.yt;
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function cardHtml(v, idx) {
    var title = escapeHtml(v.title[lang] || v.title.en);
    var meta = escapeHtml((v.meta && (v.meta[lang] || v.meta.en)) || "");
    var loopAttr = v.loop ? ' data-loop="' + escapeHtml(v.loop) + '"' : "";
    var loopEl = v.loop ? '<video class="card__loop" muted loop playsinline preload="none"></video>' : "";
    return (
      '<button type="button" class="card card--' + v.format + '" data-id="' + v.id + '"' + loopAttr + ' ' +
      'style="--i:' + idx + '" aria-label="' + escapeHtml(t("card.watch")) + ": " + title + '">' +
        '<span class="card__media">' +
          '<img class="card__img" src="' + escapeHtml(v.thumb) + '" alt="" loading="lazy" decoding="async">' +
          loopEl +
          '<span class="card__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>' +
          '<span class="card__dur">' + escapeHtml(v.duration) + "</span>" +
        "</span>" +
        '<span class="card__row">' +
          '<span class="card__left">' +
            '<span class="card__num">' + pad(idx + 1) + "</span>" +
            '<span class="card__title">' + title + "</span>" +
          "</span>" +
          '<span class="card__meta">' + meta + "</span>" +
        "</span>" +
      "</button>"
    );
  }

  function getVisibleVideos() {
    var list = window.VIDEOS.filter(function (v) {
      return currentFilter === "all" || v.categories.indexOf(currentFilter) !== -1;
    });
    return list.filter(function (v) { return v.format === "h"; })
      .concat(list.filter(function (v) { return v.format === "v"; }));
  }

  function renderGallery() {
    if (!gridH || !gridV) return;
    var list = getVisibleVideos();
    var h = list.filter(function (v) { return v.format === "h"; });
    var vv = list.filter(function (v) { return v.format === "v"; });

    gridH.innerHTML = h.map(function (v, i) { return cardHtml(v, i); }).join("");
    gridV.innerHTML = vv.map(function (v, i) { return cardHtml(v, h.length + i); }).join("");
    groupH.hidden = h.length === 0;
    groupV.hidden = vv.length === 0;
    if (workCount) workCount.textContent = "(" + pad(list.length) + ")";
  }

  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      currentFilter = btn.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(function (b) {
        var on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      renderGallery();
    });
  });

  /* ---------- Hover loop preview on desktop pointers ---------- */
  if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("pointerenter", function (e) {
      var card = (e.target && e.target.nodeType === 1 && e.target.matches(".card[data-loop]")) ? e.target : null;
      if (!card) return;
      var vid = card.querySelector(".card__loop");
      if (!vid) return;
      if (!vid.getAttribute("src")) vid.src = card.dataset.loop;
      if (vid.readyState >= 1 && vid.paused) {
        try { vid.currentTime = 0; } catch (err) {}
      }
      var showPlaying = function () {
        if (card.matches(":hover")) card.classList.add("is-playing");
      };
      vid.addEventListener("playing", showPlaying, { once: true });
      var p = vid.play();
      if (p && p.then) {
        p.then(function () {
          if (vid.readyState >= 3) showPlaying();
        }).catch(function () {});
      }
    }, true);

    document.addEventListener("pointerleave", function (e) {
      var card = (e.target && e.target.nodeType === 1 && e.target.matches(".card[data-loop]")) ? e.target : null;
      if (!card) return;
      card.classList.remove("is-playing");
      var vid = card.querySelector(".card__loop");
      if (vid) vid.pause();
    }, true);
  }

  /* ---------- Modal player ---------- */
  var modal = document.getElementById("player");
  var frameWrap = document.getElementById("player-frame");
  var modalTitle = document.getElementById("player-title");
  var modalLink = document.getElementById("player-link");
  var switchBtn = document.getElementById("player-switch");
  var playerNav = document.getElementById("player-nav");
  var playerCount = document.getElementById("player-count");
  var prevBtn = modal.querySelector('[data-nav="prev"]');
  var nextBtn = modal.querySelector('[data-nav="next"]');
  var closeBtn = modal.querySelector(".player__close");
  var lastFocus = null;
  var closeTimer = null;
  var currentVideoId = null;
  var activeSource = "youtube";

  function resolveSource(v, desired) {
    if (desired === "kinescope" && v.kinescope) return "kinescope";
    if (desired === "youtube" && v.yt) return "youtube";
    return v.kinescope ? "kinescope" : "youtube";
  }

  function embedHtml(v, source) {
    if (source === "kinescope") {
      return '<iframe src="https://kinescope.io/embed/' + v.kinescope +
        '?autoplay=1" title="' + escapeHtml(v.title.en) +
        '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock;" allowfullscreen></iframe>';
    }
    return '<iframe src="https://www.youtube-nocookie.com/embed/' + v.yt +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + escapeHtml(v.title.en) +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen ' +
      'referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  }

  function updateSwitchBtn(v) {
    if (!switchBtn) return;
    var hasBoth = Boolean(v.yt && v.kinescope);
    switchBtn.hidden = !hasBoth;
    if (hasBoth) {
      switchBtn.textContent = activeSource === "youtube" ? t("modal.toKinescope") : t("modal.toYoutube");
    }
  }

  function openShowreel() {
    var alreadyOpen = !modal.hidden && modal.classList.contains("is-open");
    clearTimeout(closeTimer);
    if (!alreadyOpen) lastFocus = document.activeElement;
    currentVideoId = null;

    modal.classList.remove("is-vertical");
    modalTitle.textContent = t("reel.modalTitle");
    if (modalLink) modalLink.hidden = true;
    if (switchBtn) switchBtn.hidden = true;
    if (playerNav) playerNav.hidden = true;

    var reelSrc = isUpwork ? "assets/loops/showreel-upwork.mp4" : "assets/loops/showreel-full.mp4";
    frameWrap.innerHTML = '<video src="' + reelSrc + '" controls autoplay playsinline></video>';
    modal.hidden = false;
    if (!alreadyOpen) {
      requestAnimationFrame(function () { modal.classList.add("is-open"); });
      body.classList.add("no-scroll");
    }
    if (closeBtn) closeBtn.focus();
  }

  function openPlayer(id, keepFocus, forceSource) {
    var list = getVisibleVideos();
    var idx = list.findIndex(function (x) { return x.id === id; });
    if (idx === -1) {
      list = window.VIDEOS;
      idx = list.findIndex(function (x) { return x.id === id; });
    }
    if (idx === -1) return;
    var v = list[idx];
    var alreadyOpen = !modal.hidden && modal.classList.contains("is-open");

    clearTimeout(closeTimer);
    if (!alreadyOpen) lastFocus = document.activeElement;
    currentVideoId = v.id;
    activeSource = resolveSource(v, forceSource || preferredPlayer);

    modal.classList.toggle("is-vertical", v.format === "v");
    modalTitle.textContent = v.title[lang] || v.title.en;
    if (modalLink) {
      var ytHref = watchUrl(v);
      modalLink.hidden = !ytHref;
      if (ytHref) modalLink.href = ytHref;
    }
    updateSwitchBtn(v);
    if (playerNav) playerNav.hidden = list.length <= 1;
    if (playerCount) playerCount.textContent = (idx + 1) + " / " + list.length;

    frameWrap.innerHTML = embedHtml(v, activeSource);

    modal.hidden = false;
    if (!alreadyOpen) {
      requestAnimationFrame(function () { modal.classList.add("is-open"); });
      body.classList.add("no-scroll");
    }
    if (!keepFocus && closeBtn) closeBtn.focus();
  }

  function stepPlayer(delta) {
    if (!currentVideoId) return;
    var list = getVisibleVideos();
    if (list.length <= 1) return;
    var idx = list.findIndex(function (x) { return x.id === currentVideoId; });
    var nextIdx = (idx + delta + list.length) % list.length;
    openPlayer(list[nextIdx].id, true);
  }

  function closePlayer(restoreFocus) {
    modal.classList.remove("is-open");
    body.classList.remove("no-scroll");
    currentVideoId = null;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      frameWrap.innerHTML = "";
    }, 200);
    if (restoreFocus && lastFocus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest("#reel-trigger")) { openShowreel(); return; }
    if (e.target.closest("#player-switch") && currentVideoId) {
      var nextSrc = activeSource === "youtube" ? "kinescope" : "youtube";
      manualPlayerChoice = true;
      preferredPlayer = nextSrc;
      openPlayer(currentVideoId, true, nextSrc);
      return;
    }
    var navBtn = e.target.closest("[data-nav]");
    if (navBtn) { stepPlayer(navBtn.dataset.nav === "next" ? 1 : -1); return; }
    var card = e.target.closest(".card[data-id]");
    if (card) { openPlayer(card.dataset.id); return; }
    if (e.target.closest("[data-close]")) closePlayer(false);
  });

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") closePlayer(true);
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepPlayer(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepPlayer(1); }
  });

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  applyI18n();
})();
