/* Swaadam — Shared language switcher, scroll bar & copy helper */
(function () {
  var STORAGE_KEY = "swaadam_lang";
  var EMAIL = "hello@swaadam.app";

  function readInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get("lang");
      if (q === "gu" || q === "en") return q;
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "gu" || saved === "en") return saved;
    } catch (e) {}
    return "en";
  }

  function applyLang(lang, persist) {
    var safeLang = lang === "gu" ? "gu" : "en";
    document.documentElement.lang = safeLang;

    var titleEl = document.querySelector("meta[name='swaadam-title-" + safeLang + "']");
    if (titleEl && titleEl.content) {
      document.title = titleEl.content;
    }

    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < btns.length; i++) {
      var isMatch = btns[i].getAttribute("data-lang-btn") === safeLang;
      btns[i].setAttribute("aria-pressed", isMatch ? "true" : "false");
    }

    var placeholders = document.querySelectorAll("[data-ph-en][data-ph-gu]");
    for (var j = 0; j < placeholders.length; j++) {
      placeholders[j].setAttribute(
        "placeholder",
        placeholders[j].getAttribute("data-ph-" + safeLang) || ""
      );
    }

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, safeLang);
      } catch (e) {}
    }

    window.dispatchEvent(new CustomEvent("swaadam:langchange", { detail: { lang: safeLang } }));
  }

  function initLang() {
    var btns = document.querySelectorAll("[data-lang-btn]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        applyLang(this.getAttribute("data-lang-btn"), true);
      });
    }
    applyLang(readInitialLang(), false);
  }

  function initScrollProgress() {
    var bar = document.getElementById("scroll-progress");
    if (!bar) return;
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      bar.style.transform = "scaleX(" + pct.toFixed(4) + ")";
      ticking = false;
    }
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  function initCopyButtons() {
    var copyBtns = document.querySelectorAll("[data-copy-email]");
    for (var i = 0; i < copyBtns.length; i++) {
      copyBtns[i].addEventListener("click", function () {
        var btn = this;
        var label = btn.querySelector("[data-copy-label]");
        var doneText =
          document.documentElement.lang === "gu" ? "કોપી થઈ ગયું" : "Copied!";
        var origText = label ? label.textContent : "";

        function markCopied() {
          btn.classList.add("is-copied");
          if (label) label.textContent = doneText;
          window.setTimeout(function () {
            btn.classList.remove("is-copied");
            if (label) {
              label.textContent =
                document.documentElement.lang === "gu"
                  ? "ઇમેઇલ કોપી કરો"
                  : "Copy email";
            }
          }, 1800);
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(EMAIL).then(markCopied, markCopied);
        } else {
          markCopied();
        }
      });
    }
  }

  window.SwaadamCommon = {
    getLang: function () {
      return document.documentElement.lang === "gu" ? "gu" : "en";
    },
    setLang: function (lang) {
      applyLang(lang, true);
    }
  };

  initLang();
  initScrollProgress();
  initCopyButtons();
})();
