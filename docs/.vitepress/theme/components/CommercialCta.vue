<script setup lang="ts">
import siteConfig from '../../../../data/site-config.json';

defineProps<{
  brandName: string;
  registerUrl: string;
  couponCode?: string | null;
  statusNote?: string;
  isHistorical?: boolean;
}>();
</script>

<template>
  <div class="jk-cta-box" :class="{ 'is-historical': isHistorical }">
    <div class="jk-cta-main">
      <div class="jk-cta-head">
        <strong>{{ brandName }} 原始注册与核验入口</strong>
        <span v-if="isHistorical" class="jk-badge jk-badge-warn">历史档案 · 在售状态未知</span>
        <span v-else class="jk-badge jk-badge-violet">原始记录保留 · 请核对购买页</span>
      </div>
      <p class="jk-cta-sub">
        {{ statusNote || '购买前请核对当前实际价格、流量重置周期、设备同时在线限制与退款条款。' }}
      </p>
      <p v-if="couponCode" class="jk-cta-coupon">
        资料记载优惠码 / 邀请码：<code>{{ couponCode }}</code>（具体折扣与适用套餐以官方购买页为准）
      </p>
      <p class="jk-cta-disclosure">{{ siteConfig.disclosureText }}</p>
    </div>

    <div class="jk-cta-actions">
      <a
        v-if="registerUrl"
        :href="registerUrl"
        target="_blank"
        rel="nofollow sponsored noopener"
        class="jk-btn"
        :class="isHistorical ? 'jk-btn-outline' : 'jk-btn-primary'"
      >
        {{ isHistorical ? `查看 ${brandName} 原记录入口` : `前往 ${brandName} 官网入口` }}
      </a>
    </div>
  </div>
</template>

<style scoped>
.jk-cta-box {
  margin: 22px 0;
  padding: 18px 20px;
  border: 1px solid #C7BEEA;
  background: var(--jk-violet-soft);
  border-radius: 13px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.jk-cta-box.is-historical {
  border-color: #E7B96B;
  background: var(--st-warn-bg);
}

@media (min-width: 768px) {
  .jk-cta-box {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.jk-cta-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}

.jk-cta-sub {
  margin: 0 0 4px;
  font-size: 0.9rem;
}

.jk-cta-coupon {
  margin: 4px 0;
  font-size: 0.88rem;
}

.jk-cta-disclosure {
  margin: 6px 0 0;
  font-size: 0.78rem;
  color: var(--jk-text-muted);
}

.jk-cta-actions {
  flex-shrink: 0;
}
</style>
