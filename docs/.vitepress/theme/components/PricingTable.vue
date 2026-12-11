<script setup lang="ts">
import { ref, computed } from 'vue';
import plansUi from '../../../../data/ui/plans-ui.json';

const props = defineProps<{
  cycleFilter?: string;
  includeHistorical?: boolean;
  hideControls?: boolean;
}>();

const activeCycle = ref(props.cycleFilter || 'monthly');
const maxPrice = ref<number | null>(null);
const sortBy = ref<'price_asc' | 'per_gb_asc' | 'traffic_desc'>('price_asc');

const cycleLabels: Record<string, string> = {
  monthly: '月付周期',
  quarterly: '季付周期',
  semiannual: '半年付周期',
  yearly: '年付周期',
  one_time: '一次性 / 不限时流量',
  historical: '历史档案价格快照（不参与现行对比）'
};

const filteredPlans = computed(() => {
  let list = plansUi.filter((p) => {
    if (activeCycle.value === 'historical') return p.isHistorical;
    if (!props.includeHistorical && p.isHistorical) return false;
    return p.billingCycle === activeCycle.value;
  });

  if (maxPrice.value && maxPrice.value > 0) {
    list = list.filter((p) => p.priceCny !== null && p.priceCny <= maxPrice.value!);
  }

  const getPerGb = (p: typeof list[number]) => {
    if (!p.priceCny || !p.trafficGb || p.trafficGb <= 0) return Infinity;
    const totalGb = p.billingCycle === 'yearly' && /每月/.test(p.trafficResetCycle) ? p.trafficGb * 12 : p.trafficGb;
    return p.priceCny / totalGb;
  };

  return [...list].sort((a, b) => {
    if (sortBy.value === 'price_asc') return (a.priceCny ?? 99999) - (b.priceCny ?? 99999);
    if (sortBy.value === 'traffic_desc') return (b.trafficGb ?? -1) - (a.trafficGb ?? -1);
    return getPerGb(a) - getPerGb(b);
  });
});

const formatPerGb = (p: typeof plansUi[number]) => {
  if (!p.priceCny || !p.trafficGb || p.trafficGb <= 0) return '缺字段不计算';
  const totalGb =
    p.billingCycle === 'yearly' && /每月/.test(p.trafficResetCycle)
      ? p.trafficGb * 12
      : p.billingCycle === 'quarterly' && /每月/.test(p.trafficResetCycle)
        ? p.trafficGb * 3
        : p.billingCycle === 'semiannual' && /每月/.test(p.trafficResetCycle)
          ? p.trafficGb * 6
          : p.trafficGb;
  return `${(p.priceCny / totalGb).toFixed(3)} 元/GB`;
};
</script>

<template>
  <div class="jk-pricing-box">
    <div v-if="!hideControls" class="jk-pricing-controls">
      <div class="jk-tabs" role="tablist" aria-label="按独立付款周期筛选（严禁跨周期混排）">
        <button
          v-for="(label, key) in cycleLabels"
          :key="key"
          type="button"
          role="tab"
          :aria-selected="activeCycle === key"
          :class="{ 'is-active': activeCycle === key }"
          @click="activeCycle = key"
        >
          {{ label }}
        </button>
      </div>

      <div class="jk-pricing-sub">
        <label>
          最高预算（元）：
          <input v-model.number="maxPrice" type="number" min="0" placeholder="不限" />
        </label>
        <label>
          排序方式：
          <select v-model="sortBy">
            <option value="price_asc">实际付款金额（低→高）</option>
            <option value="traffic_desc">标称流量额度（高→低）</option>
            <option value="per_gb_asc">名义每 GB 成本（低→高）</option>
          </select>
        </label>
      </div>
    </div>

    <div class="jk-table-wrap">
      <table class="jk-table">
        <thead>
          <tr>
            <th>品牌</th>
            <th>套餐名称</th>
            <th>付款周期</th>
            <th>实际付款</th>
            <th>流量与周期</th>
            <th>名义每 GB 成本</th>
            <th>状态与备注</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in filteredPlans" :key="p.planId">
            <td><a :href="`/brands/${p.brandId}/`"><strong>{{ p.brandName }}</strong></a></td>
            <td>{{ p.name }}</td>
            <td>{{ p.billingCycleLabel }}</td>
            <td class="tabular-nums">
              <strong>{{ p.priceRaw }}</strong>
              <span v-if="p.billingCycle === 'yearly' && p.priceCny" class="jk-sub-eq">
                （折合 {{ (p.priceCny / 12).toFixed(2) }} 元/月）
              </span>
            </td>
            <td class="tabular-nums">{{ p.trafficRaw || '缺失' }}（{{ p.trafficResetCycle }}）</td>
            <td class="tabular-nums">{{ formatPerGb(p) }}</td>
            <td>
              <span class="jk-badge" :class="p.isHistorical ? 'jk-badge-warn' : p.isLimited ? 'jk-badge-violet' : 'jk-badge-mint'">
                {{ p.isHistorical ? '历史快照' : p.isLimited ? '限量/节日档' : '资料记录' }}
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.jk-pricing-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
}

.jk-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.jk-tabs button {
  padding: 7px 14px;
  border-radius: 9px;
  border: 1px solid var(--jk-border);
  background: var(--jk-surface);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
}

.jk-tabs button.is-active {
  background: var(--jk-primary);
  color: #FFFFFF;
  border-color: var(--jk-primary);
}

.jk-pricing-sub {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  font-size: 0.86rem;
  align-items: center;
}

.jk-pricing-sub input,
.jk-pricing-sub select {
  padding: 6px 10px;
  border: 1px solid var(--jk-border);
  border-radius: 8px;
  margin-left: 4px;
}

.jk-sub-eq {
  display: block;
  font-size: 0.76rem;
  color: var(--jk-text-muted);
}
</style>
