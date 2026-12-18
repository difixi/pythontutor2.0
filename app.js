let editor = null;
let currentTask = null;
let solvedTasks = new Set(JSON.parse(sessionStorage.getItem("py_solved") || "[]"));
const openTopics = new Set();

let worker = null;
let isPythonReady = false;
let taskCounter = 0;
const pendingCallbacks = new Map();
const TIMEOUT_MS = 3000;

const SVG_CHEVRON = `<svg class="chevron-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;
const SVG_CHECK = `<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

function setButtonsEnabled(enabled) {
  document.getElementById("btn-run").disabled = !enabled;
  document.getElementById("btn-check").disabled = !enabled;
}

function updateStatus(text, isReady) {
  const statusEl = document.getElementById("pyodide-status");
  statusEl.className = isReady ? "status-pill status-ready" : "status-pill status-loading";
  statusEl.querySelector(".status-text").textContent = text;
}

function startWorker() {
  if (worker) worker.terminate();
  isPythonReady = false;
  setButtonsEnabled(false);
  updateStatus("Загрузка среды...", false);

  worker = new Worker("worker.js");

  worker.onmessage = (event) => {
    const msg = event.data;
    if (msg.type === "ready") {
      isPythonReady = true;
      setButtonsEnabled(true);
      updateStatus("Python готов", true);
    } else if (msg.type === "init_error") {
      updateStatus("Ошибка загрузки", false);
      console.error(msg.error);
    } else if (msg.type === "result") {
      const cb = pendingCallbacks.get(msg.id);
      if (cb) {
        pendingCallbacks.delete(msg.id);
        cb.resolve({ stdout: msg.stdout, error: msg.error });
      }
    }
  };
}

function executePython(userCode, stdinText) {
  return new Promise((resolve) => {
    if (!isPythonReady) {
      resolve({ stdout: "", error: "Интерпретатор ещё загружается. Подождите несколько секунд." });
      return;
    }

    const id = ++taskCounter;
    const timer = setTimeout(() => {
      pendingCallbacks.delete(id);
      startWorker();
      resolve({
        stdout: "",
        error: "Превышено время выполнения (3 сек). Проверьте программу на наличие бесконечного цикла."
      });
    }, TIMEOUT_MS);

    pendingCallbacks.set(id, {
      resolve: (res) => {
        clearTimeout(timer);
        resolve(res);
      }
    });

    worker.postMessage({ id, code: userCode, stdinText });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const initApp = () => {
    if (typeof CodeMirror === "undefined") {
      setTimeout(initApp, 50);
      return;
    }

    editor = CodeMirror.fromTextArea(document.getElementById("code-editor"), {
      mode: "python",
      theme: "dracula",
      lineNumbers: true,
      indentUnit: 4,
      tabSize: 4,
      indentWithTabs: false,
      extraKeys: {
        Tab: (cm) => cm.replaceSelection("    ", "end")
      }
    });

    editor.on("beforeChange", (cm, change) => {
      if (change.origin === "paste") {
        change.cancel();
        registerCheat("Вставка кода в редактор заблокирована.");
      }
    });

    renderSidebar();
    if (LESSONS.length > 0) selectTask(LESSONS[0].id);
    updateProgressCounter();
    startWorker();
  };

  initApp();
});

function renderSidebar() {
  const sidebar = document.getElementById("sidebar");
  sidebar.innerHTML = "";

  const topics = [...new Set(LESSONS.map(l => l.topic))];
  topics.forEach(topic => {
    const tasksInTopic = LESSONS.filter(l => l.topic === topic);
    const solvedInTopic = tasksInTopic.filter(t => solvedTasks.has(t.id)).length;
    const hasCurrentTask = tasksInTopic.some(t => t.id === currentTask?.id);

    if (hasCurrentTask) openTopics.add(topic);

    const group = document.createElement("details");
    group.className = "topic-group";
    if (openTopics.has(topic)) group.open = true;

    group.ontoggle = () => {
      if (group.open) openTopics.add(topic);
      else openTopics.delete(topic);
    };

    const summary = document.createElement("summary");
    summary.className = "topic-title";
    const isTopicDone = solvedInTopic === tasksInTopic.length && tasksInTopic.length > 0;
    summary.innerHTML = `
      <span class="topic-title-left">${SVG_CHEVRON}<span>${topic}</span></span>
      <span class="topic-progress ${isTopicDone ? "done" : ""}">${solvedInTopic}/${tasksInTopic.length}</span>
    `;
    group.appendChild(summary);

    const tasksWrap = document.createElement("div");
    tasksWrap.className = "topic-tasks-wrap";

    tasksInTopic.forEach(task => {
      const item = document.createElement("div");
      item.className = "task-item" + (currentTask?.id === task.id ? " active" : "");
      item.dataset.id = task.id;
      const isSolved = solvedTasks.has(task.id);
      item.innerHTML = `
        <span class="task-item-left">
          <span class="status-circle ${isSolved ? "solved" : ""}">${isSolved ? SVG_CHECK : ""}</span>
          <span class="task-item-title">${task.title}</span>
        </span>
        <span class="badge-diff">${task.level}</span>
      `;
      item.onclick = () => selectTask(task.id);
      tasksWrap.appendChild(item);
    });

    group.appendChild(tasksWrap);
    sidebar.appendChild(group);
  });
}

function selectTask(taskId) {
  currentTask = LESSONS.find(l => l.id === taskId);
  if (!currentTask) return;

  document.getElementById("task-topic").textContent = currentTask.topic;
  document.getElementById("task-title").textContent = currentTask.title;
  document.getElementById("task-theory").innerHTML = currentTask.theory;
  document.getElementById("task-description").innerHTML = currentTask.description;

  const examplesEl = document.getElementById("task-examples");
  examplesEl.innerHTML = currentTask.tests.slice(0, 2).map((t, idx) => `
    <div class="example-card">
      <div class="example-card-title">Пример ${idx + 1}</div>
      <div class="example-label">Ввод:</div><pre>${escapeHtml(t.input || "(пусто)")}</pre>
      <div class="example-label">Вывод:</div><pre>${escapeHtml(t.expected)}</pre>
    </div>
  `).join("");

  const savedCode = sessionStorage.getItem("py_code_" + currentTask.id);
  editor.setValue(savedCode !== null ? savedCode : currentTask.starterCode);

  document.getElementById("custom-input").value = currentTask.tests[0]?.input || "";
  document.getElementById("output-area").innerHTML = `<div class="placeholder-text">Нажмите «Проверить решение», чтобы прогнать код по тестам.</div>`;

  renderSidebar();
}
document.getElementById("btn-run").onclick = async () => {
  const code = editor.getValue();
  sessionStorage.setItem("py_code_" + currentTask.id, code);
  const stdinText = document.getElementById("custom-input").value;
  const outArea = document.getElementById("output-area");
  outArea.innerHTML = `<div class="placeholder-text">Выполнение программы...</div>`;
  setButtonsEnabled(false);

  const { stdout, error } = await executePython(code, stdinText);
  if (isPythonReady) setButtonsEnabled(true);

  if (error) {
    outArea.innerHTML = `<div class="test-row test-fail"><strong>Ошибка выполнения</strong><pre>${escapeHtml(error)}</pre></div>`;
  } else {
    outArea.innerHTML = `<div class="test-row test-pass"><strong>Вывод программы</strong><pre>${escapeHtml(stdout || "(программа ничего не вывела)")}</pre></div>`;
  }
};

document.getElementById("btn-check").onclick = async () => {
  const code = editor.getValue();
  sessionStorage.setItem("py_code_" + currentTask.id, code);
  const outArea = document.getElementById("output-area");
  outArea.innerHTML = `<div class="placeholder-text">Проверка на тестах...</div>`;
  setButtonsEnabled(false);

  let allPassed = true;
  let html = "";

  for (let i = 0; i < currentTask.tests.length; i++) {
    const test = currentTask.tests[i];
    const { stdout, error } = await executePython(code, test.input);

    const actualClean = stdout.trim().replace(/\r\n/g, "\n");
    const expectedClean = test.expected.trim().replace(/\r\n/g, "\n");

    if (error) {
      allPassed = false;
      html += `
        <div class="test-row test-fail">
          <strong>Тест ${i + 1} — Ошибка при выполнении</strong>
          <pre>${escapeHtml(error)}</pre>
        </div>`;
      break;
    } else if (actualClean === expectedClean) {
      html += `<div class="test-row test-pass"><strong>Тест ${i + 1} — Пройден</strong></div>`;
    } else {
      allPassed = false;
      html += `
        <div class="test-row test-fail">
          <strong>Тест ${i + 1} — Неверный ответ</strong>
          <div class="test-details">
            <div>Ввод:<pre>${escapeHtml(test.input)}</pre></div>
            <div>Ваш вывод:<pre>${escapeHtml(actualClean || "(пусто)")}</pre></div>
            <div>Ожидалось:<pre>${escapeHtml(expectedClean)}</pre></div>
          </div>
        </div>`;
    }
  }

  if (isPythonReady) setButtonsEnabled(true);

  if (allPassed) {
    solvedTasks.add(currentTask.id);
    sessionStorage.setItem("py_solved", JSON.stringify([...solvedTasks]));
    renderSidebar();
    updateProgressCounter();
    html = `<div class="test-row test-pass"><strong>Задача решена. Пройдено тестов: ${currentTask.tests.length} из ${currentTask.tests.length}.</strong></div>` + html;
  }

  outArea.innerHTML = html;
};

document.getElementById("btn-reset").onclick = () => {
  if (!currentTask) return;
  editor.setValue(currentTask.starterCode);
  sessionStorage.removeItem("py_code_" + currentTask.id);
};

function updateProgressCounter() {
  const total = LESSONS.length;
  const solved = solvedTasks.size;
  document.getElementById("progress-counter").textContent = `${solved} / ${total}`;
  const pct = total > 0 ? Math.round((solved / total) * 100) : 0;
  document.getElementById("progress-fill").style.width = `${pct}%`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

// Контроль академической честности и панель преподавателя
const TEACHER_PIN_HASH = "1500a7f119193d2d23040f384bfcfd7e23517a6cc0f8dab138a36fba8c39c45e";
let cheatCount = 0;
const cheatLog = [];

async function checkTeacherPin(pin) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("pytutor_salt_" + pin));
  const hash = Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  return hash === TEACHER_PIN_HASH;
}

function registerCheat(reason) {
  cheatCount++;
  const timeStr = new Date().toLocaleTimeString("ru-RU");
  const taskName = currentTask ? currentTask.title : "Не выбрана";
  cheatLog.push({ time: timeStr, task: taskName, reason });

  const counterEl = document.getElementById("cheat-counter");
  if (counterEl) {
    counterEl.classList.add("has-violations");
    counterEl.querySelector("span").textContent = `Нарушений: ${cheatCount}`;
  }

  const oldBanner = document.querySelector(".cheat-banner");
  if (oldBanner) oldBanner.remove();

  const banner = document.createElement("div");
  banner.className = "cheat-banner";
  banner.innerHTML = `<div class="cheat-banner-title">Зафиксировано нарушение</div><div>${escapeHtml(reason)}</div>`;
  document.body.appendChild(banner);

  setTimeout(() => banner.remove(), 4500);
}
document.addEventListener("DOMContentLoaded", () => {
  const counterEl = document.getElementById("cheat-counter");
  if (counterEl) {
    counterEl.onclick = () => {
      const overlay = document.createElement("div");
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box" style="max-width: 340px;">
          <div class="modal-header">
            <h3>Доступ для преподавателя</h3>
            <button id="pin-cancel-btn" class="btn-ghost" type="button">Закрыть</button>
          </div>
          <p style="margin: 0 0 10px; font-size: 0.88rem; color: var(--text-secondary);">Введите ПИН-код для просмотра журнала и выгрузки отчёта:</p>
          <input type="password" id="teacher-pin-input" placeholder="••••" autocomplete="off"
            style="width: 100%; padding: 9px; font-size: 1.15rem; letter-spacing: 4px; text-align: center; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 10px;">
          <div id="pin-error-msg" style="color: var(--error); font-size: 0.82rem; margin-bottom: 10px; display: none;">Неверный ПИН-код</div>
          <button id="pin-submit-btn" class="btn-primary" type="button" style="width: 100%;">Войти</button>
        </div>
      `;
      document.body.appendChild(overlay);

      const inputEl = overlay.querySelector("#teacher-pin-input");
      const errorEl = overlay.querySelector("#pin-error-msg");
      inputEl.focus();

      const submitPin = async () => {
        if (await checkTeacherPin(inputEl.value)) {
          overlay.remove();
          showCheatLogModal();
        } else {
          errorEl.style.display = "block";
          inputEl.value = "";
          inputEl.focus();
        }
      };

      overlay.querySelector("#pin-submit-btn").onclick = submitPin;
      overlay.querySelector("#pin-cancel-btn").onclick = () => overlay.remove();
      overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
      inputEl.onkeydown = (e) => {
        if (e.key === "Enter") submitPin();
        if (e.key === "Escape") overlay.remove();
      };
    };
  }
});

function downloadStudentReport(studentName) {
  const cleanName = (studentName || "Ученик").trim() || "Ученик";
  const now = new Date().toLocaleString("ru-RU");

  const solvedList = LESSONS
    .filter(t => solvedTasks.has(t.id))
    .map((t, i) => `  ${i + 1}. [${t.topic}] ${t.title}`)
    .join("\n") || "  Нет решённых задач";

  const logList = cheatLog.length === 0
    ? "  Нарушений не зафиксировано."
    : cheatLog.map((item, i) => `  ${i + 1}. [${item.time}] Задача «${item.task}»: ${item.reason}`).join("\n");

  const reportText = [
    "==========================================",
    "ОТЧЁТ О ПРОХОЖДЕНИИ ПРАКТИКУМА PYTHON",
    "==========================================",
    `Ученик: ${cleanName}`,
    `Дата и время выгрузки: ${now}`,
    `Результат: решено ${solvedTasks.size} из ${LESSONS.length} задач`,
    `Зафиксировано нарушений: ${cheatCount}`,
    "",
    "--- РЕШЁННЫЕ ЗАДАЧИ ---",
    solvedList,
    "",
    "--- ЖУРНАЛ КОНТРОЛЯ ---",
    logList,
    "=========================================="
  ].join("\n");

  const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const safeName = cleanName.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, "_");
  link.download = `Otchet_${safeName}.txt`;
  link.click();
  URL.revokeObjectURL(link.href);
}

function showCheatLogModal() {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const itemsHtml = cheatLog.length === 0
    ? `<p style="color: var(--success); font-weight: 500; margin: 4px 0;">Нарушений за текущую сессию не зафиксировано.</p>`
    : cheatLog.map((item, idx) => `
        <div class="log-item">
          <span class="log-time">[${item.time}]</span>
          <div>
            <strong>#${idx + 1} (${escapeHtml(item.task)}):</strong> ${escapeHtml(item.reason)}
          </div>
        </div>
      `).join("");

  overlay.innerHTML = `
    <div class="modal-box">
      <div class="modal-header">
        <h3>Журнал контроля (нарушений: ${cheatCount})</h3>
        <button id="close-log-btn" class="btn-ghost" type="button">Закрыть</button>
      </div>
      <div style="margin-bottom: 12px; font-size: 0.88rem; color: var(--text-secondary);">
        Прогресс: решено <strong>${solvedTasks.size} из ${LESSONS.length}</strong> задач.
      </div>
      <div class="log-list">${itemsHtml}</div>
      <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--border); display: flex; gap: 8px;">
        <input type="text" id="report-student-name" placeholder="Фамилия Имя, класс"
          style="flex: 1; padding: 8px 10px; font-size: 0.86rem; border: 1px solid var(--border); border-radius: 6px;">
        <button id="export-report-btn" class="btn-primary" type="button" style="flex: 0 0 auto;">Скачать отчёт (.txt)</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector("#close-log-btn").onclick = () => overlay.remove();
  overlay.querySelector("#export-report-btn").onclick = () => {
    const nameVal = overlay.querySelector("#report-student-name").value;
    downloadStudentReport(nameVal);
  };
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    registerCheat("Переключение на другую вкладку или сворачивание окна.");
  }
});

window.addEventListener("blur", () => {
  registerCheat("Потеря фокуса окна тренажёра.");
});

document.addEventListener("copy", (e) => {
  e.preventDefault();
  registerCheat("Попытка копирования текста со страницы.");
});

document.addEventListener("paste", (e) => {
  e.preventDefault();
  registerCheat("Попытка вставки текста из буфера обмена.");
});
