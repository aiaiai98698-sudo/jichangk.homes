import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const DIST_DIR = path.join(ROOT, 'docs', '.vitepress', 'dist');
const OUT_FILE = path.join(ROOT, 'reports', 'lab-performance-report.json');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp'
};

const server = http.createServer(async (req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, decodeURIComponent(urlPath));
  try {
    const stat = await fs.stat(filePath);
    if (stat.isDirectory()) filePath = path.join(filePath, 'index.html');
    const data = await fs.readFile(filePath);
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end('404');
  }
});

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const { port } = server.address();
const BASE_URL = `http://127.0.0.1:${port}`;

const browser = await chromium.launch({ channel: 'chrome', headless: true });

const routes = ['/', '/brands/guangsuyun/', '/compatibility/', '/compare/', '/evidence/'];
const profiles = [
  { name: 'desktop-1440', viewport: { width: 1440, height: 900 } },
  { name: 'mobile-390', viewport: { width: 390, height: 844 } }
];

const results = [];

try {
  for (const prof of profiles) {
    for (const r of routes) {
      const ctx = await browser.newContext({ viewport: prof.viewport });
      const page = await ctx.newPage();

      await page.addInitScript(() => {
        window.__labMetrics = { lcp: 0, cls: 0 };
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            window.__labMetrics.lcp = entry.startTime;
          }
        }).observe({ type: 'largest-contentful-paint', buffered: true });
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) {
              window.__labMetrics.cls += entry.value;
            }
          }
        }).observe({ type: 'layout-shift', buffered: true });
      });

      await page.goto(`${BASE_URL}${r}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(() => {
        const nav = performance.getEntriesByType('navigation')[0];
        const fcpEntry = performance.getEntriesByName('first-contentful-paint')[0];
        const resources = performance.getEntriesByType('resource');
        const jsBytes = resources
          .filter((res) => res.name.endsWith('.js'))
          .reduce((acc, res) => acc + (res.transferSize || res.encodedBodySize || 0), 0);
        const cssBytes = resources
          .filter((res) => res.name.endsWith('.css'))
          .reduce((acc, res) => acc + (res.transferSize || res.encodedBodySize || 0), 0);
        return {
          lcpMs: Math.round(window.__labMetrics?.lcp || 0),
          cls: Number((window.__labMetrics?.cls || 0).toFixed(4)),
          fcpMs: Math.round(fcpEntry ? fcpEntry.startTime : 0),
          domContentLoadedMs: Math.round(nav ? nav.domContentLoadedEventEnd : 0),
          jsCount: resources.filter((res) => res.name.endsWith('.js')).length,
          jsKB: Number((jsBytes / 1024).toFixed(1)),
          cssKB: Number((cssBytes / 1024).toFixed(1))
        };
      });

      results.push({ profile: prof.name, route: r, ...metrics });
      await ctx.close();
    }
  }
} finally {
  await browser.close();
  server.close();
}

const report = {
  measuredAt: '2026-12-11',
  scope: 'local-lab-simulation-only (not real-user CrUX field data)',
  targets: { lcpMaxMs: 2500, clsMax: 0.1 },
  allWithinLabTargets: results.every((x) => x.lcpMs <= 2500 && x.cls <= 0.1),
  results
};

await fs.writeFile(OUT_FILE, JSON.stringify(report, null, 2), 'utf8');
console.table(results);
console.log('Saved lab performance report to reports/lab-performance-report.json');
