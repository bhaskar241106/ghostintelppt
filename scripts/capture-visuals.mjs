import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import puppeteer from "puppeteer-core";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const EDGE_PATH = "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe";
const BROWSER_PATH = fs.existsSync(CHROME_PATH) ? CHROME_PATH : EDGE_PATH;

const GHOST_APP_DIR = "C:\\Users\\bhaskar\\Desktop\\ghostesp\\Ghost";
const PR_APP_DIR = process.cwd();

const screenshotsDir = path.join(PR_APP_DIR, "public/screenshots");
const rendersDir = path.join(PR_APP_DIR, "assets/renders");
const diagramsDir = path.join(PR_APP_DIR, "assets/diagrams");
fs.mkdirSync(screenshotsDir, { recursive: true });
fs.mkdirSync(rendersDir, { recursive: true });

async function waitForHttp(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok || res.status < 500) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 600));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function startServer(cmd, args, cwd) {
  const child = spawn(cmd, args, {
    cwd,
    shell: true,
    stdio: "ignore",
    detached: false,
  });
  return child;
}

async function main() {
  console.log("Launching headless browser:", BROWSER_PATH);
  const browser = await puppeteer.launch({
    executablePath: BROWSER_PATH,
    headless: "new",
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--use-gl=angle",
      "--use-angle=swiftshader-webgl",
      "--enable-webgl",
      "--ignore-gpu-blocklist",
    ],
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 2 },
  });

  const rendersOnly = process.argv.includes("--renders-only");

  if (!rendersOnly) {
    // 1. Convert SVG diagrams to high-res PNGs
    console.log("Rendering SVG diagrams to PNG...");
    const svgPage = await browser.newPage();
    await svgPage.setViewport({ width: 1280, height: 720, deviceScaleFactor: 2 });
    for (const name of [
      "system-architecture",
      "ingestion-pipeline",
      "verified-erd-schema",
      "data-flow",
    ]) {
      const svgPath = path.join(diagramsDir, `${name}.svg`);
      const pngPath = path.join(diagramsDir, `${name}.png`);
      const svgContent = fs.readFileSync(svgPath, "utf-8");
      await svgPage.setContent(
        `<!doctype html><html><body style="margin:0;background:#0B0C0D;">${svgContent}</body></html>`,
        { waitUntil: "load" }
      );
      await svgPage.screenshot({ path: pngPath, type: "png" });
      console.log(`Rendered ${name}.png`);
    }
    await svgPage.close();

    // 2. Capture real screenshots from ghostesp/Ghost
    const hasBuiltGhost = fs.existsSync(path.join(GHOST_APP_DIR, ".next/BUILD_ID"));
    console.log(
      `Starting ghostesp/Ghost (${hasBuiltGhost ? "next start" : "next dev"}) on port 3031...`
    );
    const ghostProc = startServer(
      "npx",
      ["next", hasBuiltGhost ? "start" : "dev", "-p", "3031"],
      GHOST_APP_DIR
    );
    try {
      await waitForHttp("http://localhost:3031/upload", 60000);
      const appPage = await browser.newPage();
      await appPage.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1.5 });

      await appPage.goto("http://localhost:3031/upload", {
        waitUntil: "domcontentloaded",
        timeout: 60000,
      });
      await new Promise((r) => setTimeout(r, 2500));
      const clicked = await appPage.evaluate(() => {
        const btn = Array.from(document.querySelectorAll("button")).find((b) =>
          b.textContent?.includes("Load Sample Scan")
        );
        if (btn) {
          btn.click();
          return true;
        }
        return false;
      });
      if (clicked) {
        await new Promise((r) => setTimeout(r, 2500));
      }
      await appPage.screenshot({ path: path.join(screenshotsDir, "upload.png") });
      console.log("Captured upload.png");

      for (const route of [
        "dashboard",
        "map",
        "networks",
        "surveys",
        "resilience-lab",
        "reports",
        "settings",
      ]) {
        await appPage.goto(`http://localhost:3031/${route}`, {
          waitUntil: "domcontentloaded",
          timeout: 60000,
        });
        await new Promise((r) => setTimeout(r, hasBuiltGhost ? 2200 : 5000));
        await appPage.screenshot({ path: path.join(screenshotsDir, `${route}.png`) });
        console.log(`Captured ${route}.png`);
      }
      await appPage.close();
    } catch (err) {
      console.warn("Warning capturing ghostesp/Ghost screenshots:", err.message);
    } finally {
      try {
        spawn("taskkill", ["/pid", String(ghostProc.pid), "/T", "/F"], { shell: true });
      } catch {}
    }
  }

  // 3. Capture 3D scene renders & verify presentation routes from our built Next.js app
  console.log("Starting GHOST PR presentation server on port 3030...");
  const prProc = startServer("npx", ["next", "start", "-p", "3030"], PR_APP_DIR);
  try {
    await waitForHttp("http://localhost:3030", 45000);
    const prPage = await browser.newPage();
    await prPage.setViewport({ width: 1440, height: 900, deviceScaleFactor: 2 });

    const pageErrors = [];
    prPage.on("pageerror", (e) => pageErrors.push(e.message));

    await prPage.goto("http://localhost:3030", {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });
    await new Promise((r) => setTimeout(r, 1500));
    await prPage.screenshot({ path: path.join(rendersDir, "preloader-ghost-smoke.png") });
    console.log("Captured preloader-ghost-smoke.png");
    await prPage.evaluate(() => {
      const skipBtn = document.querySelector('[data-skip-preloader="true"]');
      if (skipBtn instanceof HTMLElement) skipBtn.click();
    });
    await new Promise((r) => setTimeout(r, 1800));

    const slideTargets = [
      { num: "01", file: "scene-esp32.png" },
      { num: "03", file: "scene-techstack.png" },
      { num: "04", file: "scene-architecture.png" },
      { num: "05", file: "scene-pipeline.png" },
      { num: "07", file: "scene-spatial.png" },
      { num: "08", file: "scene-database.png" },
    ];

    for (const target of slideTargets) {
      await prPage.evaluate((slideNum) => {
        const btn = Array.from(document.querySelectorAll("header button")).find(
          (b) => b.textContent?.trim() === slideNum
        );
        btn?.click();
      }, target.num);
      await new Promise((r) => setTimeout(r, 2400));
      await prPage.screenshot({ path: path.join(rendersDir, target.file) });
      console.log(`Captured 3D render ${target.file}`);
    }

    // Verify light theme toggle works cleanly
    await prPage.evaluate(() => {
      const btn = document.querySelector('button[aria-label="Toggle dark/light theme"]');
      btn?.click();
    });
    await new Promise((r) => setTimeout(r, 1200));
    await prPage.screenshot({ path: path.join(rendersDir, "explorer-light-theme.png") });
    console.log("Captured explorer-light-theme.png; pageErrors:", pageErrors.length);

    await prPage.close();
  } finally {
    try {
      spawn("taskkill", ["/pid", String(prProc.pid), "/T", "/F"], { shell: true });
    } catch {}
  }

  await browser.close();
  console.log("Visual capture complete.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
