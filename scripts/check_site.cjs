// Copyright (c) 2026-2027 zh
/*
内容：
    使用 Chrome 检查本地构建产物的双语导航、搜索、公式和图片。
用法：
    node scripts/check_site.cjs
*/
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "../site");
const base = "http://localhost/docs/";
const tutorial = "products/joyin-arm/tutorial/";

// 仅提供构建目录中的文件，阻止外部资源掩盖本地依赖缺失。
async function serve(route) {
  const url = new URL(route.request().url());
  if (!url.href.startsWith(base)) return route.abort();
  const file = decodeURIComponent(url.pathname.slice("/docs/".length));
  const target = path.resolve(root, file, file.endsWith("/") || !file ? "index.html" : "");
  if (!target.startsWith(root + path.sep) || !fs.existsSync(target)) return route.fulfill({ status: 404 });
  return route.fulfill({ path: target });
}

async function checkGroups(page, prefix) {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 810 });
    await page.goto(base + prefix);
    if (width < 960) await page.click('header label[for="__drawer"]');
    const sidebar = page.locator(".md-sidebar--primary");
    const products = sidebar.locator(".md-nav__item--section > label[role=button]");
    const model = sidebar.getByRole("button", { name: "M1_EDU", exact: true });
    await products.locator(".md-ellipsis").click();
    assert.equal(await model.isVisible(), false);
    await products.press("Enter");
    await model.locator(".md-ellipsis").click();
    const overview = sidebar.locator('a[href="products/m1_edu/"]');
    assert.ok(await overview.isVisible());
    await model.press("Space");
    assert.equal(await model.getAttribute("aria-expanded"), "false");
    assert.equal(await overview.isVisible(), false);
    assert.equal(page.url(), base + prefix);
    await model.click();
    await overview.click();
    assert.equal(page.url(), base + prefix + "products/m1_edu/");
  }
}

async function navigation(page, prefix) {
  await page.goto(base + prefix + "products/m1_edu/training/");
  for (const width of [320, 390, 959, 960, 1024, 1219, 1220, 1440, 1599, 1600, 1920, 1999, 2000, 2560]) {
    await page.setViewportSize({ width, height: 810 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize), "20px", width);
    assert.equal(await page.locator(".page-toc").isVisible(), width < 1220);
    assert.equal(await page.locator(".md-sidebar--secondary").isVisible(), width >= 1220);
    assert.equal(await page.locator('header .md-header__inner > label[for="__search"]').isVisible(), width < 960);
    assert.ok(await page.locator(".md-sidebar--primary a.md-nav__link--active").isVisible());
    if (width === 390) {
      await page.click('header label[for="__drawer"]');
      await page.locator(".md-sidebar--primary a.md-nav__link--active").click({ trial: true });
      await page.click(".md-overlay", { position: { x: 350, y: 150 } });
      await page.click(".page-toc summary");
      await page.locator(".page-toc a").first().click();
      assert.ok(new URL(page.url()).hash);
      await page.goto(base + prefix + "products/m1_edu/training/");
    }
  }
  await page.click('header [data-md-component="palette"] label:visible');
  await page.fill(".md-search__input", "M1_EDU");
  await page.waitForSelector(".md-search-result__link");
  const links = await page.locator(".md-search-result__link").evaluateAll(items => items.map(a => a.href));
  assert.ok(links.some(url => url.startsWith(base + prefix + "products/m1_edu/")));
  assert.ok(links.every(url => url.startsWith(base + "en/") === Boolean(prefix)));
}

async function rendering(page, prefix) {
  await page.setViewportSize({ width: 320, height: 810 });
  for (const chapter of ["chapt2_fkine", "chapt3_ikine", "chapt4_jacobian", "chapt6_control", "chapt7_urdf"]) {
    await page.goto(base + prefix + tutorial + chapter + "/");
    await page.waitForSelector("article mjx-container", { state: "attached" });
    await page.evaluate(() => MathJax.startup.promise);
    assert.equal(await page.locator("article mjx-merror, article [data-mjx-error]").count(), 0, chapter);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, chapter);
    const raw = await page.locator("article").evaluate(article => {
      const content = article.cloneNode(true);
      content.querySelectorAll("pre, code, mjx-container").forEach(node => node.remove());
      return content.textContent.match(/\$|\*\*/g);
    });
    assert.equal(raw, null, chapter);
  }
  const images = page.locator("article img");
  assert.ok(await images.count() > 1);
  assert.equal(await page.locator('article img[loading="lazy"][width][height]').count(), await images.count() - 1);
  await page.locator("article .mermaid").scrollIntoViewIfNeeded();
  await page.waitForFunction(() => document.querySelector("article .mermaid")?.offsetHeight > 100);
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.setDefaultTimeout(10000);
    page.on("pageerror", error => errors.push(error.message));
    page.on("response", response => {
      if (response.status() >= 400 && response.url().includes("/assets/")) errors.push(response.url());
    });
    await page.route("**/*", serve);
    for (const prefix of ["", "en/"]) {
      await checkGroups(page, prefix);
      await navigation(page, prefix);
      await rendering(page, prefix);
    }
    await page.goto(base + "404.html");
    const homes = await page.locator(".md-select__link").evaluateAll(items => items.map(a => a.href));
    assert.deepEqual(homes, [base + "index.html", base + "en/index.html"]);
    assert.deepEqual(errors, []);
    console.log("Browser checks passed");
  } finally {
    await browser.close();
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
