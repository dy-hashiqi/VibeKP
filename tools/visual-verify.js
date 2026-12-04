#!/usr/bin/env node
/**
 * visual-verify.js — HyperFrames 项目视觉自检工具
 *
 * 在 lint 之后、preview 之前执行：把每个分镜挂载到 1920×1080 舞台，将 GSAP 时间线
 * seek 到代表帧，无头浏览器逐镜截图，并做 DOM 级诊断（GSAP 是否加载、时间线是否
 * 注册、元素是否溢出画布、页面 JS 是否报错）。
 *
 * 两种工程形态都支持：
 *   1) 模块化工程 —— compositions/*.html（每个子组合一个 <template> 包裹的根节点）
 *   2) 单文件工程 —— 整片写在一个 index.html，按每个 clip 的 data-start / data-duration 逐镜截图
 *
 * 用法（项目根目录）：
 *   npm i playwright-core
 *   node tools/visual-verify.js [--seek=2.0] [--browser=<chrome路径>] [--single] [--at=0.6]
 *
 * 逐镜 seek：默认所有镜统一 seek 到 --seek（兜底 2.0s），这个默认值只用于快速通检。
 * 要和 storyboard/ 的分镜图逐镜对照，必须在项目根（或 storyboard/ 下）放 verify-seeks.json，
 * 键为组合文件名（模块化工程）或 clip-01/clip-02…（单文件工程），值为该镜内的秒数：
 *   { "scene-1-hook.html": 4.2, "scene-2-climax.html": 3.0 }
 *   值 = 分镜图那一帧的时间码 - 该镜起点
 *
 * 单文件工程的时间点也可用 --at=<0~1> 指定“镜内相对位置”，默认 0.6（即 60% 处，通常已过入场动画）。
 *
 * 输出：verify-shots/<场景名>.png + 终端诊断报告；退出码 0 全通过 / 2 有失败 / 1 环境或用法错误。
 */
const fs = require("fs");
const path = require("path");
const os = require("os");

const args = process.argv.slice(2);
function argVal(name, fallback) {
  const hit = args.find(a => a.startsWith("--" + name + "="));
  return hit ? hit.split("=").slice(1).join("=") : fallback;
}
const optSeekRaw = argVal("seek", "");
const optSeek = Number(optSeekRaw) || 2.0;
const optBrowser = argVal("browser", "");
const optSingle = args.includes("--single");
const optAt = Math.min(Math.max(Number(argVal("at", "0.6")) || 0.6, 0), 1);

const ROOT = process.cwd();
const COMP_DIR = path.join(ROOT, "compositions");
const OUT_DIR = path.join(ROOT, "verify-shots");
const TMP_DIR = path.join(ROOT, ".verify-tmp");
const INDEX_HTML = path.join(ROOT, "index.html");

// 在目录里按深度找浏览器可执行文件（hyperframes / playwright 的缓存层级各不相同）
function walkForBrowser(dir, depth, out) {
  if (depth > 4 || !fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    let st;
    try { st = fs.statSync(full); } catch (e) { continue; }
    if (st.isDirectory()) walkForBrowser(full, depth + 1, out);
    else if (/^(chrome-headless-shell|chrome)\.exe$/i.test(name) || /^(chrome|chrome-headless-shell)$/i.test(name)) out.push(full);
  }
}

function findBrowser() {
  if (optBrowser && fs.existsSync(optBrowser)) return optBrowser;
  const cands = [];
  // doctor / hyperframes 缓存的无头浏览器（层级不定，递归找）
  const hfCache = path.join(os.homedir(), ".cache", "hyperframes");
  if (fs.existsSync(hfCache)) walkForBrowser(hfCache, 0, cands);
  const base = path.join(os.homedir(), "AppData", "Local", "ms-playwright");
  if (fs.existsSync(base)) {
    for (const d of fs.readdirSync(base)) {
      cands.push(path.join(base, d, "chrome-headless-shell-win64", "chrome-headless-shell.exe"));
      cands.push(path.join(base, d, "chrome-win", "chrome.exe"));
    }
  }
  cands.push(
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium"
  );
  return cands.find(p => fs.existsSync(p)) || "";
}

function loadSeekMap() {
  const cands = [
    path.join(ROOT, "verify-seeks.json"),
    path.join(ROOT, "storyboard", "verify-seeks.json")
  ];
  for (const f of cands) {
    if (fs.existsSync(f)) {
      try {
        const m = JSON.parse(fs.readFileSync(f, "utf8"));
        console.log(`[visual-verify] 逐镜 seek 表：${path.relative(ROOT, f)}（${Object.keys(m).length} 项）`);
        return m;
      } catch (e) {
        console.error(`[visual-verify] ${f} 不是合法 JSON：${e.message}`);
        process.exit(1);
      }
    }
  }
  console.log("[visual-verify] 未找到 verify-seeks.json，全部镜将使用兜底 seek（与分镜图对照时请补上该表）");
  return {};
}

function extractTemplate(file) {
  const src = fs.readFileSync(file, "utf8");
  const m = src.match(/<template>([\s\S]*)<\/template>/);
  return m ? m[1] : null;
}

function buildHarness(name, inner, seek) {
  // harness 放在 .verify-tmp/ 内，gsap 相对路径指回项目 assets/
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<script src="../assets/gsap.min.js"></script>
<script>window.__timelines = {};</script>
<style>html,body{margin:0;width:1920px;height:1080px;overflow:hidden;background:#070a12;}
#stage{position:relative;width:1920px;height:1080px;overflow:hidden;}</style>
</head>
<body>
<div id="stage">
${inner}
</div>
<script>
  window.addEventListener('load', function () {
    setTimeout(function () {
      Object.keys(window.__timelines || {}).forEach(function (k) {
        var tl = window.__timelines[k];
        tl.pause(0); tl.seek(${seek});
      });
    }, 300);
  });
</script>
</body>
</html>`;
  const fp = path.join(TMP_DIR, name.replace(/\.html$/, "") + ".verify.html");
  fs.writeFileSync(fp, html, "utf8");
  return fp;
}

// 单文件工程：从 index.html 里解析所有 clip 的起点与时长
function parseClips(html) {
  const clips = [];
  const tagRe = /<([a-zA-Z][\w-]*)\b([^>]*)>/g;
  let m;
  while ((m = tagRe.exec(html))) {
    const attrs = m[2];
    const cls = /class\s*=\s*"([^"]*)"/.exec(attrs);
    if (!cls || !/(^|\s)clip(\s|$)/.test(cls[1])) continue;
    const start = /data-start\s*=\s*"([\d.]+)"/.exec(attrs);
    const dur = /data-duration\s*=\s*"([\d.]+)"/.exec(attrs);
    if (!start || !dur) continue;
    const idAttr = /id\s*=\s*"([^"]+)"/.exec(attrs);
    clips.push({
      id: idAttr ? idAttr[1] : "",
      start: Number(start[1]),
      dur: Number(dur[1])
    });
  }
  return clips;
}

function overflowDiag() {
  return () => {
    const issues = [];
    if (typeof window.gsap === "undefined") issues.push("GSAP 未加载（检查 assets/gsap.min.js 是否存在）");
    const keys = Object.keys(window.__timelines || {});
    if (!keys.length) issues.push("window.__timelines 为空（时间线未注册）");
    const overflow = [];
    document.querySelectorAll("body *").forEach(el => {
      const r = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      if (st.display === "none" || Number(st.opacity) === 0) return;
      if (r.width === 0 || r.height === 0) return;
      if (r.left < -1 || r.top < -1 || r.right > 1921 || r.bottom > 1081) {
        if (!el.hasAttribute("data-layout-allow-overflow")) {
          overflow.push((el.id ? "#" + el.id : "." + String(el.className).split(" ")[0]) +
            ` [${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.right)},${Math.round(r.bottom)}]`);
        }
      }
    });
    if (overflow.length) issues.push("元素溢出画布: " + overflow.slice(0, 5).join(" | "));
    return { issues, timelineKeys: keys };
  };
}

async function seekTimelines(page, seek) {
  await page.evaluate(t => {
    Object.keys(window.__timelines || {}).forEach(k => {
      const tl = window.__timelines[k];
      try { tl.pause(0); tl.seek(t); } catch (e) { /* 时间线异常由 pageerror 捕获 */ }
    });
  }, seek);
  await page.waitForTimeout(250);
}

(async () => {
  let chromium;
  try {
    chromium = require("playwright-core").chromium;
  } catch (e) {
    console.error("[visual-verify] 缺少依赖，请先执行：npm i playwright-core");
    process.exit(1);
  }
  const browserPath = findBrowser();
  if (!browserPath) {
    console.error("[visual-verify] 未找到无头浏览器。用 --browser=<路径> 指定 Chrome/Edge，或执行 npx playwright@1.49.1 install chromium。");
    process.exit(1);
  }

  const seekMap = loadSeekMap();
  const hasCompDir = fs.existsSync(COMP_DIR) && fs.readdirSync(COMP_DIR).some(f => f.endsWith(".html"));
  const useSingle = optSingle || !hasCompDir;

  if (useSingle && !fs.existsSync(INDEX_HTML)) {
    console.error("[visual-verify] 既没有 compositions/*.html，也没有 index.html，请在项目根目录执行。");
    process.exit(1);
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.mkdirSync(TMP_DIR, { recursive: true });

  const browser = await chromium.launch({ executablePath: browserPath });
  const report = [];
  const diagFn = overflowDiag();

  try {
    if (!useSingle) {
      // ---------- 模块化工程 ----------
      const files = fs.readdirSync(COMP_DIR).filter(f => f.endsWith(".html")).sort();
      for (const f of files) {
        const inner = extractTemplate(path.join(COMP_DIR, f));
        if (!inner) { report.push({ name: f, ok: false, issues: ["未找到 <template> 块"], seek: null }); continue; }
        const seek = seekMap[f] !== undefined ? Number(seekMap[f]) : optSeek;
        const harness = buildHarness(f, inner, seek);

        const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
        const pageErrors = [];
        page.on("pageerror", e => pageErrors.push(e.message));
        await page.goto("file:///" + harness.replace(/\\/g, "/"));
        await page.waitForTimeout(2500);
        await seekTimelines(page, seek);

        const diag = await page.evaluate(diagFn);
        const out = path.join(OUT_DIR, f.replace(/\.html$/, "") + ".png");
        await page.screenshot({ path: out });
        await page.close();

        const issues = [...pageErrors.map(e => "JS 错误: " + e), ...diag.issues];
        report.push({ name: f, ok: issues.length === 0, issues, seek, timelines: diag.timelineKeys, shot: path.relative(ROOT, out) });
      }
    } else {
      // ---------- 单文件工程 ----------
      const html = fs.readFileSync(INDEX_HTML, "utf8");
      const clips = parseClips(html);
      if (!clips.length) {
        console.error("[visual-verify] index.html 里没找到 .clip 片段（需要 class=\"clip\" + data-start + data-duration）。");
        process.exit(1);
      }
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const pageErrors = [];
      page.on("pageerror", e => pageErrors.push(e.message));
      // 单文件工程直接加载 index.html：先兜底初始化 timelines 容器，避免工程自身没初始化时误报
      await page.addInitScript(() => { window.__timelines = window.__timelines || {}; });
      await page.goto("file:///" + INDEX_HTML.replace(/\\/g, "/"));
      await page.waitForTimeout(1800);

      for (let i = 0; i < clips.length; i++) {
        const c = clips[i];
        const key = "clip-" + String(i + 1).padStart(2, "0");
        // 表里的值是「镜内相对秒数」，主时间线是全局的，所以绝对 seek = 该 clip 起点 + 相对秒
        const rel = seekMap[key] !== undefined
          ? Number(seekMap[key])
          : (c.id && seekMap[c.id] !== undefined ? Number(seekMap[c.id]) : c.dur * optAt);
        const seek = c.start + rel;

        await seekTimelines(page, seek);
        const diag = await page.evaluate(diagFn);
        const out = path.join(OUT_DIR, key + ".png");
        await page.screenshot({ path: out });
        const issues = pageErrors.splice(0).map(e => "JS 错误: " + e).concat(diag.issues);
        report.push({
          name: key + (c.id ? "(" + c.id + ")" : ""),
          ok: issues.length === 0,
          issues,
          seek,
          window: c.start + "s+" + c.dur + "s",
          timelines: diag.timelineKeys,
          shot: path.relative(ROOT, out)
        });
      }
      await page.close();
    }
  } finally {
    await browser.close();
    fs.rmSync(TMP_DIR, { recursive: true, force: true });
  }

  console.log("\n===== 视觉自检报告 =====");
  console.log(`模式：${useSingle ? "单文件（按 clip 切镜）" : "模块化（compositions/）"}`);
  for (const r of report) {
    if (r.ok) {
      const extra = r.window ? ` clip=${r.window}` : "";
      console.log(`PASS  ${r.name}  (seek=${r.seek}s${extra}, timelines=[${(r.timelines || []).join(",")}]) -> ${r.shot}`);
    } else {
      console.log(`FAIL  ${r.name}  (seek=${r.seek}s)`);
      r.issues.forEach(i => console.log(`      - ${i}`));
    }
  }
  const fails = report.filter(r => !r.ok).length;
  console.log(`\n共 ${report.length} 镜，通过 ${report.length - fails}，失败 ${fails}。截图见 verify-shots/，请逐张与 storyboard/ 的分镜图对照。`);
  process.exit(fails ? 2 : 0);
})();
