/*
 * 관리자 페이지 로직 / admin page logic (Iksan & Jeonju, Weekday & Weekend).
 */
(function () {
  "use strict";

  var ADMIN_ID = "admin";
  var ADMIN_PW = "P)O(I*U&Y^T%R$E#W@Q!";
  var SESSION_KEY = "nhom-tieng-viet-admin-session";

  var loginSection = document.getElementById("admin-login");
  var editorSection = document.getElementById("admin-editor");
  var loginForm = document.getElementById("login-form");
  var loginError = document.getElementById("login-error");
  var logoutButton = document.getElementById("logout-button");
  var editorRowsContainer = document.getElementById("editor-rows");
  var addRowButton = document.getElementById("add-row-button");
  var savePreviewButton = document.getElementById("save-preview-button");
  var resetButton = document.getElementById("reset-button");
  var exportButton = document.getElementById("export-button");
  var exportSection = document.getElementById("export-section");
  var exportOutput = document.getElementById("export-output");
  var copyExportButton = document.getElementById("copy-export-button");
  var saveStatus = document.getElementById("save-status");

  var groupBtnJeonju = document.getElementById("group-btn-jeonju");
  var groupBtnIksan = document.getElementById("group-btn-iksan");
  var typeBtnWeekday = document.getElementById("type-btn-weekday");
  var typeBtnWeekend = document.getElementById("type-btn-weekend");

  var currentGroup = (window.NhomSchedule && window.NhomSchedule.getCurrentGroup)
    ? window.NhomSchedule.getCurrentGroup()
    : "jeonju";
  var currentType = "weekday"; // "weekday" or "weekend"
  var currentData = [];

  function isAuthed() {
    try {
      return sessionStorage.getItem(SESSION_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  function setAuthed(value) {
    try {
      if (value) {
        sessionStorage.setItem(SESSION_KEY, "1");
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {}
  }

  function loadActiveData() {
    if (currentType === "weekend") {
      currentData = clone(window.NhomSchedule.getEffectiveWeekend(currentGroup));
    } else {
      currentData = clone(window.NhomSchedule.getEffective(currentGroup));
    }
  }

  function updateTabButtons() {
    if (groupBtnJeonju && groupBtnIksan) {
      if (currentGroup === "jeonju") {
        groupBtnJeonju.className = "admin-button bubble asym-sm box-c1";
        groupBtnJeonju.style.fontWeight = "700";
        groupBtnIksan.className = "admin-button bubble asym-sm box-c7";
        groupBtnIksan.style.fontWeight = "400";
      } else {
        groupBtnIksan.className = "admin-button bubble asym-sm box-c1";
        groupBtnIksan.style.fontWeight = "700";
        groupBtnJeonju.className = "admin-button bubble asym-sm box-c7";
        groupBtnJeonju.style.fontWeight = "400";
      }
    }
    if (typeBtnWeekday && typeBtnWeekend) {
      if (currentType === "weekday") {
        typeBtnWeekday.className = "admin-button bubble asym-sm box-c6";
        typeBtnWeekday.style.fontWeight = "700";
        typeBtnWeekend.className = "admin-button bubble asym-sm box-c7";
        typeBtnWeekend.style.fontWeight = "400";
      } else {
        typeBtnWeekend.className = "admin-button bubble asym-sm box-c6";
        typeBtnWeekend.style.fontWeight = "700";
        typeBtnWeekday.className = "admin-button bubble asym-sm box-c7";
        typeBtnWeekday.style.fontWeight = "400";
      }
    }
  }

  function showEditor() {
    loginSection.classList.add("hidden");
    editorSection.classList.remove("hidden");
    loadActiveData();
    updateTabButtons();
    renderEditor();
  }

  function showLogin() {
    editorSection.classList.add("hidden");
    loginSection.classList.remove("hidden");
  }

  function clone(data) {
    return JSON.parse(JSON.stringify(data));
  }

  function linesToList(text) {
    return text
      .split("\n")
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 0; });
  }

  function listToLines(list) {
    return (list || []).join("\n");
  }

  function field(labelText, value, opts) {
    opts = opts || {};
    var wrap = document.createElement("div");
    wrap.className = "admin-field";
    var label = document.createElement("label");
    var inputId = "f-" + Math.random().toString(36).slice(2);
    label.setAttribute("for", inputId);
    label.textContent = labelText;
    wrap.appendChild(label);

    var input;
    if (opts.multiline) {
      input = document.createElement("textarea");
      input.rows = opts.rows || 2;
    } else {
      input = document.createElement("input");
      input.type = opts.type || "text";
    }
    input.id = inputId;
    input.value = value === null || value === undefined ? "" : value;
    input.addEventListener("input", opts.onChange || function () {});
    wrap.appendChild(input);
    return wrap;
  }

  function renderEditor() {
    editorRowsContainer.textContent = "";
    editorRowsContainer.className = "pastel-group";

    var groupTitle = (currentGroup === "jeonju" ? "전주 집단" : "익산 집단") + " — " + (currentType === "weekday" ? "주중 모임" : "주말 모임");
    var titleNotice = document.createElement("p");
    titleNotice.style.fontWeight = "700";
    titleNotice.style.fontSize = "1.05rem";
    titleNotice.style.color = "var(--color-accent)";
    titleNotice.style.margin = "0 0 1rem 0";
    titleNotice.textContent = "📌 현재 편집 대상: " + groupTitle + " (" + currentData.length + "개 일정)";
    editorRowsContainer.appendChild(titleNotice);

    currentData.forEach(function (row, index) {
      var box = document.createElement("div");
      box.className = "admin-editor-row bubble asym";

      var title = document.createElement("p");
      title.className = "admin-editor-row-title";
      title.textContent = "#" + (index + 1) + " : " + (row.year || "") + "년 " + row.month + "월 " + row.day + "일" + (row.weekday ? " (" + row.weekday + ")" : "");
      box.appendChild(title);

      box.appendChild(field("연도 / Năm", row.year || (new Date().getFullYear()), {
        type: "number",
        onChange: function (e) { row.year = Number(e.target.value) || row.year; }
      }));
      box.appendChild(field("월 / Tháng", row.month, {
        type: "number",
        onChange: function (e) { row.month = Number(e.target.value) || row.month; title.textContent = row.month + "월 " + row.day + "일"; }
      }));
      box.appendChild(field("일 / Ngày", row.day, {
        type: "number",
        onChange: function (e) { row.day = Number(e.target.value) || row.day; title.textContent = row.month + "월 " + row.day + "일"; }
      }));

      if (currentType === "weekday") {
        box.appendChild(field("요일 / Thứ", row.weekday, {
          onChange: function (e) { row.weekday = e.target.value || null; }
        }));
        box.appendChild(field("특이사항 (선택) / Ghi chú đặc biệt", row.special, {
          onChange: function (e) { row.special = e.target.value || null; }
        }));
        box.appendChild(field("사회자 / Chủ tọa", row.chairman, {
          onChange: function (e) { row.chairman = e.target.value; }
        }));
        box.appendChild(field("시작 기도 (선택) / Cầu nguyện mở đầu", row.opening_prayer, {
          onChange: function (e) { row.opening_prayer = e.target.value; }
        }));
        box.appendChild(field("연설 / Bài giảng", row.talk, {
          onChange: function (e) { row.talk = e.target.value; }
        }));
        box.appendChild(field("보물 찾기 / Viên ngọc", row.gems, {
          onChange: function (e) { row.gems = e.target.value; }
        }));
        box.appendChild(field("성경낭독 / Đọc KT", row.reading, {
          onChange: function (e) { row.reading = e.target.value; }
        }));
        box.appendChild(field("4번 배정 (줄바꿈 구분)", listToLines(row.fs4), {
          multiline: true,
          onChange: function (e) { row.fs4 = linesToList(e.target.value); }
        }));
        box.appendChild(field("5번 배정 (줄바꿈 구분)", listToLines(row.fs5), {
          multiline: true,
          onChange: function (e) { row.fs5 = linesToList(e.target.value); }
        }));
        box.appendChild(field("6번 배정 (줄바꿈 구분)", listToLines(row.fs6), {
          multiline: true,
          onChange: function (e) { row.fs6 = linesToList(e.target.value); }
        }));
        box.appendChild(field("7번 배정 (줄바꿈 구분)", listToLines(row.fs7), {
          multiline: true,
          onChange: function (e) { row.fs7 = linesToList(e.target.value); }
        }));
        box.appendChild(field("마치는 기도 / Cầu nguyện kết thúc", row.closing, {
          onChange: function (e) { row.closing = e.target.value; }
        }));
      } else {
        // Weekend fields
        box.appendChild(field("공개강연 사회 및 (시작) 기도 / Chủ tọa", row.chairman, {
          onChange: function (e) { row.chairman = e.target.value; }
        }));
        box.appendChild(field("공개강연 연제 (한국어)", row.talkKo, {
          onChange: function (e) { row.talkKo = e.target.value; }
        }));
        box.appendChild(field("공개강연 연제 (베트남어)", row.talkVi, {
          onChange: function (e) { row.talkVi = e.target.value; }
        }));
        box.appendChild(field("연사 / Diễn giả (비우면 JW스트림 시청)", row.speaker, {
          onChange: function (e) { row.speaker = e.target.value; }
        }));
        box.appendChild(field("파수대 사회 / Điều khiển Tháp Canh", row.wtConductor, {
          onChange: function (e) { row.wtConductor = e.target.value; }
        }));
        box.appendChild(field("파수대 낭독 / Đọc Tháp Canh", row.wtReader, {
          onChange: function (e) { row.wtReader = e.target.value; }
        }));
        box.appendChild(field("(마치는) 기도 / Cầu nguyện kết thúc", row.closing, {
          onChange: function (e) { row.closing = e.target.value; }
        }));
      }

      var btnRow = document.createElement("div");
      btnRow.className = "admin-button-row";

      var delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "admin-button bubble asym-sm box-c2";
      delBtn.textContent = "삭제 / Xóa dòng";
      delBtn.addEventListener("click", function () {
        if (confirm("이 행을 삭제하시겠습니까? / Xóa dòng này?")) {
          currentData.splice(index, 1);
          renderEditor();
        }
      });
      btnRow.appendChild(delBtn);
      box.appendChild(btnRow);

      editorRowsContainer.appendChild(box);
    });
  }

  // Switch handlers
  if (groupBtnJeonju) {
    groupBtnJeonju.addEventListener("click", function () {
      currentGroup = "jeonju";
      loadActiveData();
      updateTabButtons();
      renderEditor();
    });
  }
  if (groupBtnIksan) {
    groupBtnIksan.addEventListener("click", function () {
      currentGroup = "iksan";
      loadActiveData();
      updateTabButtons();
      renderEditor();
    });
  }
  if (typeBtnWeekday) {
    typeBtnWeekday.addEventListener("click", function () {
      currentType = "weekday";
      loadActiveData();
      updateTabButtons();
      renderEditor();
    });
  }
  if (typeBtnWeekend) {
    typeBtnWeekend.addEventListener("click", function () {
      currentType = "weekend";
      loadActiveData();
      updateTabButtons();
      renderEditor();
    });
  }

  if (addRowButton) {
    addRowButton.addEventListener("click", function () {
      var d = new Date();
      if (currentType === "weekday") {
        currentData.push({
          month: d.getMonth() + 1,
          day: d.getDate(),
          year: d.getFullYear(),
          weekday: currentGroup === "jeonju" ? "화요일" : "목요일",
          special: null,
          chairman: "",
          opening_prayer: "",
          talk: "",
          gems: "",
          reading: "",
          fs4: [],
          fs5: [],
          fs6: [],
          fs7: [],
          closing: ""
        });
      } else {
        currentData.push({
          month: d.getMonth() + 1,
          day: d.getDate(),
          year: d.getFullYear(),
          chairman: "미정",
          talkKo: "JW스트림",
          talkVi: "JW Stream",
          speaker: "",
          wtConductor: currentGroup === "jeonju" ? "anh Bình(김한빈 형제)" : "미정",
          wtReader: "미정",
          closing: "미정"
        });
      }
      renderEditor();
      window.scrollTo(0, document.body.scrollHeight);
    });
  }

  if (savePreviewButton) {
    savePreviewButton.addEventListener("click", function () {
      if (currentType === "weekend") {
        window.NhomSchedule.saveWeekend(currentData, currentGroup);
      } else {
        window.NhomSchedule.save(currentData, currentGroup);
      }
      if (saveStatus) {
        saveStatus.textContent = "✓ 미리보기가 브라우저에 저장되었습니다! (" + (currentGroup === "jeonju" ? "전주" : "익산") + " " + (currentType === "weekday" ? "주중" : "주말") + ")";
        setTimeout(function () { saveStatus.textContent = ""; }, 4000);
      }
    });
  }

  if (resetButton) {
    resetButton.addEventListener("click", function () {
      if (confirm("저장된 미리보기를 지우고 기본값으로 되돌리시겠습니까?")) {
        window.NhomSchedule.reset(currentGroup);
        loadActiveData();
        renderEditor();
        if (saveStatus) {
          saveStatus.textContent = "기본값으로 복원되었습니다.";
          setTimeout(function () { saveStatus.textContent = ""; }, 4000);
        }
      }
    });
  }

  if (exportButton) {
    exportButton.addEventListener("click", function () {
      var varName = (currentGroup === "jeonju")
        ? (currentType === "weekend" ? "JEONJU_WEEKEND_SCHEDULE" : "JEONJU_WEEKDAY_SCHEDULE")
        : (currentType === "weekend" ? "WEEKEND_SCHEDULE" : "DEFAULT_SCHEDULE");
      var json = JSON.stringify(currentData, null, 2);
      exportOutput.value = "  var " + varName + " = " + json + ";";
      exportSection.classList.remove("hidden");
      exportOutput.focus();
      exportOutput.select();
    });
  }

  if (copyExportButton) {
    copyExportButton.addEventListener("click", function () {
      exportOutput.select();
      try {
        navigator.clipboard.writeText(exportOutput.value).then(function () {
          alert("클립보드에 복사되었습니다! / Đã sao chép vào bộ nhớ tạm!");
        });
      } catch (e) {
        document.execCommand("copy");
        alert("복사되었습니다!");
      }
    });
  }

  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var id = document.getElementById("login-id").value.trim();
      var pw = document.getElementById("login-pw").value.trim();
      if (id === ADMIN_ID && pw === ADMIN_PW) {
        setAuthed(true);
        if (loginError) loginError.textContent = "";
        showEditor();
      } else {
        if (loginError) loginError.textContent = "ID 또는 비밀번호가 올바르지 않습니다.";
      }
    });
  }

  if (logoutButton) {
    logoutButton.addEventListener("click", function () {
      setAuthed(false);
      showLogin();
    });
  }

  if (isAuthed()) {
    showEditor();
  } else {
    showLogin();
  }
})();
