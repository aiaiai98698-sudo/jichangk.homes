<script setup lang="ts">
import { ref, computed } from 'vue';
import aiTools from '../../../../data/ui/ai-tools-ui.json';

const catFilter = ref('全部');
const keyword = ref('');

const categories = ['全部', ...Array.from(new Set(aiTools.map((t) => t.category)))];

const filtered = computed(() => {
  const q = keyword.value.trim().toLowerCase();
  return aiTools.filter((t) => {
    const matchCat = catFilter.value === '全部' || t.category === catFilter.value;
    const matchQ =
      !q ||
      t.name.toLowerCase().includes(q) ||
      t.provider.toLowerCase().includes(q) ||
      t.answerFirst.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
});
</script>

<template>
  <div class="jk-ai-dir">
    <div class="jk-dir-controls">
      <input v-model="keyword" type="search" placeholder="搜索 AI 工具名称、提供方或用途（共 45 份）..." aria-label="搜索 AI 工具" />
      <select v-model="catFilter" aria-label="按 AI 分类筛选">
        <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <div class="jk-grid jk-grid-3">
      <article v-for="t in filtered" :key="t.id" :id="t.id" class="jk-card jk-ai-card">
        <div class="jk-ai-top">
          <span class="jk-badge jk-badge-violet">{{ t.category }}</span>
          <span class="jk-badge" :class="t.isHistorical ? 'jk-badge-warn' : 'jk-badge-unknown'">
            {{ t.isHistorical ? '历史档案' : '官方资料 · 未独立实测' }}
          </span>
        </div>

        <h3 class="jk-ai-title">{{ t.name }}</h3>
        <p class="jk-ai-provider">提供方：{{ t.provider }}</p>
        <p class="jk-ai-desc">{{ t.answerFirst }}</p>
        <p class="jk-ai-limits"><strong>条件与限制：</strong>{{ t.limits }}</p>

        <div v-if="t.faqs && t.faqs.length" class="jk-ai-qa">
          <details>
            <summary>常见问答（{{ t.faqs.length }} 条）</summary>
            <div v-for="(qa, idx) in t.faqs" :key="idx" class="jk-qa-sub">
              <strong>{{ qa.q }}</strong>
              <p>{{ qa.a }}</p>
            </div>
          </details>
        </div>

        <div class="jk-ai-foot">
          <a :href="t.officialUrl" target="_blank" rel="noopener noreferrer">官方入口 ↗</a>
          <span class="tabular-nums">{{ t.code }}</span>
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
    grid-template-columns: 1fr 220px;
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

.jk-ai-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.jk-ai-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
}

.jk-ai-title {
  margin: 2px 0 0;
  font-size: 1.06rem;
}

.jk-ai-provider {
  margin: 0;
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--jk-primary-hover);
}

.jk-ai-desc, .jk-ai-limits {
  margin: 0;
  font-size: 0.85rem;
  color: var(--jk-text-muted);
  line-height: 1.55;
}

.jk-ai-qa summary {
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

.jk-ai-foot {
  margin-top: auto;
  padding-top: 10px;
  border-top: 1px solid var(--jk-border);
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--jk-text-muted);
}
</style>
