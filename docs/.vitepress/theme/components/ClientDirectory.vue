<script setup lang="ts">
import { ref, computed } from 'vue';
import clientsData from '../../../../data/ui/clients-ui.json';

const osFilter = ref('all');
const keyword = ref('');

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return clientsData.filter((c) => {
    const matchOs = osFilter.value === 'all' || c.platformIds.includes(osFilter.value);
    const matchQ =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.focus.toLowerCase().includes(q) ||
      c.facts.toLowerCase().includes(q);
    return matchOs && matchQ;
  });
});
</script>

<template>
  <div class="jk-client-dir">
    <div class="jk-dir-controls">
      <input v-model="keyword" type="search" placeholder="筛选客户端名称、内核或关键词（共 28 份）..." aria-label="搜索客户端档案" />
      <select v-model="osFilter" aria-label="按操作系统筛选客户端">
        <option value="all">全部平台（28 款）</option>
        <option value="windows">Windows</option>
        <option value="macos">macOS</option>
        <option value="android">Android</option>
        <option value="ios">iOS / iPadOS</option>
        <option value="linux">Linux</option>
        <option value="openwrt">OpenWrt</option>
      </select>
    </div>

    <div class="jk-grid jk-grid-2">
      <article v-for="c in filtered" :key="c.id" :id="c.id" class="jk-card jk-client-card">
        <div class="jk-client-top">
          <h3 class="jk-client-name">
            <a v-if="c.hasDedicatedPage" :href="c.canonicalUrl">{{ c.name }}</a>
            <span v-else>{{ c.name }}</span>
          </h3>
          <span class="jk-badge" :class="c.licenseType.includes('付费') ? 'jk-badge-warn' : 'jk-badge-mint'">
            {{ c.licenseType }}
          </span>
        </div>

        <p class="jk-client-plat"><strong>适用平台：</strong>{{ c.platformsRaw }}</p>
        <p class="jk-client-desc">{{ c.answerFirst }}</p>
        <p class="jk-client-facts"><strong>核心事实与维护：</strong>{{ c.facts }}（{{ c.maintenanceStatus }}）</p>

        <div v-if="c.faqs && c.faqs.length" class="jk-client-qa">
          <details>
            <summary>查看 {{ c.name }} 常见问答（{{ c.faqs.length }} 条）</summary>
            <div v-for="(qa, idx) in c.faqs" :key="idx" class="jk-qa-sub">
              <strong>{{ qa.q }}</strong>
              <p>{{ qa.a }}</p>
            </div>
          </details>
        </div>

        <div class="jk-client-foot">
          <a :href="c.officialUrl" target="_blank" rel="noopener noreferrer">官方项目 / 产品入口 ↗</a>
          <a v-if="c.hasDedicatedPage" :href="c.canonicalUrl">完整客户端指南 →</a>
          <a v-else href="/compatibility/">在 K-Bridge 查兼容 →</a>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.jk-dir-controls {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin-bottom: 18px;
}

@media (min-width: 640px) {
  .jk-dir-controls {
    grid-template-columns: 1fr 200px;
  }
}

.jk-dir-controls input,
.jk-dir-controls select {
  padding: 10px 12px;
  border: 1px solid var(--jk-border);
  border-radius: 9px;
  background: var(--jk-surface);
  font-size: 0.9rem;
}

.jk-client-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.jk-client-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.jk-client-name {
  margin: 0;
  font-size: 1.08rem;
}

.jk-client-plat, .jk-client-desc, .jk-client-facts {
  margin: 0;
  font-size: 0.87rem;
  color: var(--jk-text-muted);
  line-height: 1.6;
}

.jk-client-qa summary {
  cursor: pointer;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--jk-primary);
}

.jk-qa-sub {
  margin-top: 8px;
  padding: 8px 10px;
  background: var(--jk-bg);
  border-radius: 8px;
  font-size: 0.82rem;
}

.jk-qa-sub p {
  margin: 4px 0 0;
  color: var(--jk-text-muted);
}

.jk-client-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--jk-border);
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.84rem;
}
</style>
