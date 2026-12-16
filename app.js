let editor = null;
let currentTask = null;
let solvedTasks = new Set(JSON.parse(sessionStorage.getItem("py_solved") || "[]"));

let worker = null;
let isPythonReady = false;
let taskCounter = 0;
const pendingCallbacks = new Map();
const TIMEOUT_MS = 3000; // Лимит времени на 1 запуск: 3 секунды

function setButtonsEnabled(enabled) {
  document.getElementById("btn-run").disabled = !enabled;
  document.getElementById("btn-check").disabled = !enabled;
}

function updateStatus(text, className) {
  const statusEl = document.getElementById("pyodide-status");
  statusEl.textContent = text;
  statusEl.className = className;
}

// Запуск / перезапуск Web Worker
function startWorker() {
  if (worker) {
    worker.terminate();
  }
  isPythonReady = false;
  setButtonsEnabled(false);
  updateStatus("⏳ Загрузка Python...", "status-loading");

  worker = new Worker("worker.js");

  worker.onmessage = (event) => {
    const msg = event.data;
    if (msg.type === "ready") {
      isPythonReady = true;
      setButtonsEnabled(true);
      updateStatus("🟢 Python готов", "status-ready");
    } else if (msg.type === "init_error") {
      updateStatus("🔴 Ошибка загрузки Python", "status-loading");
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

// Выполнение кода с защитой от бесконечного цикла
function executePython(userCode, stdinText) {
  return new Promise((resolve) => {
    if (!isPythonReady) {
      resolve({ stdout: "", error: "Интерпретатор ещё загружается. Подождите пару секунд." });
      return;
    }

    const id = ++taskCounter;
    const timer = setTimeout(() => {
      pendingCallbacks.delete(id);
      startWorker(); // Убиваем зависший поток и поднимаем чистый
      resolve({
        stdout: "",
        error: "⏱ Превышено время выполнения (3 сек). Вероятно, в коде бесконечный цикл (например, while True)."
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
    const group = document.createElement("div");
    group.className = "topic-group";
    group.innerHTML = `<div class="topic-title">${topic}</div>`;

    LESSONS.filter(l => l.topic === topic).forEach(task => {
      const item = document.createElement("div");
      item.className = "task-item" + (currentTask?.id === task.id ? " active" : "");
      item.dataset.id = task.id;
      const isSolved = solvedTasks.has(task.id);
      item.innerHTML = `
        <span>${isSolved ? "✅" : "⚪"} ${task.title}</span>
        <span class="badge-diff">${task.level}</span>
      `;
      item.onclick = () => selectTask(task.id);
      group.appendChild(item);
    });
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
      <strong>Пример ${idx + 1}</strong>
      <div>Ввод:</div><pre>${escapeHtml(t.input || "(пусто)")}</pre>
      <div>Вывод:</div><pre>${escapeHtml(t.expected)}</pre>
    </div>
  `).join("");

  const savedCode = sessionStorage.getItem("py_code_" + currentTask.id);
  editor.setValue(savedCode !== null ? savedCode : "");

  document.getElementById("custom-input").value = currentTask.tests[0]?.input || "";
  document.getElementById("output-area").innerHTML = `<div class="placeholder-text">Нажмите «Проверить на тестах», чтобы отправить решение.</div>`;

  renderSidebar();
}

document.getElementById("btn-run").onclick = async () => {
  const code = editor.getValue();
  sessionStorage.setItem("py_code_" + currentTask.id, code);
  const stdinText = document.getElementById("custom-input").value;
  const outArea = document.getElementById("output-area");
  outArea.innerHTML = "⏳ Выполнение...";
  setButtonsEnabled(false);

  const { stdout, error } = await executePython(code, stdinText);
  if (isPythonReady) setButtonsEnabled(true);

  if (error) {
    outArea.innerHTML = `<div class="test-row test-fail"><strong>Ошибка выполнения:</strong><pre>${escapeHtml(error)}</pre></div>`;
  } else {
    outArea.innerHTML = `<div class="test-row test-pass"><strong>Результат вывода:</strong><pre>${escapeHtml(stdout || "(программа ничего не вывела)")}</pre></div>`;
  }
};

document.getElementById("btn-check").onclick = async () => {
  const code = editor.getValue();
 sessionStorage.setItem("py_solved", JSON.stringify([...solvedTasks]));
  const outArea = document.getElementById("output-area");
  outArea.innerHTML = "⏳ Проверка тестов...";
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
          <strong>❌ Тест #${i + 1}: Ошибка при выполнении</strong>
          <pre>${escapeHtml(error)}</pre>
        </div>`;
      break;
    } else if (actualClean === expectedClean) {
      html += `<div class="test-row test-pass"><strong>✅ Тест #${i + 1}: Пройден</strong></div>`;
    } else {
      allPassed = false;
      html += `
        <div class="test-row test-fail">
          <strong>❌ Тест #${i + 1}: Неверный ответ</strong>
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
    localStorage.setItem("py_solved", JSON.stringify([...solvedTasks]));
    renderSidebar();
    updateProgressCounter();
    html = `<div class="test-row test-pass"><strong>🎉 Отлично! Все тесты (${currentTask.tests.length}/${currentTask.tests.length}) пройдены!</strong></div>` + html;
  }

  outArea.innerHTML = html;
};

document.getElementById("btn-reset").onclick = () => {
  if (!currentTask) return;
  editor.setValue("");
  sessionStorage.removeItem("py_code_" + currentTask.id);
};

function updateProgressCounter() {
  document.getElementById("progress-counter").textContent = `Решено: ${solvedTasks.size} / ${LESSONS.length}`;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}
// === АНТИЧИТ, ПИН-КОД УЧИТЕЛЯ И ЭКСПОРТ ОТЧЁТА ===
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
    counterEl.textContent = `⚠️ Нарушений: ${cheatCount}`;
  }

  const oldBanner = document.querySelector(".cheat-banner");
  if (oldBanner) oldBanner.remove();

  const banner = document.createElement("div");
  banner.className = "cheat-banner";
  banner.innerHTML = `🚨 Зафиксировано списывание!<br><small>${reason}</small>`;
  document.body.appendChild(banner);

  setTimeout(() => banner.remove(), 5000);
}

// Проверка ПИН-кода при нажатии на счётчик нарушений (с маскировкой ввода)
document.addEventListener("DOMContentLoaded", () => {
  const counterEl = document.getElementById("cheat-counter");
  if (counterEl) {
    counterEl.onclick = () => {
      const overlay = document.createElement("div");
      overlay.className = "modal-overlay";
      overlay.innerHTML = `
        <div class="modal-box" style="max-width: 340px;">
          <div class="modal-header">
            <h3 style="color: var(--text);">🔒 Вход для учителя</h3>
            <button id="pin-cancel-btn" class="btn-secondary" style="padding: 4px 10px;">✕</button>
          </div>
          <p style="margin: 0 0 10px; font-size: 0.9rem; color: var(--muted);">Введите ПИН-код для доступа к журналу и отчёту:</p>
          <input type="password" id="teacher-pin-input" placeholder="••••" autocomplete="off"
            style="width: 100%; padding: 10px; font-size: 1.2rem; letter-spacing: 4px; text-align: center; border: 1px solid var(--border); border-radius: 6px; margin-bottom: 12px;">
          <div id="pin-error-msg" style="color: var(--error); font-size: 0.85rem; margin-bottom: 10px; display: none;">❌ Неверный ПИН-код</div>
          <button id="pin-submit-btn" class="btn-primary" style="width: 100%;">Открыть панель</button>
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


// Скачивание текстового отчёта для учителя
function downloadStudentReport() {
  const studentName = prompt("Введите Фамилию и Имя ученика (или класс):", "Ученик") || "Ученик";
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
    "ОТЧЁТ О ПРОХОЖДЕНИИ ТРЕНАЖЁРА PYTHON",
    "==========================================",
    `Ученик: ${studentName}`,
    `Дата и время выгрузки: ${now}`,
    `Итог: решено ${solvedTasks.size} из ${LESSONS.length} задач`,
    `Зафиксировано нарушений: ${cheatCount}`,
    "",
    "--- РЕШЁННЫЕ ЗАДАЧИ ---",
    solvedList,
    "",
    "--- ЖУРНАЛ НАРУШЕНИЙ ---",
    logList,
    "=========================================="
  ].join("\n");

  const blob = new Blob([reportText], { type: "text/plain;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  const safeName = studentName.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, "_");
  link.download = `Otchet_${safeName}.txt`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Модальное окно учителя
function showCheatLogModal() {
  const overlay = document.createElement("div");
  overlay.className = "modal-overlay";

  const itemsHtml = cheatLog.length === 0
    ? `<p style="color: #16a34a; font-weight: 600;">✅ Нарушений за текущую сессию не зафиксировано.</p>`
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
        <h3>📋 Панель учителя (Нарушений: ${cheatCount})</h3>
        <button id="close-log-btn" class="btn-secondary">Закрыть</button>
      </div>
      <div style="margin-bottom: 12px; font-size: 0.92rem;">
        <strong>Прогресс ученика:</strong> решено ${solvedTasks.size} из ${LESSONS.length} задач.
      </div>
      <div class="log-list">${itemsHtml}</div>
      <div style="margin-top: 14px; padding-top: 10px; border-top: 1px solid var(--border); display: flex; justify-content: flex-end;">
        <button id="export-report-btn" class="btn-primary">💾 Скачать отчёт ученика (.txt)</button>
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  overlay.querySelector("#close-log-btn").onclick = () => overlay.remove();
  overlay.querySelector("#export-report-btn").onclick = downloadStudentReport;
  overlay.onclick = (e) => {
    if (e.target === overlay) overlay.remove();
  };
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    registerCheat("Вы покинули вкладку с тренажёром.");
  }
});

window.addEventListener("blur", () => {
  registerCheat("Окно тренажёра потеряло фокус.");
});

document.addEventListener("copy", (e) => {
  e.preventDefault();
  registerCheat("Копирование материалов со страницы запрещено.");
});

document.addEventListener("paste", (e) => {
  e.preventDefault();
  registerCheat("Вставка готового кода из буфера запрещена.");
});

