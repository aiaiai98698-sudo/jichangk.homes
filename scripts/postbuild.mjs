import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = process.cwd();
const INDEXABLE = process.env.INDEXABLE !== 'false';
const OUT_DIR_REL = process.env.OUT_DIR || '.vitepress/dist';
const OUT_DIR = path.join(ROOT, 'docs', OUT_DIR_REL);
const SITE_ORIGIN = 'https://jichangk.homes';

const escapeXml = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');

const walkHtml = async (dir) => {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'assets' || e.name === 'pagefind') continue;
      files.push(...(await walkHtml(full)));
    } else if (e.name.endsWith('.html')) {
      files.push(full);
    }
  }
  return files;
};

const htmlFiles = await walkHtml(OUT_DIR);
const pages = [];

for (const file of htmlFiles) {
  const rel = path.relative(OUT_DIR, file).replace(/\\/g, '/');
  if (rel === '404.html') continue;
  const route = rel === 'index.html' ? '/' : rel.endsWith('/index.html') ? `/${rel.slice(0, -'index.html'.length)}` : `/${rel}`;
  if (route === '/search/') continue;

  const html = await fs.readFile(file, 'utf8');
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const robotsMatch = html.match(/<meta\s+name="robots"\s+content="([^"]*)"/i);
  const dateModMatch = html.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/);
  const lastmod = dateModMatch ? dateModMatch[1] : '2026-12-10';
  const isPageNoindex = robotsMatch && /noindex/i.test(robotsMatch[1]) && INDEXABLE;

  if (!isPageNoindex) {
    pages.push({
      route,
      url: `${SITE_ORIGIN}${route}`,
      title: titleMatch ? titleMatch[1].trim() : route,
      description: descMatch ? descMatch[1].trim() : '',
      lastmod
    });
  }
}

pages.sort((a, b) => a.route.localeCompare(b.route));

// 1. Write robots.txt (strictly matched to INDEXABLE state)
const robotsTxt = INDEXABLE
  ? `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
  : `User-agent: *\nDisallow: /\n`;

await fs.writeFile(path.join(OUT_DIR, 'robots.txt'), robotsTxt, 'utf8');

// 2. Write sitemap.xml with real per-URL lastmod
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages
  .map(
    (p) => `  <url>
    <loc>${escapeXml(p.url)}</loc>
    <lastmod>${p.lastmod}</lastmod>
  </url>`
  )
  .join('\n')}
</urlset>
`;
await fs.writeFile(path.join(OUT_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

// 3. Write rss.xml
const rssItems = pages.filter((p) => p.route.startsWith('/brands/') || ['/recommend/', '/compatibility/', '/formats/', '/evidence/'].includes(p.route)).slice(0, 40);
const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>机场跨 JichangK</title>
    <link>${SITE_ORIGIN}/</link>
    <description>中文机场推荐与跨平台网络知识门户</description>
    <language>zh-CN</language>
    <atom:link href="${SITE_ORIGIN}/rss.xml" rel="self" type="application/rss+xml" />
${rssItems
  .map(
    (p) => `    <item>
      <title>${escapeXml(p.title)}</title>
      <link>${escapeXml(p.url)}</link>
      <guid>${escapeXml(p.url)}</guid>
      <pubDate>${new Date(`${p.lastmod}T00:00:00Z`).toUTCString()}</pubDate>
      <description>${escapeXml(p.description)}</description>
    </item>`
  )
  .join('\n')}
  </channel>
</rss>
`;
await fs.writeFile(path.join(OUT_DIR, 'rss.xml'), rssXml, 'utf8');

// 4. Generate Pagefind Extended Chinese full-text search index
const pagefindBin = path.join(ROOT, 'node_modules', '.bin', 'pagefind');
execFileSync(pagefindBin, ['--site', OUT_DIR, '--force-language', 'zh-cn'], {
  stdio: 'inherit'
});

console.log(`Postbuild complete [INDEXABLE=${INDEXABLE}] -> ${OUT_DIR_REL}: ${pages.length} sitemap URLs, robots.txt, rss.xml, pagefind index.`);
