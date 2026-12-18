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
  const openTraining = () => Promise.all([
    page.waitForResponse(base + prefix + "search/search_index.json", { timeout: 30000 }),
    page.goto(base + prefix + "products/m1_edu/training/")
  ]);
  await openTraining();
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
      await openTraining();
    }
  }
  await page.click('header [data-md-component="palette"] label:visible');
  // Material initializes its search worker asynchronously. Wait for the
  // localized ready prompt before issuing the first query on slower runners.
  await page.locator(".md-search__input").click();
  await page.waitForFunction(() => {
    const config = JSON.parse(document.querySelector("#__config").textContent);
    return document.querySelector(".md-search-result__meta").textContent.trim() ===
      config.translations["search.result.placeholder"];
  }, null, { timeout: 30000 });
  const query = page.locator(".md-search__input");
  await query.pressSequentially("M1_EDU", { delay: 80 });
  try {
    await page.waitForSelector(".md-search-result__link", { timeout: 45000 });
  } catch (error) {
    console.error("Search failed", page.url(), await query.inputValue(),
      await page.locator(".md-search-result__meta").textContent(),
      await page.locator(".md-search-result__link").count());
    throw error;
  }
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

// Roborigo 共用一个资源目录。检查双语路径和按步骤跳转，无需安装 WebGL 驱动。
async function roborigo(page, prefix) {
  const lang = prefix ? "en" : "zh";
  const asset = base + "assets/roborigo/roborigo-v0.2-assembly-";
  await page.goto(base + prefix + "products/roborigo/");
  const product = base + prefix + "products/roborigo/";
  assert.equal(await page.locator("article a[download]").count(), 0);
  assert.equal(await page.locator('article a[href="repositories/"]').count(), 1);
  assert.equal(await page.locator(".rr-version").count(), 0);
  await page.locator('article a[href="repositories/"]').click();
  await page.waitForURL(product + "repositories/");
  const entries = await page.locator("article tbody td:first-child a").evaluateAll(items => items.map(a => a.href));
  assert.equal(new Set(entries).size, 9);
  for (const url of entries) {
    assert.ok(url.startsWith(product + "repositories/"), url);
    assert.ok(fs.existsSync(path.join(root, new URL(url).pathname.slice("/docs/".length), "index.html")), url);
  }
  await page.goto(product);
  await page.locator('article a[href="assembly/"]').click();
  await page.waitForURL(product + "assembly/");
  const guide = page.locator(".rr-guide");
  assert.equal(await guide.locator(".rr-version").innerText(), "V0.2");
  assert.ok(await guide.locator(".rr-figure img").evaluate(img => img.naturalWidth > 0));
  const downloads = await guide.locator("a[download]").evaluateAll(items =>
    items.map(a => [a.href, a.download])
  );
  for (const ext of ["html", "pdf"]) {
    const url = asset + lang + "." + ext;
    const name = path.basename(url);
    assert.ok(downloads.some(([href, filename]) => href === url && filename === name), name);
    assert.ok(fs.statSync(path.join(root, "assets/roborigo", name)).size > 0);
  }
  for (const width of [320, 390, 960, 1220, 1440]) {
    await page.setViewportSize({ width, height: 810 });
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
    assert.ok(await guide.locator(".rr-pdf").isVisible());
  }
  const scheme = await page.locator("body").getAttribute("data-md-color-scheme");
  await guide.locator('a[href*="#step-07"]').click();
  assert.equal(new URL(page.url()).pathname, new URL(asset + lang + ".html").pathname);
  await page.waitForSelector("#languageLink:visible");
  assert.equal(await page.locator("html").getAttribute("data-mode"), scheme);
  assert.equal(await page.locator("#manualLink").evaluate(a => a.href), asset + lang + ".pdf#page=15");
  const other = prefix ? "zh" : "en";
  assert.equal(await page.locator("#languageLink").evaluate(a => a.href),
    asset + other + ".html?theme=" + scheme + "#step-07");
  assert.equal(await page.locator("#docBack").evaluate(a => a.href), product + "assembly/");
}

async function main() {
  const browser = await chromium.launch({ channel: "chrome" });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.setDefaultTimeout(10000);
    page.on("pageerror", error => {
      console.error(page.url(), error.message);
      errors.push(error.message);
    });
    page.on("response", response => {
      if (response.status() >= 400 && response.url().includes("/assets/")) errors.push(response.url());
    });
    await page.route("**/*", serve);
    for (const prefix of ["", "en/"]) {
      await checkGroups(page, prefix);
      await navigation(page, prefix);
      await rendering(page, prefix);
      await roborigo(page, prefix);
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
