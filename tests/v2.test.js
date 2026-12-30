const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const dataJs = fs.readFileSync(path.join(root, "data.js"), "utf8");
const manifestJs = fs.readFileSync(path.join(root, "audio/manifest.js"), "utf8");
const appJs = fs.readFileSync(path.join(root, "v2-app.js"), "utf8");
const swJs = fs.readFileSync(path.join(root, "sw.js"), "utf8");

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; console.error("FAIL:", msg); }
}

ok(html.includes('v2-app.js?v=69') && html.includes('data.js?v=69'), "index.html 引入 ?v=69 脚本");
ok(swJs.includes('english-wordpk-v69') && swJs.includes('./v2-app.js?v=69'), "sw.js 版本与预缓存一致");
ok(html.includes("#ffe5f1") && html.includes("#ff9ec6"), "保留原版粉紫少女风主题色");

const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), {
  url: "https://nevergiveup0618.github.io/English/",
  runScripts: "dangerously"
});
const { window } = dom;
const { document } = window;

// 预置旧存档与共享钱包
window.localStorage.setItem("magicEnglish_v1", JSON.stringify({ srs: { apple: { lv: 3 } }, stickers: ["hat1"] }));
window.localStorage.setItem("sharedWallet_v1", JSON.stringify({ coins: 80, tickets: 3 }));

// 拦截自动下一题定时器
const origSetTimeout = window.setTimeout;
let pendingNext = null;
window.setTimeout = (fn, ms) => {
  if (ms === 550 || ms === 850) { pendingNext = fn; return 999; }
  return origSetTimeout(fn, ms);
};

window.eval(dataJs + "\n" + manifestJs + "\n" + appJs);

const api = window.__enV2;
ok(api.BOOKS.length === 9, `包含 9 个年级分册（实际 ${api.BOOKS.length}）`);
ok(document.querySelectorAll("#gradeBar .gBtn").length === 9, "首页渲染 9 个年级切换按钮");
ok(document.querySelector("#coinNum").textContent === "80", "正确读取共享钱包金币 80");

// 切换年级到五上
document.querySelector('[data-book="五上"]').click();
ok(document.querySelector("#sc-hub").textContent.includes("五上 范围选择"), "切换至五上成功");

// 切回四上并完成一轮 PK（10题自动下一题 + 结算页集中解析）
document.querySelector('[data-book="四上"]').click();
document.querySelector("#btnStart").click();
for (let i = 0; i < 10; i++) {
  const btns = document.querySelectorAll("#optWrap .optBtn");
  ok(btns.length === 4, `PK 第 ${i + 1} 题有4个选项`);
  pendingNext = null;
  btns[0].click();
  ok(typeof pendingNext === "function", `PK 第 ${i + 1} 题点完触发自动下一题`);
  pendingNext();
}
ok(document.querySelector("#sc-play").textContent.includes("最终比分"), "PK 结算显示最终比分");
ok(document.querySelector("#sc-play").textContent.includes("本轮单词复盘与解析"), "PK 结算页集中展示复盘与解析");
ok(api.loadWallet().coins > 80, "PK 完成后共享钱包金币增加");

// 测试极速计时榜写入四上排行榜
document.querySelector("#btnBackHub").click();
document.querySelector('[data-pm="time"]').click();
document.querySelector("#btnStart").click();
for (let i = 0; i < 10; i++) {
  pendingNext = null;
  document.querySelectorAll("#optWrap .optBtn")[0].click();
  pendingNext();
}
ok(document.querySelector("#sc-play").textContent.includes("四上 冲刺完成"), "计时赛结算正常");
document.querySelector("#btnBackHub").click();
ok(document.querySelector("#sc-hub").textContent.includes("四上 极速计时 Top 5"), "四上排行榜渲染");

// 验证旧版存档完整保留
const saved = JSON.parse(window.localStorage.getItem("magicEnglish_v1"));
ok(saved.srs && saved.srs.apple && saved.srs.apple.lv === 3, "旧版 srs 存档完整保留");
ok(Array.isArray(saved.stickers) && saved.stickers[0] === "hat1", "旧版贴纸存档完整保留");

window.setTimeout = origSetTimeout;
console.log(`EN V2 TESTS DONE: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
