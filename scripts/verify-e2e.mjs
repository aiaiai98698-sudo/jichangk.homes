import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'docs', '.vitepress', 'dist');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
  '.pf_fragment': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_meta': 'application/octet-stream',
  '.pagefind': 'application/octet-stream'
};

// Ephemeral port static server mimicking real Apache/Cloudflare 404 & MIME rules
const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, decodeURIComponent(urlPath));

  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    try {
      const notFoundHtml = await fs.readFile(path.join(DIST_DIR, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(notFoundHtml);
    } catch {
      res.writeHead(404);
      res.end('404 Not Found');
    }
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const BASE_URL = `http://127.0.0.1:${port}`;
console.log(`E2E ephemeral server listening at ${BASE_URL}`);

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true
});

try {
  const context = await browser.newContext();
  const page = await context.newPage();

  const consoleErrors = [];

  // 1. HTTP checks: sitemap, robots, rss, pagefind MIME, deep route, real 404 & dist-prod robots non-blocking
  const r404 = await page.goto(`${BASE_URL}/non-existent-url-check-404/`, { waitUntil: 'networkidle' });
  assert.equal(r404?.status(), 404, 'Non-existent route must return real HTTP 404');
  assert.ok((r404?.headers()['content-type'] || '').includes('text/html'), '404 must return text/html');
  const h1404 = await page.locator('h1').innerText();
  assert.ok(h1404.includes('404'), '404 page must render H1 client-side');

  // Record console/page errors for all valid pages
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(`${msg.text()} (${msg.location()?.url || ''})`);
  });
  page.on('pageerror', (err) => consoleErrors.push(String(err)));

  const rSitemap = await page.goto(`${BASE_URL}/sitemap.xml`);
  assert.equal(rSitemap?.status(), 200);
  assert.ok((rSitemap?.headers()['content-type'] || '').includes('application/xml'), 'sitemap.xml must return application/xml');
  const sitemapText = await rSitemap?.text();
  assert.ok(sitemapText?.includes('<urlset'), 'Sitemap must return valid XML');

  const rRss = await page.goto(`${BASE_URL}/rss.xml`);
  assert.equal(rRss?.status(), 200);
  assert.ok((rRss?.headers()['content-type'] || '').includes('application/xml'), 'rss.xml must return application/xml');

  const rRobots = await page.goto(`${BASE_URL}/robots.txt`);
  assert.equal(rRobots?.status(), 200);
  assert.ok((rRobots?.headers()['content-type'] || '').includes('text/plain'), 'robots.txt must return text/plain');
  const robotsText = await rRobots?.text();
  assert.ok(
    robotsText?.includes('User-agent: *') &&
      robotsText?.includes('Allow: /') &&
      robotsText?.includes('Sitemap: https://jichangk.homes/sitemap.xml'),
    'Default production dist/robots.txt must Allow / and point to Sitemap'
  );
  assert.ok(!robotsText?.includes('Disallow: /search/'), 'Production robots.txt must not block /search/ from reading meta noindex');

  const rPf = await page.goto(`${BASE_URL}/pagefind/pagefind.js`);
  assert.equal(rPf?.status(), 200);
  assert.ok((rPf?.headers()['content-type'] || '').includes('javascript'), 'pagefind.js must return JavaScript MIME');

  await page.goto(`${BASE_URL}/`);
  const homeRobotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
  assert.match(homeRobotsMeta || '', /index,\s*follow/i, 'Production homepage must emit index, follow');
  await page.goto(`${BASE_URL}/search/`);
  const searchRobotsMeta = await page.locator('meta[name="robots"]').getAttribute('content');
  assert.match(searchRobotsMeta || '', /noindex,\s*nofollow/i, '/search/ must emit noindex, nofollow');

  const rDeep = await page.goto(`${BASE_URL}/brands/guangsuyun/`);
  assert.equal(rDeep?.status(), 200);

  await page.goto(`${BASE_URL}/clients/`, { waitUntil: 'networkidle' });
  const clientsAnchorCount = await page.locator('#一、全部-28-份客户端档案检索-交互筛选与完整收录').count();
  assert.equal(clientsAnchorCount, 1, '/clients/ target anchor heading must resolve to 1 DOM node');

  // 2. 10 Responsive Viewports check on key routes
  const viewports = [320, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920];
  const routesToCheck = ['/', '/compatibility/', '/brands/guangsuyun/', '/compare/', '/evidence/'];
  for (const w of viewports) {
    await page.setViewportSize({ width: w, height: 860 });
    for (const r of routesToCheck) {
      await page.goto(`${BASE_URL}${r}`, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      assert.equal(overflow, false, `Horizontal overflow detected at viewport ${w}px on ${r}`);
    }
  }

  // 3. Desktop Mega Menu hover stability & Sticky TOC check at 1280px + Mobile TOC at 390px
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${BASE_URL}/brands/guangsuyun/`, { waitUntil: 'networkidle' });
  const mobileToc = page.locator('.jk-mobile-toc');
  assert.equal(await mobileToc.isVisible(), true, 'Mobile collapsible TOC must be visible at 390px');
  await mobileToc.locator('summary').click();
  const mobileTocLinks = await mobileToc.locator('.jk-mobile-toc-list li').count();
  assert.ok(mobileTocLinks >= 8, `Mobile TOC must list >= 8 links, got ${mobileTocLinks}`);

  await page.setViewportSize({ width: 1280, height: 860 });
  await page.goto(`${BASE_URL}/brands/guangsuyun/`, { waitUntil: 'networkidle' });
  const tocCount = await page.locator('.jk-toc-scroll .jk-toc-list li').count();
  assert.ok(tocCount >= 8, `Sticky TOC must render >= 8 section links on Guangsuyun, got ${tocCount}`);

  await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
  const navTrigger = page.locator('.jk-nav-item').first();
  await navTrigger.hover();
  const megaLink = navTrigger.locator('.jk-mega-link').first();
  await megaLink.waitFor({ state: 'visible', timeout: 3000 });
  await megaLink.hover();
  assert.equal(await megaLink.isVisible(), true, 'Mega menu must stay open when hovered');

  // 4. K-Bridge Compatibility interactive tests (vendor_supported, conditional, unsupported, unknown)
  await page.goto(`${BASE_URL}/compatibility/`, { waitUntil: 'networkidle' });
  const selects = page.locator('.jk-query-controls select');
  // Test Kuaili monthly -> unsupported
  await selects.nth(0).selectOption('windows');
  await selects.nth(1).selectOption('clash-verge-rev');
  await selects.nth(2).selectOption('kuaili');
  let resultText = await page.locator('.jk-query-result').innerText();
  assert.ok(resultText.includes('明确不支持'), 'Kuaili regular monthly Clash must show 明确不支持');

  // Test Kuaili onetime -> conditional
  await selects.nth(3).selectOption('kuaili-onetime');
  resultText = await page.locator('.jk-query-result').innerText();
  assert.ok(resultText.includes('条件支持'), 'Kuaili onetime Clash must show 条件支持');

  // Test Flycat -> unknown (never unsupported)
  await selects.nth(2).selectOption('flycat');
  resultText = await page.locator('.jk-query-result').innerText();
  assert.ok(resultText.includes('未知（非不支持）'), 'Flycat missing field must show 未知（非不支持）');

  // 5. K-Compare URL Query sync + One-click Preset Import + Calculators & Favorites check
  await page.goto(`${BASE_URL}/compare/?brands=guangsuyun,kuaili`, { waitUntil: 'networkidle' });
  const compareHeaderTxt = await page.locator('.jk-compare-box thead').innerText();
  assert.ok(compareHeaderTxt.includes('光速云') && compareHeaderTxt.includes('快狸'), 'URL ?brands= query must select Guangsuyun and Kuaili');
  await page.locator('.jk-preset-label select').selectOption('guangsuyun-p3'); // 量子版 ¥68/568GB monthly
  const cyclePayVal = await page.locator('.jk-calc-card').nth(1).locator('input').first().inputValue();
  assert.equal(cyclePayVal, '68', 'One-click preset import must populate calculator input');

  await page.goto(`${BASE_URL}/compare/`, { waitUntil: 'networkidle' });
  await page.locator('.jk-fav-btn').first().click();
  const favText = await page.locator('.jk-fav-bar').innerText();
  assert.ok(favText.includes('光速云'), 'Favorite toggle must work');
  const calcOut = await page.locator('.jk-calc-out').first().innerText();
  assert.ok(calcOut.includes('8.25 元 / 月'), 'Yearly equivalent calculator must show 8.25 元/月 for 99');

  // 6. Diagnostics tool test
  await page.goto(`${BASE_URL}/diagnostics/`, { waitUntil: 'networkidle' });
  await page.locator('.jk-diag-controls input').fill('订阅');
  const diagCount = await page.locator('.jk-diag-card').count();
  assert.ok(diagCount >= 1, 'Diagnostics filter must return matching rules');

  // 7. Evidence gallery & lightbox check
  await page.goto(`${BASE_URL}/evidence/`, { waitUntil: 'networkidle' });
  await page.locator('.jk-ev-img-btn').first().click();
  await page.locator('.jk-lightbox').waitFor({ state: 'visible' });
  await page.locator('.jk-lightbox-close').click();

  // 8. Pagefind Search across all 16 required keywords
  const searchTerms = [
    '光速云', 'Roxi', 'Clash', 'Mihomo', 'Shadowrocket', 'Windows',
    'macOS', 'iOS', 'OpenWrt', 'VLESS', 'Clash YAML', '99元年付',
    '147元一次性', 'ChatGPT', '节点超时', '订阅格式不兼容'
  ];
  await page.goto(`${BASE_URL}/search/`, { waitUntil: 'networkidle' });
  const searchSummary = [];
  for (const term of searchTerms) {
    await page.locator('.jk-pf-input').fill(term);
    await page.locator('.jk-pf-form button[type="submit"]').click();
    await page.locator('.jk-pf-item').first().waitFor({ state: 'visible', timeout: 5000 });
    const count = await page.locator('.jk-pf-item').count();
    assert.ok(count >= 1, `Pagefind returned 0 results for required keyword: ${term}`);
    const firstHref = await page.locator('.jk-pf-item a.jk-pf-title').first().getAttribute('href');
    if (term === '光速云') {
      assert.equal(firstHref, '/brands/guangsuyun/', `Expected top hit for 光速云 to be /brands/guangsuyun/, got ${firstHref}`);
    }
    searchSummary.push({ term, count, firstHref });
  }

  // 9. JS-disabled static SSR readability check (V2.0 §05 / V6.0 §12)
  const noJsContext = await browser.newContext({ javaScriptEnabled: false });
  const noJsPage = await noJsContext.newPage();
  for (const r of ['/', '/brands/guangsuyun/', '/compatibility/', '/clients/', '/pricing/ranking/']) {
    await noJsPage.goto(`${BASE_URL}${r}`, { waitUntil: 'domcontentloaded' });
    const ssrH1 = (await noJsPage.locator('main h1').first().innerText()).trim();
    assert.ok(ssrH1.length > 0, `JS-disabled SSR must render non-empty H1 on ${r}`);
    const ssrHan = await noJsPage.evaluate(() => {
      const main = document.querySelector('main');
      const txt = (main?.innerText || '').trim();
      return (txt.match(/\p{Script=Han}/gu) || []).length;
    });
    assert.ok(ssrHan >= 500, `JS-disabled SSR <main> must contain >= 500 Han chars on ${r}, got ${ssrHan}`);
  }
  await noJsContext.close();

  assert.equal(consoleErrors.length, 0, `Console errors detected: ${consoleErrors.join(' | ')}`);
  console.log('E2E Verification PASSED across 10 viewports, JS-disabled SSR, HTTP MIME, interactive tools, lightbox, 404/XML/TXT, and all 16 Pagefind queries:');
  console.table(searchSummary);
} finally {
  await browser.close();
  server.close();
}
