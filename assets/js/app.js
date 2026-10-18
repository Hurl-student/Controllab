/* ControlLab — App (routing · rendering · progress · editor · focus mode) */
(() => {
  const { UNITS, CONCEPTS, EXAMS, DIFF } = window.ControlLabData;
  const DIFF_ORDER = ["easy", "mid", "hard"];
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const flatConcepts = UNITS.flatMap((u) => u.concepts);

  /* ───── persistent state ───── */
  const LS = "controllab.v1";
  const load = () => { try { return JSON.parse(localStorage.getItem(LS)) || {}; } catch { return {}; } };
  let S = Object.assign({ solved: {}, skipped: {}, attempts: {}, wrong: [], exams: {}, runs: 0, code: {}, focus: false }, load());
  const save = () => localStorage.setItem(LS, JSON.stringify(S));

  const pkey = (cid, d) => `${cid}:${d}`;
  const cleared = (cid, d) => !!(S.solved[pkey(cid, d)] || S.skipped[pkey(cid, d)]);
  const conceptComplete = (cid) =>
    S.solved[pkey(cid, "easy")] && S.solved[pkey(cid, "mid")] && cleared(cid, "hard");
  const conceptUnlocked = (cid) => {
    const i = flatConcepts.indexOf(cid);
    if (i <= 0) return true;
    return conceptComplete(flatConcepts[i - 1]);
  };
  const diffUnlocked = (cid, d) => {
    if (d === "easy") return true;
    if (d === "mid") return !!S.solved[pkey(cid, "easy")];
    if (d === "hard") return !!S.solved[pkey(cid, "mid")];
  };
  const examUnlocked = (uid) => UNITS.find((u) => u.id === uid).concepts.every(conceptComplete);
  const conceptProgress = (cid) => DIFF_ORDER.filter((d) => cleared(cid, d)).length;
  const overallProgress = () => {
    const total = flatConcepts.length * 3;
    const done = flatConcepts.reduce((a, c) => a + conceptProgress(c), 0);
    return { done, total, pct: Math.round((done / total) * 100) };
  };

  /* ───── code line render helper ───── */
  const codeLines = (code) => code.split("\n").map((l) => `<span class="ln">${esc(l) || " "}</span>`).join("");

  /* ───── shell ───── */
  function renderShell() {
    document.body.innerHTML = `
      <div class="app${S.focus ? " focus" : ""}" id="app">
        <aside class="sidebar" id="sidebar"></aside>
        <div class="scrim" id="scrim"></div>
        <main class="main">
          <header class="topbar">
            <button class="btn sm ghost menu-btn" id="menuBtn" style="display:none">☰</button>
            <div class="crumb" id="crumb"></div>
            <div class="spacer"></div>
            <div class="engine" id="engine"><span class="dot"></span><span class="lab">엔진</span></div>
            <button class="btn sm ghost" id="focusBtn" title="집중 모드 (F)">▣ 집중 모드</button>
          </header>
          <div class="content" id="view"></div>
        </main>
      </div>`;
    $("#focusBtn").onclick = toggleFocus;
    $("#menuBtn").onclick = () => { $("#sidebar").classList.toggle("open"); $("#scrim").classList.toggle("show"); };
    $("#scrim").onclick = () => { $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("show"); };
    PyRunner.onStatus(updateEngine);
    renderSidebar();
  }

  function updateEngine(s) {
    const el = $("#engine"); if (!el) return;
    el.className = "engine " + s;
    el.querySelector(".lab").textContent =
      s === "ready" ? "Python 준비됨" : s === "loading" ? "Python 로딩 중…" : s === "error" ? "엔진 오류" : "대기";
  }

  function toggleFocus() { S.focus = !S.focus; save(); $("#app").classList.toggle("focus", S.focus); }

  function renderSidebar() {
    const sb = $("#sidebar");
    const cur = location.hash;
    let html = `<div class="brand" data-href="#/home">
        <span class="logo">&lt;/&gt;</span><b>Control<span>Lab</span></b>
      </div>
      <div class="nav-link ${cur === "#/home" || cur === "" ? "active" : ""}" data-href="#/home"><span class="ico">⌂</span> 홈</div>`;

    UNITS.forEach((u) => {
      html += `<div class="nav-unit"><div class="u-head"><span>${u.no}. ${u.title}</span></div>`;
      u.concepts.forEach((cid) => {
        const c = CONCEPTS[cid];
        const unlocked = conceptUnlocked(cid);
        const done = conceptComplete(cid);
        const active = cur === `#/concept/${cid}`;
        const prog = conceptProgress(cid);
        html += `<div class="nav-link ${active ? "active" : ""} ${unlocked ? "" : "locked"}"
            ${unlocked ? `data-href="#/concept/${cid}"` : ""}>
            <span class="ico">${unlocked ? (done ? "✓" : "▸") : "🔒"}</span>
            <span>${c.no} ${c.title.split(" (")[0].replace(/—.*/, "").trim()}</span>
            <span class="nav-state ${done ? "done" : ""}">${done ? "완료" : `${prog}/3`}</span>
          </div>`;
      });
      const eUnlocked = examUnlocked(u.id);
      const ex = EXAMS[u.exam];
      const eActive = cur === `#/exam/${u.exam}`;
      const eScore = S.exams[u.exam];
      html += `<div class="nav-link exam ${eActive ? "active" : ""} ${eUnlocked ? "" : "locked"}"
          ${eUnlocked ? `data-href="#/exam/${u.exam}"` : ""}>
          <span class="ico">📝</span><span>${ex.title.split("—")[0].replace("모의고사", "모의고사").trim()}</span>
          <span class="nav-state ${eScore ? "done" : ""}">${eScore ? eScore.score + "/" + eScore.total : (eUnlocked ? "" : "🔒")}</span>
        </div></div>`;
    });

    html += `<div class="nav-unit"><div class="u-head"><span>내 학습</span></div>
        <div class="nav-link ${cur === "#/mypage" ? "active" : ""}" data-href="#/mypage"><span class="ico">◷</span> 마이페이지</div>
      </div>
      <div class="sb-foot">
        <div style="font-size:12.5px;color:var(--text-2);margin-bottom:7px">전체 진도</div>
        <div class="pbar"><span style="width:${overallProgress().pct}%"></span></div>
        <div style="font-size:12px;color:var(--text-3);margin-top:6px">${overallProgress().done} / ${overallProgress().total} 실습 완료 · ${overallProgress().pct}%</div>
      </div>`;
    sb.innerHTML = html;
  }

  function setCrumb(parts) {
    $("#crumb").innerHTML = `<span class="crumb-home" style="cursor:pointer" data-href="#/home">ControlLab</span>` +
      parts.map((p) => `<span class="sep">›</span> ${p.last ? `<b>${esc(p.t)}</b>` : (p.h ? `<span style="cursor:pointer" data-href="${esc(p.h)}">${esc(p.t)}</span>` : esc(p.t))}`).join("");
  }

  /* ───────────────────── HOME ───────────────────── */
  function renderHome() {
    setCrumb([{ t: "홈", last: true }]);
    const op = overallProgress();
    const v = $("#view");
    v.innerHTML = `
      <div class="hero">
        <div class="vis">&lt;/&gt; LEARN CONTROL STRUCTURES BY DOING</div>
        <h1 class="title" style="margin-top:14px">제어구조를 <span style="color:var(--mint)">읽지 말고</span><br>직접 만들며 익히세요.</h1>
        <p class="lead">조건문 · 반복문 · 제어 구조 프로그래밍. 개념 한 줄을 배우면 곧바로 코드 한 줄을 직접 짜 봅니다.
        개념마다 난이도 <b style="color:var(--easy)">하</b>·<b style="color:var(--mid)">중</b>·<b style="color:var(--hard)">상</b> 실습 3문제와 즉시 피드백을 제공합니다.</p>
        <div style="margin-top:22px;display:flex;gap:11px;flex-wrap:wrap">
          <button class="btn primary" data-href="#/concept/${nextTarget()}">▶ ${op.done ? "이어서 학습하기" : "학습 시작하기"}</button>
          <button class="btn" data-href="#/mypage">내 진도 보기</button>
        </div>
      </div>

      <h2 class="sec">학습 현황</h2>
      <div class="grid c3">
        <div class="card stat-card"><div class="big">${op.pct}%</div><div class="lab">전체 실습 완주율</div></div>
        <div class="card stat-card"><div class="big">${op.done}</div><div class="lab">완료한 실습 (총 ${op.total})</div></div>
        <div class="card stat-card"><div class="big">${S.runs}</div><div class="lab">누적 코드 실행 횟수</div></div>
      </div>

      <h2 class="sec">학습 경로</h2>
      <div class="grid c3">
        ${UNITS.map((u) => {
          const cs = u.concepts; const done = cs.filter(conceptComplete).length;
          const pct = Math.round((cs.reduce((a, c) => a + conceptProgress(c), 0) / (cs.length * 3)) * 100);
          return `<div class="card unit-card" data-href="#/concept/${cs[0]}">
            <div class="u-no">대단원 ${u.no}</div>
            <h3>${u.title}</h3>
            <p>${u.desc}</p>
            <div class="pbar"><span style="width:${pct}%"></span></div>
            <div class="meta" style="margin-top:10px">
              <span>${cs.length}개 개념 · 실습 ${cs.length * 3}문제</span>
              <span style="margin-left:auto">${done === cs.length ? "✓ 완료" : pct + "%"}</span>
            </div>
          </div>`;
        }).join("")}
      </div>

      <h2 class="sec">이렇게 학습합니다</h2>
      <div class="grid c3">
        <div class="card"><div class="pill mint">STEP 1·2</div><h3 style="margin:10px 0 6px;font-size:17px">개념 + 보존 예제</h3><p style="color:var(--text-2);font-size:14px;margin:0">쉬운 설명과 순서/형식, 그리고 원본 교과의 변형 불가 예제를 나란히 봅니다.</p></div>
        <div class="card"><div class="pill mint">STEP 3·4·5</div><h3 style="margin:10px 0 6px;font-size:17px">하·중·상 실습</h3><p style="color:var(--text-2);font-size:14px;margin:0">브라우저 안에서 직접 코드를 실행·제출하고 즉시 채점받습니다.</p></div>
        <div class="card"><div class="pill mint">FEEDBACK</div><h3 style="margin:10px 0 6px;font-size:17px">즉시 교정</h3><p style="color:var(--text-2);font-size:14px;margin:0">왜 틀렸는지 먼저 짚고, 막히면 줄별 정답 풀이로 안내합니다.</p></div>
      </div>`;
  }

  function nextTarget() {
    for (const cid of flatConcepts) if (!conceptComplete(cid) && conceptUnlocked(cid)) return cid;
    return flatConcepts[0];
  }

  /* ───────────────────── CONCEPT ───────────────────── */
  let editors = {}; // key -> CodeMirror
  let activeDiff = {}; // cid -> diff

  function renderConcept(cid) {
    if (!CONCEPTS[cid] || !conceptUnlocked(cid)) { location.hash = "#/home"; return; }
    const c = CONCEPTS[cid];
    const u = UNITS.find((x) => x.id === c.unit);
    setCrumb([{ t: `${u.no}. ${u.title}` }, { t: `${c.no} ${c.title.split(" (")[0].replace(/—.*/, "").trim()}`, last: true }]);
    editors = {};
    if (!activeDiff[cid]) activeDiff[cid] = DIFF_ORDER.find((d) => diffUnlocked(cid, d) && !cleared(cid, d)) || "easy";

    const v = $("#view");
    v.innerHTML = `
      <div class="eyebrow">대단원 ${u.no} · 콘텐츠</div>
      <h1 class="title">${esc(c.no)} ${esc(c.title)}</h1>

      <div class="concept-grid" style="margin-top:24px">
        <div class="prose card">
          ${c.intro.map((p) => `<p>${p}</p>`).join("")}
          <div class="syntax-box">${esc(c.syntax)}</div>
          ${c.note ? `<div class="note-box">${c.note}</div>` : ""}
        </div>
        <div>
          ${c.examples.map((ex) => `
            <div class="locked-ex">
              <div class="lx-head"><span class="lx-badge">${esc(ex.label)}</span>
                <span class="lx-lock">🔒 변형 금지 · 원본 보존</span></div>
              <div class="lx-desc">${esc(ex.desc)}</div>
              <div class="lx-code"><pre class="code">${codeLines(ex.code)}</pre></div>
              <div class="lx-result">▶ ${esc(ex.result)}</div>
            </div>`).join("")}
        </div>
      </div>

      <h2 class="sec">실습 문제</h2>
      <div class="diff-tabs" id="diffTabs"></div>
      <div id="pracArea"></div>

      <div style="margin-top:30px;display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap">
        <button class="btn ghost" id="prevC">← 이전</button>
        <button class="btn ${conceptComplete(cid) ? "primary" : ""}" id="nextC">${conceptComplete(cid) ? "다음 개념으로 →" : "다음 →"}</button>
      </div>`;

    const idx = flatConcepts.indexOf(cid);
    $("#prevC").disabled = idx === 0;
    $("#prevC").onclick = () => { if (idx > 0) location.hash = `#/concept/${flatConcepts[idx - 1]}`; };
    $("#nextC").onclick = () => {
      const nx = flatConcepts[idx + 1];
      const isLastInUnit = !u.concepts.includes(nx); // 다음 개념이 이 단원 밖이면 단원 마지막
      if (isLastInUnit && examUnlocked(u.id)) { location.hash = `#/exam/${u.exam}`; return; }
      if (nx && conceptUnlocked(nx)) { location.hash = `#/concept/${nx}`; return; }
      showToast("이전 난이도를 모두 통과해야 다음으로 넘어갈 수 있어요.");
    };

    renderDiffTabs(cid);
    renderPractice(cid, activeDiff[cid]);
  }

  function renderDiffTabs(cid) {
    const tabs = $("#diffTabs");
    tabs.innerHTML = DIFF_ORDER.map((d) => {
      const un = diffUnlocked(cid, d), cl = cleared(cid, d), act = activeDiff[cid] === d;
      const cls = d === "easy" ? "easy" : d === "mid" ? "mid" : "hard";
      return `<div class="diff-tab ${cls} ${act ? "active" : ""} ${un ? "" : "locked"}" data-d="${d}">
        <span class="dot"></span> ${DIFF[d === "easy" ? "easy" : d === "mid" ? "mid" : "hard"]}
        ${cl ? '<span class="chk">✓</span>' : (un ? "" : "🔒")}</div>`;
    }).join("");
    tabs.querySelectorAll(".diff-tab").forEach((t) => {
      const d = t.dataset.d;
      t.onclick = () => { if (!diffUnlocked(cid, d)) { showToast("이전 난이도를 먼저 통과하세요."); return; } activeDiff[cid] = d; renderDiffTabs(cid); renderPractice(cid, d); };
    });
  }

  function renderPractice(cid, d) {
    const c = CONCEPTS[cid];
    const p = c.problems.find((x) => x.difficulty === d);
    const key = pkey(cid, d);
    const cls = d === "easy" ? "easy" : d === "mid" ? "mid" : "hard";
    const area = $("#pracArea");

    area.innerHTML = `
      <div class="card practice">
        <div class="prac-head">
          <span class="badge-diff ${cls}"><span class="dot"></span>${DIFF[d]}</span>
          <span class="prac-tag">${esc(p.tag)}</span>
          ${cleared(cid, d) ? '<span class="pill mint">✓ 완료</span>' : ""}
        </div>
        <div class="prac-prompt">${p.prompt}</div>
        <div class="prac-io">${esc(p.io)}</div>

        <div class="editor-wrap">
          <div class="editor-pane">
            <div class="ep-head"><span class="dots"><i style="background:#fb7185"></i><i style="background:#fbbf24"></i><i style="background:#4ade80"></i></span> solution.py</div>
            <textarea id="cm"></textarea>
          </div>
          <div class="console-pane">
            <div class="ep-head"><span>입력 / 결과 콘솔</span></div>
            <div class="stdin-box">
              <label>표준 입력 (input) — 여러 줄은 줄바꿈으로 구분</label>
              <textarea id="stdin" placeholder="${esc((p.stdins && p.stdins[0]) || "")}">${esc((p.stdins && p.stdins[0]) || "")}</textarea>
            </div>
            <div class="console-out" id="cout"><span class="muted">[▶ 실행]을 눌러 결과를 확인하세요.</span></div>
          </div>
        </div>

        <div class="prac-actions">
          <button class="btn" id="runBtn">▶ 실행</button>
          <button class="btn primary" id="subBtn">✓ 제출하기</button>
          <button class="btn ghost sm" id="resetBtn">↺ 시작 코드</button>
          ${d === "hard" && !cleared(cid, d) ? `<button class="btn ghost sm" id="skipBtn" style="margin-left:auto">건너뛰기 (정답 풀이 보기) »</button>` : ""}
          <span class="prac-tag" style="margin-left:${d === "hard" && !cleared(cid, d) ? "0" : "auto"};font-size:12.5px">시도 ${S.attempts[key] || 0}회</span>
        </div>

        <div id="fb"></div>
        <div id="sol"></div>
      </div>`;

    // init CodeMirror
    const ta = $("#cm");
    const saved = S.code[key];
    ta.value = (saved !== undefined ? saved : (p.starter || ""));
    const cm = CodeMirror.fromTextArea(ta, {
      mode: "python", lineNumbers: true, indentUnit: 4, tabSize: 4, smartIndent: true,
      autofocus: false, lineWrapping: false, extraKeys: {
        Tab: (cm) => cm.replaceSelection("    "),
        "Ctrl-Enter": () => doRun(), "Cmd-Enter": () => doRun(),
      },
    });
    cm.on("change", () => { S.code[key] = cm.getValue(); save(); });
    editors[key] = cm;
    setTimeout(() => cm.refresh(), 30);

    const out = $("#cout");
    const printOut = (r) => {
      if (r.error) out.innerHTML = (r.stdout ? esc(r.stdout) + "\n" : "") + `<span class="err">${esc(r.error)}</span>`;
      else out.innerHTML = r.stdout ? esc(r.stdout) : '<span class="muted">(출력 없음)</span>';
    };

    async function doRun() {
      out.innerHTML = '<span class="muted">실행 중…</span>';
      S.runs++; save(); renderSidebarStatsOnly();
      const r = await PyRunner.run(cm.getValue(), $("#stdin").value);
      printOut(r);
    }
    $("#runBtn").onclick = doRun;
    $("#resetBtn").onclick = () => { cm.setValue(p.starter || ""); S.code[key] = p.starter || ""; save(); };
    if ($("#skipBtn")) $("#skipBtn").onclick = () => {
      S.skipped[key] = true; save(); renderSidebar();
      revealSolution(cid, d, p, true);
      showToast("건너뛰기 — 정답 풀이를 확인하고 다음으로 진행하세요.");
    };

    $("#subBtn").onclick = async () => {
      const sub = $("#subBtn"); sub.disabled = true; sub.textContent = "채점 중…";
      S.attempts[key] = (S.attempts[key] || 0) + 1; S.runs++; save();
      const res = await PyRunner.grade(p, cm.getValue());
      sub.disabled = false; sub.textContent = "✓ 제출하기";
      const fb = $("#fb");

      if (res.ok && !res.manual) {
        if (!S.solved[key]) { S.solved[key] = true; removeWrong(cid, d); save(); renderSidebar(); }
        fb.innerHTML = feedbackOk(p, cid, d);
        bindOkActions(cid, d);
        renderDiffTabs(cid);
      } else if (res.manual) {
        // 대화형/난수: 자동 채점 불가 — 정답 풀이 비교 후 수동 완료
        fb.innerHTML = `<div class="feedback info"><div class="fb-title" style="color:var(--mint)">🔎 직접 확인 문제</div>
          <div class="fb-msg">${res.error ? esc(res.error) : "이 문제는 대화형·난수 요소가 있어 자동 채점 대신 정답 풀이와 비교합니다. 아래 풀이를 확인하고, 동작이 같다면 완료로 표시하세요."}</div>
          <div class="fb-detail">실행 결과 예시: <code>${esc((res.sample || "").trim() || "(출력 없음)")}</code></div>
          <div class="fb-actions">
            <button class="btn sm ghost" id="seeSol">정답 풀이 보기 ▾</button>
            <button class="btn sm primary" id="manDone">이해했어요 · 완료 ✓</button>
          </div></div>`;
        $("#seeSol").onclick = () => revealSolution(cid, d, p, true);
        $("#manDone").onclick = () => {
          S.solved[key] = true; save(); renderSidebar(); renderDiffTabs(cid);
          fb.innerHTML = feedbackOk(p, cid, d); bindOkActions(cid, d);
        };
      } else {
        const attempts = S.attempts[key];
        addWrong(cid, d, p);
        fb.innerHTML = `<div class="feedback no"><div class="fb-title">✗ 다시 볼까요?</div>
          <div class="fb-msg">${esc(p.feedbackNo)}</div>
          <div class="fb-detail">${esc(res.detail || "")}</div>
          <div class="fb-actions">
            <button class="btn sm" id="retry">다시 풀기</button>
            <button class="btn sm ghost" id="solBtn">정답 풀이 보기 ▾ ${attempts < 2 ? '<span class="prac-tag" style="font-size:11px">(2회 오답 시 자동)</span>' : ""}</button>
          </div></div>`;
        $("#retry").onclick = () => { fb.innerHTML = ""; cm.focus(); };
        $("#solBtn").onclick = () => revealSolution(cid, d, p, true);
        if (attempts >= 2) revealSolution(cid, d, p, false); // PRD §11.3 2차 오답 자동 노출
      }
    };
  }

  function feedbackOk(p, cid, d) {
    const nd = DIFF_ORDER[DIFF_ORDER.indexOf(d) + 1];
    const nextCid = flatConcepts[flatConcepts.indexOf(cid) + 1];
    let actions = "";
    if (nd) actions = `<button class="btn sm primary" id="goNext">다음 난이도 (${DIFF[nd]}) ▶</button>`;
    else if (nextCid && conceptUnlocked(nextCid)) actions = `<button class="btn sm primary" id="goNext">다음 개념으로 ▶</button>`;
    else if (conceptComplete(cid)) actions = `<button class="btn sm primary" id="goNext">🎉 단원 모의고사 보기 ▶</button>`;
    return `<div class="feedback ok"><div class="fb-title">✓ 정답입니다! 🎉</div>
      <div class="fb-msg">${esc(p.feedbackOk)}</div>
      <div class="fb-actions">${actions}<button class="btn sm ghost" id="reviewSol">풀이 다시 보기</button></div></div>`;
  }
  function bindOkActions(cid, d) {
    const nd = DIFF_ORDER[DIFF_ORDER.indexOf(d) + 1];
    const nextCid = flatConcepts[flatConcepts.indexOf(cid) + 1];
    const u = UNITS.find((x) => x.id === CONCEPTS[cid].unit);
    if ($("#goNext")) $("#goNext").onclick = () => {
      if (nd) { activeDiff[cid] = nd; renderDiffTabs(cid); renderPractice(cid, nd); window.scrollTo({ top: $("#pracArea").offsetTop - 80, behavior: "smooth" }); }
      else if (nextCid && conceptUnlocked(nextCid)) location.hash = `#/concept/${nextCid}`;
      else if (examUnlocked(u.id)) location.hash = `#/exam/${u.exam}`;
    };
    if ($("#reviewSol")) $("#reviewSol").onclick = () => revealSolution(cid, d, CONCEPTS[cid].problems.find((x) => x.difficulty === d), true);
  }

  function revealSolution(cid, d, p, scroll) {
    const sol = $("#sol");
    sol.innerHTML = `<div class="solution-panel">
      <div class="sp-head">정답 풀이 & 해설</div>
      <div class="sp-body"><pre class="code">${codeLines(p.solution)}</pre></div>
      <div class="sp-note">💡 핵심: ${esc(p.feedbackOk)}</div>
    </div>`;
    if (scroll) sol.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function addWrong(cid, d, p) {
    S.wrong = S.wrong.filter((w) => !(w.cid === cid && w.d === d));
    S.wrong.unshift({ cid, d, tag: p.tag, time: Date.now() });
    S.wrong = S.wrong.slice(0, 50); save();
  }
  function removeWrong(cid, d) { S.wrong = S.wrong.filter((w) => !(w.cid === cid && w.d === d)); }

  function renderSidebarStatsOnly() {
    const foot = $(".sb-foot"); if (!foot) return;
    const op = overallProgress();
    foot.querySelector(".pbar span").style.width = op.pct + "%";
    foot.querySelector("div:last-child").textContent = `${op.done} / ${op.total} 실습 완료 · ${op.pct}%`;
  }

  /* ───────────────────── EXAM ───────────────────── */
  function renderExam(mid) {
    const ex = EXAMS[mid];
    if (!ex || !examUnlocked(ex.unit)) { showToast("해당 단원의 모든 개념을 완료하면 모의고사가 열려요."); location.hash = "#/home"; return; }
    const u = UNITS.find((x) => x.id === ex.unit);
    setCrumb([{ t: `${u.no}. ${u.title}` }, { t: ex.title.split("—")[0].trim(), last: true }]);
    editors = {};
    const examState = { answered: {}, correct: {} };

    const v = $("#view");
    v.innerHTML = `
      <div class="eyebrow">MOCK EXAM</div>
      <h1 class="title">${esc(ex.title)}</h1>
      <p class="lead">${esc(ex.desc)}</p>
      <div class="card exam-card" style="margin-top:18px;display:flex;align-items:center;gap:14px;flex-wrap:wrap">
        <span class="pill" style="background:#fbbf2420;color:var(--mid)">📝 ${ex.questions.length}문제</span>
        <span class="prac-tag">제출 즉시 정답·힌트·풀이 제공</span>
        <span class="exam-score" id="scoreLab" style="margin-left:auto">점수 <span class="big" id="scoreNum">0</span> / ${ex.questions.length}</span>
      </div>
      <div id="qs" style="margin-top:20px"></div>`;

    const qs = $("#qs");
    ex.questions.forEach((q, i) => {
      const block = document.createElement("div");
      block.className = "q-block" + (q.type === "code" ? " code-q" : "");
      block.innerHTML = `<div class="q-top"><span class="q-num">${i + 1}</span>
          <span class="q-type ${q.type === "code" ? "code" : ""}">${q.type === "code" ? "코딩" : "객관식"}</span>
          <span class="q-tag">${esc(q.tag)}</span></div>
        <div class="prac-prompt" style="font-size:15.5px">${q.prompt}</div>
        ${q.code ? `<div class="lx-code" style="background:#0a1411;border:1px solid var(--line);border-radius:10px;margin-top:10px"><pre class="code">${codeLines(q.code)}</pre></div>` : ""}
        ${q.io ? `<div class="prac-io" style="margin-top:10px">${esc(q.io)}</div>` : ""}
        <div class="q-body"></div>`;
      qs.appendChild(block);
      const body = block.querySelector(".q-body");

      if (q.type === "mc") renderMC(q, i, body, examState);
      else renderCodeQ(q, i, block, body, examState);
    });

    function updateScore() {
      const n = Object.values(examState.correct).filter(Boolean).length;
      $("#scoreNum").textContent = n;
      if (Object.keys(examState.answered).length === ex.questions.length) {
        const prev = S.exams[mid];
        if (!prev || n > prev.score) { S.exams[mid] = { score: n, total: ex.questions.length, time: Date.now() }; save(); renderSidebar(); }
        showToast(`모의고사 완료! ${n} / ${ex.questions.length} 정답`);
      }
    }
    examState.update = updateScore;
  }

  function renderMC(q, i, body, st) {
    body.innerHTML = `<div class="choices">${q.choices.map((c, ci) =>
      `<div class="choice" data-ci="${ci}"><span class="ci">${"①②③④"[ci]}</span><span>${esc(c)}</span></div>`).join("")}</div>
      <div class="exam-explain" style="display:none"></div>`;
    const exp = body.querySelector(".exam-explain");
    body.querySelectorAll(".choice").forEach((ch) => {
      ch.onclick = () => {
        if (st.answered[i]) return;
        const sel = +ch.dataset.ci; st.answered[i] = true; st.correct[i] = sel === q.answer;
        body.querySelectorAll(".choice").forEach((c2, ci) => {
          c2.style.cursor = "default";
          if (ci === q.answer) c2.classList.add("correct");
          else if (ci === sel) c2.classList.add("wrong");
        });
        exp.style.display = "block";
        exp.innerHTML = `${sel === q.answer ? "✓ 정답!" : "✗ 오답"} <b>정답 ${"①②③④"[q.answer]}</b> — ${esc(q.explain)}`;
        st.update();
      };
    });
  }

  function renderCodeQ(q, i, block, body, st) {
    body.innerHTML = `
      <div class="editor-wrap">
        <div class="editor-pane">
          <div class="ep-head"><span class="dots"><i style="background:#fb7185"></i><i style="background:#fbbf24"></i><i style="background:#4ade80"></i></span> answer.py</div>
          <textarea id="cmE${i}"></textarea>
        </div>
        <div class="console-pane">
          <div class="ep-head"><span>입력 / 결과 콘솔</span></div>
          <div class="stdin-box"><label>표준 입력</label><textarea id="stdinE${i}">${esc((q.stdins && q.stdins[0]) || "")}</textarea></div>
          <div class="console-out" id="coutE${i}"><span class="muted">[▶ 실행]으로 확인하세요.</span></div>
        </div>
      </div>
      <div class="prac-actions">
        <button class="btn" id="runE${i}">▶ 실행</button>
        <button class="btn primary" id="subE${i}">✓ 제출</button>
        <button class="btn ghost sm" id="hintE${i}">💡 힌트</button>
        <button class="btn ghost sm" id="solE${i}">정답 풀이</button>
      </div>
      <div id="hintBox${i}"></div>
      <div id="fbE${i}"></div>
      <div id="solBox${i}"></div>`;

    const ta = block.querySelector(`#cmE${i}`); ta.value = q.starter || "";
    const cm = CodeMirror.fromTextArea(ta, { mode: "python", lineNumbers: true, indentUnit: 4, tabSize: 4, smartIndent: true,
      extraKeys: { Tab: (c) => c.replaceSelection("    ") } });
    setTimeout(() => cm.refresh(), 30);
    const out = block.querySelector(`#coutE${i}`);

    block.querySelector(`#runE${i}`).onclick = async () => {
      out.innerHTML = '<span class="muted">실행 중…</span>'; S.runs++; save();
      const r = await PyRunner.run(cm.getValue(), block.querySelector(`#stdinE${i}`).value);
      out.innerHTML = r.error ? (r.stdout ? esc(r.stdout) + "\n" : "") + `<span class="err">${esc(r.error)}</span>` : (r.stdout ? esc(r.stdout) : '<span class="muted">(출력 없음)</span>');
    };
    block.querySelector(`#hintE${i}`).onclick = () => {
      block.querySelector(`#hintBox${i}`).innerHTML = `<div class="hint-box"><b>💡 힌트</b> — ${esc(q.hint || "")}</div>`;
    };
    block.querySelector(`#solE${i}`).onclick = () => {
      block.querySelector(`#solBox${i}`).innerHTML = `<div class="solution-panel"><div class="sp-head">정답 풀이</div><div class="sp-body"><pre class="code">${codeLines(q.solution)}</pre></div></div>`;
    };
    block.querySelector(`#subE${i}`).onclick = async () => {
      const b = block.querySelector(`#subE${i}`); b.disabled = true; b.textContent = "채점 중…";
      const res = await PyRunner.grade(q, cm.getValue());
      b.disabled = false; b.textContent = "✓ 제출";
      const fb = block.querySelector(`#fbE${i}`);
      if (res.ok) {
        st.answered[i] = true; st.correct[i] = true;
        fb.innerHTML = `<div class="feedback ok"><div class="fb-title">✓ 정답입니다! 🎉</div><div class="fb-msg">테스트 케이스를 모두 통과했어요.</div></div>`;
        st.update();
      } else if (res.manual) {
        fb.innerHTML = `<div class="feedback info"><div class="fb-title" style="color:var(--mint)">직접 확인 문제</div><div class="fb-msg">${res.error ? esc(res.error) : "대화형·난수 문제입니다. 정답 풀이와 동작을 비교한 뒤 완료로 표시하세요."}</div>
          <div class="fb-actions"><button class="btn sm primary" id="manE${i}">이해했어요 · 정답 처리 ✓</button></div></div>`;
        block.querySelector(`#manE${i}`).onclick = () => { st.answered[i] = true; st.correct[i] = true; fb.innerHTML = `<div class="feedback ok"><div class="fb-title">✓ 완료</div></div>`; st.update(); };
      } else {
        st.answered[i] = true; st.correct[i] = false;
        fb.innerHTML = `<div class="feedback no"><div class="fb-title">✗ 다시 볼까요?</div><div class="fb-detail">${esc(res.detail || "출력이 기대값과 달라요.")}</div>
          <div class="fb-actions"><button class="btn sm ghost" id="solE2${i}">정답 풀이 보기 ▾</button></div></div>`;
        block.querySelector(`#solE2${i}`).onclick = () => block.querySelector(`#solE${i}`).click();
        st.update();
      }
    };
  }

  /* ───────────────────── MYPAGE ───────────────────── */
  function renderMypage() {
    setCrumb([{ t: "마이페이지", last: true }]);
    const op = overallProgress();
    const allProblems = flatConcepts.flatMap((c) => DIFF_ORDER.map((d) => ({ c, d })));
    const solvedN = allProblems.filter(({ c, d }) => S.solved[pkey(c, d)]).length;
    const attemptsTot = Object.values(S.attempts).reduce((a, b) => a + b, 0);
    const v = $("#view");
    v.innerHTML = `
      <div class="eyebrow">MY PAGE</div>
      <h1 class="title">내 학습 현황</h1>

      <div class="grid c3" style="margin-top:20px">
        <div class="card stat-card"><div class="big">${op.pct}%</div><div class="lab">전체 진도</div></div>
        <div class="card stat-card"><div class="big">${solvedN}</div><div class="lab">정답 처리한 실습</div></div>
        <div class="card stat-card"><div class="big">${attemptsTot ? Math.round((solvedN / attemptsTot) * 100) : 0}%</div><div class="lab">제출 정답률</div></div>
      </div>

      <h2 class="sec">단원별 진도</h2>
      <div class="card">
        <table class="t"><thead><tr><th>개념</th><th>하</th><th>중</th><th>상</th><th style="text-align:right">상태</th></tr></thead><tbody>
        ${flatConcepts.map((cid) => {
          const c = CONCEPTS[cid];
          const cell = (d) => S.solved[pkey(cid, d)] ? '<span class="tag-ok">✓</span>' : (S.skipped[pkey(cid, d)] ? '<span style="color:var(--mid)">↷ 건너뜀</span>' : (diffUnlocked(cid, d) && conceptUnlocked(cid) ? "–" : "🔒"));
          return `<tr><td><b>${c.no}</b> ${esc(c.title.split(" (")[0].replace(/—.*/, "").trim())}</td>
            <td>${cell("easy")}</td><td>${cell("mid")}</td><td>${cell("hard")}</td>
            <td style="text-align:right">${conceptComplete(cid) ? '<span class="tag-ok">완료</span>' : (conceptUnlocked(cid) ? '<span style="color:var(--text-2)">진행 중</span>' : '<span style="color:var(--text-3)">잠김</span>')}</td></tr>`;
        }).join("")}
        </tbody></table>
      </div>

      <h2 class="sec">모의고사 결과</h2>
      <div class="grid c3">
        ${UNITS.map((u) => { const s = S.exams[u.exam];
          return `<div class="card"><div class="prac-tag">${u.no}. ${u.title}</div>
            <div style="font-size:24px;font-weight:900;margin-top:6px;color:${s ? "var(--mint)" : "var(--text-3)"}">${s ? esc(s.score) + " / " + esc(s.total) : "미응시"}</div>
            ${examUnlocked(u.id) ? `<button class="btn sm ghost" style="margin-top:10px" data-href="#/exam/${u.exam}">${s ? "다시 풀기" : "응시하기"}</button>` : '<div class="prac-tag" style="margin-top:10px">🔒 개념 완료 후 응시</div>'}</div>`;
        }).join("")}
      </div>

      <h2 class="sec">오답 노트 <span class="prac-tag" style="font-weight:400">틀린 문제 모아보기</span></h2>
      <div class="card">
        ${S.wrong.length === 0 ? '<div class="empty">아직 오답이 없어요. 틀린 문제는 여기에 모아 다시 도전할 수 있습니다.</div>' :
          `<table class="t"><thead><tr><th>개념</th><th>난이도</th><th>유형</th><th style="text-align:right">바로가기</th></tr></thead><tbody>
          ${S.wrong.map((w) => { const c = CONCEPTS[w.cid]; if (!c) return "";
            return `<tr><td><b>${c.no}</b> ${esc(c.title.split(" (")[0].replace(/—.*/, "").trim())}</td>
              <td><span class="badge-diff ${w.d === "easy" ? "easy" : w.d === "mid" ? "mid" : "hard"}"><span class="dot"></span>${DIFF[w.d]}</span></td>
              <td>${esc(w.tag)}</td>
              <td style="text-align:right"><button class="btn sm ghost" data-href="#/concept/${esc(w.cid)}" data-cid="${esc(w.cid)}" data-d="${esc(w.d)}">다시 풀기 →</button></td></tr>`;
          }).join("")}</tbody></table>`}
      </div>

      <div style="margin-top:30px"><button class="btn ghost sm" id="resetAll">⚠ 학습 기록 초기화</button></div>`;

    $("#resetAll").onclick = () => {
      if (confirm("모든 진도·정답·오답 노트를 초기화할까요? 되돌릴 수 없습니다.")) {
        S = { solved: {}, skipped: {}, attempts: {}, wrong: [], exams: {}, runs: 0, code: {}, focus: S.focus };
        save(); renderSidebar(); renderMypage(); showToast("학습 기록을 초기화했습니다.");
      }
    };
  }

  // 인라인 onclick 대신 data-href 위임 처리 — CSP(script-src 에 'unsafe-inline' 없음)에서도 동작
  document.addEventListener("click", (e) => {
    const go = e.target.closest("[data-href]");
    if (!go) return;
    if (go.dataset.cid && go.dataset.d) activeDiff[go.dataset.cid] = go.dataset.d; // 오답 노트 → 해당 난이도 탭
    location.hash = go.dataset.href;
  });

  /* ───────────────────── routing ───────────────────── */
  function route() {
    const h = location.hash || "#/home";
    window.scrollTo(0, 0);
    $("#sidebar").classList.remove("open"); $("#scrim").classList.remove("show");
    const m = h.match(/^#\/(concept|exam)\/(\w+)/);
    if (h.startsWith("#/concept/") && m) renderConcept(m[2]);
    else if (h.startsWith("#/exam/") && m) renderExam(m[2]);
    else if (h === "#/mypage") renderMypage();
    else renderHome();
    renderSidebar();
  }

  function showToast(msg) {
    const t = document.createElement("div"); t.className = "toast"; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => { t.style.opacity = "0"; t.style.transition = ".3s"; setTimeout(() => t.remove(), 300); }, 2400);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "f" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !$(".CodeMirror-focused")) {
      toggleFocus();
    }
  });

  /* ───────────────────── boot ───────────────────── */
  window.addEventListener("hashchange", route);
  renderShell();
  route();
  PyRunner.init();
})();
