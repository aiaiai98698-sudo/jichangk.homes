<script setup lang="ts">
import { ref, computed } from 'vue';
import resourcesData from '../../../../data/ui/resources-ui.json';

const catFilter = ref('全部');
const keyword = ref('');

const categories = ['全部', ...Array.from(new Set(resourcesData.map((r) => r.category)))];

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return resourcesData.filter((r) => {
    const matchCat = catFilter.value === '全部' || r.category === catFilter.value;
    const matchQ =
      !q ||
      r.name.toLowerCase().includes(q) ||
      r.provider.toLowerCase().includes(q) ||
      r.answerFirst.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
});
</script>

<template>
  <div class="jk-res-dir">
    <div class="jk-dir-controls">
      <input v-model="keyword" type="search" placeholder="搜索免费资源、开源软件、检测工具（共 48 份）..." aria-label="搜索免费资源" />
      <select v-model="catFilter" aria-label="按资源分类筛选">
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <div class="jk-grid jk-grid-3">
      <article v-for="r in filtered" :key="r.id" :id="r.id" class="jk-card jk-res-card">
        <div class="jk-res-top">
          <span class="jk-badge jk-badge-mint">{{ r.freeType || '免费资源' }}</span>
          <span class="jk-badge jk-badge-violet">{{ r.category }}</span>
        </div>

        <h3 class="jk-res-title">{{ r.name }}</h3>
        <p class="jk-res-prov">提供方：{{ r.provider }} · 平台：{{ r.platform }}</p>
        <p class="jk-res-desc">{{ r.answerFirst }}</p>
        <p class="jk-res-limits"><strong>条件与许可限制：</strong>{{ r.limits }}</p>

        <div v-if="r.faqs && r.faqs.length" class="jk-res-qa">
          <details>
            <summary>常见问答（{{ r.faqs.length }} 条）</summary>
            <div v-for="(qa, idx) in r.faqs" :key="idx" class="jk-qa-sub">
              <strong>{{ qa.q }}</strong>
              <p>{{ qa.a }}</p>
            </div>
          </details>
        </div>

        <div class="jk-res-foot">
          <a :href="r.officialUrl" target="_blank" rel="noopener noreferrer">官方入口 ↗</a>
          <a v-if="r.relatedAiToolId" :href="`/ai/#${r.relatedAiToolId}`">查看 AI 规范档案 →</a>
          <span v-else class="tabular-nums">{{ r.code }}</span>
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
    grid-template-columns: 1fr 230px;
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

.jk-res-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.jk-res-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
}

.jk-res-title {
  margin: 2px 0 0;
  font-size: 1.04rem;
}

.jk-res-prov {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--jk-accent);
}

.jk-res-desc, .jk-res-limits {
  margin: 0;
  font-size: 0.85rem;
  color: var(--jk-text-muted);
  line-height: 1.55;
}

.jk-res-qa summary {
  cursor: pointer;
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--jk-primary);
}

.jk-qa-sub {
  margin-top: 6px;
  padding: 8px;
  background: var(--jk-bg);
  border-radius: 7px;
  font-size: 0.8rem;
}

.jk-qa-sub p {
  margin: 4px 0 0;
}

.jk-res-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--jk-border);
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--jk-text-muted);
}
</style>
