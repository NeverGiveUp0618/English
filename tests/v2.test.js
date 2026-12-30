const fs = require("fs");
const path = require("path");
const { JSDOM } = require("jsdom");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const dataJs = fs.readFileSync(path.join(root, "data.js"), "utf8");
const appJs = fs.readFileSync(path.join(root, "v2-app.js"), "utf8");
const swJs = fs.readFileSync(path.join(root, "sw.js"), "utf8");

let pass = 0, fail = 0;
function ok(cond, msg) {
  if (cond) pass++;
  else { fail++; console.error("FAIL:", msg); }
}

ok(html.includes('v2-app.js?v=71') && html.includes('data.js?v=71'), "index.html 引入 ?v=71 脚本");
ok(swJs.includes('english-wordpk-v71') && swJs.includes('./v2-app.js?v=71'), "sw.js 版本与预缓存一致");
ok(html.includes("#ffe8f3") && html.includes("#ff8dbd"), "保留粉紫少女风主题色");
ok(!html.includes("audio/manifest.js"), "已移除音频依赖，专注高速刷词");

const dom = new JSDOM(html.replace(/<script[^>]*><\/script>/g, ""), {
  url: "https://nevergiveup0618.github.io/English/",
  runScripts: "dangerously"
});
const { window } = dom;
const { document } = window;

window.localStorage.setItem("magicEnglish_v1", JSON.stringify({ srs: { apple: { lv: 3 } }, stickers: ["hat1"] }));
window.localStorage.setItem("sharedWallet_v1", JSON.stringify({ coins: 80, tickets: 3 }));

const origSetTimeout = window.setTimeout;
let pendingNext = null;
window.setTimeout = (fn, ms) => {
  if (ms === 380 || ms === 650) { pendingNext = fn; return 999; }
  return origSetTimeout(fn, ms);
};

window.eval(dataJs + "\n" + appJs);

const api = window.__enV2;
ok(api.BOOKS.length === 9, `包含 9 个年级分册（实际 ${api.BOOKS.length}）`);
ok(document.querySelector("#coinNum").textContent === "80", "正确读取共享钱包金币 80");
ok(document.querySelector("#openBookBtn").textContent.includes("四年级上册"), "当前教材大卡清晰展示四年级上册");

// 打开选书抽屉切换年级与单元
document.querySelector("#openBookBtn").click();
ok(document.querySelector("#bookSheet").classList.contains("on"), "选书抽屉打开成功");
ok(document.querySelectorAll(".bookOpt").length === 9, "选书抽屉展示 9 本教材网格");
document.querySelector('[data-sb="五上"]').click();
ok(document.querySelector("#openBookBtn").textContent.includes("五年级上册"), "切换至五年级上册成功");
document.querySelector('[data-sb="四上"]').click();
document.querySelector("#sheetDone").click();
ok(!document.querySelector("#bookSheet").classList.contains("on"), "选书抽屉关闭");

// 完成一轮 PK：验证双侧垂直得分柱 + 极速自动下一题 + 结算页复盘
document.querySelector("#btnStart").click();
for (let i = 0; i < 10; i++) {
  ok(!!document.querySelector("#myBar") && !!document.querySelector("#rvBar"), `PK 第 ${i + 1} 题存在左右双侧垂直得分柱`);
  const btns = document.querySelectorAll("#optWrap .optBtn");
  ok(btns.length === 4, `PK 第 ${i + 1} 题有4个选项`);
  pendingNext = null;
  btns[0].click();
  ok(typeof pendingNext === "function", `PK 第 ${i + 1} 题触发极速自动下一题`);
  pendingNext();
}
ok(document.querySelector("#sc-play").textContent.includes("最终比分"), "PK 结算显示最终比分");
ok(document.querySelector("#sc-play").textContent.includes("本轮单词复盘与解析"), "PK 结算页集中展示复盘与解析");
ok(api.loadWallet().coins > 80, "PK 完成后共享钱包金币增加");

// 计时赛
document.querySelector("#btnBackHub").click();
document.querySelector('[data-pm="time"]').click();
document.querySelector("#btnStart").click();
for (let i = 0; i < 10; i++) {
  pendingNext = null;
  document.querySelectorAll("#optWrap .optBtn")[0].click();
  pendingNext();
}
ok(document.querySelector("#sc-play").textContent.includes("四上 冲刺完成"), "计时赛结算正常");

// 旧版存档完整保留
const saved = JSON.parse(window.localStorage.getItem("magicEnglish_v1"));
ok(saved.srs && saved.srs.apple && saved.srs.apple.lv === 3, "旧版 srs 存档完整保留");
ok(Array.isArray(saved.stickers) && saved.stickers[0] === "hat1", "旧版贴纸存档完整保留");

window.setTimeout = origSetTimeout;
console.log(`EN V2 TESTS DONE: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
