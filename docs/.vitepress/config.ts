import { defineConfig, type HeadConfig } from 'vitepress';

const INDEXABLE = process.env.INDEXABLE !== 'false';
const OUT_DIR = process.env.OUT_DIR || '.vitepress/dist';
const SITE_ORIGIN = 'https://jichangk.homes';

const normalizeCanonicalPath = (relativePath: string): string => {
  if (relativePath === 'index.md') return '/';
  if (relativePath === '404.md') return '/404.html';
  if (relativePath.endsWith('/index.md')) {
    return `/${relativePath.slice(0, -'index.md'.length)}`;
  }
  return `/${relativePath.replace(/\.md$/, '.html')}`;
};

const buildBreadcrumbs = (routePath: string, shortTitle?: string) => {
  if (routePath === '/' || routePath === '/404.html') return null;
  const segs = routePath.split('/').filter(Boolean);
  const labelMap: Record<string, string> = {
    recommend: '机场推荐',
    ranking: '排行与对照',
    platforms: '跨端指南',
    windows: 'Windows',
    macos: 'macOS',
    android: 'Android',
    ios: 'iOS / iPadOS',
    linux: 'Linux',
    openwrt: 'OpenWrt',
    clients: '客户端中心',
    brands: '品牌评测',
    pricing: '套餐价格',
    yearly: '年付机场',
    'one-time': '一次性流量',
    compare: '横向比较',
    tools: '消费工具',
    scenarios: '应用场景',
    knowledge: '技术知识',
    formats: '订阅格式',
    'clash-yaml': 'Clash YAML',
    protocols: '网络协议',
    network: '网络线路',
    compatibility: '跨平台兼容性',
    diagnostics: '故障诊断',
    intel: '风险情报',
    evidence: '事实证据',
    lab: '研究观测台',
    ai: 'AI 工具中心',
    resources: '免费资源',
    offers: '品牌优惠入口',
    reviews: '评测聚合',
    search: '站内搜索',
    about: '关于机场跨',
    methodology: '研究方法',
    'editorial-policy': '编辑原则',
    disclosure: '商业披露',
    privacy: '隐私政策',
    terms: '服务条款',
    disclaimer: '免责声明',
    contact: '联系方式',
    corrections: '内容纠错',
    changelog: '更新记录',
    sitemap: 'HTML 网站地图'
  };

  const itemListElement = [
    {
      '@type': 'ListItem',
      position: 1,
      name: '首页',
      item: `${SITE_ORIGIN}/`
    }
  ];
  let acc = '';
  for (let i = 0; i < segs.length; i++) {
    acc += `/${segs[i]}/`;
    const isLast = i === segs.length - 1;
    itemListElement.push({
      '@type': 'ListItem',
      position: i + 2,
      name: isLast && shortTitle ? shortTitle : labelMap[segs[i]] || segs[i],
      item: `${SITE_ORIGIN}${acc}`
    });
  }
  return {
    '@type': 'BreadcrumbList',
    '@id': `${SITE_ORIGIN}${routePath}#breadcrumb`,
    itemListElement
  };
};

export default defineConfig({
  lang: 'zh-CN',
  title: '机场跨 JichangK',
  titleTemplate: false,
  description:
    '机场跨汇集机场推荐、品牌评测、套餐价格、跨平台客户端、Clash订阅、网络技术、AI工具及免费资源，通过真实资料、兼容性研究和专业比较帮助用户了解网络服务的使用条件与消费成本。',
  outDir: OUT_DIR,
  cleanUrls: false,
  appearance: false,
  lastUpdated: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/brand/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#7256C7' }],
    ['meta', { property: 'og:site_name', content: '机场跨 JichangK' }],
    ['meta', { property: 'og:locale', content: 'zh_CN' }],
    ...(process.env.SITE_VERIFY_GOOGLE
      ? [['meta', { name: 'google-site-verification', content: process.env.SITE_VERIFY_GOOGLE }] as HeadConfig]
      : []),
    ...(process.env.SITE_VERIFY_BING
      ? [['meta', { name: 'msvalidate.01', content: process.env.SITE_VERIFY_BING }] as HeadConfig]
      : []),
    ...(process.env.SITE_VERIFY_BAIDU
      ? [['meta', { name: 'baidu-site-verification', content: process.env.SITE_VERIFY_BAIDU }] as HeadConfig]
      : []),
    ...(process.env.SITE_VERIFY_SHENMA
      ? [['meta', { name: 'shenma-site-verification', content: process.env.SITE_VERIFY_SHENMA }] as HeadConfig]
      : [])
  ],
  markdown: {
    headers: { level: [2, 3] },
    anchor: { permalink: false },
    config(md) {
      const defaultHeadingOpen =
        md.renderer.rules.heading_open ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

      md.renderer.rules.heading_open = (tokens, idx, options, env, self) => {
        if (tokens[idx].tag === 'h1') {
          tokens[idx].attrSet('data-pagefind-weight', '10');
        }
        return defaultHeadingOpen(tokens, idx, options, env, self);
      };

      const defaultLinkOpen =
        md.renderer.rules.link_open ||
        ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

      md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
        const hrefIdx = tokens[idx].attrIndex('href');
        if (hrefIdx >= 0) {
          const href = tokens[idx].attrs?.[hrefIdx]?.[1] || '';
          if (/^https?:\/\//i.test(href) && !href.startsWith(SITE_ORIGIN)) {
            const relIdx = tokens[idx].attrIndex('rel');
            const isAff =
              /aff\.|code=|roxi123\.us\/leon|xiaomingtg\.com|civetnet\.com|xingdaomeng\.com|kuailicloud\.cc/i.test(
                href
              );
            const relVal = isAff ? 'nofollow sponsored noopener' : 'noopener noreferrer';
            if (relIdx < 0) {
              tokens[idx].attrPush(['rel', relVal]);
            } else if (tokens[idx].attrs) {
              tokens[idx].attrs[relIdx][1] = relVal;
            }
            if (tokens[idx].attrIndex('target') < 0) {
              tokens[idx].attrPush(['target', '_blank']);
            }
          }
        }
        return defaultLinkOpen(tokens, idx, options, env, self);
      };
    }
  },
  transformHead({ pageData }) {
    const fm = pageData.frontmatter || {};
    const routePath = normalizeCanonicalPath(pageData.relativePath);
    const canonicalUrl = `${SITE_ORIGIN}${routePath}`;
    const is404 = routePath === '/404.html' || pageData.isNotFound;
    const isSearch = routePath === '/search/';
    const pageNoindex = fm.noindex === true || is404 || isSearch;
    const robotsContent = INDEXABLE && !pageNoindex ? 'index, follow' : 'noindex, nofollow';

    const pageTitle = fm.title || pageData.title || '机场跨 JichangK';
    const pageDesc =
      fm.description ||
      '机场跨（JichangK）中文机场推荐与跨平台网络知识门户，覆盖 34 家品牌档案、28 份客户端与兼容性矩阵。';
    const datePublished = String(fm.datePublished || '2026-12-10').slice(0, 10);
    const dateModified = String(fm.dateModified || '2026-12-10').slice(0, 10);
    const schemaType = fm.schemaType || (routePath === '/' ? 'WebPage' : 'Article');

    const graph: Record<string, unknown>[] = [
      {
        '@type': 'Organization',
        '@id': `${SITE_ORIGIN}/#organization`,
        name: '机场跨 JichangK',
        url: `${SITE_ORIGIN}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_ORIGIN}/brand/logo.svg`,
          width: 188,
          height: 44
        },
        sameAs: ['https://t.me/XXFF555333']
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_ORIGIN}/#website`,
        url: `${SITE_ORIGIN}/`,
        name: '机场跨 JichangK',
        inLanguage: 'zh-CN',
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_ORIGIN}/search/?q={search_term_string}`,
          'query-input': 'required name=search_term_string'
        }
      }
    ];

    const isArticleLike = schemaType === 'Article' || schemaType === 'TechArticle';

    if (!is404) {
      const mainEntity: Record<string, unknown> = {
        '@type': schemaType,
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: pageTitle,
        description: pageDesc,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
        publisher: { '@id': `${SITE_ORIGIN}/#organization` },
        datePublished,
        dateModified
      };
      if (isArticleLike) {
        mainEntity.headline = fm.h1 || pageTitle;
        mainEntity.author = { '@id': `${SITE_ORIGIN}/#organization` };
        mainEntity.mainEntityOfPage = canonicalUrl;
      }
      if (schemaType === 'SoftwareApplication' && fm.appName) {
        mainEntity.applicationCategory = 'UtilitiesApplication';
        mainEntity.operatingSystem = fm.operatingSystem || 'Cross-platform';
      }
      graph.push(mainEntity);

      const bc = buildBreadcrumbs(routePath, fm.shortTitle);
      if (bc) graph.push(bc);

      if (Array.isArray(fm.faqs) && fm.faqs.length > 0) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${canonicalUrl}#faq`,
          mainEntity: fm.faqs.map((item: { q: string; a: string }) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.a
            }
          }))
        });
      }
    }

    const head: HeadConfig[] = [
      ['meta', { name: 'robots', content: robotsContent }],
      ...(!is404 ? [['link', { rel: 'canonical', href: canonicalUrl }] as HeadConfig] : []),
      ['meta', { property: 'og:title', content: pageTitle }],
      ['meta', { property: 'og:description', content: pageDesc }],
      ['meta', { property: 'og:url', content: canonicalUrl }],
      ['meta', { property: 'og:type', content: isArticleLike ? 'article' : 'website' }],
      ['meta', { property: 'og:image', content: `${SITE_ORIGIN}/og/og-default.png` }],
      ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
      ['meta', { name: 'twitter:title', content: pageTitle }],
      ['meta', { name: 'twitter:description', content: pageDesc }],
      ['meta', { name: 'twitter:image', content: `${SITE_ORIGIN}/og/og-default.png` }],
      [
        'script',
        { type: 'application/ld+json' },
        JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
      ]
    ];
    return head;
  }
});
