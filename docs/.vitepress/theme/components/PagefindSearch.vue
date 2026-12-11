<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';

interface SearchResultItem {
  url: string;
  title: string;
  excerpt: string;
  category: string;
}

const query = ref('');
const activeCat = ref('全部');
const results = ref<SearchResultItem[]>([]);
const loading = ref(false);
const pagefindReady = ref(false);
const errorMsg = ref('');
const historyList = ref<string[]>([]);
const focusedIndex = ref(-1);

const categories = [
  '全部',
  '机场品牌',
  '套餐价格',
  '客户端',
  '操作系统',
  '订阅格式',
  '兼容性',
  '网络技术',
  'AI工具',
  '免费资源',
  '故障知识',
  '事实证据'
];

const quickQueries = [
  '光速云', 'Roxi', 'Clash', 'Mihomo', 'Shadowrocket', 'Windows',
  'macOS', 'iOS', 'OpenWrt', 'VLESS', 'Clash YAML', '99元年付',
  '147元一次性', 'ChatGPT', '节点超时', '订阅格式不兼容'
];

let pfInstance: {
  search: (
    q: string,
    options?: { filters?: Record<string, string | string[]> }
  ) => Promise<{
    results: Array<{
      data: () => Promise<{ url: string; meta?: { title?: string }; excerpt?: string; filters?: { category?: string[] } }>;
    }>;
  }>;
} | null = null;

const detectCategory = (url: string, title: string): string => {
  if (url.includes('/brands/')) return '机场品牌';
  if (url.includes('/pricing/') || url.includes('/compare/') || url.includes('/tools/')) return '套餐价格';
  if (url.includes('/clients/')) return '客户端';
  if (url.includes('/platforms/')) return '操作系统';
  if (url.includes('/formats/')) return '订阅格式';
  if (url.includes('/compatibility/')) return '兼容性';
  if (url.includes('/network/') || url.includes('/protocols/') || url.includes('/knowledge/')) return '网络技术';
  if (url.includes('/ai/')) return 'AI工具';
  if (url.includes('/resources/')) return '免费资源';
  if (url.includes('/diagnostics/') || url.includes('/intel/')) return '故障知识';
  if (url.includes('/evidence/') || url.includes('/lab/')) return '事实证据';
  if (title.includes('品牌')) return '机场品牌';
  return '全站专题';
};

const saveHistory = (term: string) => {
  const clean = term.trim();
  if (!clean) return;
  const next = [clean, ...historyList.value.filter((x) => x !== clean)].slice(0, 8);
  historyList.value = next;
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('jk_search_history', JSON.stringify(next));
  }
};

const clearHistory = () => {
  historyList.value = [];
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('jk_search_history');
  }
};

const runSearch = async (term?: string) => {
  if (typeof term === 'string') {
    query.value = term;
  }
  const q = query.value.trim();
  if (!q) {
    results.value = [];
    return;
  }
  if (!pfInstance) {
    errorMsg.value = '全文索引仅在构建产物（build / preview）后可用，当前环境未加载 /pagefind/pagefind.js。';
    return;
  }
  loading.value = true;
  results.value = [];
  errorMsg.value = '';
  focusedIndex.value = -1;
  try {
    const searchOpts = activeCat.value !== '全部' ? { filters: { category: activeCat.value } } : undefined;
    const searchRes = await pfInstance.search(q, searchOpts);
    const items = await Promise.all(
      searchRes.results.slice(0, 40).map(async (r) => {
        const d = await r.data();
        const title = d.meta?.title || d.url;
        const cat = d.filters?.category?.[0] || detectCategory(d.url, title);
        return {
          url: d.url,
          title,
          excerpt: d.excerpt || '',
          category: cat
        };
      })
    );
    const qLower = q.toLowerCase();
    items.sort((a, b) => {
      const aHit = a.title.toLowerCase().includes(qLower) ? 1 : 0;
      const bHit = b.title.toLowerCase().includes(qLower) ? 1 : 0;
      return bHit - aHit;
    });
    results.value = items;
    saveHistory(q);
  } catch (err) {
    errorMsg.value = `搜索执行异常：${String(err)}`;
  } finally {
    loading.value = false;
  }
};

const filteredResults = computed(() => {
  if (activeCat.value === '全部') return results.value;
  return results.value.filter((r) => r.category === activeCat.value);
});

const onKeyDown = (e: KeyboardEvent) => {
  if (!filteredResults.value.length) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    focusedIndex.value = Math.min(filteredResults.value.length - 1, focusedIndex.value + 1);
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    focusedIndex.value = Math.max(0, focusedIndex.value - 1);
  } else if (e.key === 'Enter' && focusedIndex.value >= 0) {
    const item = filteredResults.value[focusedIndex.value];
    if (item && typeof window !== 'undefined') {
      window.location.href = item.url;
    }
  }
};

onMounted(async () => {
  try {
    const saved = window.localStorage.getItem('jk_search_history');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) historyList.value = parsed;
    }
  } catch {
    // ignore
  }

  try {
    const pfUrl = '/pagefind/pagefind.js';
    const mod = await import(/* @vite-ignore */ pfUrl);
    if (mod?.options) {
      await mod.options({ excerptLength: 24 });
    }
    pfInstance = mod;
    pagefindReady.value = true;

    const params = new URLSearchParams(window.location.search);
    const initQ = params.get('q');
    if (initQ) {
      query.value = initQ;
      await runSearch(initQ);
    }
  } catch {
    pagefindReady.value = false;
  }
});
</script>

<template>
  <div class="jk-pf-root" @keydown="onKeyDown">
    <form class="jk-pf-form" @submit.prevent="runSearch()">
      <input
        v-model="query"
        type="search"
        class="jk-pf-input"
        placeholder="输入品牌、套餐（如 99元年付 / 147元一次性）、客户端、协议或问题..."
        aria-label="Pagefind 全站中文检索"
      />
      <button type="submit" class="jk-btn jk-btn-primary">搜索全站</button>
    </form>

    <div class="jk-pf-quick">
      <span class="jk-pf-label">常用检索词：</span>
      <button v-for="kw in quickQueries" :key="kw" type="button" class="jk-pf-chip" @click="runSearch(kw)">
        {{ kw }}
      </button>
    </div>

    <div v-if="historyList.length" class="jk-pf-history">
      <span class="jk-pf-label">本地历史：</span>
      <button v-for="h in historyList" :key="h" type="button" class="jk-pf-chip" @click="runSearch(h)">{{ h }}</button>
      <button type="button" class="jk-pf-clear" @click="clearHistory">清除记录</button>
    </div>

    <div class="jk-pf-cats" role="tablist" aria-label="按内容分类筛选结果">
      <button
        v-for="cat in categories"
        :key="cat"
        type="button"
        role="tab"
        :aria-selected="activeCat === cat"
        :class="{ 'is-active': activeCat === cat }"
        @click="activeCat = cat; if (query.trim()) runSearch()"
      >
        {{ cat }}
      </button>
    </div>

    <p v-if="errorMsg" class="jk-pf-msg">{{ errorMsg }}</p>
    <p v-else-if="loading" class="jk-pf-msg">正在检索 Pagefind 中文索引...</p>
    <p v-else-if="query.trim() && !filteredResults.length" class="jk-pf-msg">
      未找到与「{{ query }}」匹配的页面，建议尝试更短的关键词或前往 <a href="/compatibility/">K-Bridge 兼容性查询</a>、<a href="/sitemap/">HTML 网站地图</a>。
    </p>
    <p v-else-if="!query.trim()" class="jk-pf-msg">
      本地静态全文检索（支持中文分词与键盘上下键选择），不发送隐私数据，不代表实时外网搜索或 AI 推理。
    </p>

    <ul v-if="filteredResults.length" class="jk-pf-results">
      <li
        v-for="(item, idx) in filteredResults"
        :key="item.url"
        class="jk-pf-item"
        :class="{ 'is-focused': idx === focusedIndex }"
      >
        <div class="jk-pf-item-head">
          <a :href="item.url" class="jk-pf-title">{{ item.title }}</a>
          <span class="jk-badge jk-badge-violet">{{ item.category }}</span>
        </div>
        <div class="jk-pf-url">{{ item.url }}</div>
        <!-- eslint-disable-next-line vue/no-v-html -->
        <p class="jk-pf-excerpt" v-html="item.excerpt"></p>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.jk-pf-form {
  display: flex;
  gap: 10px;
  margin-bottom: 14px;
}

.jk-pf-input {
  flex: 1;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid var(--jk-border);
  border-radius: 10px;
  font-size: 1rem;
}

.jk-pf-quick, .jk-pf-history {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-bottom: 10px;
}

.jk-pf-label {
  font-size: 0.84rem;
  color: var(--jk-text-muted);
  font-weight: 600;
}

.jk-pf-chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--jk-border);
  background: var(--jk-bg);
  color: var(--jk-text);
  font-size: 0.82rem;
  cursor: pointer;
}

.jk-pf-chip:hover {
  border-color: var(--jk-primary);
  color: var(--jk-primary);
}

.jk-pf-clear {
  background: transparent;
  border: none;
  color: var(--jk-primary);
  font-size: 0.82rem;
  cursor: pointer;
  text-decoration: underline;
}

.jk-pf-cats {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 14px 0 18px;
}

.jk-pf-cats button {
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--jk-border);
  background: var(--jk-surface);
  font-size: 0.84rem;
  cursor: pointer;
}

.jk-pf-cats button.is-active {
  background: var(--jk-primary);
  color: #FFFFFF;
  border-color: var(--jk-primary);
}

.jk-pf-msg {
  padding: 14px 16px;
  background: var(--jk-bg);
  border: 1px solid var(--jk-border);
  border-radius: 10px;
  color: var(--jk-text-muted);
  font-size: 0.92rem;
}

.jk-pf-results {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 12px;
}

.jk-pf-item {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 12px;
  padding: 16px;
}

.jk-pf-item.is-focused {
  border-color: var(--jk-primary);
  background: var(--jk-violet-soft);
}

.jk-pf-item-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.jk-pf-title {
  font-size: 1.04rem;
  font-weight: 700;
}

.jk-pf-url {
  font-family: var(--jk-mono);
  font-size: 0.78rem;
  color: var(--jk-accent);
  margin: 4px 0 6px;
}

.jk-pf-excerpt {
  margin: 0;
  font-size: 0.88rem;
  color: var(--jk-text-muted);
}

.jk-pf-excerpt :deep(mark) {
  background: #FDE68A;
  color: #28263B;
  padding: 0 3px;
  border-radius: 3px;
}
</style>
