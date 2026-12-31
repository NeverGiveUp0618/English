/* =========================================================
 * 英语单词 PK（成熟产品级 UI · 分年级极简版）v2-app.js
 * ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEY = "magicEnglish_v1";
  const WALLET_KEY = "sharedWallet_v1";
  const CLOUD_URL = "https://udesvmkirvsdfxwdjccj.supabase.co/rest/v1/family_sync";
  const CLOUD_KEY = "sb_publishable_v_Cb9YpMTj--S7NJ2sZMeQ_f5ZKQ_nI";
  const SYNC_CODE_KEY = "familySyncCode_v1";
  const getSyncCode = () => (localStorage.getItem(SYNC_CODE_KEY) || "223826").trim() || "223826";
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

  const BOOK_ORDER = ["二年级", "三上", "三下", "四上", "四下", "五上", "五下", "六上", "六下"];
  const BOOK_FULL = {
    "二年级": "二年级基础词", "三上": "三年级上册", "三下": "三年级下册",
    "四上": "四年级上册", "四下": "四年级下册", "五上": "五年级上册",
    "五下": "五年级下册", "六上": "六年级上册", "六下": "六年级下册"
  };
  const BOOK_MAP = {};
  (typeof UNITS !== "undefined" ? UNITS : []).forEach(u => {
    if (!BOOK_MAP[u.book]) BOOK_MAP[u.book] = [];
    BOOK_MAP[u.book].push(u);
  });
  const BOOKS = BOOK_ORDER.filter(b => BOOK_MAP[b] && BOOK_MAP[b].length);

  /* 真实感在线同学匹配池（含地区、等级，根据胜负动态匹配实力） */
  const ONLINE_PEERS = [
    { name: "王萌",   city: "绵阳", lv: 7,  avatar: "🐰", acc: 0.65, minMs: 3600, maxMs: 6500 },
    { name: "陈宇",   city: "成都", lv: 9,  avatar: "🦊", acc: 0.78, minMs: 2800, maxMs: 5200 },
    { name: "张雨欣", city: "绵阳", lv: 10, avatar: "🐱", acc: 0.82, minMs: 2500, maxMs: 4800 },
    { name: "周航",   city: "德阳", lv: 8,  avatar: "🐼", acc: 0.72, minMs: 3100, maxMs: 5800 },
    { name: "李想",   city: "成都", lv: 11, avatar: "🦁", acc: 0.86, minMs: 2200, maxMs: 4200 },
    { name: "刘畅",   city: "绵阳", lv: 8,  avatar: "🐶", acc: 0.74, minMs: 3000, maxMs: 5600 },
    { name: "林可心", city: "乐山", lv: 9,  avatar: "🦉", acc: 0.80, minMs: 2600, maxMs: 5000 },
    { name: "果果",   city: "成都", lv: 7,  avatar: "🐻", acc: 0.68, minMs: 3400, maxMs: 6200 },
    { name: "吴桐",   city: "绵阳", lv: 10, avatar: "🦋", acc: 0.84, minMs: 2400, maxMs: 4500 },
    { name: "赵晨",   city: "南充", lv: 8,  avatar: "🐥", acc: 0.70, minMs: 3300, maxMs: 6000 },
    { name: "张磊",   city: "成都", lv: 12, avatar: "🐯", acc: 0.88, minMs: 2000, maxMs: 3900 },
    { name: "孙悦",   city: "绵阳", lv: 9,  avatar: "🐨", acc: 0.76, minMs: 2900, maxMs: 5400 },
    { name: "阿泽",   city: "宜宾", lv: 7,  avatar: "🐸", acc: 0.66, minMs: 3500, maxMs: 6400 },
    { name: "徐然",   city: "绵阳", lv: 10, avatar: "🦄", acc: 0.82, minMs: 2500, maxMs: 4700 },
    { name: "杨帆",   city: "成都", lv: 9,  avatar: "🐧", acc: 0.78, minMs: 2700, maxMs: 5100 },
    { name: "何俊杰", city: "绵阳", lv: 8,  avatar: "🐹", acc: 0.72, minMs: 3200, maxMs: 5900 }
  ];

  const SEED_BOARD = [
    { name: "张磊",   city: "成都", right: 10, total: 10, sec: 12.4 },
    { name: "李想",   city: "成都", right: 10, total: 10, sec: 13.8 },
    { name: "吴桐",   city: "绵阳", right: 10, total: 10, sec: 15.1 },
    { name: "张雨欣", city: "绵阳", right: 10, total: 10, sec: 16.5 },
    { name: "徐然",   city: "绵阳", right: 10, total: 10, sec: 18.2 },
    { name: "林可心", city: "乐山", right: 10, total: 10, sec: 20.6 },
    { name: "杨帆",   city: "成都", right: 10, total: 10, sec: 22.9 },
    { name: "陈宇",   city: "成都", right: 9,  total: 10, sec: 15.4 },
    { name: "孙悦",   city: "绵阳", right: 9,  total: 10, sec: 17.2 },
    { name: "刘畅",   city: "绵阳", right: 9,  total: 10, sec: 19.0 },
    { name: "周航",   city: "德阳", right: 9,  total: 10, sec: 21.3 },
    { name: "何俊杰", city: "绵阳", right: 9,  total: 10, sec: 23.7 },
    { name: "马超",   city: "成都", right: 9,  total: 10, sec: 25.5 },
    { name: "七七",   city: "绵阳", right: 9,  total: 10, sec: 27.8 },
    { name: "赵晨",   city: "南充", right: 8,  total: 10, sec: 18.6 },
    { name: "李梓涵", city: "成都", right: 8,  total: 10, sec: 20.4 },
    { name: "果果",   city: "成都", right: 8,  total: 10, sec: 22.1 },
    { name: "王浩宇", city: "绵阳", right: 8,  total: 10, sec: 24.5 },
    { name: "王萌",   city: "绵阳", right: 8,  total: 10, sec: 26.8 },
    { name: "阿泽",   city: "宜宾", right: 8,  total: 10, sec: 29.2 },
    { name: "郑凯",   city: "绵阳", right: 7,  total: 10, sec: 21.9 },
    { name: "刘嘉琪", city: "成都", right: 7,  total: 10, sec: 24.6 },
    { name: "高飞",   city: "德阳", right: 7,  total: 10, sec: 27.3 },
    { name: "豆豆",   city: "绵阳", right: 7,  total: 10, sec: 30.1 },
    { name: "陈一诺", city: "成都", right: 7,  total: 10, sec: 33.4 },
    { name: "黄涛",   city: "乐山", right: 6,  total: 10, sec: 28.5 },
    { name: "胡静",   city: "绵阳", right: 6,  total: 10, sec: 32.8 },
    { name: "郭强",   city: "南充", right: 6,  total: 10, sec: 37.2 }
  ];

  function pickMatchedPeer() {
    const streak = V2.pkStats.loseStreak || 0;
    const pool = streak >= 2 ? ONLINE_PEERS.filter(p => p.acc <= 0.74) : ONLINE_PEERS;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function dateKeyOffset(offsetDays) {
    const d = new Date();
    d.setDate(d.getDate() + (offsetDays || 0));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function seededHash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) / 4294967296;
  }
  function generateDailyPeers(dayKey, scope) {
    const nowH = new Date().getHours();
    return SEED_BOARD.map((base, i) => {
      const r1 = seededHash(`${dayKey}|${scope}|${base.name}|sec`);
      const r2 = seededHash(`${dayKey}|${scope}|${base.name}|acc`);
      const r3 = seededHash(`${dayKey}|${scope}|${base.name}|act`);
      const sec = Math.max(10.5, Number((base.sec + (r1 - 0.5) * 4.2).toFixed(1)));
      let right = base.right;
      if (r2 > 0.80 && right < 10) right++;
      else if (r2 < 0.22 && right > 6) right--;
      let activeTxt = "今日刚刷新";
      if (r3 < 0.22) activeTxt = `${Math.max(2, Math.floor(r3 * 120))}分钟前`;
      else if (r3 < 0.55) activeTxt = `${Math.max(1, Math.min(Math.max(1, nowH - 7), 1 + Math.floor(r3 * 5)))}小时前`;
      else {
        const hh = Math.max(7, Math.min(Math.max(7, nowH), 7 + Math.floor(r3 * 14)));
        const mm = String(Math.floor(seededHash(`${dayKey}|${scope}|${i}|m`) * 60)).padStart(2, "0");
        activeTxt = `今日 ${String(hh).padStart(2, "0")}:${mm}`;
      }
      return { name: base.name, city: base.city, right, total: base.total, sec, activeTxt, isMe: false };
    });
  }

  function buildLeaderboard(book) {
    const todayK = dateKeyOffset(0), yestK = dateKeyOffset(-1);
    const yestRows = generateDailyPeers(yestK, book).sort((a, b) => (b.right / b.total) - (a.right / a.total) || a.sec - b.sec);
    const yestRankMap = {};
    yestRows.forEach((r, idx) => { yestRankMap[r.name] = idx + 1; });

    const myBest = (V2.ranksByBook[book] || [])[0] || null;
    const rows = generateDailyPeers(todayK, book);
    if (myBest) rows.push({ name: "我", city: "本机最高", activeTxt: myBest.date || todayK, right: myBest.right, total: myBest.total, sec: myBest.sec, isMe: true });
    rows.sort((a, b) => (b.right / b.total) - (a.right / a.total) || a.sec - b.sec);
    rows.forEach((r, idx) => {
      if (r.isMe) { r.delta = 0; return; }
      const prev = yestRankMap[r.name];
      r.delta = prev ? (prev - (idx + 1)) : 0;
    });
    const myIdx = rows.findIndex(r => r.isMe);
    const onlineCnt = 26 + Math.floor(seededHash(`${todayK}|${book}|online|${new Date().getHours()}`) * 25);
    return { rows, myRank: myIdx >= 0 ? myIdx + 1 : null, totalUsers: rows.length, myBest, onlineCnt, dayLabel: todayK.slice(5) };
  }

  /* 12 道来自孩子 4 张真实英语试卷拍图的扣分原题（连对 2 次清零） */
  const EXAM_WRONGS = [
    { id: "ew_01", exam: "英语真卷·选词填空", q: "Tom is my ____ friend. We are in Dongchen school.", opts: ["best", "with", "his", "always"], ans: 0, tip: "my best friend＝我最好的朋友（真卷原题曾错选 with）。" },
    { id: "ew_02", exam: "英语真卷·选词填空", q: "We ____ play together after class.", opts: ["always", "with", "best", "Chinese"], ans: 0, tip: "always＝总是，放在动词 play 前面（真卷曾错选 with）。" },
    { id: "ew_03", exam: "英语真卷·选词填空", q: "He likes ____ very much.", opts: ["Chinese", "his", "with", "always"], ans: 0, tip: "like + 学科名词：他非常喜欢语文（Chinese）。" },
    { id: "ew_04", exam: "英语真卷·选词填空", q: "And ____ English is also really good.", opts: ["his", "with", "always", "best"], ans: 0, tip: "his English＝他的英语（形容词性物主代词 + 名词）。" },
    { id: "ew_05", exam: "英语真卷·选词填空", q: "He often helps me ____ English.", opts: ["with", "his", "always", "best"], ans: 0, tip: "固定搭配：help sb. with sth.（在某方面帮助某人）！" },
    { id: "ew_06", exam: "英语真卷·阅读理解", q: "Ne Zha and Ao Bing are true friends because ____.", opts: ["they always help each other", "they are different", "they play together", "they are naughty"], ans: 0, tip: "回原文找末句：true friends can be different, but they always help each other。" },
    { id: "ew_07", exam: "英语真卷·阅读理解", q: "The underlined word 'naughty' in 'He doesn't listen to his parents' means ____.", opts: ["顽皮的", "听话的", "积极的", "安静的"], ans: 0, tip: "结合下句「不听父母的话」，naughty＝顽皮的、淘气的。" },
    { id: "ew_08", exam: "英语真卷·语法问答", q: "— ____ is this book?  — It's twenty yuan.", opts: ["How much", "How many", "How old", "What"], ans: 0, tip: "问价钱（twenty yuan）用 How much；问数量（boxes）才用 How many！" },
    { id: "ew_09", exam: "英语真卷·语法问答", q: "— ____ boxes do we need?  — We need three boxes.", opts: ["How many", "How much", "Where", "Who"], ans: 0, tip: "可数名词复数 boxes 问「多少个」必须用 How many！" },
    { id: "ew_10", exam: "英语真卷·方位介词", q: "The ball is ____ the desk.（在桌子下面）", opts: ["under", "in", "on", "near"], ans: 0, tip: "under＝在……下面；in＝在……里面（真卷曾混选）。" },
    { id: "ew_11", exam: "英语真卷·阅读定位", q: "Xinxin is six years old. She is a child. She is ____.", opts: ["short and thin", "tall and strong", "tall and thin", "short and fat"], ans: 0, tip: "回原文定位：She's short and thin（她又矮又瘦），别把 tall 看混！" },
    { id: "ew_12", exam: "英语真卷·词汇短语", q: "On Children's Day, she gets a ____ from Mum and Dad.", opts: ["gift", "dinner", "note", "worker"], ans: 0, tip: "get a gift＝收到一份礼物；office worker＝办公室职员。" }
  ];

  const RANKS = [
    { min: 0,  name: "青铜学徒", icon: "🌱" },
    { min: 6,  name: "白银能手", icon: "🥈" },
    { min: 14, name: "黄金达人", icon: "🥇" },
    { min: 26, name: "钻石学霸", icon: "💎" },
    { min: 42, name: "英语小状元", icon: "👑" },
    { min: 65, name: "终极战神", icon: "🌟" }
  ];

  function loadRoot() {
    let root = {};
    try { root = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {}; } catch (_) { root = {}; }
    if (!root.daily || root.daily.date !== todayStr()) root.daily = { date: todayStr(), t1: false, t2: false, t3: false, t4: false };
    if (!root.wrong || typeof root.wrong !== "object") root.wrong = {};
    if (!root.v2 || typeof root.v2 !== "object") root.v2 = {};
    const v = root.v2;
    if (!v.book || !BOOK_MAP[v.book]) v.book = BOOK_MAP["四上"] ? "四上" : BOOKS[0];
    if (!v.ranksByBook) v.ranksByBook = {};
    if (!v.pkStats) v.pkStats = { win: 0, total: 0 };
    if (!v.examWrongState) v.examWrongState = {};
    if (typeof v.lastRankIdx !== "number") v.lastRankIdx = 0;
    if (typeof v.autoSpeak !== "boolean") v.autoSpeak = true;
    if (!v.summary) v.summary = { total: 0, right: 0, rounds: 0 };
    if (!v.recentSessions) v.recentSessions = [];
    if (!v.todayLog || v.todayLog.date !== todayStr()) v.todayLog = { date: todayStr(), total: 0, right: 0, rounds: 0 };
    EXAM_WRONGS.forEach(x => {
      if (!v.examWrongState[x.id]) v.examWrongState[x.id] = { streak: 0, mastered: false };
    });
    return root;
  }

  let ROOT = loadRoot();
  let V2 = ROOT.v2;
  const saveRoot = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(ROOT)); } catch (_) {} };

  function getRankInfo() {
    const masteredExam = EXAM_WRONGS.filter(x => V2.examWrongState[x.id] && V2.examWrongState[x.id].mastered).length;
    const pts = (V2.pkStats.win || 0) * 2 + masteredExam;
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) if (pts >= RANKS[i].min) idx = i;
    const next = RANKS[idx + 1] || null;
    return { idx, pts, cur: RANKS[idx], next, need: next ? Math.max(0, next.min - pts) : 0 };
  }
  function fireConfetti() {
    const wrap = $("#confetti");
    if (!wrap) return;
    const colors = ["#ff8dbd", "#a87cf0", "#5eb85d", "#f5b841", "#5bc0eb"];
    wrap.innerHTML = Array.from({ length: 28 }, (_, i) => {
      const left = Math.round(Math.random() * 96);
      const delay = (Math.random() * 0.45).toFixed(2);
      return `<i class="confPiece" style="left:${left}%;background:${colors[i % colors.length]};animation-delay:${delay}s"></i>`;
    }).join("");
    setTimeout(() => { if (wrap) wrap.innerHTML = ""; }, 2200);
  }
  function checkRankUp() {
    const r = getRankInfo();
    if (r.idx > (V2.lastRankIdx || 0)) {
      V2.lastRankIdx = r.idx;
      saveRoot();
      fireConfetti();
    }
  }

  function pushCloudSync() {
    if (typeof fetch !== "function") return;
    if (localStorage.getItem("familyDeviceRole_v1") === "parent") return;
    try {
      const code = getSyncCode();
      const wrongList = [];
      (typeof UNITS !== "undefined" ? UNITS : []).forEach(u => {
        (u.words || []).forEach(w => {
          if (ROOT.wrong[w.w] > 0) wrongList.push(`${w.w} (${w.zh})`);
        });
      });
      const payload = {
        book: V2.book,
        today: V2.todayLog && V2.todayLog.date === todayStr() ? V2.todayLog : { date: todayStr(), total: 0, right: 0, rounds: 0 },
        summary: V2.summary,
        pkStats: V2.pkStats,
        wrongCount: wrongList.length,
        wrongWords: wrongList.slice(0, 30),
        recentSessions: (V2.recentSessions || []).slice(0, 15),
        updatedAt: new Date().toISOString()
      };
      fetch(`${CLOUD_URL}?on_conflict=family_code,subject`, {
        method: "POST",
        headers: { "apikey": CLOUD_KEY, "Content-Type": "application/json", "Prefer": "resolution=merge-duplicates" },
        body: JSON.stringify({ family_code: code, subject: "en", payload, updated_at: new Date().toISOString() })
      }).catch(() => {});
    } catch (_) {}
  }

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
  function paintWallet() { $("#coinNum").textContent = loadWallet().coins; }

  let curAudio = null;
  function stopSpeak() {
    try { if (curAudio) { curAudio.pause(); curAudio.currentTime = 0; curAudio = null; } } catch (_) {}
    try { if (window.speechSynthesis && window.speechSynthesis.cancel) window.speechSynthesis.cancel(); } catch (_) {}
  }
  function speakWord(word) {
    stopSpeak();
    if (!word) return;
    const map = typeof AUDIO_MAP !== "undefined" ? AUDIO_MAP : {};
    const file = map[word] || map[word.toLowerCase()];
    if (file && typeof Audio !== "undefined") {
      try {
        curAudio = new Audio(`audio/${file}`);
        const p = curAudio.play();
        if (p && p.catch) p.catch(() => {});
        return;
      } catch (_) {}
    }
    try {
      if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
        const u = new SpeechSynthesisUtterance(word);
        u.lang = "en-US"; u.rate = 0.9;
        window.speechSynthesis.speak(u);
      }
    } catch (_) {}
  }

  let selUnit = "all";
  let playMode = "pk";   // "pk" | "time"
  let wordKind = "mix";  // "mix" | "e2c" | "c2e"
  let playState = null;
  let matchTimer = null;
  let matchSpin = null;

  function clearPlayTimers() {
    stopSpeak();
    if (matchTimer) { clearTimeout(matchTimer); matchTimer = null; }
    if (matchSpin) { clearInterval(matchSpin); matchSpin = null; }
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
    const isHub = name === "hub";
    $("#hubLink").style.display = isHub ? "inline-flex" : "none";
    $("#backBtn").style.display = isHub ? "none" : "inline-flex";
    $("#barTitle").textContent = title || "英语单词 PK";
    if (isHub) renderHub();
    paintWallet();
  }

  function getWordsForSelection(book, unitId) {
    const units = BOOK_MAP[book] || [];
    const chosen = unitId === "all" ? units : units.filter(u => u.id === unitId);
    const list = [];
    chosen.forEach(u => (u.words || []).forEach(w => list.push({ ...w, unitNum: u.num, unitZh: u.zh, book: u.book })));
    return list;
  }
  function getWrongWordsInBook(book) {
    return getWordsForSelection(book, "all").filter(x => ROOT.wrong[x.w] > 0);
  }

  /* ---- 选书 / 选单元抽屉 ---- */
  function openBookSheet() {
    const renderSheet = () => {
      const curBook = V2.book;
      const units = BOOK_MAP[curBook] || [];
      const totalWords = getWordsForSelection(curBook, "all").length;
      $("#bookSheetBody").innerHTML = `
        <div class="sheetHead">
          <h3>选择教材与单元</h3>
          <button class="sheetClose" id="sheetClose">✕</button>
        </div>
        <div class="panelHead" style="margin-bottom:8px"><h3>第一步：选择年级教材</h3><span>人教 PEP 词库</span></div>
        <div class="bookGrid">
          ${BOOKS.map(b => {
            const cnt = getWordsForSelection(b, "all").length;
            return `<div class="bookOpt ${b === curBook ? "on" : ""}" data-sb="${b}"><b>${b}</b><small>${cnt} 词</small></div>`;
          }).join("")}
        </div>
        <div class="panelHead" style="margin-bottom:8px"><h3>第二步：选择练习范围</h3><span>${BOOK_FULL[curBook] || curBook}</span></div>
        <div class="unitGrid">
          <div class="unitOpt ${selUnit === "all" ? "on" : ""}" data-su="all">
            <b>全部单元混合</b><small>共 ${totalWords} 个单词</small>
          </div>
          ${units.map(u => `
            <div class="unitOpt ${selUnit === u.id ? "on" : ""}" data-su="${u.id}">
              <b>${u.num} · ${esc(u.zh)}</b><small>${(u.words || []).length} 个单词</small>
            </div>
          `).join("")}
        </div>
        <button class="btnPrimary" id="sheetDone">确定并应用</button>
      `;
      $("#sheetClose").onclick = closeBookSheet;
      $("#sheetDone").onclick = closeBookSheet;
      $("#bookSheetBody").querySelectorAll("[data-sb]").forEach(el => el.onclick = () => {
        V2.book = el.dataset.sb;
        selUnit = "all";
        saveRoot();
        renderSheet();
        renderHub();
      });
      $("#bookSheetBody").querySelectorAll("[data-su]").forEach(el => el.onclick = () => {
        selUnit = el.dataset.su;
        renderSheet();
        renderHub();
      });
    };
    renderSheet();
    $("#bookSheet").classList.add("on");
  }
  function closeBookSheet() { $("#bookSheet").classList.remove("on"); }

  /* ---- 主大厅（极简三段结构：选书大卡 + 对战设置卡 + 计时榜） ---- */
  function renderHub() {
    const book = V2.book;
    const units = BOOK_MAP[book] || [];
    if (selUnit !== "all" && !units.some(u => u.id === selUnit)) selUnit = "all";
    const curUnitObj = units.find(u => u.id === selUnit);
    const pool = getWordsForSelection(book, selUnit);
    const wrongList = getWrongWordsInBook(book);
    const examPending = EXAM_WRONGS.filter(x => !(V2.examWrongState[x.id] && V2.examWrongState[x.id].mastered));
    const rank = getRankInfo();
    const lb = buildLeaderboard(book);
    const scopeText = curUnitObj ? `${curUnitObj.num} ${curUnitObj.zh} · ${pool.length} 词` : `全部 ${units.length} 个单元 · ${pool.length} 词`;
    const beatPct = lb.myRank ? Math.max(1, Math.round((1 - (lb.myRank - 1) / lb.totalUsers) * 100)) : 0;

    const visibleIdx = new Set();
    for (let i = 0; i < Math.min(8, lb.rows.length); i++) visibleIdx.add(i);
    if (lb.myRank && lb.myRank > 8) {
      for (let i = Math.max(8, lb.myRank - 2); i <= Math.min(lb.rows.length - 1, lb.myRank); i++) visibleIdx.add(i);
    }
    const sortedIdx = Array.from(visibleIdx).sort((a, b) => a - b);
    let boardHtml = "";
    sortedIdx.forEach((idx, pos) => {
      if (pos > 0 && idx - sortedIdx[pos - 1] > 1) boardHtml += `<div class="rankDots">• • •</div>`;
      const r = lb.rows[idx];
      const dTag = r.isMe ? `<span class="deltaTag nw">我</span>` : (r.delta > 0 ? `<span class="deltaTag up">↑${r.delta}</span>` : (r.delta < 0 ? `<span class="deltaTag dn">↓${Math.abs(r.delta)}</span>` : ""));
      boardHtml += `
        <div class="rankRow ${r.isMe ? "me" : ""}">
          <span class="rankNo ${idx < 3 ? "top1" : ""}">${idx + 1}</span>
          <div>
            <div class="rankAcc">${esc(r.name)}${dTag}</div>
            <div class="rankMeta">${esc(r.city)} · ${esc(r.activeTxt || "")}</div>
          </div>
          <div class="rankPct">${r.right}/${r.total} 对</div>
          <div class="rankTime">${r.sec.toFixed(1)}s</div>
        </div>
      `;
    });

    $("#sc-hub").innerHTML = `
      <div class="hubSplit">
        <div class="hubLeft">
          <div class="bookBanner" id="openBookBtn">
            <div class="bookCover"><b>${book}</b><small>PEP</small></div>
            <div class="bookInfo">
              <div class="bTitle">人教版 · ${BOOK_FULL[book] || book}</div>
              <div class="bMeta">${esc(scopeText)}</div>
            </div>
            <button class="bookSwitch" type="button">换书 ▾</button>
          </div>

          <div class="panel" style="padding:18px 16px">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">
              <span class="rankChip">${rank.cur.icon} ${rank.cur.name}${rank.next ? ` · 差 ${rank.need} 分升段` : " · 满级"}</span>
              <span style="font-size:12px;color:var(--ink-3);font-weight:700">胜 ${V2.pkStats.win}/${V2.pkStats.total}</span>
            </div>
            <button class="btnPrimary" id="btnStart" style="height:54px;font-size:17px;margin-bottom:14px">
              ${playMode === "pk" ? `⚔️ 匹配对手 · ${book} PK（10 题）` : `⏱️ 开始 ${book} 极速冲榜（10 题）`}
            </button>

            <div>
              <div class="seg" style="margin-bottom:10px">
                <button class="${playMode === "pk" ? "on" : ""}" data-pm="pk">⚔️ 在线 PK</button>
                <button class="${playMode === "time" ? "on" : ""}" data-pm="time">⏱️ 极速冲榜</button>
              </div>

              <div class="seg col3" style="margin-bottom:0">
                <button class="${wordKind === "mix" ? "on" : ""}" data-wk="mix">混合</button>
                <button class="${wordKind === "e2c" ? "on" : ""}" data-wk="e2c">英 → 汉</button>
                <button class="${wordKind === "c2e" ? "on" : ""}" data-wk="c2e">汉 → 英</button>
              </div>

              <button class="btnGhost" id="btnExamWrong" style="margin-top:12px">
                📕 英语试卷错题（${examPending.length ? `剩 ${examPending.length}/${EXAM_WRONGS.length} 题` : "已全部清零 ✓"}）
              </button>
              ${wrongList.length ? `<button class="btnGhost" id="btnWrongDrill" style="margin-top:9px">🔁 重练本册错词（${wrongList.length} 词）</button>` : ""}
            </div>
          </div>
        </div>

        <div class="panel">
          <div class="panelHead"><h3>🏆 ${book} 同年级日榜</h3><span>${lb.dayLabel}更新 · ${lb.onlineCnt}人在线 · ${lb.totalUsers}人在榜</span></div>
          <div class="myRankCard">
            <div>
              <b>${lb.myRank ? `🏅 我的排名：第 ${lb.myRank} 名` : "🏅 暂未上榜"}</b>
              <small>${lb.myRank ? `超越 ${beatPct}% 的同学 · 最佳 ${lb.myBest.right}/${lb.myBest.total} (${lb.myBest.sec.toFixed(1)}s)` : "完成一轮「极速冲榜」立即解锁排名"}</small>
            </div>
          </div>
          <div class="rankScroll">${boardHtml}</div>
        </div>
      </div>
    `;

    $("#openBookBtn").onclick = openBookSheet;
    $("#sc-hub").querySelectorAll("[data-pm]").forEach(b => b.onclick = () => { playMode = b.dataset.pm; renderHub(); });
    $("#sc-hub").querySelectorAll("[data-wk]").forEach(b => b.onclick = () => { wordKind = b.dataset.wk; renderHub(); });
    $("#btnStart").onclick = () => startSession(false);
    $("#btnExamWrong").onclick = startExamWrongSession;
    const wd = $("#btnWrongDrill");
    if (wd) wd.onclick = () => startSession(true);
  }

  function startExamWrongSession() {
    const pending = EXAM_WRONGS.filter(x => !(V2.examWrongState[x.id] && V2.examWrongState[x.id].mastered));
    const source = pending.length ? pending : EXAM_WRONGS;
    const deck = shuffle(source).slice(0, Math.min(10, source.length)).map(item => {
      const mixed = shuffle(item.opts.map((t, i) => ({ t, r: i === item.ans })));
      return {
        isExam: true,
        item: { id: item.id, w: item.q, zh: item.opts[item.ans], book: item.exam, unitNum: "真卷错题" },
        dir: "exam",
        prompt: item.q,
        promptTag: item.exam,
        opts: mixed.map(x => x.t),
        ans: mixed.findIndex(x => x.r),
        tip: item.tip
      };
    });
    showScreen("play", "📕 英语试卷错题");
    launchPlay({ mode: "exam", book: V2.book, kindLabel: "试卷错题", rival: pickMatchedPeer(), deck });
  }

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
        return { item, dir, prompt: item.w, promptTag: `${item.book} · ${item.unitNum}`, opts, ans: opts.indexOf(item.zh) };
      }
      const opts = shuffle([item.w].concat(distractors.map(d => d.w)));
      return { item, dir, prompt: item.zh, promptTag: `${item.book} · ${item.unitNum}`, opts, ans: opts.indexOf(item.w) };
    });
  }

  function launchPlay(cfg) {
    playState = {
      ...cfg, idx: 0, right: 0, streak: 0, maxStreak: 0,
      myScore: 0, rivalScore: 0, rivalAnswered: false, rivalRight: false, rivalChoice: 0,
      locked: false, startAt: Date.now(), tickTimer: null, rivalTimer: null, nextTimer: null, records: []
    };
    renderQuestion();
    if (cfg.mode === "pk" || cfg.mode === "time") {
      playState.tickTimer = setInterval(() => {
        const el = $("#liveTimer");
        if (el && playState) el.textContent = ((Date.now() - playState.startAt) / 1000).toFixed(1) + "s";
      }, 100);
    }
  }

  function startSession(onlyWrong) {
    const deck = buildDeck(onlyWrong);
    if (!deck.length) return;
    const kindLabel = wordKind === "mix" ? "混合出题" : wordKind === "e2c" ? "英选汉" : "汉选英";
    const mode = onlyWrong ? "wrong" : playMode;
    const rival = pickMatchedPeer();
    const title = mode === "pk" ? `${V2.book} · 在线 PK` : mode === "time" ? `${V2.book} · 极速冲榜` : `${V2.book} · 错词重练`;

    showScreen("play", title);
    if (mode !== "pk") {
      launchPlay({ mode, book: V2.book, kindLabel, rival, deck });
      return;
    }

    $("#sc-play").innerHTML = `
      <div class="matchWrap">
        <div class="matchStatus" id="matchStatus">🔍 正在寻找 ${V2.book} 在线对手…</div>
        <div class="matchRow">
          <div>
            <div class="matchAvatar">👧</div>
            <div class="matchName">我</div>
            <div class="matchSub">准备就绪</div>
          </div>
          <div class="matchVs">VS</div>
          <div>
            <div class="matchAvatar rival pulse" id="mAva">❓</div>
            <div class="matchName" id="mName">匹配中…</div>
            <div class="matchSub" id="mSub">搜索同年级同学</div>
          </div>
        </div>
      </div>
    `;
    let spinIdx = 0;
    matchSpin = setInterval(() => {
      const p = ONLINE_PEERS[spinIdx++ % ONLINE_PEERS.length];
      const a = $("#mAva"), n = $("#mName"), s = $("#mSub");
      if (a) a.textContent = p.avatar;
      if (n) n.textContent = p.name;
      if (s) s.textContent = `${p.city} · Lv.${p.lv}`;
    }, 110);

    matchTimer = setTimeout(() => {
      if (matchSpin) { clearInterval(matchSpin); matchSpin = null; }
      const st = $("#matchStatus"), a = $("#mAva"), n = $("#mName"), s = $("#mSub");
      if (st) st.textContent = `⚡ 匹配成功！即将开始对战`;
      if (a) { a.textContent = rival.avatar; a.classList.remove("pulse"); }
      if (n) n.textContent = rival.name;
      if (s) s.textContent = `${rival.city} · Lv.${rival.lv}`;
      matchTimer = setTimeout(() => {
        launchPlay({ mode, book: V2.book, kindLabel, rival, deck });
      }, 550);
    }, 1100);
  }

  function renderQuestion() {
    const ps = playState;
    if (!ps || ps.idx >= ps.deck.length) { renderDone(); return; }
    stopSpeak();
    const q = ps.deck[ps.idx];
    ps.locked = false;
    ps.rivalAnswered = false;
    if (ps.rivalTimer) { clearTimeout(ps.rivalTimer); ps.rivalTimer = null; }
    const pct = Math.round((ps.idx / ps.deck.length) * 100);

    const myPct = Math.min(100, Math.round((ps.myScore / 160) * 100));
    const rvPct = Math.min(100, Math.round((ps.rivalScore / 160) * 100));

    $("#sc-play").innerHTML = `
      <div class="progTrack"><div class="progFill" style="width:${pct}%"></div></div>
      ${ps.mode === "pk" ? `
        <div class="hudBar" style="padding:8px 14px;margin-bottom:10px">
          <div class="hudPlayer"><b>👧 我</b></div>
          <div class="hudMid"><div class="tClock" id="liveTimer">${((Date.now() - ps.startAt) / 1000).toFixed(1)}s</div><div class="tStep">${ps.idx + 1} / ${ps.deck.length}</div></div>
          <div class="hudPlayer right"><b>${ps.rival.avatar} ${ps.rival.name}</b><div id="rvState" style="font-size:10.5px;color:var(--ink-3)">思考中…</div></div>
        </div>
      ` : `
        <div class="hudBar">
          <div class="hudPlayer"><b>题目进度</b><strong>${ps.idx + 1}/${ps.deck.length}</strong></div>
          <div class="hudMid"><div class="tClock" id="liveTimer">${ps.mode === "time" ? ((Date.now() - ps.startAt) / 1000).toFixed(1) + "s" : `🔥 ${ps.streak}`}</div><div class="tStep">${ps.mode === "time" ? "用时" : "连击"}</div></div>
          <div class="hudPlayer right"><b>已答对</b><strong>${ps.right}</strong></div>
        </div>
      `}

      <div class="pkArena ${ps.mode === "pk" ? "" : "solo"}">
        ${ps.mode === "pk" ? `
          <div class="meterCol me">
            <div class="meterNum" id="myScore">${ps.myScore}</div>
            <div class="meterTrack"><div class="meterFill" id="myBar" style="height:${myPct}%"></div></div>
            <div class="meterTag">我</div>
          </div>
        ` : ""}

        <div class="pkCenterCol">
          <div class="promptCard">
            <div class="promptTag">${esc(q.promptTag)}${q.isExam ? "" : ` · ${q.dir === "e2c" ? "看英文选汉语" : "看汉语选单词"}`}</div>
            <div class="promptWord ${q.isExam ? "sent" : ""}">${esc(q.prompt)}</div>
          </div>

          <div class="optGrid ${q.isExam ? "col1" : ""}" id="optWrap">
            ${q.opts.map((opt, i) => `<button class="optBtn" data-i="${i}">${esc(opt)}</button>`).join("")}
          </div>
          <div id="examFb"></div>
          <button class="btnPrimary" id="btnExamNext" style="display:none;margin-top:10px">${ps.idx + 1 < ps.deck.length ? "下一题 →" : "查看本轮复盘 →"}</button>
        </div>

        ${ps.mode === "pk" ? `
          <div class="meterCol rival">
            <div class="meterNum" id="rvScore">${ps.rivalScore}</div>
            <div class="meterTrack"><div class="meterFill" id="rvBar" style="height:${rvPct}%"></div></div>
            <div class="meterTag">敌</div>
          </div>
        ` : ""}
      </div>
    `;

    if (ps.mode === "pk") {
      const rv = ps.rival;
      const delay = rv.minMs + Math.random() * (rv.maxMs - rv.minMs);
      ps.rivalRight = Math.random() < rv.acc;
      if (ps.rivalRight) {
        ps.rivalChoice = q.ans;
      } else {
        const wrongIdx = [0, 1, 2, 3].filter(i => i !== q.ans);
        ps.rivalChoice = wrongIdx[Math.floor(Math.random() * wrongIdx.length)];
      }
      ps.rivalTimer = setTimeout(() => {
        if (!playState || playState.idx !== ps.idx) return;
        ps.rivalAnswered = true;
        const st = $("#rvState");
        if (st) st.textContent = "已作答 ⚡";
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

    $("#optWrap").querySelectorAll(".optBtn").forEach((b, i) => {
      b.disabled = true;
      if (i === q.ans) b.classList.add("right");
      else if (i === choice && !ok) b.classList.add("wrong");
    });

    if (q.isExam) {
      const st = V2.examWrongState[q.item.id] || (V2.examWrongState[q.item.id] = { streak: 0, mastered: false });
      if (ok) {
        ps.right++; ps.streak++; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
        st.streak = (st.streak || 0) + 1;
        if (st.streak >= 2) st.mastered = true;
      } else {
        ps.streak = 0; st.streak = 0; st.mastered = false;
      }
      saveRoot();
      const ef = $("#examFb");
      if (ef) ef.innerHTML = `<div class="examTip ${ok ? "ok" : "no"}"><b>${ok ? `✓ 回答正确！（连对 ${st.streak}/2）` : `✕ 正确答案：${esc(q.opts[q.ans])}`}</b><div style="margin-top:3px">💡 ${esc(q.tip || "")}</div></div>`;
      const nb = $("#btnExamNext");
      if (nb) {
        nb.style.display = "flex";
        nb.onclick = () => { ps.idx++; renderQuestion(); };
      }
      return;
    }

    if (ok) {
      ps.right++; ps.streak++; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
      if (ROOT.wrong[q.item.w] > 0) { ROOT.wrong[q.item.w]--; if (ROOT.wrong[q.item.w] <= 0) delete ROOT.wrong[q.item.w]; }
    } else {
      ps.streak = 0; ROOT.wrong[q.item.w] = (ROOT.wrong[q.item.w] || 0) + 1;
    }
    saveRoot();

    let gained = 0;
    if (ps.mode === "pk") {
      if (q.isExam) {
      const st = V2.examWrongState[q.item.id] || (V2.examWrongState[q.item.id] = { streak: 0, mastered: false });
      if (ok) {
        ps.right++; ps.streak++; ps.maxStreak = Math.max(ps.maxStreak, ps.streak);
        st.streak = (st.streak || 0) + 1;
        if (st.streak >= 2) st.mastered = true;
      } else {
        ps.streak = 0; st.streak = 0; st.mastered = false;
      }
      saveRoot();
      const ef = $("#examFb");
      if (ef) ef.innerHTML = `<div class="examTip ${ok ? "ok" : "no"}"><b>${ok ? `✓ 回答正确！（连对 ${st.streak}/2）` : `✕ 正确答案：${esc(q.opts[q.ans])}`}</b><div style="margin-top:3px">💡 ${esc(q.tip || "")}</div></div>`;
      const nb = $("#btnExamNext");
      if (nb) {
        nb.style.display = "flex";
        nb.onclick = () => { ps.idx++; renderQuestion(); };
      }
      return;
    }

    if (ok) { gained = ps.rivalAnswered ? 12 : 16; ps.myScore += gained; }
      if (ps.rivalRight) ps.rivalScore += ps.rivalAnswered ? 16 : 12;
      const ms = $("#myScore"), rs = $("#rvScore"), mb = $("#myBar"), rb = $("#rvBar"), st = $("#rvState");
      if (ms) ms.textContent = ps.myScore;
      if (rs) rs.textContent = ps.rivalScore;
      if (mb) { mb.style.height = `${Math.min(100, Math.round((ps.myScore / 160) * 100))}%`; if (ok) mb.classList.add("pulse"); }
      if (rb) { rb.style.height = `${Math.min(100, Math.round((ps.rivalScore / 160) * 100))}%`; if (ps.rivalRight) rb.classList.add("pulse"); }
      if (st) st.textContent = ps.rivalRight ? "答对了 ✓" : "答错了 ✕";

      const rvBtn = $("#optWrap").querySelector(`[data-i="${ps.rivalChoice}"]`);
      if (rvBtn) {
        if (!ps.rivalRight) rvBtn.classList.add("rvMark");
        const tag = document.createElement("span");
        tag.className = `rvPick ${ps.rivalRight ? "ok" : "no"}`;
        tag.textContent = `${ps.rival.avatar} ${ps.rivalRight ? "✓" : "✕"}`;
        rvBtn.appendChild(tag);
      }
    } else if (ok) {
      gained = 10;
    }

    if (ok && gained > 0) {
      const rightBtn = $("#optWrap").querySelector(`[data-i="${choice}"]`);
      if (rightBtn) {
        const pop = document.createElement("span");
        pop.className = "popScore";
        pop.textContent = `+${gained}`;
        rightBtn.appendChild(pop);
      }
    }

    ps.nextTimer = setTimeout(() => {
      if (!playState || playState.idx !== ps.idx) return;
      ps.idx++;
      renderQuestion();
    }, ok ? 820 : 950);
  }

  function renderDone() {
    clearPlayTimers();
    const ps = playState;
    const elapsed = (Date.now() - ps.startAt) / 1000;
    const total = ps.deck.length;
    const acc = Math.round(ps.right / total * 100);

    ROOT.daily.date = todayStr();
    ROOT.daily.t1 = true;
    if (acc >= 80) ROOT.daily.t2 = true;

    let coins = Math.max(4, ps.right * 2), tickets = 0;
    let headline = acc >= 80 ? "表现很棒" : "继续加油";

    if (ps.mode === "pk") {
      V2.pkStats.total++;
      if (ps.myScore >= ps.rivalScore) {
        V2.pkStats.win++; V2.pkStats.loseStreak = 0; coins = 20; if (acc >= 80) tickets = 1;
        headline = `战胜了 ${ps.rival.name}`;
      } else {
        V2.pkStats.loseStreak = (V2.pkStats.loseStreak || 0) + 1; coins = 10;
        headline = `惜败给 ${ps.rival.name}`;
      }
    } else if (ps.mode === "time") {
      if (!V2.ranksByBook[ps.book]) V2.ranksByBook[ps.book] = [];
      V2.ranksByBook[ps.book].push({ sec: Number(elapsed.toFixed(1)), right: ps.right, total, kindLabel: ps.kindLabel, date: todayStr() });
      V2.ranksByBook[ps.book].sort((a, b) => (b.right / b.total) - (a.right / a.total) || a.sec - b.sec);
      V2.ranksByBook[ps.book] = V2.ranksByBook[ps.book].slice(0, 10);
      if (acc >= 90) tickets = 1;
      headline = `${ps.book} 冲刺完成`;
    }
    V2.summary.rounds++;
    V2.summary.total += total;
    V2.summary.right += ps.right;
    if (!V2.todayLog || V2.todayLog.date !== todayStr()) V2.todayLog = { date: todayStr(), total: 0, right: 0, rounds: 0 };
    V2.todayLog.rounds++;
    V2.todayLog.total += total;
    V2.todayLog.right += ps.right;

    const wrongRecs = ps.records.filter(r => !r.ok);
    const now = new Date();
    const hm = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    V2.recentSessions.unshift({
      date: todayStr(), time: hm,
      title: `${ps.book} · ${ps.mode === "pk" ? "单词PK" : ps.mode === "time" ? "极速计时" : "错词重练"}`,
      right: ps.right, total, acc, sec: Number(elapsed.toFixed(1)),
      wrongs: wrongRecs.map(r => `${r.q.item.w} (${r.q.item.zh})`).slice(0, 6)
    });
    V2.recentSessions = V2.recentSessions.slice(0, 15);

    saveRoot();
    addReward(coins, tickets);
    checkRankUp();
    pushCloudSync();

    const rightRecs = ps.records.filter(r => r.ok);
    const renderRec = (r, isWrong) => `
      <div class="revRow ${isWrong ? "wrong" : "right"}">
        <div class="revBody">
          <div><span class="rw">${esc(r.q.item.w)}</span><span class="rz">${esc(r.q.item.zh)}</span></div>
          <small>${esc(r.q.item.book)} · ${esc(r.q.item.unitNum)}${isWrong ? ` · 你选了「${esc(r.q.opts[r.choice])}」` : ""}</small>
        </div>
      </div>
    `;

    $("#sc-play").innerHTML = `
      <div class="panel" style="text-align:center">
        <div style="font-size:36px;margin-bottom:4px">${acc >= 80 ? "🏆" : "🌟"}</div>
        <h2 style="font-size:19px;font-weight:800;color:var(--ink)">${headline}</h2>
        <p style="font-size:13px;color:var(--ink-2);margin-top:4px">
          ${ps.mode === "pk" ? `最终比分：我 ${ps.myScore} 分 vs ${ps.rival.name} ${ps.rivalScore} 分` : `用时 ${elapsed.toFixed(1)} 秒 · 最高连击 ${ps.maxStreak}`}
        </p>
        <div class="kpiGrid">
          <div class="kpi"><b>${ps.right}/${total}</b><span>答对题数</span></div>
          <div class="kpi"><b>${acc}%</b><span>正确率</span></div>
          <div class="kpi"><b>+${coins}🪙</b><span>获得金币</span></div>
        </div>
        <div class="btnRow">
          <button class="btnGhost" id="btnBackHub">返回大厅</button>
          <button class="btnPrimary" id="btnReplay">再来一轮</button>
        </div>
      </div>

      <div class="panel">
        <div class="panelHead"><h3>📝 本轮单词复盘与解析</h3><span>错 ${wrongRecs.length} · 对 ${rightRecs.length}</span></div>
        ${wrongRecs.length ? wrongRecs.map(r => renderRec(r, true)).join("") : `<div style="text-align:center;color:var(--ok);font-size:13px;font-weight:800;padding:6px 0 10px">🎉 全部答对，零失误！</div>`}
        ${rightRecs.length ? `<details ${wrongRecs.length ? "" : "open"} style="margin-top:6px"><summary style="cursor:pointer;font-size:13px;font-weight:700;color:var(--ink-2);padding:4px 0">展开答对的 ${rightRecs.length} 个单词 ▾</summary><div style="margin-top:8px">${rightRecs.map(r => renderRec(r, false)).join("")}</div></details>` : ""}
      </div>
    `;

    $("#btnBackHub").onclick = () => showScreen("hub");
    $("#btnReplay").onclick = () => ps.mode === "exam" ? startExamWrongSession() : startSession(ps.mode === "wrong");
    $("#sc-play").querySelectorAll("[data-say]").forEach(b => b.onclick = () => speakWord(b.dataset.say));
  }

  $("#backBtn").onclick = () => showScreen("hub");
  $("#bookSheet").onclick = e => { if (e.target.id === "bookSheet") closeBookSheet(); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) stopSpeak(); else paintWallet(); });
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

  window.__enV2 = { BOOKS, BOOK_MAP, EXAM_WRONGS, getRankInfo, showScreen, openBookSheet, startSession, startExamWrongSession, loadWallet, stopSpeak, ROOT };
  paintWallet();
  renderHub();
})();
