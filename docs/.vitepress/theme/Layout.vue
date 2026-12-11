<script setup lang="ts">
import { computed, ref, onMounted, onUnmounted } from 'vue';
import { useData, useRoute } from 'vitepress';
import SiteHeader from './components/SiteHeader.vue';
import SiteFooter from './components/SiteFooter.vue';
import FaqSection from './components/FaqSection.vue';

const { frontmatter, page } = useData();
const route = useRoute();

const isHome = computed(() => frontmatter.value.layout === 'home' || route.path === '/');
const is404 = computed(() => page.value.isNotFound);

const formatDate = (val?: string | Date) => {
  if (!val) return '2026-12-10';
  const s = typeof val === 'string' ? val : val.toISOString();
  return s.slice(0, 10);
};

const breadcrumbs = computed(() => {
  const path = route.path;
  if (path === '/') return [];
  const segs = path.split('/').filter(Boolean);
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
  const items: { label: string; href: string }[] = [{ label: '首页', href: '/' }];
  let acc = '';
  for (let i = 0; i < segs.length; i++) {
    acc += `/${segs[i]}/`;
    const isLast = i === segs.length - 1;
    items.push({
      label: isLast && frontmatter.value.shortTitle
        ? String(frontmatter.value.shortTitle)
        : labelMap[segs[i]] || segs[i],
      href: acc
    });
  }
  return items;
});

interface HeaderItem {
  level: number;
  title: string;
  slug: string;
  children?: HeaderItem[];
}

const pageCategory = computed(() => {
  const p = route.path;
  if (p.startsWith('/brands/') || p.startsWith('/recommend/') || p.startsWith('/reviews/') || p.startsWith('/offers/')) return '机场品牌';
  if (p.startsWith('/pricing/') || p.startsWith('/compare/') || p.startsWith('/tools/')) return '套餐价格';
  if (p.startsWith('/clients/')) return '客户端';
  if (p.startsWith('/platforms/')) return '操作系统';
  if (p.startsWith('/formats/')) return '订阅格式';
  if (p.startsWith('/compatibility/') || p.startsWith('/scenarios/')) return '兼容性';
  if (p.startsWith('/network/') || p.startsWith('/protocols/') || p.startsWith('/knowledge/')) return '网络技术';
  if (p.startsWith('/ai/')) return 'AI工具';
  if (p.startsWith('/resources/')) return '免费资源';
  if (p.startsWith('/diagnostics/') || p.startsWith('/intel/')) return '故障知识';
  if (p.startsWith('/evidence/') || p.startsWith('/lab/')) return '事实证据';
  return '全站专题';
});

const flatHeaders = computed(() => {
  const raw = (page.value.headers || []) as HeaderItem[];
  const list: { level: number; title: string; slug: string }[] = [];
  const walk = (arr: HeaderItem[]) => {
    for (const h of arr) {
      list.push({ level: h.level, title: h.title, slug: h.slug });
      if (h.children && h.children.length) walk(h.children);
    }
  };
  walk(raw);
  return list;
});

const activeSlug = ref('');
const readProgress = ref(0);

const updateProgress = () => {
  const doc = document.documentElement;
  const scrollTop = doc.scrollTop || document.body.scrollTop;
  const maxScroll = doc.scrollHeight - doc.clientHeight;
  readProgress.value = maxScroll > 0 ? Math.min(100, Math.round((scrollTop / maxScroll) * 100)) : 0;

  if (flatHeaders.value.length) {
    let current = flatHeaders.value[0].slug;
    for (const h of flatHeaders.value) {
      const el = document.getElementById(h.slug);
      if (el && el.getBoundingClientRect().top <= 130) {
        current = h.slug;
      }
    }
    activeSlug.value = current;
  }
};

onMounted(() => {
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();
});

onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress);
});
</script>

<template>
  <div class="jk-app">
    <div class="jk-progress-bar" :style="{ width: `${readProgress}%` }" aria-hidden="true"></div>
    <SiteHeader />

    <main class="jk-main">
      <div v-if="is404" class="jk-container jk-article-shell">
        <div class="jk-article-card vp-doc">
          <h1>页面未找到（404）</h1>
          <p>您访问的路径不存在或已调整，请通过下方入口返回机场跨核心栏目或使用站内搜索查找目标品牌与客户端资料。</p>
          <p>
            <a href="/" class="jk-btn jk-btn-primary">返回首页</a>
            <a href="/search/" class="jk-btn jk-btn-outline" style="margin-left: 10px;">站内搜索</a>
            <a href="/sitemap/" class="jk-btn jk-btn-outline" style="margin-left: 10px;">HTML 网站地图</a>
          </p>
        </div>
      </div>

      <div v-else-if="isHome" class="vp-doc" data-pagefind-body>
        <Content />
      </div>

      <div v-else class="jk-container jk-article-shell">
        <nav v-if="breadcrumbs.length" class="jk-breadcrumb" aria-label="面包屑导航">
          <template v-for="(b, idx) in breadcrumbs" :key="b.href">
            <a v-if="idx < breadcrumbs.length - 1" :href="b.href">{{ b.label }}</a>
            <span v-else aria-current="page">{{ b.label }}</span>
            <span v-if="idx < breadcrumbs.length - 1" aria-hidden="true">/</span>
          </template>
        </nav>

        <div class="jk-article-grid" :class="{ 'has-aside': frontmatter.showAside !== false }">
          <article class="jk-article-card vp-doc" :data-pagefind-body="route.path !== '/search/' ? '' : undefined">
            <span v-if="route.path !== '/search/'" data-pagefind-filter="category" hidden>{{ pageCategory }}</span>
            <div v-if="frontmatter.showMeta !== false" class="jk-meta-strip">
              <span v-if="frontmatter.sectionTag" class="jk-badge jk-badge-violet">{{ frontmatter.sectionTag }}</span>
              <span v-if="frontmatter.dataStatusLabel" class="jk-badge jk-badge-mint">{{ frontmatter.dataStatusLabel }}</span>
              <span>更新日期：<time class="tabular-nums">{{ formatDate(frontmatter.dateModified) }}</time></span>
              <span v-if="frontmatter.sourceNote">来源口径：{{ frontmatter.sourceNote }}</span>
            </div>

            <details v-if="flatHeaders.length" class="jk-mobile-toc">
              <summary>展开本页章节目录（{{ flatHeaders.length }} 节）</summary>
              <nav aria-label="移动端章节目录">
                <ul class="jk-mobile-toc-list">
                  <li v-for="h in flatHeaders" :key="h.slug" :class="{ 'is-sub': h.level === 3 }">
                    <a :href="`#${h.slug}`">{{ h.title }}</a>
                  </li>
                </ul>
              </nav>
            </details>

            <Content />

            <FaqSection
              v-if="Array.isArray(frontmatter.faqs) && frontmatter.faqs.length"
              :items="frontmatter.faqs"
            />
          </article>

          <aside v-if="frontmatter.showAside !== false" class="jk-aside" aria-label="本页目录与快速工具">
            <div class="jk-aside-box">
              <template v-if="flatHeaders.length">
                <div class="jk-aside-title">本页章节目录（TOC）</div>
                <nav class="jk-toc-scroll" aria-label="本页章节目录">
                  <ul class="jk-toc-list">
                    <li
                      v-for="h in flatHeaders"
                      :key="h.slug"
                      :class="{ 'is-sub': h.level === 3, 'is-active': activeSlug === h.slug }"
                    >
                      <a :href="`#${h.slug}`">{{ h.title }}</a>
                    </li>
                  </ul>
                </nav>
              </template>

              <div class="jk-aside-title" :style="flatHeaders.length ? 'margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--jk-border);' : ''">
                跨平台工具直达
              </div>
              <ul class="jk-toc-list jk-quick-tools">
                <li><a href="/compatibility/">K-Bridge 兼容性查询 →</a></li>
                <li><a href="/formats/">K-Format 订阅格式中心 →</a></li>
                <li><a href="/compare/">K-Compare 品牌横向对比 →</a></li>
                <li><a href="/tools/">套餐成本计算器 →</a></li>
                <li><a href="/diagnostics/">规则式故障诊断 →</a></li>
                <li><a href="/evidence/">24 张实测证据图库 →</a></li>
                <li><a href="/brands/guangsuyun/">光速云旗舰深评 →</a></li>
                <li><a href="/search/">Pagefind 全文搜索 →</a></li>
              </ul>
              <div style="margin-top: 12px; padding-top: 10px; border-top: 1px solid var(--jk-border); font-size: 0.78rem; color: var(--jk-text-muted);">
                纠错反馈：<a href="https://t.me/XXFF555333" target="_blank" rel="noopener noreferrer">@XXFF555333</a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>

    <SiteFooter />
  </div>
</template>
