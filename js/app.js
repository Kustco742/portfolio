(function () {
  "use strict";

  var body = document.body;
  var isUpwork = body.dataset.variant === "upwork";
  var lang = "en";
  if (!isUpwork) {
    try { lang = localStorage.getItem("v2_lang") || "en"; } catch (e) {}
  }
  if (!Object.prototype.hasOwnProperty.call(window.I18N, lang)) lang = "en";
  var currentFilter = "all";

  var reducedMotionMq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function isReducedMotion() {
    return Boolean(reducedMotionMq && reducedMotionMq.matches);
  }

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
  var preferredPlayer = (isUpwork || isRuTz) ? "kinescope" : "youtube";
  var manualPlayerChoice = false;

  if (!isUpwork && !isRuTz) {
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

  /* ---------- Scroll-pinned stage controller ---------- */
  var stage = document.getElementById("stage");
  var stageSticky = stage ? stage.querySelector(".stage__sticky") : null;
  var stageVids = stage ? Array.prototype.slice.call(stage.querySelectorAll(".stage__vid")) : [];
  var stageDots = stage ? Array.prototype.slice.call(stage.querySelectorAll(".stage__dot")) : [];
  var stageCenter = document.getElementById("stage-center");
  var stageEyebrow = document.getElementById("stage-eyebrow");
  var stageTitle = document.getElementById("stage-title");
  var stageSub = document.getElementById("stage-sub");
  var stageCta = document.getElementById("stage-cta");
  var stageCtaLabel = document.getElementById("stage-cta-label");
  var stageFill = document.getElementById("stage-fill");
  var stageHint = document.getElementById("stage-hint");

  var activeStep = 0;
  var swapTimer = null;
  var scrollRaf = 0;
  var stageInView = true;
  var stageMetrics = { top: 0, height: 0, span: 0, pinned: false };

  function stepTitle(data) {
    return data.useBrand ? ((stage && stage.dataset.brand) || "Stepan K.") : data.title;
  }

  function stepCta(data) {
    return data.ctaPrefix ? (data.ctaPrefix + ((stage && stage.dataset.reelDur) || "0:24")) : data.cta;
  }

  function measureStage() {
    if (!stage || !stageSticky) {
      stageMetrics.top = 0;
      stageMetrics.height = 0;
      stageMetrics.span = 0;
      stageMetrics.pinned = false;
      return;
    }
    var h = stage.offsetHeight;
    var sh = stageSticky.offsetHeight;
    var span = Math.max(0, h - sh);
    stageMetrics.top = stage.offsetTop;
    stageMetrics.height = h;
    stageMetrics.span = span;
    stageMetrics.pinned = !isReducedMotion() && window.innerWidth > 760 && window.innerHeight >= 540 && span > 40;
  }

  function isStagePinned() {
    return stageMetrics.pinned;
  }

  function pauseAllStageVideos() {
    stageVids.forEach(function (vid) { vid.pause(); });
  }

  function renderStageCopy(idx, animate) {
    var steps = t("stage.steps");
    var data = (steps && steps[idx]) || (window.I18N.en["stage.steps"][idx]);
    if (!data) return;

    var applyText = function () {
      if (stageEyebrow) stageEyebrow.textContent = data.eyebrow;
      if (stageTitle) stageTitle.textContent = stepTitle(data);
      if (stageSub) stageSub.textContent = data.sub;
      if (stageCtaLabel) stageCtaLabel.textContent = stepCta(data);
      if (stageCta) stageCta.dataset.step = String(idx);
      if (stageHint) stageHint.textContent = idx === steps.length - 1 ? t("stage.hintLast") : t("stage.hint");
    };

    clearTimeout(swapTimer);
    if (!animate || !stageCenter || isReducedMotion() || stageCenter.classList.contains("is-swapping")) {
      if (stageCenter) stageCenter.classList.remove("is-swapping");
      applyText();
      return;
    }

    stageCenter.classList.add("is-swapping");
    swapTimer = setTimeout(function () {
      applyText();
      stageCenter.classList.remove("is-swapping");
    }, 120);
  }

  function setStageStep(idx, animate) {
    var clamped = Math.max(0, Math.min(stageVids.length - 1, idx));
    var changed = clamped !== activeStep;
    activeStep = clamped;

    var allowPlay = stageInView && !isReducedMotion() && (!modal || modal.hidden);
    stageVids.forEach(function (vid, i) {
      var on = i === clamped;
      vid.classList.toggle("is-active", on);
      if (on && allowPlay) {
        vid.preload = "auto";
        var p = vid.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        vid.pause();
        if (!on && i === clamped + 1 && vid.preload === "metadata") vid.preload = "auto";
      }
    });

    stageDots.forEach(function (dot, i) {
      var on = i === clamped;
      dot.classList.toggle("is-active", on);
      if (on) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    renderStageCopy(clamped, animate && changed);
  }

  function syncMotionPreferences() {
    if (isReducedMotion()) {
      pauseAllStageVideos();
      pauseAllCardLoops();
    } else if (!modal || modal.hidden) {
      setStageStep(activeStep, false);
    }
  }

  function updateStageOnScroll() {
    scrollRaf = 0;
    if (!stage || !stageSticky) return;

    var y = window.scrollY || window.pageYOffset || 0;
    var span = stageMetrics.span;
    var headerThreshold = Math.max(60, span + 24);
    body.classList.toggle("is-scrolled", y > headerThreshold);

    var nowInView = y < (stageMetrics.top + stageMetrics.height + 80);
    if (nowInView !== stageInView) {
      stageInView = nowInView;
      if (!stageInView) {
        pauseAllStageVideos();
      } else if (!isReducedMotion() && (!modal || modal.hidden)) {
        var curVid = stageVids[activeStep];
        if (curVid) {
          var pPlay = curVid.play();
          if (pPlay && pPlay.catch) pPlay.catch(function () {});
        }
      }
    }

    if (!stageMetrics.pinned || !stageInView) return;

    var p = Math.max(0, Math.min(1, (y - stageMetrics.top) / span));

    if (stageFill) {
      stageFill.style.transform = "scaleY(" + (0.25 + p * 0.75).toFixed(4) + ")";
    }

    var nextStep = Math.min(stageVids.length - 1, Math.floor(p * stageVids.length));
    if (nextStep !== activeStep) {
      setStageStep(nextStep, true);
    }
  }

  function handleStageResize() {
    measureStage();
    scheduleStageUpdate();
  }

  function scheduleStageUpdate() {
    if (scrollRaf) return;
    scrollRaf = requestAnimationFrame(updateStageOnScroll);
  }

  /* ---------- i18n ---------- */
  function syncStageAriaLabels() {
    var steps = t("stage.steps");
    stageDots.forEach(function (dot, i) {
      var item = steps && steps[i];
      if (item) dot.setAttribute("aria-label", pad(i + 1) + ": " + stepTitle(item));
    });
  }

  function applyI18n() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-lang]").forEach(function (btn) {
      btn.classList.toggle("is-active", btn.dataset.lang === lang);
      btn.setAttribute("aria-pressed", btn.dataset.lang === lang ? "true" : "false");
    });
    syncStageAriaLabels();
    renderStageCopy(activeStep, false);
    if (prevBtn) { prevBtn.setAttribute("aria-label", t("modal.prev")); prevBtn.title = t("modal.prev"); }
    if (nextBtn) { nextBtn.setAttribute("aria-label", t("modal.next")); nextBtn.title = t("modal.next"); }
    if (closeBtn) closeBtn.setAttribute("aria-label", t("modal.close"));
    renderGallery();
  }

  document.querySelectorAll("[data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      lang = btn.dataset.lang;
      if (!Object.prototype.hasOwnProperty.call(window.I18N, lang)) lang = "en";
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
    if (isUpwork || !v.yt) return "";
    return v.format === "v"
      ? "https://www.youtube.com/shorts/" + encodeURIComponent(v.yt)
      : "https://www.youtube.com/watch?v=" + encodeURIComponent(v.yt);
  }

  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function cardHtml(v, idx) {
    var title = escapeHtml(v.title[lang] || v.title.en);
    var meta = escapeHtml((v.meta && (v.meta[lang] || v.meta.en)) || "");
    var loopAttr = v.loop ? ' data-loop="' + escapeHtml(v.loop) + '"' : "";
    var loopEl = v.loop ? '<video class="card__loop" muted loop playsinline preload="none"></video>' : "";
    var fmt = escapeHtml(v.format);
    return (
      '<button type="button" class="card card--' + fmt + '" data-id="' + escapeHtml(v.id) + '"' + loopAttr + ' ' +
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
  function pauseAllCardLoops() {
    document.querySelectorAll(".card.is-playing").forEach(function (card) {
      card.classList.remove("is-playing");
      var vid = card.querySelector(".card__loop");
      if (vid) vid.pause();
    });
  }

  if (window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.addEventListener("pointerenter", function (e) {
      if (isReducedMotion()) return;
      var card = (e.target && e.target.nodeType === 1 && e.target.matches(".card[data-loop]")) ? e.target : null;
      if (!card) return;
      var vid = card.querySelector(".card__loop");
      if (!vid) return;
      if (!vid.getAttribute("src")) vid.src = card.dataset.loop;
      if (vid.readyState >= 1 && vid.paused) {
        try { vid.currentTime = 0; } catch (err) {}
      }
      if (!vid._hoverBound) {
        vid._hoverBound = true;
        vid.addEventListener("playing", function () {
          if (card.matches(":hover") && !isReducedMotion()) card.classList.add("is-playing");
        });
      }
      var p = vid.play();
      if (p && p.then) {
        p.then(function () {
          if (vid.readyState >= 3 && card.matches(":hover") && !isReducedMotion()) {
            card.classList.add("is-playing");
          }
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
  var modalDialog = modal.querySelector(".player__dialog");
  var frameWrap = document.getElementById("player-frame");
  var modalTitle = document.getElementById("player-title");
  var modalLink = document.getElementById("player-link");
  var switchBtn = document.getElementById("player-switch");
  var playerNav = document.getElementById("player-nav");
  var playerCount = document.getElementById("player-count");
  var prevBtn = modal.querySelector('[data-nav="prev"]');
  var nextBtn = modal.querySelector('[data-nav="next"]');
  var closeBtn = modal.querySelector(".player__close");
  var pageRegions = Array.prototype.slice.call(document.querySelectorAll("header, main, footer"));

  var lastFocus = null;
  var closeTimer = null;
  var isModalOpen = false;
  var currentVideoId = null;
  var activeModalList = [];
  var activeSource = "youtube";

  var sentinelStart = document.createElement("span");
  sentinelStart.className = "player__sentinel";
  sentinelStart.tabIndex = 0;
  var sentinelEnd = document.createElement("span");
  sentinelEnd.className = "player__sentinel";
  sentinelEnd.tabIndex = 0;
  if (modal && modalDialog) {
    modal.insertBefore(sentinelStart, modalDialog);
    modal.appendChild(sentinelEnd);
  }

  function setBackgroundInert(flag) {
    pageRegions.forEach(function (el) {
      if ("inert" in el) el.inert = flag;
      if (flag) el.setAttribute("aria-hidden", "true");
      else el.removeAttribute("aria-hidden");
    });
  }

  function resolveSource(v, desired) {
    if (isUpwork && v.kinescope) return "kinescope";
    if (desired === "kinescope" && v.kinescope) return "kinescope";
    if (desired === "youtube" && v.yt) return "youtube";
    return v.kinescope ? "kinescope" : "youtube";
  }

  function resolvePlaylist(id) {
    var list = getVisibleVideos();
    var idx = list.findIndex(function (x) { return x.id === id; });
    if (idx === -1) {
      list = window.VIDEOS;
      idx = list.findIndex(function (x) { return x.id === id; });
    }
    return { list: list, idx: idx };
  }

  function embedHtml(v, source) {
    var titleAttr = escapeHtml(v.title[lang] || v.title.en);
    if (source === "kinescope") {
      return '<iframe src="https://kinescope.io/embed/' + encodeURIComponent(v.kinescope) +
        '?autoplay=1" title="' + titleAttr +
        '" allow="autoplay; fullscreen; picture-in-picture; encrypted-media; gyroscope; accelerometer; clipboard-write; screen-wake-lock;" allowfullscreen></iframe>';
    }
    return '<iframe src="https://www.youtube-nocookie.com/embed/' + encodeURIComponent(v.yt) +
      '?autoplay=1&rel=0&playsinline=1" title="' + titleAttr +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen ' +
      'referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  }

  function updateSwitchBtn(v) {
    if (!switchBtn) return;
    if (isUpwork) {
      switchBtn.hidden = true;
      return;
    }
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
    pauseAllStageVideos();
    pauseAllCardLoops();
    currentVideoId = null;
    activeModalList = [];

    modal.classList.remove("is-vertical");
    modalTitle.textContent = t("reel.modalTitle");
    if (modalLink) modalLink.hidden = true;
    if (switchBtn) switchBtn.hidden = true;
    if (playerNav) playerNav.hidden = true;

    var reelSrc = (stageCta && stageCta.dataset.reelSrc) || "assets/loops/showreel-upwork.mp4";
    frameWrap.innerHTML = '<video src="' + escapeHtml(reelSrc) + '" controls autoplay playsinline></video>';
    isModalOpen = true;
    modal.style.pointerEvents = "";
    modal.hidden = false;
    setBackgroundInert(true);
    if (!alreadyOpen) {
      requestAnimationFrame(function () { if (isModalOpen) modal.classList.add("is-open"); });
      body.classList.add("no-scroll");
    }
    if (closeBtn) closeBtn.focus();
  }

  function openPlayer(id, keepFocus, forceSource) {
    var resolved = resolvePlaylist(id);
    if (resolved.idx === -1) return;
    var list = resolved.list;
    var idx = resolved.idx;
    var v = list[idx];
    var alreadyOpen = !modal.hidden && modal.classList.contains("is-open");

    clearTimeout(closeTimer);
    if (!alreadyOpen) lastFocus = document.activeElement;
    pauseAllStageVideos();
    pauseAllCardLoops();
    currentVideoId = v.id;
    activeModalList = list;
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

    isModalOpen = true;
    modal.style.pointerEvents = "";
    modal.hidden = false;
    setBackgroundInert(true);
    if (!alreadyOpen) {
      requestAnimationFrame(function () { if (isModalOpen) modal.classList.add("is-open"); });
      body.classList.add("no-scroll");
    }
    if (!keepFocus && closeBtn) closeBtn.focus();
  }

  function stepPlayer(delta) {
    if (!currentVideoId || activeModalList.length <= 1) return;
    var idx = activeModalList.findIndex(function (x) { return x.id === currentVideoId; });
    if (idx === -1) return;
    var nextIdx = (idx + delta + activeModalList.length) % activeModalList.length;
    openPlayer(activeModalList[nextIdx].id, true);
  }

  function closePlayer(restoreFocus) {
    if (!isModalOpen && modal.hidden) return;
    isModalOpen = false;
    modal.classList.remove("is-open");
    modal.style.pointerEvents = "none";
    body.classList.remove("no-scroll");
    setBackgroundInert(false);
    frameWrap.innerHTML = "";
    currentVideoId = null;
    activeModalList = [];
    clearTimeout(closeTimer);

    var finishHide = function () {
      modal.hidden = true;
      modal.style.pointerEvents = "";
      if (!isReducedMotion()) setStageStep(activeStep, false);
    };
    if (isReducedMotion()) finishHide();
    else closeTimer = setTimeout(finishHide, 200);

    if (restoreFocus && lastFocus && typeof lastFocus.focus === "function" && document.contains(lastFocus)) {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  function getModalFocusables() {
    if (!modalDialog) return [];
    var els = modalDialog.querySelectorAll('a[href], button:not([disabled]), iframe, video[controls], [tabindex]:not([tabindex="-1"])');
    return Array.prototype.filter.call(els, function (el) {
      return !el.hidden && el.offsetParent !== null;
    });
  }

  function focusModalEdge(toEnd) {
    var focusables = getModalFocusables();
    var target = focusables.length ? (toEnd ? focusables[focusables.length - 1] : focusables[0]) : closeBtn;
    if (target) target.focus();
    if (!modalDialog.contains(document.activeElement) && closeBtn) closeBtn.focus();
  }

  document.addEventListener("focusin", function (e) {
    if (!isModalOpen) return;
    if (e.target === sentinelStart) {
      focusModalEdge(true);
    } else if (e.target === sentinelEnd || !modalDialog.contains(e.target)) {
      focusModalEdge(false);
    }
  });

  document.addEventListener("click", function (e) {
    var dot = e.target.closest(".stage__dot[data-goto]");
    if (dot && stage && stageSticky) {
      var targetIdx = parseInt(dot.dataset.goto, 10) || 0;
      if (isStagePinned()) {
        var span = stage.offsetHeight - stageSticky.offsetHeight;
        var targetY = stage.offsetTop + span * ((targetIdx + 0.12) / stageVids.length);
        window.scrollTo({ top: targetY, behavior: "smooth" });
      } else {
        setStageStep(targetIdx, true);
      }
      return;
    }
    if (e.target.closest("#stage-cta")) {
      var stepIdx = stageCta && stageCta.dataset.step != null ? parseInt(stageCta.dataset.step, 10) : activeStep;
      if (isNaN(stepIdx)) stepIdx = activeStep;
      var steps = t("stage.steps");
      var cur = (steps && steps[stepIdx]) || {};
      if (cur.action === "video" && cur.videoId) openPlayer(cur.videoId);
      else openShowreel();
      return;
    }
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
    if (e.target.closest("[data-close]")) {
      var fromCloseBtnOrKbd = Boolean(e.target.closest(".player__close") || e.detail === 0);
      closePlayer(fromCloseBtnOrKbd);
    }
  });

  document.addEventListener("keydown", function (e) {
    if (!isModalOpen) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closePlayer(true);
    } else if (e.key === "ArrowLeft" && currentVideoId && activeModalList.length > 1) {
      e.preventDefault();
      stepPlayer(-1);
    } else if (e.key === "ArrowRight" && currentVideoId && activeModalList.length > 1) {
      e.preventDefault();
      stepPlayer(1);
    }
  });

  if (stage) {
    measureStage();
    window.addEventListener("scroll", scheduleStageUpdate, { passive: true });
    window.addEventListener("resize", handleStageResize, { passive: true });
    setStageStep(0, false);
    updateStageOnScroll();
  }
  if (reducedMotionMq) {
    if (reducedMotionMq.addEventListener) reducedMotionMq.addEventListener("change", syncMotionPreferences);
    else if (reducedMotionMq.addListener) reducedMotionMq.addListener(syncMotionPreferences);
  }
  syncMotionPreferences();

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  applyI18n();
})();
