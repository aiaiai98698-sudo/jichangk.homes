<script setup lang="ts">
import { ref, computed } from 'vue';
import brandsData from '../../../../data/ui/brands-ui.json';

const props = defineProps<{
  onlyFeatured?: boolean;
  limit?: number;
}>();

const search = ref('');
const tierFilter = ref('all');
const protoFilter = ref('all');

const list = computed(() => {
  let items = props.onlyFeatured
    ? brandsData.filter((b) => b.tier === 'primary' || b.tier === 'featured')
    : brandsData;

  if (tierFilter.value !== 'all') {
    items = items.filter((b) => b.tier === tierFilter.value);
  }
  if (protoFilter.value !== 'all') {
    items = items.filter((b) => b.protocols.includes(protoFilter.value));
  }
  const q = search.value.trim().toLowerCase();
  if (q) {
    items = items.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.slug.toLowerCase().includes(q) ||
        b.focus.toLowerCase().includes(q) ||
        b.pricingSummary.toLowerCase().includes(q)
    );
  }
  return props.limit ? items.slice(0, props.limit) : items;
});
</script>

<template>
  <div class="jk-dir-wrap">
    <div v-if="!limit" class="jk-dir-controls">
      <input v-model="search" type="search" placeholder="搜索品牌名称、套餐价格或特点..." aria-label="筛选机场品牌" />
      <select v-model="tierFilter" aria-label="按收录层级筛选">
        <option value="all">全部收录（34 家）</option>
        <option value="primary">第一主推（1 家）</option>
        <option value="featured">重点商业推荐（14 家）</option>
        <option value="standard">其他收录（15 家）</option>
        <option value="historical">历史档案（4 家）</option>
      </select>
      <select v-model="protoFilter" aria-label="按协议资料筛选">
        <option value="all">全部协议资料</option>
        <option value="VLESS">VLESS</option>
        <option value="Trojan">Trojan</option>
        <option value="Shadowsocks">Shadowsocks</option>
        <option value="VMess">VMess</option>
      </select>
    </div>

    <p v-if="!list.length" class="jk-empty-msg">未找到符合条件的品牌记录，请放宽筛选条件。</p>

    <div class="jk-grid jk-grid-3">
      <article v-for="b in list" :key="b.id" class="jk-card jk-brand-card">
        <div class="jk-brand-card-top">
          <span class="jk-brand-rank tabular-nums">#{{ String(b.rank).padStart(2, '0') }}</span>
          <span
            class="jk-badge"
            :class="b.isHistorical ? 'jk-badge-warn' : b.tier === 'primary' ? 'jk-badge-violet' : b.tier === 'featured' ? 'jk-badge-mint' : 'jk-badge-unknown'"
          >
            {{ b.tierLabel }}
          </span>
        </div>

        <h3 class="jk-brand-title">
          <a :href="b.canonicalUrl">{{ b.name }}</a>
        </h3>
        <p class="jk-brand-focus">{{ b.focus }}</p>
        <p class="jk-brand-price">{{ b.pricingSummary || '详见品牌档案价格明细' }}</p>

        <div class="jk-brand-tags">
          <span v-for="p in b.protocols.slice(0, 3)" :key="p" class="jk-tag">{{ p }}</span>
          <span v-for="r in b.routes.slice(0, 2)" :key="r" class="jk-tag">{{ r }}</span>
          <span v-if="!b.protocols.length && !b.routes.length" class="jk-tag">协议/线路待核</span>
        </div>

        <div class="jk-brand-card-foot">
          <span class="jk-brand-status">{{ b.isHistorical ? '历史档案 · 在售未知' : '资料整理 · 2026-12-10' }}</span>
          <a :href="b.canonicalUrl" class="jk-brand-more">详情评测 →</a>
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

@media (min-width: 768px) {
  .jk-dir-controls {
    grid-template-columns: 1fr 200px 180px;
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

.jk-empty-msg {
  padding: 16px;
  background: var(--jk-bg);
  border: 1px solid var(--jk-border);
  border-radius: 10px;
  color: var(--jk-text-muted);
}

.jk-brand-card {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.jk-brand-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.jk-brand-rank {
  font-family: var(--jk-mono);
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--jk-text-muted);
}

.jk-brand-title {
  margin: 2px 0 0;
  font-size: 1.12rem;
}

.jk-brand-focus {
  margin: 0;
  font-size: 0.86rem;
  color: var(--jk-primary-hover);
  font-weight: 600;
}

.jk-brand-price {
  margin: 0;
  font-size: 0.85rem;
  color: var(--jk-text-muted);
  line-height: 1.55;
  flex: 1;
}

.jk-brand-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.jk-tag {
  font-size: 0.74rem;
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--jk-bg);
  border: 1px solid var(--jk-border);
  color: var(--jk-text-muted);
}

.jk-brand-card-foot {
  margin-top: 6px;
  padding-top: 10px;
  border-top: 1px solid var(--jk-border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.8rem;
}

.jk-brand-status {
  color: var(--jk-text-muted);
}

.jk-brand-more {
  font-weight: 700;
}
</style>
