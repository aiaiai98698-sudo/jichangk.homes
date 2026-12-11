<script setup lang="ts">
import { ref, computed } from 'vue';
import evidenceData from '../../../../data/evidence.json';

const props = defineProps<{
  brandId?: string;
  limit?: number;
}>();

const batchFilter = ref('all');
const lightboxItem = ref<typeof evidenceData[number] | null>(null);

const items = computed(() => {
  let list = props.brandId
    ? evidenceData.filter((e) => e.brandId === props.brandId)
    : evidenceData;
  if (batchFilter.value !== 'all') {
    list = list.filter((e) => e.batchId === batchFilter.value);
  }
  return props.limit ? list.slice(0, props.limit) : list;
});
</script>

<template>
  <div class="jk-evidence-wrap">
    <div v-if="!brandId" class="jk-ev-filters">
      <button type="button" :class="{ 'is-active': batchFilter === 'all' }" @click="batchFilter = 'all'">全部（24 张）</button>
      <button type="button" :class="{ 'is-active': batchFilter === 'guangsuyun-unlock-2026-08-19' }" @click="batchFilter = 'guangsuyun-unlock-2026-08-19'">光速云 2026-08-19（5 张）</button>
      <button type="button" :class="{ 'is-active': batchFilter === 'speedtest-2026-08-11-cst' }" @click="batchFilter = 'speedtest-2026-08-11-cst'">16 品牌 2026-08-11（16 张）</button>
      <button type="button" :class="{ 'is-active': batchFilter === 'speedtest-supplement-2026-07' }" @click="batchFilter = 'speedtest-supplement-2026-07'">微风/无忧链接 2026-07（3 张）</button>
    </div>

    <div class="jk-ev-grid">
      <figure v-for="ev in items" :key="ev.evidenceId" class="jk-ev-card">
        <div class="jk-ev-meta-top">
          <span class="jk-badge jk-badge-warn">{{ ev.dataStatusLabel }}</span>
          <span class="jk-badge jk-badge-violet tabular-nums">{{ ev.dateDisplay }}</span>
        </div>

        <button
          type="button"
          class="jk-ev-img-btn"
          :aria-label="`放大查看 ${ev.title} 无损原图`"
          @click="lightboxItem = ev"
        >
          <img
            :src="ev.webpUrl"
            :alt="ev.altText"
            :width="ev.width"
            :height="ev.height"
            loading="lazy"
            class="jk-ev-thumb"
          />
          <span class="jk-ev-zoom-tip">点击查看无损原图 ({{ ev.width }}×{{ ev.height }})</span>
        </button>

        <figcaption class="jk-ev-caption">
          <div class="jk-ev-title">
            <a :href="`/brands/${ev.brandId}/`">{{ ev.brandName }}</a> · {{ ev.protocolDisplayed }}
          </div>
          <p class="jk-ev-text">{{ ev.caption }}</p>
          <p class="jk-ev-tool">测试环境：{{ ev.toolFamily }}</p>
          <p v-if="ev.reviewNote" class="jk-ev-warn">复核提醒：{{ ev.reviewNote }}</p>
          <div class="jk-ev-links">
            <a :href="ev.rawUrl" target="_blank" rel="noopener noreferrer">打开原始图片 ↗</a>
          </div>
        </figcaption>
      </figure>
    </div>

    <div v-if="lightboxItem" class="jk-lightbox" role="dialog" aria-modal="true" :aria-label="lightboxItem.title" @click.self="lightboxItem = null">
      <div class="jk-lightbox-card">
        <div class="jk-lightbox-head">
          <strong>{{ lightboxItem.title }}</strong>
          <button type="button" class="jk-lightbox-close" @click="lightboxItem = null" aria-label="关闭原图预览">✕ 关闭</button>
        </div>
        <div class="jk-lightbox-body">
          <img
            :src="lightboxItem.rawUrl"
            :alt="lightboxItem.altText"
            :width="lightboxItem.width"
            :height="lightboxItem.height"
          />
        </div>
        <div class="jk-lightbox-foot">
          <p>{{ lightboxItem.caption }}</p>
          <p class="tabular-nums">SHA-256: <code>{{ lightboxItem.sha256 }}</code></p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.jk-ev-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 18px;
}

.jk-ev-filters button {
  padding: 7px 14px;
  border-radius: 9px;
  border: 1px solid var(--jk-border);
  background: var(--jk-surface);
  color: var(--jk-text);
  font-size: 0.86rem;
  font-weight: 600;
  cursor: pointer;
}

.jk-ev-filters button.is-active {
  background: var(--jk-primary);
  color: #FFFFFF;
  border-color: var(--jk-primary);
}

.jk-ev-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 18px;
}

@media (min-width: 768px) {
  .jk-ev-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.jk-ev-card {
  margin: 0;
  background: var(--obs-bg);
  color: var(--obs-text);
  border: 1px solid var(--obs-border);
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.jk-ev-meta-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
}

.jk-ev-img-btn {
  position: relative;
  display: block;
  padding: 0;
  border: 1px solid var(--obs-border);
  border-radius: 10px;
  overflow: hidden;
  background: #0B1120;
  cursor: zoom-in;
}

.jk-ev-thumb {
  width: 100%;
  height: auto;
  max-height: 320px;
  object-fit: cover;
  object-position: top;
}

.jk-ev-zoom-tip {
  display: block;
  padding: 6px 10px;
  background: rgba(16, 24, 39, 0.9);
  color: #B8E7D8;
  font-size: 0.78rem;
  text-align: center;
}

.jk-ev-caption {
  font-size: 0.85rem;
}

.jk-ev-title {
  font-weight: 700;
  font-size: 0.96rem;
  margin-bottom: 6px;
  color: #FFFFFF;
}

.jk-ev-title a {
  color: #B8E7D8;
}

.jk-ev-text {
  margin: 0 0 6px;
  color: var(--obs-muted);
  line-height: 1.55;
}

.jk-ev-tool {
  margin: 0 0 4px;
  font-size: 0.78rem;
  color: #8CA9D6;
}

.jk-ev-warn {
  margin: 4px 0;
  font-size: 0.78rem;
  color: #E7B96B;
}

.jk-ev-links a {
  color: #54C6A0;
  font-size: 0.82rem;
}

.jk-lightbox {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(10, 15, 28, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

.jk-lightbox-card {
  max-width: 960px;
  width: 100%;
  max-height: 92vh;
  background: var(--obs-bg);
  color: var(--obs-text);
  border: 1px solid var(--obs-border);
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.jk-lightbox-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid var(--obs-border);
}

.jk-lightbox-close {
  background: var(--obs-panel-2);
  color: var(--obs-text);
  border: 1px solid var(--obs-border);
  border-radius: 8px;
  padding: 6px 12px;
  cursor: pointer;
}

.jk-lightbox-body {
  overflow: auto;
  padding: 14px;
  text-align: center;
}

.jk-lightbox-body img {
  margin: 0 auto;
}

.jk-lightbox-foot {
  padding: 12px 16px;
  border-top: 1px solid var(--obs-border);
  font-size: 0.82rem;
  color: var(--obs-muted);
}

.jk-lightbox-foot p {
  margin: 0 0 4px;
}
</style>
