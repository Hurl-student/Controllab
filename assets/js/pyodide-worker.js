/* Pyodide Web Worker — 브라우저 내 파이썬 실행기 (서버리스)
 * 무한 루프 방지: 메인 스레드가 타임아웃 시 worker.terminate() 로 강제 종료한다.
 * 메시지: {type:"run", code, stdin}  →  {type:"result", id, stdout, error}
 */
let pyodideReady = null;

async function loadPy() {
  if (pyodideReady) return pyodideReady;
  importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js");
  pyodideReady = loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/" });
  return pyodideReady;
}

// 사용자 코드를 감싸 stdin/stdout 을 제어하는 하네스.
// 결과는 py.globals 의 __cl_stdout / __cl_err (문자열)로 노출한다.
function buildHarness(code, stdin) {
  return `
import sys, io, builtins
__cl_lines = ${JSON.stringify(stdin)}.split("\\n")
__cl_idx = [0]
def __cl_input(prompt=""):
    i = __cl_idx[0]
    if i >= len(__cl_lines):
        raise EOFError("입력이 더 이상 없습니다. input() 호출 횟수를 확인하세요.")
    __cl_idx[0] = i + 1
    return __cl_lines[i]
builtins.input = __cl_input
__cl_buf = io.StringIO()
__cl_old = sys.stdout
sys.stdout = __cl_buf
__cl_err = ""
try:
    exec(compile(${JSON.stringify(code)}, "<student>", "exec"), {"__name__": "__main__"})
except EOFError as e:
    __cl_err = "EOFError: " + str(e)
except Exception as e:
    __cl_err = type(e).__name__ + ": " + str(e)
finally:
    sys.stdout = __cl_old
__cl_stdout = __cl_buf.getvalue()
`;
}

self.onmessage = async (ev) => {
  const msg = ev.data;
  if (msg.type === "init") {
    try { await loadPy(); self.postMessage({ type: "ready" }); }
    catch (e) { self.postMessage({ type: "ready", error: String(e) }); }
    return;
  }
  if (msg.type === "run") {
    const { id, code, stdin } = msg;
    try {
      const py = await loadPy();
      py.runPython(buildHarness(code, stdin || ""));
      const stdout = py.globals.get("__cl_stdout") || "";
      const error = py.globals.get("__cl_err") || "";
      self.postMessage({ type: "result", id, stdout: String(stdout), error: error ? String(error) : null });
    } catch (e) {
      self.postMessage({ type: "result", id, stdout: "", error: String(e && e.message ? e.message : e) });
    }
  }
};
