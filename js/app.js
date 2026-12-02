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
    // Для Shorts hqdefault (4:3 с вертикальным кадром по центру) аккуратно кропается в 9:16
    return v.format === "v"
      ? "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg"
      : "https://i.ytimg.com/vi/" + v.id + "/maxresdefault.jpg";
  }

  function watchUrl(v) {
    return v.format === "v"
      ? "https://www.youtube.com/shorts/" + v.id
      : "https://www.youtube.com/watch?v=" + v.id;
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
          '<img src="' + thumbUrl(v) + '" alt="" loading="lazy" decoding="async" ' +
          'onerror="if(!this.dataset.fb){this.dataset.fb=1;this.src=\'https://i.ytimg.com/vi/' + v.id + '/hqdefault.jpg\'}">' +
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

  function renderGallery() {
    if (!gridH || !gridV) return;
    var list = window.VIDEOS.filter(function (v) {
      return currentFilter === "all" || v.categories.indexOf(currentFilter) !== -1;
    });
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
  var lastFocus = null;
  var closeTimer = null;

  function openPlayer(id) {
    var v = window.VIDEOS.find(function (x) { return x.id === id; });
    if (!v) return;
    clearTimeout(closeTimer);
    lastFocus = document.activeElement;
    modal.classList.toggle("is-vertical", v.format === "v");
    modalTitle.textContent = v.title[lang] || v.title.en;
    modalLink.href = watchUrl(v);
    frameWrap.innerHTML =
      '<iframe src="https://www.youtube-nocookie.com/embed/' + v.id +
      '?autoplay=1&rel=0&modestbranding=1&playsinline=1" title="' + escapeHtml(v.title.en) +
      '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen ' +
      'referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    modal.hidden = false;
    requestAnimationFrame(function () { modal.classList.add("is-open"); });
    body.classList.add("no-scroll");
    modal.querySelector(".player__close").focus();
  }

  function closePlayer() {
    modal.classList.remove("is-open");
    body.classList.remove("no-scroll");
    clearTimeout(closeTimer);
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      frameWrap.innerHTML = "";
    }, 250);
    if (lastFocus) lastFocus.focus();
  }

  document.addEventListener("click", function (e) {
    var card = e.target.closest(".card[data-id]");
    if (card) { openPlayer(card.dataset.id); return; }
    if (e.target.closest("[data-close]")) closePlayer();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !modal.hidden) closePlayer();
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
