(function () {
  const { skills } = window.MathSkills;
  const ROUND = 10; // questions per practice round
  const STORE_KEY = "mathquest.v1";
  const app = document.getElementById("app");

  // ---------- Saved data (on this tablet) ----------
  const DEFAULT = {
    profiles: [
      { id: "nathan", name: "Nathan", avatar: "🦊", grade: 3 },
      { id: "ethan", name: "Ethan", avatar: "🐼", grade: 2 },
    ],
    progress: {}, // progress[profileId][skillId] = { rounds, asked, firstTry, bestStars, great, missed: {key: n}, review: [...], history: [...] }
    rounds: {}, // rounds[profileId] = rounds played, used to space out review questions
  };
  const REVIEW_MAX = 10; // missed questions kept per skill for spaced review
  const MASTERY_ROUNDS = 2; // rounds of 9+/10 needed to call a skill mastered
  const SPRINT_SECONDS = 60;
  // Facts used in each grade's Speed sprint (fluency practice: beat your own best, no hints).
  const SPRINT_POOLS = { 2: ["g2-facts20", "g2-missing"], 3: ["g3-times", "g3-divide"], 4: ["g3-times", "g3-divide", "g3-mult10"] };
  // Sticker book: one new sticker for every 3 stars earned.
  const STARS_PER_STICKER = 3;
  const STICKERS = ["🐶", "🐱", "🐰", "🦊", "🐼", "🐨", "🐯", "🦁", "🐸", "🐵", "🐧", "🐢", "🐙", "🦋", "🐞",
    "🦄", "🐲", "🦖", "🐬", "🦉", "🌈", "⭐", "🌙", "☀️", "🌻", "🍀", "🍉", "🍓", "🍩", "🧁",
    "🚀", "🛸", "🚂", "🚒", "🏎️", "⚽", "🏀", "🎸", "🎨", "🖍️", "🏰", "🗺️", "💎", "👑", "🏆"];
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return Object.assign(structuredClone(DEFAULT), JSON.parse(raw));
    } catch (e) { /* storage unavailable: run without saving */ }
    return structuredClone(DEFAULT);
  }
  function saveLocal() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }
  }
  // Save on this tablet, then tell cloud save (cloud.js) which kid changed.
  function save() {
    saveLocal();
    if (state.profile) changeListeners.forEach((fn) => fn(state.profile.id));
  }
  let data = load();
  const changeListeners = [];

  // ---------- Bridge for cloud save (cloud.js) ----------
  let cloud = { status: "off" }; // off | on | offline | error
  window.MathQuestData = {
    profiles: () => data.profiles.map((p) => ({ ...p })),
    kid: (pid) => ({ progress: data.progress[pid] || {}, rounds: data.rounds[pid] || 0 }),
    // Merge a kid's progress from the cloud into this tablet. Returns whether the cloud copy is behind.
    applyRemote(pid, remote) {
      const m = window.MathSync.mergeKid(this.kid(pid), remote);
      if (m.localChanged) {
        data.progress[pid] = m.kid.progress;
        data.rounds[pid] = m.kid.rounds;
        saveLocal();
        if (state.screen === "profiles" || state.screen === "skills") render();
      }
      return m.remoteBehind;
    },
    onChange: (fn) => changeListeners.push(fn),
    setCloud(c) {
      cloud = c;
      if (state.screen === "profiles") render();
    },
  };

  function skillStats(pid, sid) {
    data.progress[pid] = data.progress[pid] || {};
    const st = (data.progress[pid][sid] = data.progress[pid][sid] || { rounds: 0, asked: 0, firstTry: 0, bestStars: 0, missed: {}, history: [] });
    st.review = st.review || [];
    st.great = st.great || 0;
    return st;
  }
  const isMastered = (st) => !!st && (st.great || 0) >= MASTERY_ROUNDS;

  // Mixed review: questions from every skill in a grade the kid has already tried (interleaved practice).
  function mixedSkill(grade) {
    const pool = skills.filter((s) => s.grade === grade);
    return {
      id: `mix-g${grade}`, grade, icon: "🔀", name: "Mixed review", mixed: true, pool,
      gen() {
        const prog = data.progress[state.profile.id] || {};
        const tried = pool.filter((s) => prog[s.id] && prog[s.id].rounds > 0);
        const src = pick(tried.length >= 2 ? tried : pool);
        return Object.assign(src.gen(), { skillId: src.id, from: `${src.icon} ${src.name}` });
      },
    };
  }

  // Speed sprint: as many facts as you can in 60 seconds. No hints, just beat your own best.
  function sprintSkill(grade) {
    const pool = (SPRINT_POOLS[grade] || []).map((id) => skills.find((s) => s.id === id)).filter(Boolean);
    if (!pool.length) return null;
    return {
      id: `sprint-g${grade}`, grade, icon: "⚡", name: "Speed sprint", sprint: true, pool,
      gen() {
        const src = pick(pool);
        return Object.assign(src.gen(), { skillId: src.id });
      },
    };
  }

  const totalStars = (pid) => Object.values(data.progress[pid] || {}).reduce((s, x) => s + (x.bestStars || 0), 0);
  const stickerCount = (pid) => Math.min(STICKERS.length, Math.floor(totalStars(pid) / STARS_PER_STICKER));

  // Remember a missed question so it comes back in a later round.
  function addToReview(st, q) {
    if (st.review.some((it) => sameQ(it.q, q))) return;
    const { skillId, isReview, from, ...plain } = q;
    st.review.push({ q: plain, addedAt: data.rounds[state.profile.id] || 0 });
    if (st.review.length > REVIEW_MAX) st.review.shift();
  }

  // Spaced review: a question missed in an earlier round comes back in a later one.
  function takeReview() {
    const pid = state.profile.id, r = state.round;
    const now = data.rounds[pid] || 0;
    const ids = state.skill.mixed ? state.skill.pool.map((s) => s.id) : [state.skill.id];
    for (const sid of ids) {
      const st = (data.progress[pid] || {})[sid];
      if (!st || !st.review) continue;
      const item = st.review.find((it) => it.addedAt < now && !r.usedReview.includes(it.q.text + (it.q.svg || "")));
      if (item) {
        r.usedReview.push(item.q.text + (item.q.svg || ""));
        const src = skills.find((s) => s.id === sid);
        return Object.assign({}, item.q, { skillId: sid, isReview: true, from: `${src.icon} ${src.name}` });
      }
    }
    return null;
  }
  const sameQ = (a, b) => a.text === b.text && (a.svg || "") === (b.svg || "");
  const shownInput = (q, input) => (q.format === "time" && input.length >= 3 ? `${input.slice(0, -2)}:${input.slice(-2)}` : input);

  // ---------- State ----------
  let state = { screen: "profiles", profile: null, grade: null, skill: null, round: null };

  const starsHtml = (n, max = 3) => Array.from({ length: max }, (_, i) => (i < n ? "★" : '<span class="off">★</span>')).join("");
  const starsFor = (score) => (score >= 9 ? 3 : score >= 7 ? 2 : score >= 5 ? 1 : 0);
  const cheers = ["Great job!", "You got it!", "Awesome!", "Super!", "Nailed it!", "Math star!", "Yes!"];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ---------- Screens ----------
  function render() {
    if (state.screen === "profiles") return renderProfiles();
    if (state.screen === "skills") return renderSkills();
    if (state.screen === "practice") return renderPractice();
    if (state.screen === "result") return renderResult();
    if (state.screen === "sprint") return renderSprint();
    if (state.screen === "stickers") return renderStickers();
    if (state.screen === "boost") return window.PowerUp.open(app, boostCtx());
    if (state.screen === "parent") return renderParent();
    if (state.screen === "draw") return window.DrawPad.open(app, state.profile, () => { state.screen = "skills"; render(); });
  }

  function renderProfiles() {
    const cards = data.profiles.map((p) => {
      const stars = totalStars(p.id);
      return `<button class="profile" data-pid="${p.id}">
        <span class="avatar">${p.avatar}</span>
        <span class="name">${p.name}</span>
        <span class="meta">Grade ${p.grade} · ${stars} ★</span>
      </button>`;
    }).join("");
    app.innerHTML = `<h1>Math Quest</h1><p class="sub">Who's playing?</p><div class="profiles">${cards}</div>
      <div class="row" style="margin-top:22px"><button class="btn" data-act="parent">👪 Grown-ups page</button></div>${cloudBar()}`;
    app.querySelector('[data-act="parent"]').onclick = () => { state.screen = "parent"; render(); };
    app.querySelectorAll(".profile").forEach((b) =>
      b.addEventListener("click", () => {
        state.profile = data.profiles.find((p) => p.id === b.dataset.pid);
        state.grade = state.profile.grade;
        state.screen = "skills";
        render();
      })
    );
  }

  function cloudBar() {
    const c = cloud;
    if (c.status === "on") return `<div class="cloud">☁️ Progress is saved to the cloud</div>`;
    if (c.status === "offline") return `<div class="cloud">☁️ Offline. Progress is saved here and will upload when you're back online</div>`;
    if (c.status === "error") return `<div class="cloud warn">☁️ Cloud save had a problem${c.message ? `: ${escapeHtml(c.message)}` : ""}. Progress is still saved on this device.</div>`;
    return "";
  }
  const escapeHtml = (t) => String(t).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

  function topbar(right = "") {
    const p = state.profile;
    return `<div class="topbar">
      <button class="back" data-act="back">← Back</button>
      <div class="who"><span class="avatar">${p.avatar}</span>${p.name}</div>
      ${right || '<span style="width:90px"></span>'}
    </div>`;
  }

  function renderSkills() {
    const p = state.profile;
    const grades = [...new Set(skills.map((s) => s.grade))].sort();
    const tabs = grades.map((g) => `<button class="tab ${g === state.grade ? "on" : ""}" data-grade="${g}">Grade ${g}</button>`).join("")
      + (window.CodingQuest ? `<button class="tab ${state.grade === "code" ? "on" : ""}" data-grade="code">💻 Coding</button>` : "");
    if (state.grade === "code") return renderCoding(tabs);
    const prog = data.progress[p.id] || {};
    const gradeSkills = skills.filter((s) => s.grade === state.grade);
    const nextUp = state.grade === p.grade ? gradeSkills.find((s) => !isMastered(prog[s.id])) : null;
    const mix = mixedSkill(state.grade);
    const sprint = sprintSkill(state.grade);
    const tiles = [mix, sprint, ...gradeSkills].filter(Boolean).map((s) => {
      const st = prog[s.id];
      const toReview = st && st.review ? st.review.length : 0;
      if (s.sprint) {
        return `<button class="skill" data-sid="${s.id}">
          <span class="badge">${SPRINT_SECONDS} seconds</span>
          <span class="icon">${s.icon}</span>
          <span class="label">${s.name}</span>
          <span class="best">${st && st.bestScore ? `🏆 Best: ${st.bestScore}` : "Beat your best!"}</span>
        </button>`;
      }
      const badge = s.mixed ? '<span class="badge">All skills</span>'
        : isMastered(st) ? '<span class="badge done">🏅 Mastered</span>'
        : nextUp && nextUp.id === s.id ? '<span class="badge next">👉 Next up</span>'
        : toReview ? `<span class="badge">🔁 ${toReview} to review</span>` : "";
      return `<button class="skill ${nextUp && nextUp.id === s.id ? "is-next" : ""}" data-sid="${s.id}">
        ${badge}
        <span class="icon">${s.icon}</span>
        <span class="label">${s.name}</span>
        <span class="stars">${starsHtml(st ? st.bestStars : 0)}</span>
      </button>`;
    }).join("");
    const special = [mix, sprint].filter(Boolean);
    const actions = `<div class="top-actions">
      <button class="pill draw-pill" data-act="stickers">🌟 Stickers ${stickerCount(p.id)}</button>
      <button class="pill draw-pill" data-act="draw">🎨 Draw</button>
    </div>`;
    const boost = window.PowerUp && state.grade === 2 ? boostBanner(p.id) : "";
    app.innerHTML = `${topbar(actions)}<div class="tabs">${tabs}</div>${boost}<div class="skills">${tiles}</div>`;
    const bb = app.querySelector('[data-act="boost"]');
    if (bb) bb.onclick = () => { state.screen = "boost"; render(); };
    app.querySelector('[data-act="back"]').onclick = () => { state.screen = "profiles"; render(); };
    app.querySelector('[data-act="stickers"]').onclick = () => { state.screen = "stickers"; render(); };
    app.querySelector('[data-act="draw"]').onclick = () => { state.screen = "draw"; render(); };
    bindTabs();
    app.querySelectorAll(".skill").forEach((t) => (t.onclick = () => startRound(special.find((s) => s.id === t.dataset.sid) || skills.find((s) => s.id === t.dataset.sid))));
  }

  // 🎯 Power-up path (boost.js): a check-up plus catch-up missions on the 1st and 2nd grade foundations.
  function boostBanner(pid) {
    const pu = (data.progress[pid] || {}).pu || {};
    const done = window.PowerUp.strands.filter((s) => ((data.progress[pid] || {})[`pu-${s.id}`] || {}).done).length;
    const sub = pu.checkAt ? `${done} of ${window.PowerUp.strands.length} powered up ⚡ · tap for today's mission` : "Start with a quick check-up";
    return `<button class="pu-banner" data-act="boost"><span class="pu-big">🎯</span><span><b>Power-up path</b><small>${sub}</small></span><span class="pu-go">▶</span></button>`;
  }
  function boostCtx() {
    const pid = state.profile.id;
    return {
      topbar,
      peek: (id) => (data.progress[pid] || {})[id],
      record: (id) => skillStats(pid, id),
      save,
      enter: () => { state.screen = "boost"; },
      leave: () => { state.screen = "skills"; state.grade = 2; render(); },
    };
  }

  // 👪 Grown-ups page: each kid's Power-up check-up and progress, and the facts they miss most.
  function renderParent() {
    const nameOf = (sid) => { const s = skills.find((x) => x.id === sid); return s ? `${s.icon} ${s.name}` : null; };
    const sections = data.profiles.map((p) => {
      const prog = data.progress[p.id] || {};
      const peek = (id) => prog[id];
      const missed = [];
      for (const [sid, st] of Object.entries(prog)) {
        const nm = nameOf(sid);
        if (!nm) continue;
        for (const [k, n] of Object.entries(st.missed || {})) missed.push([nm, k, n]);
      }
      missed.sort((a, b) => b[2] - a[2]);
      const practiced = Object.entries(prog).filter(([sid, st]) => nameOf(sid) && st.asked >= 5)
        .map(([sid, st]) => [nameOf(sid), Math.round((100 * st.firstTry) / st.asked), st.asked]).sort((a, b) => a[1] - b[1]).slice(0, 5);
      return `<section class="pg-kid"><h2>${p.avatar} ${escapeHtml(p.name)} <small>Grade ${p.grade} · ${totalStars(p.id)} ★</small></h2>
        <h3>🎯 Power-up path</h3>
        ${window.PowerUp ? window.PowerUp.parentHtml(peek) : ""}
        <h3>Other practice</h3>
        ${practiced.length ? `<p class="pg-note">Lowest scores (right on the first try): ${practiced.map(([n, pct, a]) => `${n} ${pct}% of ${a}`).join(" · ")}</p>` : '<p class="pg-note">Not enough practice yet.</p>'}
        ${missed.length ? `<p class="pg-note">Most missed: ${missed.slice(0, 8).map(([n, k, c]) => `${escapeHtml(k)} <small>(${n}, ${c}×)</small>`).join(" · ")}</p>` : ""}
      </section>`;
    }).join("");
    app.innerHTML = `<div class="topbar"><button class="back" data-act="back">← Back</button><div class="who">👪 Grown-ups</div><span style="width:90px"></span></div>
      <p class="pg-note">⚡ Powered up = solid · 🌱 Growing = getting there · 💪 Let's practice = needs work. Short daily practice (10 to 15 minutes) works better than long sessions.</p>
      ${sections}`;
    app.querySelector('[data-act="back"]').onclick = () => { state.screen = "profiles"; render(); };
  }

  function bindTabs() {
    app.querySelectorAll(".tab").forEach((t) => (t.onclick = () => { state.grade = t.dataset.grade === "code" ? "code" : Number(t.dataset.grade); render(); }));
  }

  // Coding puzzles (coding.js). Each level's progress is kept with the math skills under the id "code-<level>",
  // so it is saved and synced to the cloud the same way, and its stars count toward stickers.
  function renderCoding(tabs) {
    app.innerHTML = `${topbar()}<div class="tabs">${tabs}</div><div id="code-hub"></div>`;
    app.querySelector('[data-act="back"]').onclick = () => { state.screen = "profiles"; render(); };
    bindTabs();
    window.CodingQuest.hub(app.querySelector("#code-hub"), codingCtx());
  }
  function codingCtx() {
    const pid = state.profile.id;
    return {
      app,
      topbar,
      pid, // Python lab keeps each kid's typed code on this device
      grade: state.profile.grade, // 3rd grade and up opens the "Real coder" units right away
      peek: (id) => (data.progress[pid] || {})[id],
      record: (id) => skillStats(pid, id),
      save,
      enter: () => { state.screen = "code"; }, // a level is open: don't redraw it when cloud data arrives
      leave: () => { state.screen = "skills"; state.grade = "code"; render(); },
    };
  }

  function renderStickers() {
    const p = state.profile;
    const have = stickerCount(p.id);
    const toNext = STARS_PER_STICKER - (totalStars(p.id) % STARS_PER_STICKER);
    const cells = STICKERS.map((s, i) => (i < have ? `<div class="sticker">${s}</div>` : '<div class="sticker locked">?</div>')).join("");
    app.innerHTML = `${topbar()}
      <h1>🌟 ${escapeHtml(p.name)}'s stickers</h1>
      <p class="sub">${have} of ${STICKERS.length} collected · ${have < STICKERS.length ? `${toNext} more ★ for the next one` : "You found them all!"}</p>
      <div class="sticker-book">${cells}</div>
      <p class="sub">Earn stars in any skill. Every ${STARS_PER_STICKER} stars opens a new sticker.</p>`;
    app.querySelector('[data-act="back"]').onclick = () => { state.screen = "skills"; render(); };
  }

  // ---------- Speed sprint ----------
  function startSprint(skill) {
    clearInterval(state.timer);
    state.skill = skill;
    state.round = { sprint: true, n: 0, score: 0, input: "", flash: null, endAt: Date.now() + SPRINT_SECONDS * 1000, startStickers: stickerCount(state.profile.id) };
    state.screen = "sprint";
    nextSprintQuestion();
    state.timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((state.round.endAt - Date.now()) / 1000));
      const el = app.querySelector(".timer");
      if (el) el.textContent = `⏱️ ${left}`;
      if (left <= 0) finishSprint();
    }, 200);
  }

  function nextSprintQuestion() {
    const r = state.round;
    let q, tries = 0;
    do { q = state.skill.gen(); } while (r.q && sameQ(q, r.q) && ++tries < 10);
    r.q = q;
    r.input = "";
    render();
  }

  function renderSprint() {
    const r = state.round, q = r.q;
    const left = Math.max(0, Math.ceil((r.endAt - Date.now()) / 1000));
    const flash = r.flash ? `<div class="feedback ${r.flash.type} pop">${r.flash.msg}</div>` : '<div class="feedback-space"></div>';
    app.innerHTML = `
      ${topbar(`<span class="pill timer">⏱️ ${left}</span>`)}
      <div class="qcard">
        <div style="color:var(--muted);font-weight:700">⚡ Speed sprint · ${r.score} right</div>
        <div class="qtext">${q.text}</div>
        <div class="answer-box">${r.input || '<span class="placeholder">?</span>'}</div>
        <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="key" data-k="${d}">${d}</button>`).join("")}
          <button class="key" data-k="del">⌫</button><button class="key" data-k="0">0</button><button class="key go" data-k="ok">✓</button></div>
        ${flash}
      </div>`;
    app.querySelector('[data-act="back"]').onclick = () => { clearInterval(state.timer); state.screen = "skills"; render(); };
    app.querySelectorAll(".key").forEach((b) => (b.onclick = () => sprintKey(b.dataset.k)));
  }

  function sprintKey(k) {
    const r = state.round;
    if (state.screen !== "sprint") return;
    if (k === "del") r.input = r.input.slice(0, -1);
    else if (k !== "ok") { if (r.input.length < 5) r.input = (r.input === "0" ? "" : r.input) + k; }
    else if (r.input) {
      const q = r.q;
      const st = skillStats(state.profile.id, q.skillId);
      st.asked++;
      r.n++;
      if (r.input === q.answer) {
        r.score++;
        st.firstTry++;
        r.flash = { type: "good", msg: `✅ ${pick(cheers)}` };
      } else {
        st.missed[q.key] = (st.missed[q.key] || 0) + 1;
        addToReview(st, q);
        r.flash = { type: "bad", msg: `${q.text.replace("?", `<b>${q.answer}</b>`)}` };
      }
      save();
      return nextSprintQuestion();
    }
    render();
  }

  function finishSprint() {
    clearInterval(state.timer);
    const r = state.round;
    const st = skillStats(state.profile.id, state.skill.id);
    r.newBest = r.score > (st.bestScore || 0) && r.score > 0;
    r.prevBest = st.bestScore || 0;
    st.bestScore = Math.max(st.bestScore || 0, r.score);
    st.rounds++;
    st.asked += r.n;
    st.history.push({ at: new Date().toISOString(), score: r.score, total: r.n });
    if (st.history.length > 50) st.history.shift();
    data.rounds[state.profile.id] = (data.rounds[state.profile.id] || 0) + 1;
    save();
    state.screen = "result";
    render();
  }

  function startRound(skill) {
    if (skill.sprint) return startSprint(skill);
    state.skill = skill;
    state.round = { n: 0, score: 0, streak: 0, bestStreak: 0, missedKeys: [], usedReview: [] };
    state.screen = "practice";
    nextQuestion();
  }

  function nextQuestion() {
    const r = state.round;
    if (r.n >= ROUND) return finishRound();
    // avoid repeating the exact same question twice in a row
    // every 3rd question is a review of something missed in an earlier round, if there is one
    let q = r.n % 3 === 2 ? takeReview() : null, tries = 0;
    if (!q) do { q = state.skill.gen(); } while (r.q && sameQ(q, r.q) && ++tries < 10);
    r.q = q;
    r.n++;
    r.tries = 0;
    r.input = "";
    r.done = false;
    r.feedback = null;
    r.picked = [];
    render();
  }

  function renderPractice() {
    const r = state.round, q = r.q;
    const pct = ((r.n - 1) / ROUND) * 100;
    const streak = r.streak >= 2 ? `🔥 ${r.streak}` : "";
    let input;
    if (q.choices) {
      input = `<div class="choices">${q.choices.map((c) => {
        const cls = r.done && c === q.answer ? "right" : r.picked.includes(c) ? "wrong" : "";
        return `<button class="choice ${cls}" data-c="${c}" ${r.done || r.picked.includes(c) ? "disabled" : ""}>${c}</button>`;
      }).join("")}</div>`;
    } else {
      const unitBefore = q.unit === "$" ? '<span class="unit">$</span>' : "";
      const unitAfter = q.unit && q.unit !== "$" ? `<span class="unit">${q.unit}</span>` : "";
      const shown = r.input ? shownInput(q, r.input) : `<span class="placeholder">${q.format === "time" ? "?:??" : "?"}</span>`;
      input = `<div class="answer-box ${r.feedback && r.feedback.type !== "good" && !r.done ? "shake" : ""}">${unitBefore}${shown}${unitAfter}</div>`;
      if (!r.done) {
        input += `<div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => `<button class="key" data-k="${d}">${d}</button>`).join("")}
          <button class="key" data-k="del">⌫</button><button class="key" data-k="0">0</button><button class="key go" data-k="ok">✓</button></div>`;
      }
    }
    const fb = r.feedback ? `<div class="feedback ${r.feedback.type} pop">${r.feedback.msg}</div>` : "";
    const next = r.done ? `<button class="next" data-act="next">${r.n >= ROUND ? "See my stars ⭐" : "Next →"}</button>` : "";
    app.innerHTML = `
      ${topbar(`<span class="pill">${r.n} / ${ROUND}</span>`)}
      <div class="topbar"><div class="progress"><div style="width:${pct}%"></div></div><span class="streak">${streak}</span></div>
      <div class="qcard">
        <div style="color:var(--muted);font-weight:700">${q.isReview ? "🔁 Review: you missed this one before · " : ""}${q.from || `${state.skill.icon} ${state.skill.name}`}</div>
        <div class="qtext ${q.text.length > 40 ? "long" : ""}">${q.text}</div>
        ${q.svg || ""}
        ${input}
        ${q.format === "time" && !r.done ? '<div class="tip">Type the numbers, the : goes in by itself</div>' : ""}
        ${fb}
        ${next}
      </div>`;

    app.querySelector('[data-act="back"]').onclick = () => { state.screen = "skills"; render(); };
    app.querySelectorAll(".choice").forEach((b) => (b.onclick = () => submit(b.dataset.c)));
    app.querySelectorAll(".key").forEach((b) => (b.onclick = () => keypad(b.dataset.k)));
    const n = app.querySelector('[data-act="next"]');
    if (n) n.onclick = nextQuestion;
  }

  function keypad(k) {
    const r = state.round;
    if (k === "del") r.input = r.input.slice(0, -1);
    else if (k === "ok") { if (r.input) return submit(shownInput(r.q, r.input)); return; }
    else if (r.input.length < (r.q.format === "time" ? 4 : 5)) r.input = (r.input === "0" ? "" : r.input) + k;
    r.feedback = r.feedback && r.feedback.type === "hint" ? r.feedback : null;
    render();
  }

  function submit(ans) {
    const r = state.round, q = r.q;
    const st = skillStats(state.profile.id, q.skillId || state.skill.id);
    if (ans === q.answer) {
      if (r.tries === 0 && q.isReview) st.review = st.review.filter((it) => !sameQ(it.q, q));
      if (r.tries === 0) {
        r.score++;
        r.streak++;
        r.bestStreak = Math.max(r.bestStreak, r.streak);
        st.firstTry++;
      }
      st.asked++;
      r.done = true;
      r.feedback = { type: "good", msg: r.tries === 0 ? `✅ ${pick(cheers)}` : "✅ You figured it out!" };
    } else if (r.tries === 0) {
      r.tries = 1;
      r.streak = 0;
      if (q.choices) r.picked.push(ans);
      r.input = "";
      r.feedback = { type: "hint", msg: `💡 Not quite. Hint: ${q.hint}` };
    } else {
      st.asked++;
      st.missed[q.key] = (st.missed[q.key] || 0) + 1;
      addToReview(st, q);
      r.missedKeys.push(q.text);
      if (q.choices) r.picked.push(ans);
      r.done = true;
      r.input = q.choices ? "" : q.answer.replace(":", "");
      r.feedback = { type: "bad", msg: `The answer is <b>${q.unit === "$" ? "$" : ""}${q.answer}${q.unit && q.unit !== "$" ? " " + q.unit : ""}</b>. ${q.hint}` };
    }
    save();
    render();
  }

  function finishRound() {
    const r = state.round;
    const st = skillStats(state.profile.id, state.skill.id);
    const stars = starsFor(r.score);
    const stickersBefore = stickerCount(state.profile.id);
    r.stars = stars;
    r.newBest = stars > st.bestStars;
    const wasMastered = isMastered(st);
    st.rounds++;
    if (r.score >= 9) st.great++;
    r.justMastered = !state.skill.mixed && !wasMastered && isMastered(st);
    data.rounds[state.profile.id] = (data.rounds[state.profile.id] || 0) + 1;
    st.bestStars = Math.max(st.bestStars, stars);
    const stickersNow = stickerCount(state.profile.id);
    r.newSticker = stickersNow > stickersBefore ? STICKERS[stickersNow - 1] : null;
    st.history.push({ at: new Date().toISOString(), score: r.score, total: ROUND });
    if (st.history.length > 50) st.history.shift();
    save();
    state.screen = "result";
    render();
  }

  // A shower of emoji for a great result. Purely decorative, ignores taps.
  function confetti() {
    const bits = ["⭐", "🎉", "✨", "🌟", "🎊"];
    return `<div class="confetti" aria-hidden="true">${Array.from({ length: 28 }, (_, i) =>
      `<span style="left:${Math.random() * 100}%;animation-delay:${(Math.random() * 0.8).toFixed(2)}s;font-size:${1.2 + Math.random() * 1.4}rem">${bits[i % bits.length]}</span>`).join("")}</div>`;
  }

  function wireResult() {
    app.querySelector('[data-act="back"]').onclick = () => { state.screen = "skills"; render(); };
    app.querySelector('[data-act="again"]').onclick = () => startRound(state.skill);
    app.querySelector('[data-act="skills"]').onclick = () => { state.screen = "skills"; render(); };
  }

  function renderSprintResult() {
    const r = state.round;
    const msg = r.newBest ? (r.prevBest ? `🎉 New best! Up from ${r.prevBest}.` : "🎉 Your first score! Try to beat it next time.")
      : `Your best is ${skillStats(state.profile.id, state.skill.id).bestScore}. Keep practicing to beat it!`;
    app.innerHTML = `${topbar()}
      ${r.newBest ? confetti() : ""}
      <div class="result pop">
        <div style="font-size:3rem">⚡</div>
        <div class="score">${r.score} right in ${SPRINT_SECONDS} seconds</div>
        <div class="msg">${msg}</div>
        ${r.n - r.score > 0 ? `<div class="msg">The ones you missed will come back for review.</div>` : ""}
        <div class="row">
          <button class="btn primary" data-act="again">Go again</button>
          <button class="btn" data-act="skills">Pick another</button>
        </div>
      </div>`;
    wireResult();
  }

  function renderResult() {
    const r = state.round;
    if (r.sprint) return renderSprintResult();
    const msg = r.stars === 3 ? "Amazing! You're a math star! 🌟" : r.stars === 2 ? "Great work! Keep going for 3 stars!" : r.stars === 1 ? "Good try! Practice makes you stronger 💪" : "Let's practice this one again. You can do it!";
    app.innerHTML = `${topbar()}
      ${r.stars === 3 || r.justMastered ? confetti() : ""}
      <div class="result pop">
        <div style="font-size:3rem">${state.skill.icon}</div>
        <div class="big-stars">${starsHtml(r.stars)}</div>
        <div class="score">${r.score} / ${ROUND} right</div>
        ${r.bestStreak >= 3 ? `<div class="msg">🔥 Best streak: ${r.bestStreak} in a row</div>` : ""}
        ${r.justMastered ? `<div class="msg">🏅 You mastered ${state.skill.name}! Time to try the next skill.</div>` : r.newBest ? `<div class="msg">🎉 New best for ${state.skill.name}!</div>` : ""}
        <div class="msg">${msg}</div>
        ${r.newSticker ? `<div class="new-sticker pop"><span>${r.newSticker}</span>You got a new sticker!</div>` : ""}
        <div class="row">
          <button class="btn primary" data-act="again">Play again</button>
          <button class="btn" data-act="skills">Pick another</button>
        </div>
      </div>`;
    wireResult();
  }

  // read-only hook for automated tests
  window.__mathquest = { current: () => state.round && state.round.q };

  render();
})();
