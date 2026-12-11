<script setup lang="ts">
export interface FaqItem {
  q: string;
  a: string;
}

defineProps<{
  items: FaqItem[];
  title?: string;
}>();
</script>

<template>
  <section v-if="items && items.length" class="jk-faq-section" id="faq">
    <h2>{{ title || '常见问题与直接解答（AEO）' }}</h2>
    <div class="jk-faq-list">
      <div v-for="(item, idx) in items" :key="idx" class="jk-faq-item">
        <h3>{{ item.q }}</h3>
        <p>{{ item.a }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.jk-faq-section {
  margin-top: 32px;
  padding-top: 12px;
}

.jk-faq-list {
  display: grid;
  gap: 14px;
}

.jk-faq-item {
  background: var(--jk-bg);
  border: 1px solid var(--jk-border);
  border-radius: 12px;
  padding: 16px 18px;
}

.jk-faq-item h3 {
  margin: 0 0 8px;
  font-size: 1.02rem;
  color: var(--jk-text);
}

.jk-faq-item p {
  margin: 0;
  font-size: 0.94rem;
  color: var(--jk-text-muted);
  line-height: 1.65;
}
</style>
