/* =========================================================
 * 英语单词 PK（分年级极简版）v2-app.js
 * 复用：data.js (二年级~六下 50单元 417词) + audio/manifest.js (JennyNeural 美音 mp3)
 * 兼容：sharedWallet_v1（共享钱包）+ magicEnglish_v1（保留旧存档，不覆盖）
 * ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEY = "magicEnglish_v1";
  const WALLET_KEY = "sharedWallet_v1";
  const $ = s => document.querySelector(s);
  const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const todayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  /* ---- 从 data.js 按年级分组 ---- */
  const BOOK_ORDER = ["二年级", "三上", "三下", "四上", "四下", "五上", "五下", "六上", "六下"];
  const BOOK_MAP = {};
  (typeof UNITS !== "undefined" ? UNITS : []).forEach(u => {
    if (!BOOK_MAP[u.book]) BOOK_MAP[u.book] = [];
    BOOK_MAP[u.book].push(u);
  });
  const BOOKS = BOOK_ORDER.filter(b => BOOK_MAP[b] && BOOK_MAP[b].length);

  const PK_RIVALS = [
    { id: "easy", name: "小书童",     avatar: "🐣", desc: "热身对手 · 节奏温和", acc: 0.65, minMs: 4200, maxMs: 7400, reward: 12 },
    { id: "mid",  name: "英语课代表", avatar: "🦉", desc: "进阶对手 · 稳扎稳打", acc: 0.80, minMs: 2800, maxMs: 5400, reward: 20 },
    { id: "hard", name: "东辰学霸",   avatar: "🦊", desc: "冲刺对手 · 挑战高分", acc: 0.90, minMs: 2000, maxMs: 4000, reward: 30 }
  ];

  /* ---- 存档（保留旧字段，v2 独立存放在 ROOT.v2） ---- */
  function loadRoot() {
    let root = {};
    try { root = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; } catch (_) { root = {}; }
    if (!root.daily || root.daily.date !== todayStr()) {
      root.daily = { date: todayStr(), t1: false, t2: false, t3: false, t4: false };
    }
    if (!root.wrong || typeof root.wrong !== "object") root.wrong = {};
    if (!root.v2 || typeof root.v2 !== "object") root.v2 = {};
    const v = root.v2;
    if (!v.book || !BOOK_MAP[v.book]) v.book = BOOK_MAP["四上"] ? "四上" : BOOKS[0];
    if (!v.ranksByBook) v.ranksByBook = {};   // { book: [{ sec, right, total, kindLabel, date }] }
    if (!v.pkStats) v.pkStats = { win: 0, total: 0 };
    if (typeof v.autoSpeak !== "boolean") v.autoSpeak = true;
    return root;
  }

  let ROOT = loadRoot();
  let V2 = ROOT.v2;

  function saveRoot() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ROOT)); } catch (_) {}
  }

  /* ---- 共享钱包 ---- */
  function loadWallet() {
    try {
      const w = JSON.parse(localStorage.getItem(WALLET_KEY) || "null");
      return { coins: Number(w && w.coins) || 0, tickets: Number(w && w.tickets) || 0 };
    } catch (_) { return { coins: 0, tickets: 0 }; }
  }
  function addReward(coins, tickets) {
    const w = loadWallet();
    w.coins = Math.max(0, w.coins + (coins || 0));
    w.tickets = Math.max(0, w.tickets + (tickets || 0));
    try { localStorage.setItem(WALLET_KEY, JSON.stringify(w)); } catch (_) {}
    paintWallet();
  }
  function paintWallet() {
    const w = loadWallet();
    $("#coinNum").textContent = w.coins;
    $("#ticketNum").textContent = w.tickets;
  }

  /* ---- 发音引擎（优先预合成 JennyNeural mp3，退出/切题必 stopSpeak） ---- */
  let curAudio = null;
  function stopSpeak() {
    try {
      if (curAudio) { curAudio.pause(); curAudio.currentTime = 0; curAudio = null; }
    } catch (_) {}
    try {
      if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel();
    } catch (_) {}
  }

  function speakWord(word) {
    stopSpeak();
    if (!word) return;
    const map = typeof AUDIO_MAP !== "undefined" ? AUDIO_MAP : {};
    const file = map[word] || map[word.toLowerCase()];
    if (file && typeof Audio !== "undefined") {
      try {
        curAudio = new Audio(`audio/${file}`);
        curAudio.play().catch(() => {});
        return;
      } catch (_) {}
    }
    try {
      if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
        const u = new SpeechSynthesisUtterance(word);
        u.lang = "en-US";
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  /* ---- 状态与导航 ---- */
  let selUnit = "all";     // "all" 或 unit.id
  let playMode = "pk";     // "pk" | "time"
  let wordKind = "mix";    // "mix" | "e2c" | "c2e"
  let rivalId = "easy";
  let playState = null;

  function clearPlayTimers() {
    stopSpeak();
    if (!playState) return;
    if (playState.tickTimer) { clearInterval(playState.tickTimer); playState.tickTimer = null; }
    if (playState.rivalTimer) { clearTimeout(playState.rivalTimer); playState.rivalTimer = null; }
    if (playState.nextTimer) { clearTimeout(playState.nextTimer); playState.nextTimer = null; }
  }

  function showScreen(name, title) {
    clearPlayTimers();
    document.querySelectorAll(".screen").forEach(s => s.classList.remove("on"));
    const el = $(`#sc-${name}`);
    if (el) el.classList.add("on");
    $("#screens").scrollTop = 0;
    $("#backBtn").classList.toggle("show", name !== "hub");
    $("#barTitle").textContent = title || "英语单词 PK";
    if (name === "hub") renderHub();
    paintWallet();
  }

  function getWordsForSelection(book, unitId) {
    const units = BOOK_MAP[book] || [];
    const chosen = unitId === "all" ? units : units.filter(u => u.id === unitId);
    const list = [];
    chosen.forEach(u => {
      (u.words || []).forEach(w => list.push({ ...w, unitNum: u.num, unitZh: u.zh, book: u.book }));
    });
    return list;
  }

  function getWrongWordsInBook(book) {
    const all = getWordsForSelection(book, "all");
    return all.filter(x => ROOT.wrong[x.w] > 0);
  }

  /* =========================================================
   * 1. 分年级单词 PK 大厅
   * ========================================================= */
  function renderHub() {
    const book = V2.book;
    const units = BOOK_MAP[book] || [];
    if (selUnit !== "all" && !units.some(u => u.id === selUnit)) selUnit = "all";
    const pool = getWordsForSelection(book, selUnit);
    const wrongList = getWrongWordsInBook(book);
    const ranks = (V2.ranksByBook[book] || []).slice(0, 5);

    $("#sc-hub").innerHTML = `
      <div class="gradeBar" id="gradeBar">
        ${BOOKS.map(b => `<button class="gBtn ${b === book ? "on" : ""}" data-book="${b}">${b}</button>`).join("")}
      </div>

      <div class="seg">
        <button class="${playMode === "pk" ? "on" : ""}" data-pm="pk">⚔️ PK 对战赛</button>
        <button class="${playMode === "time" ? "on" : ""}" data-pm="time">⏱️ 极速计时榜</button>
      </div>

      <div class="card heroCard">
        <div class="secTitle" style="margin-top:0">
          <span>📚 ${book} 范围选择</span>
          <small>共 ${pool.length} 词</small>
        </div>
        <div class="chips">
          <button class="chip ${selUnit === "all" ? "on" : ""}" data-u="all">全部单元 (${getWordsForSelection(book, "all").length})</button>
          ${units.map(u => `<button class="chip ${selUnit === u.id ? "on" : ""}" data-u="${u.id}">${u.num} ${u.zh}</button>`).join("")}
        </div>

        <div class="secTitle">
          <span>🎯 出题方向与发音</span>
          <button class="chip ${V2.autoSpeak ? "on" : ""}" id="btnToggleSpeak" style="padding:3px 10px">${V2.autoSpeak ? "🔊 自动读音：开" : "🔇 自动读音：关"}</button>
        </div>
        <div class="chips">
          <button class="chip ${wordKind === "mix" ? "on" : ""}" data-wk="mix">🔀 混合题型</button>
          <button class="chip ${wordKind === "e2c" ? "on" : ""}" data-wk="e2c">🇬🇧 看英文选中文</button>
          <button class="chip ${wordKind === "c2e" ? "on" : ""}" data-wk="c2e">🇨🇳 看中文选英文</button>
        </div>

        ${playMode === "pk" ? `
          <div class="secTitle">选择 PK 对手 <small>已胜 ${V2.pkStats.win}/${V2.pkStats.total} 场</small></div>
          ${PK_RIVALS.map(r => `
            <div class="rivalCard ${rivalId === r.id ? "on" : ""}" data-rv="${r.id}">
              <div class="rAva">${r.avatar}</div>
              <div class="rInfo"><b>${r.name}</b><small>${r.desc} · 胜奖 🪙+${r.reward}</small></div>
              <span class="badge">${rivalId === r.id ? "已选" : "选择"}</span>
            </div>
          `).join("")}
          <button class="btn" id="btnStart">⚔️ 开始 ${book} 单词 PK（10 题）</button>
        ` : `
          <p style="font-size:12.5px;color:#826a96;line-height:1.55;margin-bottom:12px">
            连续作答 10 道 ${book} 单词，点完立刻显示对错自动下一题，精确计时并写入「${book}」个人排行榜！
          </p>
          <button class="btn" id="btnStart">⏱️ 开始 ${book} 计时冲刺（10 题）</button>
        `}

        ${wrongList.length ? `
          <button class="btn ghost" id="btnWrongDrill" style="margin-top:9px">📕 重练本册错词（${wrongList.length} 词）</button>
        ` : ""}
      </div>

      <div class="card">
        <div class="secTitle" style="margin-top:0">🏆 ${book} 极速计时 Top 5 <small>${ranks.length ? "按正确率+用时" : "等你上榜"}</small></div>
        ${ranks.length ? ranks.map((r, i) => `
          <div class="rankRow">
            <span class="rankNo ${i === 0 ? "top1" : ""}">${i + 1}</span>
            <div style="flex:1">
              <b>${r.right}/${r.total} 正确</b>
              <div style="font-size:11px;color:#9d87b0">${r.kindLabel} · ${r.date}</div>
            </div>
            <span class="rTime">${r.sec.toFixed(1)}s</span>
          </div>
        `).join("") : `<p style="font-size:12.5px;color:#a08ab2;text-align:center;padding:10px 0">完成一轮「极速计时」即可登上 ${book} 排行榜！</p>`}
      </div>
    `;

    $("#sc-hub").querySelectorAll("[data-book]").forEach(b => b.onclick = () => {
      V2.book = b.dataset.book;
      selUnit = "all";
      saveRoot();
      renderHub();
    });
    $("#sc-hub").querySelectorAll("[data-pm]").forEach(b => b.onclick = () => { playMode = b.dataset.pm; renderHub(); });
    $("#sc-hub").querySelectorAll("[data-u]").forEach(b => b.onclick = () => { selUnit = b.dataset.u; renderHub(); });
    $("#sc-hub").querySelectorAll("[data-wk]").forEach(b => b.onclick = () => { wordKind = b.dataset.wk; renderHub(); });
    $("#sc-hub").querySelectorAll("[data-rv]").forEach(c => c.onclick = () => { rivalId = c.dataset.rv; renderHub(); });
    $("#btnToggleSpeak").onclick = () => { V2.autoSpeak = !V2.autoSpeak; saveRoot(); renderHub(); };
    $("#btnStart").onclick = () => startSession(false);
    const wd = $("#btnWrongDrill");
    if (wd) wd.onclick = () => startSession(true);
  }

  /* ---- 组题（优先当前范围，干扰项从同册单词抽取避免太偏） ---- */
  function buildDeck(onlyWrong) {
    const book = V2.book;
    const allBookWords = getWordsForSelection(book, "all");
    let source = onlyWrong ? getWrongWordsInBook(book) : getWordsForSelection(book, selUnit);
    if (!source.length) source = allBookWords;
    const picked = shuffle(source).slice(0, Math.min(10, source.length));

    return picked.map((item, idx) => {
      const dir = wordKind === "mix" ? (idx % 2 === 0 ? "e2c" : "c2e") : wordKind;
      const distractors = shuffle(allBookWords.filter(x => x.w !== item.w && x.zh !== item.zh)).slice(0, 3);
      if (dir === "e2c") {
        const opts = shuffle([item.zh].concat(distractors.map(d => d.zh)));
        return { item, dir, prompt: item.w, promptTag: `${item.book} · ${item.unitNum} · 看英文选中文`, opts, ans: opts.indexOf(item.zh) };
      }
      const opts = shuffle([item.w].concat(distractors.map(d => d.w)));
      return { item, dir, prompt: `${item.e || ""} ${item.zh}`.trim(), promptTag: `${item.book} · ${item.unitNum} · 看中文选英文`, opts, ans: opts.indexOf(item.w) };
    });
  }

  function startSession(onlyWrong) {
    const deck = buildDeck(onlyWrong);
    if (!deck.length) return;
    const kindLabel = wordKind === "mix" ? "混合题型" : wordKind === "e2c" ? "看英选汉" : "看汉选英";
    const mode = onlyWrong ? "wrong" : playMode;
    const rival = PK_RIVALS.find(r => r.id === rivalId) || PK_RIVALS[0];

    playState = {
      mode,
      book: V2.book,
      kindLabel,
      rival,
      deck,
      idx: 0,
      right: 0,
      streak: 0,
      maxStreak: 0,
      myScore: 0,
      rivalScore: 0,
      rivalAnswered: false,
      rivalRight: false,
      locked: false,
      startAt: Date.now(),
      tickTimer: null,
      rivalTimer: null,
      nextTimer: null,
      records: []
    };

    const title = mode === "pk" ? `⚔️ ${V2.book} · vs ${rival.name}` : mode === "time" ? `⏱️ ${V2.book} 计时赛` : `📕 ${V2.book} 错词重练`;
    showScreen("play", title);
    renderQuestion();

    if (mode === "pk" || mode === "time") {
      playState.tickTimer = setInterval(() => {
        const el = $("#liveTimer");
        if (el && playState) el.textContent = ((Date.now() - playState.startAt) / 1000).toFixed(1) + "s";
      }, 100);
    }
  }

  function renderQuestion() {
    const ps = playState;
    if (!ps || ps.idx >= ps.deck.length) { renderDone(); return; }
    stopSpeak();
    const q = ps.deck[ps.idx];
    ps.locked = false;
    ps.rivalAnswered = false;
    if (ps.rivalTimer) { clearTimeout(ps.rivalTimer); ps.rivalTimer = null; }

    $("#sc-play").innerHTML = `
      ${ps.mode === "pk" ? `
        <div class="pkHud">
          <div class="pkSide"><b>👧 我</b><span id="myScore">${ps.myScore}</span></div>
          <div class="pkCenter">
            <div class="pkTimer" id="liveTimer">${((Date.now() - ps.startAt) / 1000).toFixed(1)}s</div>
            <div class="pkProg">第 ${ps.idx + 1}/${ps.deck.length} 题</div>
          </div>
          <div class="pkSide right"><b>${ps.rival.avatar} ${ps.rival.name}</b><span id="rvScore">${ps.rivalScore}</span><div id="rvTalk" style="font-size:10.5px;color:#9e86b0">思考中…</div></div>
        </div>
      ` : `
        <div class="pkHud">
          <div class="pkSide"><b>第 ${ps.idx + 1} / ${ps.deck.length} 题</b><div style="font-size:11.5px;color:#9e86b0">连击 🔥 ${ps.streak}</div></div>
          <div class="pkSide right"><span class="pkTimer" id="liveTimer">${ps.mode === "time" ? ((Date.now() - ps.startAt) / 1000).toFixed(1) + "s" : `正确 ${ps.right}`}</span></div>
        </div>
      `}

      <div class="card">
        <div class="quizPrompt">
          <div class="qTag">${esc(q.promptTag)}</div>
          <div class="qMain">${esc(q.prompt)}</div>
          ${q.dir === "e2c" ? `<button class="speakBtn" id="btnSpeak">🔊 听发音</button>` : ""}
        </div>
        <div class="optGrid" id="optWrap">
          ${q.opts.map((opt, i) => `<button class="optBtn" data-i="${i}">${esc(opt)}</button>`).join("")}
        </div>
        <div class="fbBox" id="fbBox"></div>
      </div>
    `;

    if (q.dir === "e2c") {
      $("#btnSpeak").onclick = () => speakWord(q.item.w);
      if (V2.autoSpeak) speakWord(q.item.w);
    }

    if (ps.mode === "pk") {
      const rv = ps.rival;
      const delay = rv.minMs + Math.random() * (rv.maxMs - rv.minMs);
      ps.rivalRight = Math.random() < rv.acc;
      ps.rivalTimer = setTimeout(() => {
        if (!playState || playState.idx !== ps.idx) return;
        ps.rivalAnswered = true;
        const talk = $("#rvTalk");
        if (talk) talk.textContent = "已交卷！";
      }, delay);
    }

    $("#optWrap").querySelectorAll(".optBtn").forEach(btn => btn.onclick = () => onAnswer(Number(btn.dataset.i)));
  }

  function onAnswer(choice) {
    const ps = playState;
    if (!ps || ps.locked) return;
    ps.locked = true;
    if (ps.rivalTimer) { clearTimeout(ps.rivalTimer); ps.rivalTimer = null; }

    const q = ps.deck[ps.idx];
    const ok = choice === q.ans;
    ps.records.push({ q, choice, ok });

    const btns = $("#optWrap").querySelectorAll(".optBtn");
    btns.forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add("right");
      else if (i === choice && !ok) b.classList.add("wrong");
    });

    if (ok) {
      ps.right++;
      ps.streak++;
      ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
      if (ROOT.wrong[q.item.w] > 0) {
        ROOT.wrong[q.item.w]--;
        if (ROOT.wrong[q.item.w] <= 0) delete ROOT.wrong[q.item.w];
      }
    } else {
      ps.streak = 0;
      ROOT.wrong[q.item.w] = (ROOT.wrong[q.item.w] || 0) + 1;
    }
    saveRoot();

    if (ps.mode === "pk") {
      if (ok) ps.myScore += ps.rivalAnswered ? 12 : 16;
      if (ps.rivalRight) ps.rivalScore += ps.rivalAnswered ? 16 : 12;
      const ms = $("#myScore"), rs = $("#rvScore"), rt = $("#rvTalk");
      if (ms) ms.textContent = ps.myScore;
      if (rs) rs.textContent = ps.rivalScore;
      if (rt) rt.textContent = ps.rivalRight ? "对手答对了" : "对手答错了！";
    }

    const fb = $("#fbBox");
    fb.className = `fbBox show ${ok ? "ok" : "no"}`;
    fb.innerHTML = ok
      ? `✅ 正确！`
      : `❌ 选错了 · 正确：${esc(q.opts[q.ans])}`;

    // 点完显示对错后自动进入下一题，最后结算页集中复盘
    ps.nextTimer = setTimeout(() => {
      if (!playState || playState.idx !== ps.idx) return;
      ps.idx++;
      renderQuestion();
    }, ok ? 550 : 850);
  }

  function renderDone() {
    clearPlayTimers();
    const ps = playState;
    const elapsed = (Date.now() - ps.startAt) / 1000;
    const total = ps.deck.length;
    const acc = Math.round(ps.right / total * 100);

    // 同步今日进度给学习星球
    ROOT.daily.date = todayStr();
    ROOT.daily.t1 = true;
    if (acc >= 80) ROOT.daily.t2 = true;

    let coins = Math.max(4, ps.right * 2);
    let tickets = 0;
    let headline = acc >= 80 ? "🎉 单词掌握得很稳！" : "💪 继续加油，错词已收录！";

    if (ps.mode === "pk") {
      V2.pkStats.total++;
      if (ps.myScore >= ps.rivalScore) {
        V2.pkStats.win++;
        coins = ps.rival.reward;
        if (acc >= 80) tickets = 1;
        headline = `🏆 战胜了 ${ps.rival.name}！`;
      } else {
        coins = Math.round(ps.rival.reward * 0.5);
        headline = `⚔️ 惜败给 ${ps.rival.name}，再来一局！`;
      }
    } else if (ps.mode === "time") {
      if (!V2.ranksByBook[ps.book]) V2.ranksByBook[ps.book] = [];
      V2.ranksByBook[ps.book].push({ sec: Number(elapsed.toFixed(1)), right: ps.right, total, kindLabel: ps.kindLabel, date: todayStr() });
      V2.ranksByBook[ps.book].sort((a, b) => (b.right / b.total) - (a.right / a.total) || a.sec - b.sec);
      V2.ranksByBook[ps.book] = V2.ranksByBook[ps.book].slice(0, 10);
      if (acc >= 90) tickets = 1;
      headline = `⏱️ ${ps.book} 冲刺完成！用时 ${elapsed.toFixed(1)} 秒`;
    }

    saveRoot();
    addReward(coins, tickets);

    const wrongRecs = ps.records.filter(r => !r.ok);
    const rightRecs = ps.records.filter(r => r.ok);
    const renderRec = (r, isWrong) => `
      <div class="revItem ${isWrong ? "wrong" : "right"}">
        <div class="revBody">
          <div><b>${esc(r.q.item.w)}</b>　<span style="color:#7d5e96">${esc(r.q.item.zh)}</span> ${r.q.item.e || ""}</div>
          <small>${esc(r.q.item.book)} · ${esc(r.q.item.unitNum)}${isWrong ? ` · 你选了「${esc(r.q.opts[r.choice])}」` : ""}</small>
        </div>
        <button class="speakBtn" data-say="${esc(r.q.item.w)}" style="margin-top:0">🔊</button>
      </div>
    `;

    $("#sc-play").innerHTML = `
      <div class="card heroCard" style="text-align:center">
        <div style="font-size:40px;margin-bottom:6px">${acc >= 80 ? "🏆" : "🌟"}</div>
        <h2 style="font-size:19px;color:#744594;margin-bottom:6px">${headline}</h2>
        <p style="font-size:13px;color:#8f76a3;margin-bottom:14px">
          ${ps.mode === "pk" ? `最终比分：我 ${ps.myScore} 分 vs ${ps.rival.name} ${ps.rivalScore} 分` : `本轮用时 ${elapsed.toFixed(1)} 秒 · 最高连击 ${ps.maxStreak}`}
        </p>
        <div class="heroStats">
          <div class="hStat"><b>${ps.right}/${total}</b><span>答对题数</span></div>
          <div class="hStat"><b>${acc}%</b><span>正确率</span></div>
          <div class="hStat"><b>+${coins}🪙${tickets ? ` +${tickets}🎟️` : ""}</b><span>获得奖励</span></div>
        </div>
        <div style="display:flex;gap:10px">
          <button class="btn ghost" id="btnBackHub">返回大厅</button>
          <button class="btn" id="btnReplay">再来一轮</button>
        </div>
      </div>

      <div class="card">
        <div class="secTitle" style="margin-top:0">📝 本轮单词复盘与解析 <small>错 ${wrongRecs.length} · 对 ${rightRecs.length}</small></div>
        ${wrongRecs.length ? wrongRecs.map(r => renderRec(r, true)).join("") : `<div class="badge green" style="margin-bottom:10px">🎉 全部答对，零失误！</div>`}
        ${rightRecs.length ? `<details ${wrongRecs.length ? "" : "open"} style="margin-top:6px"><summary style="cursor:pointer;font-size:13px;font-weight:800;color:#8c4fa8;padding:4px 0">查看答对的 ${rightRecs.length} 个单词 ▾</summary><div style="margin-top:8px">${rightRecs.map(r => renderRec(r, false)).join("")}</div></details>` : ""}
      </div>
    `;

    $("#btnBackHub").onclick = () => showScreen("hub");
    $("#btnReplay").onclick = () => startSession(ps.mode === "wrong");
    $("#sc-play").querySelectorAll("[data-say]").forEach(b => b.onclick = () => speakWord(b.dataset.say));
  }

  /* ---- 全局事件与 SW ---- */
  $("#backBtn").onclick = () => showScreen("hub");
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stopSpeak();
    else paintWallet();
  });
  window.addEventListener("storage", paintWallet);

  if (navigator.serviceWorker) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (sessionStorage.getItem("en_sw_reloaded")) return;
        sessionStorage.setItem("en_sw_reloaded", "1");
        location.reload();
      });
    });
  }

  window.__enV2 = { BOOKS, BOOK_MAP, showScreen, startSession, loadWallet, stopSpeak, ROOT };

  paintWallet();
  renderHub();
})();
