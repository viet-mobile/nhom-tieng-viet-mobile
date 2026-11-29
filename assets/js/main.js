(function () {
  "use strict";

  var STORAGE_KEY = "nhom-tieng-viet-iksan-lang";
  var body = document.body;
  var toggle = document.getElementById("lang-toggle");

  function applyLang(lang) {
    body.classList.remove("lang-vi", "lang-ko");
    body.classList.add("lang-" + lang);
    document.documentElement.setAttribute("lang", lang);
    if (toggle) {
      toggle.setAttribute("aria-pressed", lang === "ko" ? "true" : "false");
    }
  }

  function getSavedLang() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  function saveLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore storage errors (private mode, etc.) */
    }
  }

  var savedLang = getSavedLang();
  if (savedLang === "vi" || savedLang === "ko") {
    applyLang(savedLang);
  }

  if (toggle) {
    toggle.addEventListener("click", function () {
      var current = body.classList.contains("lang-ko") ? "ko" : "vi";
      var next = current === "vi" ? "ko" : "vi";
      applyLang(next);
      saveLang(next);
    });
  }

  // Detect group (Jeonju vs Iksan)
  var currentGroup = (typeof window !== "undefined" && window.FORCE_GROUP)
    ? window.FORCE_GROUP
    : ((window.NhomSchedule && window.NhomSchedule.getCurrentGroup)
        ? window.NhomSchedule.getCurrentGroup()
        : "iksan");

  var isWeekdayOnly = (typeof window !== "undefined" && (
    window.WEEKDAY_ONLY === true ||
    (window.location.pathname && window.location.pathname.indexOf("/jeonju/2") !== -1) ||
    (currentGroup === "jeonju" && window.NhomSchedule && window.NhomSchedule.getEffectiveWeekend && window.NhomSchedule.getEffectiveWeekend("jeonju").length === 0)
  ));

  function applyGroupBranding() {
    if (currentGroup === "jeonju") {
      document.title = isWeekdayOnly
        ? "Nhóm tiếng Việt Jeonju | 전주 베트남어 집단 (주중 집회)"
        : "Nhóm tiếng Việt Jeonju | 전주 베트남어 집단";

      var metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute("content", "Nhóm tiếng Việt Jeonju — 전주 베트남어 집단의 일정, 공지, 자료와 베트남어 학습 정보를 위한 사이트");
      var ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute("content", document.title);
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute("content", "Nhóm tiếng Việt Jeonju — 전주 베트남어 집단의 일정, 공지, 자료와 베트남어 학습 정보를 위한 사이트");

      var brandTitles = document.querySelectorAll(".brand-title");
      brandTitles.forEach(function (bt) {
        var vi = bt.querySelector(".vi-text");
        var ko = bt.querySelector(".ko-text");
        if (vi) vi.textContent = "Nhóm tiếng Việt Jeonju";
        if (ko) ko.textContent = "전주 베트남어 집단";
      });

      var brandSubs = document.querySelectorAll(".brand-subtitle");
      brandSubs.forEach(function (bs) {
        var vi = bs.querySelector(".vi-text");
        var ko = bs.querySelector(".ko-text");
        if (isWeekdayOnly) {
          if (vi) vi.textContent = "Thứ Ba 19:30";
          if (ko) ko.textContent = "매주 화요일 저녁 7:30";
        } else {
          if (vi) vi.textContent = "Thứ Ba 19:30 · Chủ Nhật 16:00";
          if (ko) ko.textContent = "매주 화요일 저녁 7:30 · 매주 일요일 오후 4:00";
        }
      });

      var footerNotes = document.querySelectorAll(".footer-note");
      footerNotes.forEach(function (fn) {
        var vi = fn.querySelector(".vi-text");
        var ko = fn.querySelector(".ko-text");
        if (vi) vi.textContent = "Nhóm tiếng Việt Jeonju";
        if (ko) ko.textContent = "전주 베트남어 집단";
      });

      var learnBtn = document.querySelector("#hoc-tieng-viet .external-button");
      if (learnBtn) learnBtn.setAttribute("href", "https://jeonju.hoc.tieng.viet.mobile");

      var footerLearnLink = document.querySelector('.footer-links a[href*="hoc.tieng.viet.mobile"]');
      if (footerLearnLink) footerLearnLink.setAttribute("href", "https://jeonju.hoc.tieng.viet.mobile");

      var adminLinks = document.querySelectorAll('a[href*="admin.html"]');
      adminLinks.forEach(function (al) {
        var hr = al.getAttribute("href");
        if (hr && hr.indexOf("group=") === -1) {
          var sep = hr.indexOf("?") === -1 ? "?" : "&";
          al.setAttribute("href", hr + sep + "group=jeonju");
        }
      });
    }

    // Meeting time badge notice
    var timeNotice = document.getElementById("meeting-time-notice");
    if (timeNotice) {
      var viSpan = timeNotice.querySelector(".vi-text");
      var koSpan = timeNotice.querySelector(".ko-text");
      if (currentGroup === "jeonju") {
        if (isWeekdayOnly) {
          if (viSpan) viSpan.textContent = "⏰ Buổi họp giữa tuần: Thứ Ba 19:30";
          if (koSpan) koSpan.textContent = "⏰ 주중 집회: 매주 화요일 저녁 7:30";
        } else {
          if (viSpan) viSpan.textContent = "⏰ Buổi họp giữa tuần: Thứ Ba 19:30 · Buổi họp cuối tuần: Chủ Nhật 16:00";
          if (koSpan) koSpan.textContent = "⏰ 주중 집회: 매주 화요일 저녁 7:30 · 주말 집회: 매주 일요일 오후 4:00";
        }
      } else {
        if (viSpan) viSpan.textContent = "⏰ Buổi họp giữa tuần: Thứ Năm 19:30 · Buổi họp cuối tuần: Chủ Nhật";
        if (koSpan) koSpan.textContent = "⏰ 주중 집회: 매주 목요일 저녁 7:30 · 주말 집회: 매주 일요일";
      }
    }
  }

  applyGroupBranding();

  var scheduleContainer = document.getElementById("schedule-container");
  if (scheduleContainer && window.NhomSchedule) {
    if (isWeekdayOnly && window.NhomSchedule.renderWeekdayTable) {
      window.NhomSchedule.renderWeekdayTable(scheduleContainer, null, currentGroup);
    } else {
      window.NhomSchedule.renderTable(scheduleContainer, null, currentGroup);
    }
  }
})();
