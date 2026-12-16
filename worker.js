const pyodideUrl = "https://cdn." + "jsdelivr.net/pyodide/v0.25.1/full/pyodide.js";
importScripts(pyodideUrl);


let pyodideReadyPromise = null;

async function initPyodide() {
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = loadPyodide();
  }
  return await pyodideReadyPromise;
}

// Запускаем загрузку сразу при старте воркера
initPyodide()
  .then(() => self.postMessage({ type: "ready" }))
  .catch((err) => self.postMessage({ type: "init_error", error: String(err) }));

self.onmessage = async (event) => {
  const { id, code, stdinText } = event.data;
  try {
    const pyodide = await initPyodide();
    pyodide.globals.set("_user_code", code);
    pyodide.globals.set("_stdin_text", stdinText);

    const wrapper = `
import sys, io, traceback

sys.stdin = io.StringIO(_stdin_text)
_stdout = io.StringIO()
sys.stdout = _stdout

_error = None
try:
    exec(_user_code, {})
except Exception:
    _error = traceback.format_exc(limit=3)

(_stdout.getvalue(), _error)
`;
    const result = await pyodide.runPythonAsync(wrapper);
    const [stdout, error] = result.toJs();
    self.postMessage({ type: "result", id, stdout, error });
  } catch (err) {
    self.postMessage({ type: "result", id, stdout: "", error: String(err) });
  }
};
