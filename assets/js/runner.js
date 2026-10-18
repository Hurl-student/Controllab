/* PyRunner — Worker 수명관리 + 실행/채점 (무한 루프 5초 타임아웃) */
const PyRunner = (() => {
  const TIMEOUT_MS = 5000;
  const WORKER_URL = "assets/js/pyodide-worker.js";

  let worker = null;
  let ready = false;
  let readyPromise = null;
  let seq = 0;
  const pending = new Map();
  const statusCbs = [];

  function emit(s) { statusCbs.forEach((c) => c(s)); }
  function onStatus(cb) { statusCbs.push(cb); cb(ready ? "ready" : (readyPromise ? "loading" : "idle")); }

  function spawn() {
    worker = new Worker(WORKER_URL);
    worker.onmessage = (ev) => {
      const m = ev.data;
      if (m.type === "ready") {
        ready = !m.error;
        emit(m.error ? "error" : "ready");
      } else if (m.type === "result") {
        const p = pending.get(m.id);
        if (p) { pending.delete(m.id); clearTimeout(p.timer); p.resolve({ stdout: m.stdout, error: m.error }); }
      }
    };
    worker.onerror = () => { ready = false; emit("error"); };
  }

  function init() {
    if (readyPromise) return readyPromise;
    emit("loading");
    spawn();
    readyPromise = new Promise((resolve) => {
      const check = () => { if (ready) resolve(true); else setTimeout(check, 120); };
      worker.postMessage({ type: "init" });
      check();
    });
    return readyPromise;
  }

  // 단일 실행. 타임아웃 시 worker 강제 종료 후 재생성.
  function run(code, stdin) {
    return new Promise((resolve) => {
      if (!ready) { resolve({ stdout: "", error: "파이썬 실행 엔진을 불러오는 중입니다. 잠시 후 다시 시도하세요." }); return; }
      const id = ++seq;
      const timer = setTimeout(() => {
        if (pending.has(id)) {
          pending.delete(id);
          try { worker.terminate(); } catch (e) { console.warn("[PyRunner] worker.terminate() 실패 — 새 워커로 계속 진행:", e); }
          ready = false; readyPromise = null;
          emit("loading");
          // 새 워커 띄우고 준비되면 상태 갱신
          spawn(); worker.postMessage({ type: "init" });
          const wait = () => { if (ready) emit("ready"); else setTimeout(wait, 120); };
          wait();
          resolve({ stdout: "", error: "⏱ 실행 시간이 5초를 초과했습니다. 무한 반복(변수 변화 누락)이 없는지 확인하세요." });
        }
      }, TIMEOUT_MS);
      pending.set(id, { resolve, timer });
      worker.postMessage({ type: "run", id, code, stdin: stdin || "" });
    });
  }

  // 출력 정규화: 각 줄 우측 공백 제거 + 마지막 빈 줄 제거
  function norm(s) {
    return (s || "").replace(/\r\n/g, "\n").split("\n").map((l) => l.replace(/[ \t]+$/g, "")).join("\n").replace(/\n+$/g, "");
  }

  /* 문제 채점.
   * problem.mode: "auto"(기본) | "regex" | "manual"
   * 반환: {ok, detail, cases:[{stdin, got, want, pass}], error}
   */
  async function grade(problem, userCode) {
    const mode = problem.mode || "auto";
    const stdins = problem.stdins && problem.stdins.length ? problem.stdins : [""];

    if (mode === "manual") {
      // 자동 채점 불가 — 실행만 수행해 에러 여부 확인
      const r = await run(userCode, stdins[0]);
      return { ok: !r.error, manual: true, error: r.error, sample: r.stdout, detail: r.error ? "실행 중 오류가 발생했어요." : "실행이 완료되었습니다. 출력을 정답 풀이와 비교해 보세요." };
    }

    const cases = [];
    for (const stdin of stdins) {
      const got = await run(userCode, stdin);
      if (got.error) return { ok: false, error: got.error, cases, detail: errToFeedback(got.error) };

      if (mode === "regex") {
        const re = new RegExp(problem.pattern, "m");
        const out = norm(got.stdout);
        const pass = re.test(out);
        cases.push({ stdin, got: got.stdout, want: "(형식 일치)", pass });
        if (!pass) return { ok: false, cases, detail: "출력 형식이 예시와 달라요. 문구·자릿수·줄바꿈을 확인하세요." };
      } else {
        // auto: 정답 풀이를 같은 입력으로 실행해 기대값 산출
        const exp = await run(problem.solution, stdin);
        const want = norm(exp.stdout);
        const out = norm(got.stdout);
        const pass = out === want;
        cases.push({ stdin, got: got.stdout, want: exp.stdout, pass });
        if (!pass) return { ok: false, cases, detail: diffHint(out, want) };
      }
    }
    return { ok: true, cases };
  }

  function errToFeedback(err) {
    if (/IndentationError|TabError/.test(err)) return "들여쓰기 오류 — 블록 안 명령문의 들여쓰기를 같은 위치로 맞추세요.";
    if (/SyntaxError/.test(err)) return "문법 오류 — 조건문/반복문 끝에 콜론(:)을 붙였는지 확인하세요.";
    if (/EOFError/.test(err)) return err.replace(/^EOFError:\s*/, "입력 오류 — ");
    if (/NameError/.test(err)) return "변수/함수 이름 오류 — 철자와 정의 순서를 확인하세요. (" + err + ")";
    if (/ValueError/.test(err)) return "값 변환 오류 — int()/float() 변환 대상이 올바른지 확인하세요. (" + err + ")";
    if (/ZeroDivision/.test(err)) return "0으로 나누기 오류가 발생했어요.";
    return "실행 오류: " + err;
  }

  function diffHint(got, want) {
    const g = got.split("\n"), w = want.split("\n");
    if (g.length !== w.length) return `출력 줄 수가 달라요. (기대 ${w.length}줄 / 제출 ${g.length}줄) — 들여쓰기·범위·줄바꿈을 확인하세요.`;
    for (let i = 0; i < w.length; i++) if (g[i] !== w[i]) return `${i + 1}번째 줄이 달라요 — 기대 "${w[i]}", 제출 "${g[i] || ""}". 출력 문구를 예시와 똑같이 맞춰 보세요.`;
    return "출력이 기대값과 달라요.";
  }

  return { init, run, grade, onStatus, norm };
})();
window.PyRunner = PyRunner;
