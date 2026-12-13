/* ============================================================
 * 测试：英语阅读角（PEP 四上 12 篇真题体裁短文 + 原句高亮 + 奖励与家长报告）
 * ============================================================ */
const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const EN = path.resolve(__dirname, "..");
let pass = 0, fail = 0;
function ok(c, m) { if (c) { pass++; console.log("  ✓ " + m); } else { fail++; console.error("  ✗ " + m); } }

function boot() {
  const html = fs.readFileSync(EN + "/index.html", "utf8").replace(/<script[^>]*><\/script>/g, "");
  const dom = new JSDOM(html, { url: "https://nevergiveup0618.github.io/English/", runScripts: "dangerously" });
  const w = dom.window;
  w.scrollTo = () => {};
  w.Audio = class { pause() {} play() { return Promise.resolve(); } };
  for (const f of ["audio/manifest.js", "audio/baibai/manifest.js", "data.js", "reading.js", "app.js"]) {
    const s = w.document.createElement("script");
    s.textContent = fs.readFileSync(EN + "/" + f, "utf8");
    w.document.body.appendChild(s);
  }
  return w;
}

const w = boot();
const $ = s => w.document.querySelector(s);
const $$ = s => [...w.document.querySelectorAll(s)];

console.log("① 英语阅读角内容体检");
const list = w.eval("EN_READINGS");
ok(list.length === 12, `英语阅读角共 ${list.length} 篇四上真题体裁短文`);
ok(new Set(list.map(r => r.id)).size === 12 && new Set(list.map(r => r.title)).size === 12, "12 篇文章 ID 和标题唯一");
ok(list.every(r => r.lines.length >= 5 && r.qs.length === 4), "每篇含 5 句原文和 4 道阅读题");
ok(list.every(r => r.qs.every(q => q.lineIdx >= 0 && q.lineIdx < r.lines.length && q.a >= 0 && q.a < q.o.length && q.e)), "每道题的原句定位索引与答案解析全部合法");

console.log("\n② 入口与阅读答题流程");
ok(!!$("#homeReading"), "首页有英语阅读角入口");
$("#homeReading").click();
ok($("#scr-reading").classList.contains("on") && $$("#scr-reading [data-en-read]").length === 12, "进入英语阅读角列表，展示 12 篇短文");
$$("#scr-reading [data-en-read]")[0].click();
ok($("#scr-readingPlay").classList.contains("on") && $$("#enReadLines .enReadLine").length === 5, "进入短文阅读页，5 句英文完整展示");
ok($$(".enReadZh").length === 0, "默认隐藏中文翻译，锻炼孩子先读英文");
$("#enToggleZh").click();
ok($$(".enReadZh").length === 5, "点击「查看中文」后显示逐句中文对照");

const r0 = list[0];
for (let i = 0; i < r0.qs.length; i++) {
  const q = r0.qs[i];
  $$("#scr-readingPlay .enReadOpt")[q.a].click();
  ok($(`#enReadLines [data-line="${q.lineIdx}"]`).classList.contains("hit"), `第 ${i + 1} 题答完后自动标黄原文第 ${q.lineIdx + 1} 句依据`);
  $("#enReadNextQ").click();
}
ok($("#scr-readingPlay").textContent.includes("答对 4/4"), "阅读结算正确显示 4/4");
ok(w.eval("S.readings.en_r01.passed === true && S.daily.g >= 1"), "★ 阅读通关已保存并计入今日游戏任务");

console.log("\n③ 家长学习报告对账");
w.eval("renderReport()");
ok($("#scr-report").textContent.includes("英语阅读角已通关") && $("#scr-report").textContent.includes("1/12"), "家长报告展示英语阅读角通关篇数");

console.log(`\n结果: ${pass} 通过, ${fail} 失败`);
process.exit(fail ? 1 : 0);
