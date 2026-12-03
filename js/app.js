(function () {
  "use strict";

  var body = document.body;
  var variant = body.dataset.variant || "main"; // "main" | "upwork"
  var lang = "en";
  if (variant === "main") {
    try { lang = localStorage.getItem("lang") || "en"; } catch (e) {}
    if (!window.I18N[lang]) lang = "en";
  }
  var currentFilter = "all";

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
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      el.innerHTML = t(el.dataset.i18nHtml);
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
      try { localStorage.setItem("lang", lang); } catch (e) {}
      applyI18n();
    });
  });

  /* ---------- Gallery ---------- */
  var gridH = document.getElementById("grid-h");
  var gridV = document.getElementById("grid-v");
  var groupH = document.getElementById("group-h");
  var groupV = document.getElementById("group-v");

  function thumbUrl(v) {
    if (v.thumb) return v.thumb;
    var ytId = v.yt || v.id;
    return v.format === "v"
      ? "https://i.ytimg.com/vi/" + ytId + "/hqdefault.jpg"
      : "https://i.ytimg.com/vi/" + ytId + "/maxresdefault.jpg";
  }

  function watchUrl(v) {
    var ytId = v.yt;
    if (!ytId) return "";
    return v.format === "v"
      ? "https://www.youtube.com/shorts/" + ytId
      : "https://www.youtube.com/watch?v=" + ytId;
  }

  function cardHtml(v, i) {
    var title = escapeHtml(v.title[lang] || v.title.en);
    var desc = escapeHtml(v.desc[lang] || v.desc.en);
    var tags = (v.tags || []).map(function (tag) {
      return '<span class="tag">' + escapeHtml(tag) + "</span>";
    }).join("");
    return (
      '<button type="button" class="card card--' + v.format + '" data-id="' + v.id + '" ' +
      'style="--i:' + i + '" aria-label="' + escapeHtml(t("card.watch")) + ": " + title + '">' +
        '<span class="card__media">' +
          '<img src="' + thumbUrl(v) + '" alt="" loading="lazy" decoding="async">' +
          '<span class="card__shade"></span>' +
          '<span class="card__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg></span>' +
          '<span class="card__dur">' + escapeHtml(v.duration) + "</span>" +
          (v.format === "v" ? '<span class="card__fmt">9:16</span>' : "") +
        "</span>" +
        '<span class="card__body">' +
          '<span class="card__title">' + title + "</span>" +
          '<span class="card__desc">' + desc + "</span>" +
          '<span class="card__tags">' + tags + "</span>" +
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

    gridH.innerHTML = h.map(cardHtml).join("");
    gridV.innerHTML = vv.map(cardHtml).join("");
    groupH.hidden = h.length === 0;
    groupV.hidden = vv.length === 0;

    gridH.classList.toggle("grid--few", h.length > 0 && h.length < 3);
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
    var list = getVisibleVideos();
    if (list.length <= 1) return;
    var idx = list.findIndex(function (x) { return x.id === currentVideoId; });
    var nextIdx = (idx + delta + list.length) % list.length;
    openPlayer(list[nextIdx].id, true);
  }

  function closePlayer() {
    modal.classList.remove("is-open");
    body.classList.remove("no-scroll");
    currentVideoId = null;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      frameWrap.innerHTML = "";
    }, 250);
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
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
    if (e.target.closest("[data-close]")) closePlayer();
  });
  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") closePlayer();
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepPlayer(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepPlayer(1); }
  });

  /* ---------- Header state & reveal ---------- */
  var header = document.querySelector(".header");
  function onScroll() { header.classList.toggle("is-scrolled", window.scrollY > 12); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); }
      });
    }, { threshold: 0, rootMargin: "0px 0px -6% 0px" });
    document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  applyI18n();
})();
