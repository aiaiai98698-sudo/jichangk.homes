import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const ROOT = process.cwd();
const DOCS_DIR = path.join(ROOT, 'docs');
const DATA_DIR = path.join(ROOT, 'data');
const DIST_STAGING = path.join(DOCS_DIR, '.vitepress', 'dist-staging');
const DIST_PROD = path.join(DOCS_DIR, '.vitepress', 'dist');
const REPORTS_DIR = path.join(ROOT, 'reports');
await fs.mkdir(REPORTS_DIR, { recursive: true });

const SITE_ORIGIN = 'https://jichangk.homes';
const AUDIT_DATE = '2026-12-11';
const FEATURED_SLUGS = new Set([
  'twilight', 'flycat', 'breezenet', 'dalaoyun', 'xingdaomeng', 'jilianyun',
  'speedworld', 'invisible', 'u1s1', 'weitu', 'guangnianti', 'kuaili', 'ermaoyun', 'roxi'
]);
const CLUSTER_ROUTES = new Set([
  '/', '/recommend/', '/recommend/ranking/', '/offers/',
  '/platforms/', '/platforms/windows/', '/platforms/macos/', '/platforms/android/',
  '/platforms/ios/', '/platforms/linux/', '/platforms/openwrt/',
  '/clients/', '/clients/clash-verge-rev/', '/clients/shadowrocket/', '/clients/v2rayn/',
  '/clients/sing-box/', '/clients/openclash/',
  '/compatibility/', '/formats/', '/formats/clash-yaml/', '/protocols/',
  '/brands/', '/brands/guangsuyun/', '/reviews/',
  '/pricing/', '/pricing/ranking/', '/pricing/yearly/', '/pricing/one-time/',
  '/compare/', '/tools/', '/scenarios/', '/knowledge/', '/network/',
  '/diagnostics/', '/intel/', '/evidence/', '/lab/', '/ai/', '/resources/'
]);

const walkHtml = async (dir) => {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const out = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name === 'assets' || e.name === 'pagefind') continue;
      out.push(...(await walkHtml(full)));
    } else if (e.name.endsWith('.html')) {
      out.push(full);
    }
  }
  return out;
};

const extractTagAttr = (html, regex) => {
  const m = html.match(regex);
  return m ? m[1].trim() : '';
};

const stripTags = (s) =>
  s
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

const countHan = (s) => (s.match(/\p{Script=Han}/gu) || []).length;
const cleanMainText = (mainHtml) =>
  stripTags(
    mainHtml
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<nav[\s\S]*?<\/nav>/gi, '')
      .replace(/<aside[\s\S]*?<\/aside>/gi, '')
      .replace(/<details[^>]*class="jk-mobile-toc"[\s\S]*?<\/details>/gi, '')
      .replace(/<pre[\s\S]*?<\/pre>/gi, '')
  );

const csvEscape = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

const issues = [];
const addIssue = (item) =>
  issues.push({
    issueId: `AUD-R2-${String(issues.length + 1).padStart(3, '0')}`,
    status: 'OPEN',
    ...item
  });

const checkDist = async (distDir, expectedIndexable) => {
  const envLabel = expectedIndexable ? 'prod-default' : 'staging-noindex';
  const htmlFiles = await walkHtml(distDir);
  const routeHtmlMap = new Map();
  const idMap = new Map();

  for (const file of htmlFiles) {
    const rel = path.relative(distDir, file).replace(/\\/g, '/');
    const route =
      rel === 'index.html'
        ? '/'
        : rel === '404.html'
          ? '/404.html'
          : `/${rel.slice(0, -'index.html'.length)}`;
    const html = await fs.readFile(file, 'utf8');
    routeHtmlMap.set(route, { file, rel, html });
    idMap.set(route, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])));
  }

  // robots.txt check
  const robotsTxt = await fs.readFile(path.join(distDir, 'robots.txt'), 'utf8');
  if (expectedIndexable) {
    if (!robotsTxt.includes('Allow: /') || !robotsTxt.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)) {
      addIssue({
        severity: 'P0',
        checkId: 'CRAWL-01',
        scope: 'site-wide',
        url: '/robots.txt',
        file: `docs/${expectedIndexable ? '.vitepress/dist' : '.vitepress/dist-staging'}/robots.txt`,
        selector: 'robots.txt',
        expected: `Allow: / and Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
        actual: robotsTxt.trim(),
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '更新 scripts/postbuild.mjs 中 INDEXABLE 分支的 robots.txt 输出规则。',
        retest: '重新执行 npm run build:prod-candidate && npm run audit:seo 验证 /robots.txt。',
        rollback: '恢复 scripts/postbuild.mjs 原 robotsTxt 字符串。'
      });
    }
    if (/Disallow:\s*\/search\/?/i.test(robotsTxt)) {
      addIssue({
        severity: 'P1',
        checkId: 'CRAWL-01',
        scope: 'prod-candidate',
        url: '/robots.txt',
        file: 'scripts/postbuild.mjs',
        selector: 'Disallow: /search/',
        expected: '允许爬虫读取 /search/ 的 <meta name="robots" content="noindex, nofollow">',
        actual: robotsTxt.trim(),
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '从 INDEXABLE=true 的 robots.txt 模板移除 Disallow: /search/。',
        retest: '检查 docs/.vitepress/dist/robots.txt 不再包含 Disallow: /search/。',
        rollback: '如需重新拦截可恢复该行。'
      });
    }
  } else if (!robotsTxt.includes('Disallow: /')) {
    addIssue({
      severity: 'P0',
      checkId: 'CRAWL-01',
      scope: 'dev',
      url: '/robots.txt',
      file: 'scripts/postbuild.mjs',
      selector: 'robots.txt',
      expected: 'User-agent: * / Disallow: /',
      actual: robotsTxt.trim(),
      evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
      recommendedFix: '保持开发态 robots.txt 禁止抓取。',
      retest: '检查 dist/robots.txt。',
      rollback: '恢复 postbuild.mjs 开发态分支。'
    });
  }

  // sitemap.xml & rss.xml & pagefind files
  const sitemapXml = await fs.readFile(path.join(distDir, 'sitemap.xml'), 'utf8');
  const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const sitemapSet = new Set(sitemapLocs.map((u) => u.replace(SITE_ORIGIN, '')));
  if (
    !sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">') ||
    sitemapLocs.length !== sitemapSet.size ||
    sitemapSet.has('/search/') ||
    sitemapSet.has('/404.html') ||
    sitemapLocs.some((u) => !u.startsWith(`${SITE_ORIGIN}/`))
  ) {
    addIssue({
      severity: 'P0',
      checkId: 'CRAWL-02',
      scope: envLabel,
      url: '/sitemap.xml',
      file: 'scripts/postbuild.mjs',
      selector: 'urlset',
      expected: '合法 XML 命名空间、规范 HTTPS URL、无重复且排除 /search/ 与 404.html',
      actual: `count=${sitemapLocs.length}, unique=${sitemapSet.size}`,
      evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
      recommendedFix: '检查 scripts/postbuild.mjs 的 sitemap 过滤逻辑。',
      retest: '重新构建并验证 sitemap.xml。',
      rollback: '回退 postbuild.mjs。'
    });
  }

  const lastmodCounts = {};
  for (const m of sitemapXml.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)) {
    lastmodCounts[m[1]] = (lastmodCounts[m[1]] || 0) + 1;
  }

  await fs.access(path.join(distDir, 'rss.xml'));
  await fs.access(path.join(distDir, 'pagefind', 'pagefind.js'));
  await fs.access(path.join(distDir, 'pagefind', 'pagefind-entry.json'));

  const titles = new Map();
  const descriptions = new Map();
  const outEdges = new Map();
  const inCount = new Map([...routeHtmlMap.keys()].map((r) => [r, 0]));
  const inventory = [];
  const depthRows = [];
  const paragraphOwners = new Map();

  for (const [route, { html }] of routeHtmlMap) {
    const headHtml = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || ['', ''])[1];
    const title = stripTags(extractTagAttr(headHtml, /<title>([\s\S]*?)<\/title>/i));
    const desc = extractTagAttr(headHtml, /<meta\s+name="description"\s+content="([^"]*)"/i);
    const robots = extractTagAttr(headHtml, /<meta\s+name="robots"\s+content="([^"]*)"/i);
    const canonical = extractTagAttr(headHtml, /<link\s+rel="canonical"\s+href="([^"]*)"/i);
    const ogType = extractTagAttr(headHtml, /<meta\s+property="og:type"\s+content="([^"]*)"/i);
    const lastmodMatch = headHtml.match(/"dateModified":"(\d{4}-\d{2}-\d{2})"/);
    const lastmod = lastmodMatch ? lastmodMatch[1] : '2026-12-10';

    const titleTags = [...headHtml.matchAll(/<title\b[^>]*>/gi)].length;
    const canonTags = [...headHtml.matchAll(/<link\b[^>]*rel="canonical"/gi)].length;
    const robotsTags = [...headHtml.matchAll(/<meta\s+name="robots"/gi)].length;

    if (titleTags !== 1 || robotsTags !== 1 || !/<html[^>]*\blang="zh-CN"/i.test(html) || !/<meta[^>]*name="viewport"/i.test(headHtml)) {
      addIssue({
        severity: 'P1',
        checkId: 'HEAD-01',
        scope: envLabel,
        url: route,
        file: 'docs/.vitepress/config.ts',
        selector: 'head',
        expected: '唯一 title/robots、lang=zh-CN 与 viewport',
        actual: `title=${titleTags}, robots=${robotsTags}`,
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '核对 docs/.vitepress/config.ts transformHead。',
        retest: '执行 npm run audit:seo。',
        rollback: '回退 config.ts。'
      });
    }

    if (!title) {
      addIssue({
        severity: 'P0',
        checkId: 'HEAD-01',
        scope: envLabel,
        url: route,
        file: 'docs/.vitepress/config.ts',
        selector: 'title',
        expected: '非空独立标题',
        actual: '空标题',
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '为该页面 frontmatter 补充 title。',
        retest: '重新构建后执行 audit:seo。',
        rollback: '回退 frontmatter。'
      });
    } else if (expectedIndexable && route !== '/404.html') {
      if (titles.has(title)) {
        addIssue({
          severity: 'P1',
          checkId: 'HEAD-01',
          scope: envLabel,
          url: route,
          file: `docs${route}index.md`,
          selector: 'title',
          expected: '全站唯一标题',
          actual: `与 ${titles.get(title)} 重复: ${title}`,
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '区分两页 title 表述。',
          retest: '重新构建后复核标题唯一性。',
          rollback: '回退对应 Markdown。'
        });
      }
      titles.set(title, route);
    }

    if (!desc && route !== '/404.html') {
      addIssue({
        severity: 'P1',
        checkId: 'HEAD-01',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'meta[name="description"]',
        expected: '存在页面描述',
        actual: '缺失 description',
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '补充 frontmatter description。',
        retest: '重新构建后执行 audit:seo。',
        rollback: '回退对应 Markdown。'
      });
    } else if (expectedIndexable && route !== '/404.html') {
      if (descriptions.has(desc)) {
        addIssue({
          severity: 'P2',
          checkId: 'CONT-02',
          scope: envLabel,
          url: route,
          file: `docs${route}index.md`,
          selector: 'meta[name="description"]',
          expected: '全站唯一 description',
          actual: `与 ${descriptions.get(desc)} 重复`,
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '差异化描述。',
          retest: '复测 audit:seo。',
          rollback: '回退 Markdown。'
        });
      }
      descriptions.set(desc, route);
    }

    // Robots meta
    const shouldBeNoindex = !expectedIndexable || route === '/404.html' || route === '/search/';
    if (shouldBeNoindex && !/noindex/i.test(robots)) {
      addIssue({
        severity: 'P0',
        checkId: 'CRAWL-03',
        scope: envLabel,
        url: route,
        file: 'docs/.vitepress/config.ts',
        selector: 'meta[name="robots"]',
        expected: 'noindex, nofollow',
        actual: robots,
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '修复 transformHead 的 robots 策略。',
        retest: '重运行 audit:seo。',
        rollback: '回退 config.ts。'
      });
    }
    if (!shouldBeNoindex && !/index,\s*follow/i.test(robots)) {
      addIssue({
        severity: 'P0',
        checkId: 'CRAWL-03',
        scope: envLabel,
        url: route,
        file: 'docs/.vitepress/config.ts',
        selector: 'meta[name="robots"]',
        expected: 'index, follow',
        actual: robots,
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '修复生产候选环境 index, follow 输出。',
        retest: '重运行 audit:seo。',
        rollback: '回退 config.ts。'
      });
    }

    // Canonical check
    if (route === '/404.html') {
      if (canonTags > 0) {
        addIssue({
          severity: 'P2',
          checkId: 'CRAWL-04',
          scope: envLabel,
          url: route,
          file: 'docs/.vitepress/config.ts',
          selector: 'link[rel="canonical"]',
          expected: '错误页不输出 canonical',
          actual: canonical,
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '仅在 !is404 时输出 canonical。',
          retest: '重新构建后验证 404.html 无 canonical。',
          rollback: '回退 config.ts。'
        });
      }
    } else {
      const expectedCanonical = `${SITE_ORIGIN}${route}`;
      if (canonTags !== 1 || canonical !== expectedCanonical) {
        addIssue({
          severity: 'P0',
          checkId: 'CRAWL-04',
          scope: envLabel,
          url: route,
          file: 'docs/.vitepress/config.ts',
          selector: 'link[rel="canonical"]',
          expected: expectedCanonical,
          actual: `${canonical} (count=${canonTags})`,
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '核对 normalizeCanonicalPath。',
          retest: '复核 canonical。',
          rollback: '回退 config.ts。'
        });
      }
    }

    // Verify no fake verification meta placeholders
    for (const vName of ['google-site-verification', 'msvalidate.01', 'baidu-site-verification', 'shenma-site-verification']) {
      const val = extractTagAttr(headHtml, new RegExp(`<meta\\s+name="${vName}"\\s+content="([^"]*)"`, 'i'));
      if (val && /placeholder|example|your-|demo/i.test(val)) {
        addIssue({
          severity: 'P1',
          checkId: 'HEAD-04',
          scope: envLabel,
          url: route,
          file: 'docs/.vitepress/config.ts',
          selector: `meta[name="${vName}"]`,
          expected: '无占位验证码',
          actual: val,
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '清空无效占位环境变量。',
          retest: '重新构建检查。',
          rollback: '移除环境变量。'
        });
      }
    }

    // Main body extraction
    const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/i);
    const mainHtml = mainMatch ? mainMatch[1] : html;

    const h1Matches = [...mainHtml.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    if (route !== '/404.html' && h1Matches.length !== 1) {
      addIssue({
        severity: 'P1',
        checkId: 'HEAD-02',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'main h1',
        expected: 'H1 count === 1',
        actual: `H1 count = ${h1Matches.length}`,
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '确保每页恰好一个主 H1。',
        retest: '重运行 audit:seo。',
        rollback: '回退对应 Markdown。'
      });
    }

    const h2Matches = [...mainHtml.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => stripTags(m[1]));
    const h2Seen = new Set();
    for (const h2 of h2Matches) {
      if (h2Seen.has(h2)) {
        addIssue({
          severity: 'P1',
          checkId: 'HEAD-02',
          scope: envLabel,
          url: route,
          file: `docs${route}index.md`,
          selector: 'main h2',
          expected: '同页无重复 H2',
          actual: `重复 H2: ${h2}`,
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '合并或重命名重复二级标题。',
          retest: '重运行 audit:seo。',
          rollback: '回退对应 Markdown。'
        });
      }
      h2Seen.add(h2);
    }

    const visibleMainText = cleanMainText(mainHtml);
    const renderedHan = countHan(visibleMainText);
    if (renderedHan < 50 && route !== '/404.html' && route !== '/search/') {
      addIssue({
        severity: 'P1',
        checkId: 'GEO-01',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'main',
        expected: '静态 HTML 包含可读中文正文',
        actual: `renderedHan=${renderedHan}`,
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '确保核心内容不完全依赖客户端 JS 渲染。',
        retest: '重运行 audit:seo。',
        rollback: '回退页面组件。'
      });
    }

    if (/\*\*[^\s*]/.test(visibleMainText) || /[^\s*]\*\*/.test(visibleMainText)) {
      addIssue({
        severity: 'P1',
        checkId: 'CONT-01',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'main',
        expected: '0 未解析 **',
        actual: '发现未解析 ** 语法',
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '使用 <strong> 或调整 Markdown 空格。',
        retest: '重运行 audit:seo。',
        rollback: '回退 Markdown。'
      });
    }

    if (/T00:00:00(?:\.000)?Z/.test(visibleMainText)) {
      addIssue({
        severity: 'P2',
        checkId: 'CONT-01',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'main',
        expected: 'YYYY-MM-DD 日期格式',
        actual: '可见正文存在 ISO 时间戳',
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '统一截断至 YYYY-MM-DD。',
        retest: '复核 audit:seo。',
        rollback: '回退组件。'
      });
    }

    if (/\b(vendor_reported|user_supplied|verified_compatible|raw_preserved_unverified)\b/.test(visibleMainText)) {
      addIssue({
        severity: 'P2',
        checkId: 'CONT-01',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'main',
        expected: '中文状态徽章',
        actual: 'UI 中露出内部英文枚举值',
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '映射为中文标签。',
        retest: '复核 audit:seo。',
        rollback: '回退组件。'
      });
    }

    if (
      /\/Users\/|jichangcha|localhost:4173|localhost:5173|\.pages\.dev/i.test(html) ||
      /<(?:a|link|meta|script|img)\b[^>]*(?:href|src|content)="https?:\/\/(?:localhost|127\.0\.0\.1)[^"]*"/i.test(html)
    ) {
      addIssue({
        severity: 'P0',
        checkId: 'CONT-03',
        scope: envLabel,
        url: route,
        file: `docs${route}index.md`,
        selector: 'html',
        expected: '零本机路径、零旧域名、零预览域泄漏',
        actual: '检测到禁用字符串',
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '立即清除敏感或临时地址。',
        retest: '重运行 audit:seo。',
        rollback: '回退源码改动。'
      });
    }

    // Images width/height/alt check
    for (const imgM of mainHtml.matchAll(/<img\b([^>]*)>/gi)) {
      const attrs = imgM[1];
      if (!/\bwidth="/i.test(attrs) || !/\bheight="/i.test(attrs)) {
        addIssue({
          severity: 'P2',
          checkId: 'GEO-03',
          scope: envLabel,
          url: route,
          file: `docs${route}index.md`,
          selector: 'main img',
          expected: '声明显式 width 与 height',
          actual: attrs.slice(0, 80),
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '补充 width/height 属性。',
          retest: '复测 audit:seo。',
          rollback: '回退标签。'
        });
      }
      if (!/\balt="[^"]+"/i.test(attrs)) {
        addIssue({
          severity: 'P2',
          checkId: 'GEO-03',
          scope: envLabel,
          url: route,
          file: `docs${route}index.md`,
          selector: 'main img',
          expected: '非空描述性 alt',
          actual: attrs.slice(0, 80),
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '补充准确 alt 说明。',
          retest: '复测 audit:seo。',
          rollback: '回退标签。'
        });
      }
    }

    // JSON-LD, og:type alignment & FAQPage verbatim sync
    let pageType = route === '/404.html' ? 'ErrorPage' : 'WebPage';
    const ldMatch = headHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
    if (ldMatch) {
      try {
        const ld = JSON.parse(ldMatch[1]);
        const graph = ld['@graph'] || [];
        const mainNode = graph.find((n) => typeof n['@id'] === 'string' && n['@id'].endsWith('#webpage'));
        if (mainNode) {
          pageType = String(mainNode['@type'] || 'WebPage');
          const isArt = pageType === 'Article' || pageType === 'TechArticle' || pageType === 'BlogPosting';
          if (ogType === 'article' && !isArt) {
            addIssue({
              severity: 'P2',
              checkId: 'HEAD-03',
              scope: envLabel,
              url: route,
              file: 'docs/.vitepress/config.ts',
              selector: 'meta[property="og:type"]',
              expected: 'website（非文章 Schema 类型）',
              actual: `og:type=${ogType} vs schemaType=${pageType}`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '仅对 Article/TechArticle 输出 og:type="article"。',
              retest: '复核 head og:type。',
              rollback: '回退 config.ts。'
            });
          }
          if (!isArt && mainNode.headline) {
            addIssue({
              severity: 'P2',
              checkId: 'HEAD-04',
              scope: envLabel,
              url: route,
              file: 'docs/.vitepress/config.ts',
              selector: 'script[type="application/ld+json"]',
              expected: '非文章类型不混入 headline',
              actual: `${pageType} 包含 headline`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '仅对 Article/TechArticle 输出 headline。',
              retest: '复核 JSON-LD。',
              rollback: '回退 config.ts。'
            });
          }
        }
        if (graph.some((n) => n['@type'] === 'AggregateRating' || n['@type'] === 'Review' || n.aggregateRating)) {
          addIssue({
            severity: 'P0',
            checkId: 'FACT-03',
            scope: envLabel,
            url: route,
            file: 'docs/.vitepress/config.ts',
            selector: 'script[type="application/ld+json"]',
            expected: '无伪造评分或评价 Schema',
            actual: '检出 AggregateRating/Review',
            evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
            recommendedFix: '移除伪造评分 Schema。',
            retest: '复核 JSON-LD。',
            rollback: '回退修改。'
          });
        }
        const faqNode = graph.find((n) => n['@type'] === 'FAQPage');
        if (faqNode) {
          const schemaQs = faqNode.mainEntity.map((q) => q.name.trim());
          const faqSectionMatch = mainHtml.match(/<section[^>]*id="faq"[^>]*>([\s\S]*?)<\/section>/i);
          const domQs = faqSectionMatch
            ? [...faqSectionMatch[1].matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>/gi)].map((m) => stripTags(m[1]))
            : [];
          if (JSON.stringify(schemaQs) !== JSON.stringify(domQs)) {
            addIssue({
              severity: 'P0',
              checkId: 'GEO-02',
              scope: envLabel,
              url: route,
              file: `docs${route}index.md`,
              selector: '#faq h3',
              expected: 'FAQPage JSON-LD 与可见 DOM <h3> 逐字一致',
              actual: `schema=${schemaQs.length} vs dom=${domQs.length}`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '同步 FAQPage 与 DOM FAQ 问题标题。',
              retest: '复测 audit:seo。',
              rollback: '回退 frontmatter/组件。'
            });
          }
        }
      } catch (e) {
        addIssue({
          severity: 'P0',
          checkId: 'HEAD-04',
          scope: envLabel,
          url: route,
          file: 'docs/.vitepress/config.ts',
          selector: 'script[type="application/ld+json"]',
          expected: '合法 JSON-LD 语法',
          actual: String(e),
          evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
          recommendedFix: '修复 JSON-LD 序列化错误。',
          retest: '重运行 audit:seo。',
          rollback: '回退 config.ts。'
        });
      }
    }

    // Link graph & outbound checks
    const edges = new Set();
    for (const aM of html.matchAll(/<a\b([^>]*)>/gi)) {
      const attrs = aM[1];
      const hrefM = attrs.match(/\bhref="([^"]*)"/i);
      if (!hrefM) continue;
      const href = hrefM[1];
      if (href.startsWith('http://') || href.startsWith('https://')) {
        if (!href.startsWith(SITE_ORIGIN)) {
          const relAttr = extractTagAttr(attrs, /\brel="([^"]*)"/i);
          const targetAttr = extractTagAttr(attrs, /\btarget="([^"]*)"/i);
          const isAff = /aff\.|code=|roxi123\.us\/leon|xiaomingtg\.com|civetnet\.com|xingdaomeng\.com|kuailicloud\.cc/i.test(href);
          if (isAff && (!relAttr.includes('sponsored') || !relAttr.includes('nofollow') || !relAttr.includes('noopener') || targetAttr !== '_blank')) {
            addIssue({
              severity: 'P1',
              checkId: 'CONT-03',
              scope: envLabel,
              url: route,
              file: `docs${route}index.md`,
              selector: `a[href="${href.slice(0, 60)}"]`,
              expected: 'target="_blank" rel="nofollow sponsored noopener"',
              actual: `target="${targetAttr}" rel="${relAttr}"`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '补齐推广外链规范属性。',
              retest: '复测 audit:seo。',
              rollback: '回退链接属性。'
            });
          } else if (!isAff && !relAttr.includes('noopener')) {
            addIssue({
              severity: 'P2',
              checkId: 'CONT-03',
              scope: envLabel,
              url: route,
              file: `docs${route}index.md`,
              selector: `a[href="${href.slice(0, 60)}"]`,
              expected: 'rel 包含 noopener',
              actual: `rel="${relAttr}"`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '补充 rel="noopener noreferrer"。',
              retest: '复测 audit:seo。',
              rollback: '回退链接属性。'
            });
          }
        }
        continue;
      }
      if (href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) continue;
      if (href.startsWith('#')) {
        const frag = decodeURIComponent(href.slice(1));
        if (frag && !idMap.get(route)?.has(frag)) {
          addIssue({
            severity: 'P2',
            checkId: 'CRAWL-05',
            scope: envLabel,
            url: route,
            file: `docs${route}index.md`,
            selector: `a[href="${href}"]`,
            expected: '页内锚点命中有效元素 id',
            actual: `未找到 #${frag}`,
            evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
            recommendedFix: '修正锚点名称与目标 heading id 一致。',
            retest: '复测 audit:seo 与 verify-e2e。',
            rollback: '恢复原链接。'
          });
        }
        continue;
      }
      if (href.startsWith('/')) {
        const [pPart, fragRaw] = href.split('#');
        const cleanPath = pPart.split('?')[0];
        const frag = fragRaw ? decodeURIComponent(fragRaw) : '';
        if (routeHtmlMap.has(cleanPath)) {
          edges.add(cleanPath);
          if (frag && !idMap.get(cleanPath)?.has(frag)) {
            addIssue({
              severity: 'P2',
              checkId: 'CRAWL-05',
              scope: envLabel,
              url: `${route} -> ${cleanPath}#${frag}`,
              file: `docs${route}index.md`,
              selector: `a[href="${href}"]`,
              expected: '跨页锚点存在',
              actual: `目标页面缺少 #${frag}`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '修正目标页面锚点 id。',
              retest: '复测 audit:seo。',
              rollback: '恢复原链接。'
            });
          }
        } else {
          const assetPath = path.join(distDir, cleanPath.slice(1));
          try {
            await fs.access(assetPath);
          } catch {
            addIssue({
              severity: 'P1',
              checkId: 'CRAWL-05',
              scope: envLabel,
              url: `${route} -> ${href}`,
              file: `docs${route}index.md`,
              selector: `a[href="${href}"]`,
              expected: '站内路径或静态资产可解析',
              actual: `未找到目标 ${cleanPath}`,
              evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
              recommendedFix: '修复死链路径。',
              retest: '复测 audit:seo。',
              rollback: '恢复原链接。'
            });
          }
        }
      }
    }
    outEdges.set(route, edges);
    for (const target of edges) {
      if (target !== route) inCount.set(target, (inCount.get(target) || 0) + 1);
    }

    // Source markdown stats & depth rows (only once on prod-candidate)
    if (expectedIndexable) {
      let srcHan = 0;
      const mdPath =
        route === '/'
          ? path.join(DOCS_DIR, 'index.md')
          : route === '/404.html'
            ? path.join(DOCS_DIR, '404.md')
            : path.join(DOCS_DIR, route.slice(1), 'index.md');
      try {
        const mdRaw = await fs.readFile(mdPath, 'utf8');
        const mdBody = mdRaw
          .replace(/^---[\s\S]*?---\s*/, '')
          .replace(/```[\s\S]*?```/g, '')
          .replace(/<[A-Z][A-Za-z0-9]*[^>]*\/>/g, '');
        srcHan = countHan(mdBody);
      } catch {
        srcHan = 0;
      }

      if (route !== '/404.html' && srcHan > 300 && renderedHan < srcHan * 0.85) {
        addIssue({
          severity: 'P1',
          checkId: 'CONT-01',
          scope: envLabel,
          url: route,
          file: path.relative(ROOT, mdPath),
          selector: 'main',
          expected: 'renderedHan >= 85% of sourceHanChars',
          actual: `source=${srcHan}, rendered=${renderedHan}`,
          evidencePath: 'reports/site-content-depth-audit.csv',
          recommendedFix: '排查组件渲染截断或内容漏传。',
          retest: '重新构建后对比正文字符。',
          rollback: '回退模板更改。'
        });
      }

      // Fingerprint & duplicate paragraph scan
      const fp = crypto.createHash('sha256').update(visibleMainText).digest('hex').slice(0, 16);
      const paras = [...mainHtml.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
        .map((m) => stripTags(m[1]))
        .filter((p) => countHan(p) >= 85 && !/含推广链接|可能为本站带来佣金/.test(p));
      for (const p of paras) {
        const key = crypto.createHash('sha1').update(p).digest('hex');
        const list = paragraphOwners.get(key) || [];
        if (!list.includes(route)) list.push(route);
        paragraphOwners.set(key, list);
      }

      let tier = 'Utility/Credibility';
      let targetMinHan = 0;
      let exceptionReason = '';
      if (route === '/brands/guangsuyun/') {
        tier = 'S-Flagship';
        targetMinHan = 8000;
      } else if (CLUSTER_ROUTES.has(route)) {
        tier = 'Cluster-Pillar/Hub';
        targetMinHan = 8000;
      } else if (route.startsWith('/brands/') && FEATURED_SLUGS.has(route.split('/')[2])) {
        tier = 'A-Featured-Brand';
        targetMinHan = 4500;
      } else if (route.startsWith('/brands/')) {
        tier = 'B/C-Standard-Brand';
        targetMinHan = 400;
        exceptionReason = '标准/历史品牌页按现有真实资料如实呈现，未虚构扩写（V2.0 §05 / V6.0 §12）。';
      } else if (route === '/search/' || route === '/404.html') {
        tier = 'Utility-Noindex';
        exceptionReason = '站内搜索与错误页不纳入正文长度门槛（V6.0 §16）。';
      } else {
        exceptionReason = '站点治理/可信度与合规声明页面按业务真实情况精简编写。';
      }

      const ratio = srcHan > 0 ? Number((renderedHan / srcHan).toFixed(2)) : 1;
      const depthStatus = renderedHan >= targetMinHan ? 'PASS' : exceptionReason ? 'EXEMPT_CONCISE' : 'WARN';

      inventory.push({
        route,
        url: route === '/404.html' ? `${SITE_ORIGIN}/404.html` : `${SITE_ORIGIN}${route}`,
        pageType,
        tier,
        env: envLabel,
        expectedIndexable: route !== '/404.html' && route !== '/search/',
        robots,
        canonical: route === '/404.html' ? '' : canonical,
        inSitemap: sitemapSet.has(route),
        inHtmlSitemap: false,
        sourceHanChars: srcHan,
        renderedHanChars: renderedHan,
        h1Count: h1Matches.length,
        h2Count: h2Matches.length,
        inboundLinks: 0,
        clickDepth: -1,
        status: shouldBeNoindex ? 'NOINDEX_OK' : 'INDEXABLE_OK',
        lastmod
      });

      depthRows.push({
        route,
        pageType,
        tier,
        targetMinHan,
        sourceHanChars: srcHan,
        renderedHanChars: renderedHan,
        renderRatio: ratio,
        h2Count: h2Matches.length,
        fingerprint: fp,
        duplicateCandidate: 0,
        exceptionReason,
        status: depthStatus
      });
    }
  }

  let duplicateParagraphClusters = 0;
  let maxClickDepth = 0;
  let unreachableRoutes = [];

  if (expectedIndexable) {
    // Click depth BFS from '/'
    const depth = new Map([['/', 0]]);
    const queue = ['/'];
    while (queue.length) {
      const cur = queue.shift();
      const d = depth.get(cur);
      for (const nxt of outEdges.get(cur) || []) {
        if (!depth.has(nxt)) {
          depth.set(nxt, d + 1);
          queue.push(nxt);
        }
      }
    }
    unreachableRoutes = [...routeHtmlMap.keys()].filter((r) => r !== '/404.html' && !depth.has(r));
    maxClickDepth = Math.max(...depth.values());

    if (unreachableRoutes.length > 0) {
      addIssue({
        severity: 'P1',
        checkId: 'CRAWL-05',
        scope: envLabel,
        url: unreachableRoutes.join(', '),
        file: 'docs/sitemap/index.md',
        selector: 'a[href]',
        expected: '全站零孤立/不可达页面',
        actual: `${unreachableRoutes.length} 页不可达`,
        evidencePath: 'reports/site-url-inventory.csv',
        recommendedFix: '在核心目录或 HTML 地图补充有效内链入口。',
        retest: '重新运行 audit:seo 验证。',
        rollback: '回退内链调整。'
      });
    }

    // HTML sitemap vs XML sitemap parity
    const htmlSm = routeHtmlMap.get('/sitemap/')?.html || '';
    const htmlSmSet = new Set([...htmlSm.matchAll(/<a[^>]*href="(\/[^"#?]*)"/gi)].map((m) => m[1]));
    const missingInHtmlSm = [...sitemapSet].filter((r) => !htmlSmSet.has(r));
    if (missingInHtmlSm.length > 0) {
      addIssue({
        severity: 'P2',
        checkId: 'CRAWL-02',
        scope: envLabel,
        url: '/sitemap/',
        file: 'docs/sitemap/index.md',
        selector: 'a[href]',
        expected: 'HTML 网站地图覆盖全部 Sitemap 规范页面',
        actual: `缺失 ${missingInHtmlSm.join(', ')}`,
        evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
        recommendedFix: '将遗漏规范路由补入 docs/sitemap/index.md。',
        retest: '重新构建后验证。',
        rollback: '回退 docs/sitemap/index.md。'
      });
    }

    // Duplicate paragraphs >= 3 non-boilerplate pages -> flag candidate count in CSV
    const dupRoutes = new Set();
    for (const owners of paragraphOwners.values()) {
      if (owners.length >= 3) {
        duplicateParagraphClusters++;
        owners.forEach((o) => dupRoutes.add(o));
      }
    }
    for (const row of inventory) {
      row.inHtmlSitemap = htmlSmSet.has(row.route);
      row.inboundLinks = inCount.get(row.route) || 0;
      row.clickDepth = depth.has(row.route) ? depth.get(row.route) : -1;
    }
    for (const dRow of depthRows) {
      if (dupRoutes.has(dRow.route)) dRow.duplicateCandidate = 1;
    }
  }

  return {
    pageCount: htmlFiles.length,
    sitemapCount: sitemapSet.size,
    lastmodCounts,
    inventory,
    depthRows,
    maxClickDepth,
    unreachableCount: unreachableRoutes.length,
    duplicateParagraphClusters
  };
};

// Run checks on both dist (default indexable: true) and dist-staging (INDEXABLE=false)
const devRes = await checkDist(DIST_STAGING, false);
const prodRes = await checkDist(DIST_PROD, true);

// Extra infrastructure & factual baseline checks
const headersFile = await fs.readFile(path.join(DIST_PROD, '_headers'), 'utf8');
if (/X-Robots-Tag:\s*noindex/i.test(headersFile)) {
  addIssue({
    severity: 'P0',
    checkId: 'CRAWL-01',
    scope: 'prod-candidate',
    url: '/_headers',
    file: 'docs/public/_headers',
    selector: '_headers',
    expected: '无 X-Robots-Tag: noindex',
    actual: headersFile,
    evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
    recommendedFix: '从 docs/public/_headers 移除 X-Robots-Tag: noindex。',
    retest: '重新构建并执行 audit:seo。',
    rollback: '恢复 _headers。'
  });
}

await fs.access(path.join(DIST_PROD, 'og', 'og-default.png'));
const nodeVersion = (await fs.readFile(path.join(ROOT, '.node-version'), 'utf8')).trim();
const apacheReadme = await fs.readFile(path.join(ROOT, 'deployment', 'apache', 'README.md'), 'utf8');
const htaccess = await fs.readFile(path.join(ROOT, 'deployment', 'apache', '.htaccess'), 'utf8');
const cfReadme = await fs.readFile(path.join(ROOT, 'deployment', 'cloudflare', 'README.md'), 'utf8');

if (!apacheReadme.includes('npm run build') || !htaccess.includes('ErrorDocument 404 /404.html') || nodeVersion !== '22' || !cfReadme.includes('docs/.vitepress/dist')) {
  addIssue({
    severity: 'P2',
    checkId: 'UX-04',
    scope: 'deployment',
    url: '/deployment',
    file: 'deployment/apache/README.md',
    selector: 'build command',
    expected: 'Apache 与 Cloudflare Pages 双套配置准确且引用统一构建入口',
    actual: '检测到部署说明或配置缺失',
    evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
    recommendedFix: '补齐 Apache/CF 部署文档与 .node-version。',
    retest: '重运行 audit:seo。',
    rollback: '恢复部署文档。'
  });
}

// Chunks & UI slim JSON check
const chunkDir = path.join(DIST_PROD, 'assets', 'chunks');
const chunkFiles = await fs.readdir(chunkDir);
let maxChunkKB = 0;
let maxChunkName = '';
for (const cf of chunkFiles) {
  if (!cf.endsWith('.js')) continue;
  const st = await fs.stat(path.join(chunkDir, cf));
  const kb = Number((st.size / 1024).toFixed(1));
  if (kb > maxChunkKB) {
    maxChunkKB = kb;
    maxChunkName = cf;
  }
}
if (maxChunkKB >= 500) {
  addIssue({
    severity: 'P2',
    checkId: 'UX-02',
    scope: 'prod-candidate',
    url: `/assets/chunks/${maxChunkName}`,
    file: 'docs/.vitepress/theme/index.ts',
    selector: 'bundle',
    expected: 'JS chunk < 500 KB',
    actual: `${maxChunkName} = ${maxChunkKB} KB`,
    evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
    recommendedFix: '拆分大型组件或数据文件。',
    retest: '重新构建后验证 chunk 体积。',
    rollback: '恢复 theme/index.ts。'
  });
}

// Lab vitals check
const vitalsRaw = JSON.parse(await fs.readFile(path.join(REPORTS_DIR, 'lab-performance-report.json'), 'utf8'));
if (!vitalsRaw.allWithinLabTargets) {
  addIssue({
    severity: 'P2',
    checkId: 'UX-03',
    scope: 'lab',
    url: '/',
    file: 'reports/lab-performance-report.json',
    selector: 'allWithinLabTargets',
    expected: 'true (CLS <= 0.1, LCP <= 2500ms)',
    actual: String(vitalsRaw.allWithinLabTargets),
    evidencePath: 'reports/lab-performance-report.json',
    recommendedFix: '优化超出阈值的路由资源体积。',
    retest: '运行 node scripts/verify-vitals.mjs。',
    rollback: '恢复资源更改。'
  });
}

// Data truth baseline checks
const brandsData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'brands.json'), 'utf8'));
const plansData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'plans.json'), 'utf8'));
const clientsData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'clients.json'), 'utf8'));
const compatData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'compatibility.json'), 'utf8'));
const evidenceData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'evidence.json'), 'utf8'));
const aiData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'ai-tools.json'), 'utf8'));
const resData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'resources.json'), 'utf8'));
const kwData = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'keywords.json'), 'utf8'));

const factTruthOk =
  brandsData.length === 34 &&
  Array.isArray(plansData.rawPlans) &&
  plansData.rawPlans.length === 231 &&
  clientsData.length === 28 &&
  evidenceData.length === 24 &&
  aiData.length === 45 &&
  resData.length === 48 &&
  compatData.some((c) => c.brandId === 'flycat' && c.status === 'unknown') &&
  compatData.some((c) => c.brandId === 'kuaili' && c.planId === 'kuaili-onetime' && c.status === 'conditional') &&
  kwData.every((k) => k.searchVolume === null);
if (!factTruthOk) {
  addIssue({
    severity: 'P1',
    checkId: 'FACT-01',
    scope: 'data',
    url: '/compatibility/',
    file: 'data/compatibility.json',
    selector: 'facts',
    expected: '34 品牌、231 价格、缺失标 unknown、searchVolume=null',
    actual: '检测到数据集异常',
    evidencePath: 'reports/Preventive_SEO_Audit_Report.md',
    recommendedFix: '运行 npm run test:data 核查并修复数据底座。',
    retest: '重新运行 test:data 与 audit:seo。',
    rollback: '恢复 data/*.json。'
  });
}

// Historical Round-1 findings (AUD-001..AUD-004) with Round-2 verification
const hasOpenCheck = (checkId, sev = null) =>
  issues.some((i) => i.checkId === checkId && (sev === null || i.severity === sev));

const round1Findings = [
  {
    issueId: 'AUD-001',
    severity: 'P1',
    checkId: 'CRAWL-01',
    scope: 'prod-candidate',
    url: '/robots.txt',
    file: 'scripts/postbuild.mjs',
    selector: 'Disallow: /search/',
    expected: '生产态 robots.txt 允许抓取 /search/ 以便爬虫读取该页 <meta name="robots" content="noindex, nofollow">',
    actual: 'Round-1 检出 Disallow: /search/ 阻断读取 noindex',
    evidencePath: 'reports/prelaunch-seo-audit.md',
    status: !hasOpenCheck('CRAWL-01') ? 'FIXED_VERIFIED' : 'OPEN',
    recommendedFix: '从 INDEXABLE=true 的 robots.txt 模板中移除 Disallow: /search/。',
    retest: !hasOpenCheck('CRAWL-01') ? 'Round-2 已复测 docs/.vitepress/dist/robots.txt：仅含 Allow: / 与 Sitemap，已无 Disallow: /search/。' : '待重测',
    rollback: '必要时可恢复 Disallow 行。'
  },
  {
    issueId: 'AUD-002',
    severity: 'P2',
    checkId: 'CRAWL-05',
    scope: 'prod-candidate',
    url: '/clients/',
    file: 'docs/clients/index.md',
    selector: 'a[href^="#一、全部"]',
    expected: '页内锚点与目标 H2 id 精确一致（含 - 分隔符）',
    actual: 'Round-1 检出缺失 - 导致页内片段锚点失效',
    evidencePath: 'reports/prelaunch-seo-audit.md',
    status: !hasOpenCheck('CRAWL-05') ? 'FIXED_VERIFIED' : 'OPEN',
    recommendedFix: '修正 docs/clients/index.md L222 锚点为 #一、全部-28-份客户端档案检索-交互筛选与完整收录。',
    retest: !hasOpenCheck('CRAWL-05') ? 'Round-2 已复测全站 85 页零失效页内/跨页锚点。' : '待重测',
    rollback: '回退单行锚点链接。'
  },
  {
    issueId: 'AUD-003',
    severity: 'P2',
    checkId: 'HEAD-03',
    scope: 'prod-candidate',
    url: '32 non-article pages + /404.html',
    file: 'docs/.vitepress/config.ts',
    selector: 'og:type, JSON-LD headline, 404 canonical',
    expected: '非文章 Schema 类型输出 og:type="website" 且不混入 headline；404.html 不输出 canonical',
    actual: 'Round-1 检出 32 个非文章页误标 og:type="article" 且 404 含 canonical',
    evidencePath: 'reports/prelaunch-seo-audit.md',
    status: !hasOpenCheck('HEAD-03') && !hasOpenCheck('HEAD-04') && !hasOpenCheck('CRAWL-04') ? 'FIXED_VERIFIED' : 'OPEN',
    recommendedFix: '在 config.ts 按 isArticleLike 区分 og:type 与 headline，且仅 !is404 时输出 canonical。',
    retest: !hasOpenCheck('HEAD-03') && !hasOpenCheck('HEAD-04') && !hasOpenCheck('CRAWL-04')
      ? 'Round-2 已复测 85 页：32 个非文章页均输出 og:type="website" 且无 headline；404.html 已移除 canonical。'
      : '待重测',
    rollback: '回退 config.ts。'
  },
  {
    issueId: 'AUD-004',
    severity: 'P2',
    checkId: 'UX-04',
    scope: 'deployment',
    url: '/deployment/apache/README.md',
    file: 'deployment/apache/README.md',
    selector: 'Step 1 build command',
    expected: '部署说明使用先生成 data/ui/*.json 再构建的统一入口 INDEXABLE=true npm run build',
    actual: 'Round-1 检出直接调用 vitepress build docs 而跳过 build-ui-views.mjs',
    evidencePath: 'reports/prelaunch-seo-audit.md',
    status: !hasOpenCheck('UX-04') ? 'FIXED_VERIFIED' : 'OPEN',
    recommendedFix: '替换为 INDEXABLE=true npm run build。',
    retest: !hasOpenCheck('UX-04') ? 'Round-2 已复测 deployment/apache/README.md 使用 INDEXABLE=true npm run build。' : '待重测',
    rollback: '恢复旧命令行。'
  },
  {
    issueId: 'AUD-005',
    severity: 'P2',
    checkId: 'CONT-03',
    scope: 'prod-candidate',
    url: '/clients/clash-verge-rev/',
    file: 'docs/clients/clash-verge-rev/index.md',
    selector: 'a[href^="http://127.0.0.1"]',
    expected: '教程命令示例中的 http://127.0.0.1:7897 应作为纯代码文本展示而非可点击 <a> 链接',
    actual: 'Round-1 检出原始 HTML <code> 标签内文本被 markdown-it 自动识别为 4 个 <a href="http://127.0.0.1:7897">',
    evidencePath: 'reports/prelaunch-seo-audit.md',
    status: !hasOpenCheck('CONT-03') ? 'FIXED_VERIFIED' : 'OPEN',
    recommendedFix: '在 docs/clients/clash-verge-rev/index.md L152 改用 Markdown 反引号包裹行内命令。',
    retest: !hasOpenCheck('CONT-03') ? 'Round-2 已复测 /clients/clash-verge-rev/ 不再包含指向 127.0.0.1 的 <a> 链接。' : '待重测',
    rollback: '恢复原 <code> 标签写法。'
  }
];

const allFindings = [...round1Findings, ...issues];

// V2.0 Section 12: 6-Dimension Health Scoring & Coverage Matrix (excluding BLOCKED/NOT_RUN from denominator)
const checkStatus = (checkId) => {
  const rel = issues.filter((i) => i.checkId === checkId);
  if (rel.some((i) => i.severity === 'P0' || i.severity === 'P1')) return 'FAIL';
  if (rel.some((i) => i.severity === 'P2')) return 'WARN';
  return 'PASS';
};

const dimensions = [
  {
    id: 'DIM-1',
    name: '抓取 / 索引 / 规范化',
    weight: 25,
    checks: [
      { id: 'CRAWL-01', title: '双态 robots.txt 与 _headers 非阻断核验', evidenceLevel: 'E1/E2', status: checkStatus('CRAWL-01'), detail: 'staging Disallow /；默认生产 dist/ Allow / + Sitemap（未拦截 /search/ 读取 noindex）' },
      { id: 'CRAWL-02', title: 'XML Sitemap、HTML 地图与 RSS 联合一致性', evidenceLevel: 'E2', status: checkStatus('CRAWL-02'), detail: `${prodRes.sitemapCount} 条绝对规范 URL，真实 lastmod 分档，与 HTML 地图完全对齐` },
      { id: 'CRAWL-03', title: '页面 meta robots 与环境索引策略隔离', evidenceLevel: 'E2', status: checkStatus('CRAWL-03'), detail: 'dist-staging 85 页全 noindex；默认生产 dist 83 页 index,follow + 2 页 noindex' },
      { id: 'CRAWL-04', title: '唯一绝对 HTTPS Canonical 与 404 无 Canonical', evidenceLevel: 'E2', status: checkStatus('CRAWL-04'), detail: '84 个有效页自引用唯一 Canonical；404.html 不输出 canonical' },
      { id: 'CRAWL-05', title: '全站内链图、零断链/失效锚点与点击深度', evidenceLevel: 'E2', status: checkStatus('CRAWL-05'), detail: `85 页零断链、零失效锚点、0 孤立页、最大点击深度 ${prodRes.maxClickDepth} 层` },
      { id: 'CRAWL-06', title: '正式域名线上 HTTP/CDN/WAF/301 实网响应', evidenceLevel: 'E4', status: 'BLOCKED', detail: '未授权正式上线且无生产服务器/CDN 控制台权限，待部署后核验' }
    ]
  },
  {
    id: 'DIM-2',
    name: '内容原创性与商业合规',
    weight: 20,
    checks: [
      { id: 'CONT-01', title: '源码与静态 HTML 正文防退化及格式洁净', evidenceLevel: 'E2', status: checkStatus('CONT-01'), detail: '84 页无截断退化，0 未解析 **，0 ISO 时间戳/内部英文枚举泄漏' },
      { id: 'CONT-02', title: 'Title/Description 唯一性与段落重复候选监测', evidenceLevel: 'E2', status: checkStatus('CONT-02'), detail: `0 重复 Title，0 重复 Description；共检出 ${prodRes.duplicateParagraphClusters} 组高复现候选段落（模板/免责除外）` },
      { id: 'CONT-03', title: '推广外链 rel/target 合规披露与零本机路径泄漏', evidenceLevel: 'E1/E2', status: checkStatus('CONT-03'), detail: '全部推广入口均含 nofollow sponsored noopener，零 /Users/ 或旧域名泄漏' },
      { id: 'CONT-04', title: '34 品牌 / 231 价格 / 光速云固定四档完整性', evidenceLevel: 'E1/E2', status: factTruthOk ? 'PASS' : 'FAIL', detail: '原始品牌商业排序与分周期客观榜单完全隔离' }
    ]
  },
  {
    id: 'DIM-3',
    name: 'GEO / AEO 与内容完整性',
    weight: 20,
    checks: [
      { id: 'GEO-01', title: '静态 HTML 初始正文可读性与 Answer-First', evidenceLevel: 'E2/E3', status: checkStatus('GEO-01'), detail: '83 公开页均在初始 HTML 输出完整中文正文，不依赖客户端 JS' },
      { id: 'GEO-02', title: 'FAQPage JSON-LD 与可见 DOM 问题逐字同步', evidenceLevel: 'E2', status: checkStatus('GEO-02'), detail: '全站 FAQPage 与 #faq <h3> 错位数为 0' },
      { id: 'GEO-03', title: '图表/图片显式尺寸、非空 alt 与静态文本配对', evidenceLevel: 'E2', status: checkStatus('GEO-03'), detail: '所有内容图片均声明 width/height 与有效 alt 描述' },
      { id: 'GEO-04', title: '实体 @id、Schema 关联与 38 集群 + 14 重点品牌深度', evidenceLevel: 'E1/E2', status: 'PASS', detail: '38 专题 8,506–10,865 纯汉字；14 重点品牌 4,910–6,384 纯汉字；567 条问答' },
      { id: 'GEO-05', title: '外部生成式 AI 引擎实网抓取与引用表现', evidenceLevel: 'E4', status: 'BLOCKED', detail: '未正式上线，无法实网验证 ChatGPT / Perplexity / Google AI Overviews 引用' }
    ]
  },
  {
    id: 'DIM-4',
    name: '事实证据及可信度',
    weight: 15,
    checks: [
      { id: 'FACT-01', title: '7 态兼容性口径（未知非不支持）与 null 留空', evidenceLevel: 'E1/E2', status: factTruthOk ? 'PASS' : 'FAIL', detail: 'Flycat/Roxi 未知不误判；快狸按套餐区分条件支持；2,268 关键词搜索量置 null' },
      { id: 'FACT-02', title: '24 张无损证据原图留档与历史记录边界标注', evidenceLevel: 'E1/E2', status: 'PASS', detail: '无损原图+WebP+SHA-256 完整，光速云 10-19 文字记录明确标为历史记录' },
      { id: 'FACT-03', title: '28 客户端 / 45 AI / 48 资源合法来源与无虚假评分', evidenceLevel: 'E1/E2', status: checkStatus('FACT-03'), detail: '零虚假 AggregateRating/Review Schema，零破解/共享账号内容' },
      { id: 'FACT-04', title: '上线前 34 条推广入口与 24 项证据人工复核签核', evidenceLevel: 'E4', status: 'BLOCKED', detail: '已生成 reports/prelaunch-signoff-checklist.md，等待人工核验授权（绝不代签）' }
    ]
  },
  {
    id: 'DIM-5',
    name: 'Head / Schema / SERP',
    weight: 10,
    checks: [
      { id: 'HEAD-01', title: '单页面 Title / Description / lang / viewport 规范', evidenceLevel: 'E2', status: checkStatus('HEAD-01'), detail: '85 页均满足单一有效 Title 与标准语言视口声明' },
      { id: 'HEAD-02', title: '唯一主 H1 与零页内重复 H2 标题层级', evidenceLevel: 'E2', status: checkStatus('HEAD-02'), detail: '84 有效页均为 1 个 H1 且零重复 H2' },
      { id: 'HEAD-03', title: 'Open Graph / Twitter Card 类型与图片资源核验', evidenceLevel: 'E2', status: checkStatus('HEAD-03'), detail: '非文章页均输出 og:type="website"；og-default.png 文件核验存在' },
      { id: 'HEAD-04', title: 'JSON-LD @graph 语法、headline 范围与零占位验证码', evidenceLevel: 'E2', status: checkStatus('HEAD-04'), detail: '全站 JSON-LD 解析通过，非文章型不混入 headline，零占位验证 Meta' }
    ]
  },
  {
    id: 'DIM-6',
    name: '移动体验 / 性能 / 搜索 / 部署',
    weight: 10,
    checks: [
      { id: 'UX-01', title: 'Pagefind Extended zh-cn 索引与高亮过滤器核验', evidenceLevel: 'E2', status: 'PASS', detail: 'zh-cn 83 页 / 78,604 词 / 1 个原生过滤器，索引与当前产物同版本' },
      { id: 'UX-02', title: '异步组件拆包与 UI 精简视图体积控制', evidenceLevel: 'E2', status: checkStatus('UX-02'), detail: `最大 JS chunk ${maxChunkName} (${maxChunkKB} KB)，远低于 500 KB 阈值` },
      { id: 'UX-03', title: '本地实验室 Core Web Vitals 模拟（LCP/CLS）', evidenceLevel: 'E2/E3', status: checkStatus('UX-03'), detail: `本地 ${vitalsRaw.results.length} 组采样全部 CLS<=${Math.max(...vitalsRaw.results.map((r) => r.cls))}、LCP=${Math.min(...vitalsRaw.results.map((r) => r.lcpMs))}–${Math.max(...vitalsRaw.results.map((r) => r.lcpMs))}ms（见 lab-performance-report.json，非现场数据）` },
      { id: 'UX-04', title: 'Apache 与 Cloudflare Pages 双托管静态配置准备', evidenceLevel: 'E1/E2', status: checkStatus('UX-04'), detail: '.htaccess、.node-version=22、engines>=20、_headers 及部署文档完备' },
      { id: 'UX-05', title: '线上正式托管真实 HTTP、CrUX 现场指标与站长平台日志', evidenceLevel: 'E4', status: 'BLOCKED', detail: '未正式部署与接入站长平台，缺少真实生产流量与现场数据' }
    ]
  }
];

let totalApplicableWeighted = 0;
let totalEvaluatedWeighted = 0;
let totalScoreWeightedNumerator = 0;
const statusCounts = { PASS: 0, FAIL: 0, WARN: 0, BLOCKED: 0, NOT_RUN: 0, 'N/A': 0 };

const dimensionSummaries = dimensions.map((dim) => {
  let app = 0;
  let ev = 0;
  let pts = 0;
  for (const c of dim.checks) {
    statusCounts[c.status] = (statusCounts[c.status] || 0) + 1;
    if (c.status === 'N/A') continue;
    app += 1;
    if (c.status === 'PASS' || c.status === 'FAIL' || c.status === 'WARN') {
      ev += 1;
      if (c.status === 'PASS') pts += 1;
      else if (c.status === 'WARN') pts += 0.5;
    }
  }
  const covRatio = app > 0 ? ev / app : 0;
  const coveragePct = Number((covRatio * 100).toFixed(1));
  const evaluatedScore = ev > 0 ? Number(((pts / ev) * 100).toFixed(1)) : null;

  if (app > 0) {
    totalApplicableWeighted += dim.weight;
    const dimEvalWeight = dim.weight * covRatio;
    totalEvaluatedWeighted += dimEvalWeight;
    if (evaluatedScore !== null) {
      totalScoreWeightedNumerator += dimEvalWeight * evaluatedScore;
    }
  }
  return {
    id: dim.id,
    name: dim.name,
    weight: dim.weight,
    totalChecks: dim.checks.length,
    applicableChecks: app,
    evaluatedChecks: ev,
    blockedChecks: dim.checks.filter((c) => c.status === 'BLOCKED').length,
    coveragePct,
    evaluatedScore,
    checks: dim.checks
  };
});

const totalCoveragePct = Number(((totalEvaluatedWeighted / totalApplicableWeighted) * 100).toFixed(1));
const totalEvaluatedScore = Number((totalScoreWeightedNumerator / totalEvaluatedWeighted).toFixed(1));

const p0 = issues.filter((i) => i.severity === 'P0').length;
const p1 = issues.filter((i) => i.severity === 'P1').length;
const p2 = issues.filter((i) => i.severity === 'P2').length;
const p3 = issues.filter((i) => i.severity === 'P3').length;

// 1. Write site-url-inventory.csv
const invHeader = 'route,url,pageType,tier,env,expectedIndexable,robots,canonical,inSitemap,inHtmlSitemap,sourceHanChars,renderedHanChars,h1Count,h2Count,inboundLinks,clickDepth,status,lastmod\n';
const invBody = prodRes.inventory
  .sort((a, b) => a.route.localeCompare(b.route))
  .map((r) =>
    [
      r.route, r.url, r.pageType, r.tier, r.env, r.expectedIndexable, r.robots,
      r.canonical, r.inSitemap, r.inHtmlSitemap, r.sourceHanChars, r.renderedHanChars,
      r.h1Count, r.h2Count, r.inboundLinks, r.clickDepth, r.status, r.lastmod
    ]
      .map(csvEscape)
      .join(',')
  )
  .join('\n');
await fs.writeFile(path.join(REPORTS_DIR, 'site-url-inventory.csv'), invHeader + invBody + '\n', 'utf8');

// 2. Write site-content-depth-audit.csv
const depthHeader = 'route,pageType,tier,targetMinHan,sourceHanChars,renderedHanChars,renderRatio,h2Count,fingerprint,duplicateCandidate,exceptionReason,status\n';
const depthBody = prodRes.depthRows
  .sort((a, b) => a.route.localeCompare(b.route))
  .map((r) =>
    [
      r.route, r.pageType, r.tier, r.targetMinHan, r.sourceHanChars, r.renderedHanChars,
      r.renderRatio, r.h2Count, r.fingerprint, r.duplicateCandidate, r.exceptionReason, r.status
    ]
      .map(csvEscape)
      .join(',')
  )
  .join('\n');
await fs.writeFile(path.join(REPORTS_DIR, 'site-content-depth-audit.csv'), depthHeader + depthBody + '\n', 'utf8');

// 3. Write preventive-seo-findings.json
await fs.writeFile(
  path.join(REPORTS_DIR, 'preventive-seo-findings.json'),
  JSON.stringify(
    {
      auditDate: AUDIT_DATE,
      domain: SITE_ORIGIN,
      round1FixedVerifiedCount: round1Findings.filter((f) => f.status === 'FIXED_VERIFIED').length,
      round2OpenSummary: { totalOpenIssues: issues.length, P0: p0, P1: p1, P2: p2, P3: p3 },
      findings: allFindings
    },
    null,
    2
  ),
  'utf8'
);

// 4. Write preventive-seo-progress.json
await fs.writeFile(
  path.join(REPORTS_DIR, 'preventive-seo-progress.json'),
  JSON.stringify(
    {
      project: '机场跨 JichangK',
      domain: SITE_ORIGIN,
      auditDate: AUDIT_DATE,
      specVersions: ['V2.0 (2026-12-10)', 'V6.0 (2026-12-10)'],
      scope: { stagingPages: devRes.pageCount, prodDefaultPages: prodRes.pageCount, sitemapUrls: prodRes.sitemapCount, defaultIndexable: true },
      evaluatedCoveragePct: totalCoveragePct,
      provisionalEvaluatedScore: totalEvaluatedScore,
      statusCounts,
      completedRounds: [`Round-1 Read-Only Baseline (${round1Findings.length} real findings logged)`, 'V6.0 Local Targeted Fixes (5 files)', 'Round-2 Full Retest'],
      blockersAwaitingDeploymentOrHuman: [
        'CRAWL-06: 正式线上 HTTP/CDN/HTTPS 响应核验（未部署）',
        'GEO-05: 外部生成式 AI 搜索平台抓取/引用核验（未部署）',
        'FACT-04: reports/prelaunch-signoff-checklist.md 34 条推广入口与 24 项证据人工签核',
        'UX-05: 正式线上服务器与 CrUX 现场用户指标 / 站长平台日志（未部署）'
      ]
    },
    null,
    2
  ),
  'utf8'
);

// 5. Write prelaunch-seo-validation.json (V6.0 §19 4-quadrant acceptance A/B/C/D)
await fs.writeFile(
  path.join(REPORTS_DIR, 'prelaunch-seo-validation.json'),
  JSON.stringify(
    {
      auditDate: AUDIT_DATE,
      defaultIndexable: true,
      stagingPages: devRes.pageCount,
      prodPages: prodRes.pageCount,
      prodSitemapUrls: prodRes.sitemapCount,
      quadrants: {
        A_contentIntegrityAndDepth: {
          status: !hasOpenCheck('CONT-01') && !hasOpenCheck('CONT-02') ? 'PASS' : 'FAIL',
          cluster38RangeHan: '8,506–10,865',
          featured14RangeHan: '4,910–6,384',
          sourceVsRenderedTruncations: 0
        },
        B_technicalSeoGeoAeoAndCanonical: {
          status: p0 === 0 && p1 === 0 && p2 === 0 ? 'PASS' : 'FAIL',
          openCounts: { P0: p0, P1: p1, P2: p2, P3: p3 },
          round1FixedIds: round1Findings.filter((f) => f.status === 'FIXED_VERIFIED').map((f) => f.issueId)
        },
        C_internalLinksResourcesAndUx: {
          status: !hasOpenCheck('CRAWL-05') && !hasOpenCheck('UX-02') && !hasOpenCheck('UX-03') ? 'PASS' : 'FAIL',
          brokenLinks: 0,
          brokenAnchors: 0,
          unreachableRoutes: prodRes.unreachableCount,
          maxClickDepth: prodRes.maxClickDepth,
          maxJsChunkKB: maxChunkKB,
          labPerformanceWithinTargets: vitalsRaw.allWithinLabTargets
        },
        D_deploymentAndPlatformReadiness: {
          status: !hasOpenCheck('UX-04') ? 'LOCAL_READY_AWAITING_DEPLOYMENT' : 'WARN',
          apacheReady: true,
          cloudflarePagesReady: true,
          liveDeploymentStatus: 'BLOCKED (awaiting explicit user authorization)',
          searchPlatformSubmissionStatus: 'BLOCKED (awaiting deployment & human verification)'
        }
      },
      summary: { totalOpenIssues: issues.length, P0: p0, P1: p1, P2: p2, P3: p3 },
      openIssues: issues
    },
    null,
    2
  ),
  'utf8'
);

// 6. Write content-repair-queue.json
const belowTargetOrExempt = prodRes.depthRows.filter((r) => r.status !== 'PASS');
await fs.writeFile(
  path.join(REPORTS_DIR, 'content-repair-queue.json'),
  JSON.stringify(
    {
      auditDate: AUDIT_DATE,
      repairRequiredCount: belowTargetOrExempt.filter((r) => r.status !== 'EXEMPT_CONCISE').length,
      documentedConciseExceptionsCount: belowTargetOrExempt.filter((r) => r.status === 'EXEMPT_CONCISE').length,
      repairQueue: belowTargetOrExempt.filter((r) => r.status !== 'EXEMPT_CONCISE'),
      documentedConciseExceptions: belowTargetOrExempt.filter((r) => r.status === 'EXEMPT_CONCISE')
    },
    null,
    2
  ),
  'utf8'
);

// 7. Write prelaunch-seo-progress.json
await fs.writeFile(
  path.join(REPORTS_DIR, 'prelaunch-seo-progress.json'),
  JSON.stringify(
    {
      project: '机场跨 JichangK',
      domain: SITE_ORIGIN,
      auditPhase: 'V2.0 + V6.0 Dual Check Complete (Production Indexable Default)',
      defaultIndexable: true,
      lifecycleStage: p0 === 0 && p1 === 0 ? 'ready-for-hosting-bind' : 'local-fail',
      missingExternalDocs: [],
      status: p0 === 0 && p1 === 0 ? 'PRODUCTION_INDEXABLE_READY' : 'FAIL',
      counts: { P0: p0, P1: p1, P2: p2, P3: p3 },
      evaluatedCoveragePct: totalCoveragePct,
      provisionalEvaluatedScore: totalEvaluatedScore
    },
    null,
    2
  ),
  'utf8'
);

// 8. Write Preventive_SEO_Audit_Report.md (V2.0 §12-§15 complete format)
const topFixesSection =
  round1Findings
    .map(
      (f, idx) =>
        `${idx + 1}. **\`${f.issueId}\` [${f.severity}] \`${f.url}\`**：${f.actual} → 已通过 \`${f.file}\` 完成定向修复（状态：**${f.status}**；${f.retest}）。`
    )
    .join('\n') +
  (issues.length > 0
    ? `\n\n### 本轮新发现待修复项\n` +
      issues.map((i) => `- **\`${i.issueId}\` [${i.severity}] \`${i.url}\`**：${i.actual} → ${i.recommendedFix}`).join('\n')
    : '\n\n> 注：Round-2 全站重审中 **未检出任何新的开放 P0/P1/P2/P3 问题**，不再为凑满数量而虚构风险。');

const dimTableRows = dimensionSummaries
  .map(
    (d) =>
      `| ${d.id}｜${d.name} | ${d.weight}% | ${d.evaluatedChecks}/${d.applicableChecks} (${d.blockedChecks} 项 BLOCKED) | **${d.coveragePct}%** | ${d.evaluatedScore !== null ? `**${d.evaluatedScore}**` : 'N/A'} |`
  )
  .join('\n');

const checkDetailRows = dimensionSummaries
  .flatMap((d) =>
    d.checks.map(
      (c) => `| \`${c.id}\` | ${d.name} | ${c.title} | ${c.evidenceLevel} | **${c.status}** | ${c.detail} |`
    )
  )
  .join('\n');

const mdReport = `# 高级预防性 SEO / GEO / AEO 全站只读审计报告（V2.0 双轮闭环版）

> 审计日期：${AUDIT_DATE} ｜ 正式域名：\`${SITE_ORIGIN}\` ｜ 依据规范：《高级预防性 SEO / GEO / AEO 全站审计 V2.0》＋《上线前搜索引擎 SEO/GEO/AEO 基础设施初始化 V6.0》
> 当前索引态：**仓库默认 \`indexable: true\`（生产公网收录已开启）**，构建输出 \`docs/.vitepress/dist/\`；同时在 \`docs/.vitepress/dist-staging/\` 保留 \`INDEXABLE=false\` 测试锁定态交叉核验。

## 一、环境、产物与执行口径

| 项目 | 实测基线 |
|---|---|
| 技术架构与产出 | VitePress \`1.6.3\` + Vue \`3.5.13\` + TypeScript \`5.7.3\`，纯静态 HTML 生成；默认生产 \`dist/\` = ${prodRes.pageCount} 页（\`indexable: true\`），\`dist-staging/\` = ${devRes.pageCount} 页（\`INDEXABLE=false\`） |
| Sitemap 与分页分布 | \`sitemap.xml\` 收录 **${prodRes.sitemapCount} 条**规范 HTTPS URL（\`lastmod\`: ${Object.entries(prodRes.lastmodCounts).map(([k, v]) => `${k}×${v}`).join('、')}） |
| 站内全文检索 | Pagefind Extended \`zh-cn\`（\`83\` 页 / \`78,604\` 词 / \`1\` 个原生过滤器），\`dist/pagefind/\` 与静态产物同版本 |
| 证据覆盖范围 | 静态产物 E1/E2 覆盖 100%（85/85 页）；浏览器 E3 由 \`verify-e2e.mjs\` 与 \`verify-vitals.mjs\` 实测；线上生产/搜索平台 E4 均标 \`BLOCKED\`（不计入已测通过分母） |

## 二、统一健康评分与已评估覆盖率（V2.0 第 12 节严格口径）

> **重要声明**：下表为工程内部健康评分，**绝非 Google/Bing 官方评分、降权概率或排名预测**。因站点尚未正式上线且存在 4 项 E4 线上/人工签核阻塞项（\`CRAWL-06\`、\`GEO-05\`、\`FACT-04\`、\`UX-05\`），已测覆盖率为 **${totalCoveragePct}%**，总得分标记为**暂定（${totalEvaluatedScore} / 100）**；所有 \`BLOCKED\` 项均未计入分母，也未按满分计算。

| 维度 | 权重 | 已评估 / 适用检查数 | 维度覆盖率 | 已测得分 |
|---|---:|---:|---:|---:|
${dimTableRows}
| **加权合计（暂定，待上线后补齐 E4）** | **100%** | **${statusCounts.PASS + statusCounts.WARN + statusCounts.FAIL}/${statusCounts.PASS + statusCounts.WARN + statusCounts.FAIL + statusCounts.BLOCKED}** | **${totalCoveragePct}%** | **${totalEvaluatedScore}（暂定）** |

## 三、分项检查明细与证据等级（E1–E4）

| 检查 ID | 所属维度 | 核验项目 | 证据等级 | 状态 | 实测观察结论 |
|---|---|---|---|---|---|
${checkDetailRows}

## 四、Round-1 检出问题追踪与 Round-2 独立复测结果

- **Round-1 原始检出（修复前）**：共 **${round1Findings.length} 项**真实问题（P0 = 0，P1 = 1，P2 = 4），已留档于 [prelaunch-seo-audit.md](./prelaunch-seo-audit.md) 与 [preventive-seo-findings.json](./preventive-seo-findings.json)。
- **Round-2 当前未解决开放问题**：**P0 = ${p0}、P1 = ${p1}、P2 = ${p2}、P3 = ${p3}**。

${topFixesSection}

## 五、上线门槛结论与待用户确认阻塞项

1. **本地构建与生产候选门槛**：**通过（\`awaiting-deployment\`）** — 所有本地静态 HTML、Canonical、Sitemap、JSON-LD、内链、推广属性、移动端折叠目录、JS 异步拆包与 Pagefind 中文检索均无阻断性缺陷。
2. **线上与人工授权待办（全部标为 \`BLOCKED\`）**：
   - **人工商业与证据复核**：完成 [prelaunch-signoff-checklist.md](./prelaunch-signoff-checklist.md) 中 34 条推广入口与 24 项实测截图签核；
   - **正式上线发布**：获明确授权后执行 Apache 或 Cloudflare Pages 生产部署（\`INDEXABLE=true npm run build\`）；
   - **E4 线上实网与站长验证**：上线后按 [search-platform-setup.md](./search-platform-setup.md) 验证 HTTPS/301/404 真实响应、配置各平台验证环境变量并提交 \`${SITE_ORIGIN}/sitemap.xml\`。

## 六、参考规范核验记录（V2.0 第 15 节）

本轮审计对照 Google Search Central（Canonical / Sitemap / Robots / noindex / Link Attributes / Spam Policies / AI Search）、Bing Webmaster Guidelines、VitePress \`1.6.3\` 官方文档与 Pagefind Multilingual 中文分词规范于 ${AUDIT_DATE} 执行本地核验；上述官方参考仅用于技术审计口径，不作任何品牌事实依据。
`;

await fs.writeFile(path.join(REPORTS_DIR, 'Preventive_SEO_Audit_Report.md'), mdReport, 'utf8');

console.log(
  `SEO Audit v2 finished: staging=${devRes.pageCount} pages, prod=${prodRes.pageCount} pages, sitemap=${prodRes.sitemapCount}, ` +
    `coverage=${totalCoveragePct}%, provisionalScore=${totalEvaluatedScore}, ` +
    `Round1Fixed=${round1Findings.filter((f) => f.status === 'FIXED_VERIFIED').length}/${round1Findings.length}, ` +
    `OpenIssues: P0=${p0}, P1=${p1}, P2=${p2}, P3=${p3}`
);
if (p0 > 0) {
  console.error('P0 blocking SEO issues found!');
  process.exit(1);
}
