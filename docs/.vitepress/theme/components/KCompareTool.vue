<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import brandsData from '../../../../data/ui/brands-ui.json';
import plansUi from '../../../../data/ui/plans-ui.json';

const selectedBrandIds = ref<string[]>(['guangsuyun', 'twilight', 'roxi']);
const favorites = ref<string[]>([]);
const copiedShareLink = ref(false);
const selectedPresetPlanId = ref('');

// Calculator 1: Yearly -> monthly equivalent
const yearlyTotalPrice = ref<number | null>(99);
const yearlyMonthlyEquivalent = computed(() => {
  if (!yearlyTotalPrice.value || yearlyTotalPrice.value <= 0) return null;
  return (yearlyTotalPrice.value / 12).toFixed(2);
});

// Calculator 2: Cycle nominal per-GB cost
const cyclePayAmount = ref<number | null>(25);
const cycleTrafficGb = ref<number | null>(168);
const cycleMultiplier = ref<number | null>(1);
const cyclePerGbCost = computed(() => {
  if (
    !cyclePayAmount.value ||
    cyclePayAmount.value <= 0 ||
    !cycleTrafficGb.value ||
    cycleTrafficGb.value <= 0 ||
    !cycleMultiplier.value ||
    cycleMultiplier.value <= 0
  ) {
    return null;
  }
  const effectiveGb = cycleTrafficGb.value / cycleMultiplier.value;
  return (cyclePayAmount.value / effectiveGb).toFixed(3);
});

// Calculator 3: One-time nominal per-GB cost & estimated months
const onetimePayAmount = ref<number | null>(147);
const onetimeTotalGb = ref<number | null>(247);
const estimatedMonthlyUsageGb = ref<number | null>(30);
const onetimePerGb = computed(() => {
  if (!onetimePayAmount.value || onetimePayAmount.value <= 0 || !onetimeTotalGb.value || onetimeTotalGb.value <= 0)
    return null;
  return (onetimePayAmount.value / onetimeTotalGb.value).toFixed(3);
});
const onetimeMonths = computed(() => {
  if (!onetimeTotalGb.value || onetimeTotalGb.value <= 0 || !estimatedMonthlyUsageGb.value || estimatedMonthlyUsageGb.value <= 0)
    return null;
  return (onetimeTotalGb.value / estimatedMonthlyUsageGb.value).toFixed(1);
});

// Calculator 4: Monthly traffic estimator
const videoHoursPerDay = ref<number>(1);
const workAiActive = ref<boolean>(true);
const devicesCount = ref<number>(2);
const estimatedMonthlyTraffic = computed(() => {
  const videoGb = Math.max(0, videoHoursPerDay.value) * 1.2 * 30;
  const aiWorkGb = workAiActive.value ? 18 : 6;
  const total = (videoGb + aiWorkGb) * Math.max(1, devicesCount.value * 0.65);
  return Math.round(total);
});

const importablePlans = computed(() =>
  plansUi.filter((p) => !p.isHistorical && p.priceCny && p.priceCny > 0 && p.trafficGb && p.trafficGb > 0)
);

const applyPresetPlan = () => {
  const p = importablePlans.value.find((item) => item.planId === selectedPresetPlanId.value);
  if (!p) return;
  if (p.billingCycle === 'yearly') {
    yearlyTotalPrice.value = p.priceCny;
    cyclePayAmount.value = p.priceCny;
    cycleTrafficGb.value = /每月/.test(p.trafficResetCycle) ? p.trafficGb! * 12 : p.trafficGb;
    cycleMultiplier.value = p.multiplier || 1;
  } else if (p.billingCycle === 'one_time') {
    onetimePayAmount.value = p.priceCny;
    onetimeTotalGb.value = p.trafficGb;
  } else {
    cyclePayAmount.value = p.priceCny;
    const mult =
      p.billingCycle === 'quarterly' && /每月/.test(p.trafficResetCycle)
        ? 3
        : p.billingCycle === 'semiannual' && /每月/.test(p.trafficResetCycle)
          ? 6
          : 1;
    cycleTrafficGb.value = p.trafficGb! * mult;
    cycleMultiplier.value = p.multiplier || 1;
  }
};

const syncUrlQuery = () => {
  if (typeof window === 'undefined') return;
  const url = new URL(window.location.href);
  url.searchParams.set('brands', selectedBrandIds.value.join(','));
  window.history.replaceState({}, '', url.toString());
};

// Toggle compare brand (max 4, min 2 recommended)
const toggleCompareBrand = (id: string) => {
  if (selectedBrandIds.value.includes(id)) {
    if (selectedBrandIds.value.length > 2) {
      selectedBrandIds.value = selectedBrandIds.value.filter((x) => x !== id);
    }
  } else if (selectedBrandIds.value.length < 4) {
    selectedBrandIds.value = [...selectedBrandIds.value, id];
  }
  syncUrlQuery();
};

const copyShareUrl = async () => {
  if (typeof window === 'undefined') return;
  syncUrlQuery();
  try {
    await navigator.clipboard?.writeText(window.location.href);
    copiedShareLink.value = true;
    setTimeout(() => {
      copiedShareLink.value = false;
    }, 2000);
  } catch {
    copiedShareLink.value = true;
  }
};

const comparedBrands = computed(() =>
  selectedBrandIds.value
    .map((id) => brandsData.find((b) => b.id === id))
    .filter((b): b is typeof brandsData[number] => Boolean(b))
);

const getBrandPlans = (brandId: string) =>
  plansUi.filter((p) => p.brandId === brandId).slice(0, 4);

const toggleFavorite = (id: string) => {
  if (favorites.value.includes(id)) {
    favorites.value = favorites.value.filter((x) => x !== id);
  } else {
    favorites.value = [...favorites.value, id];
  }
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('jk_favorite_brands', JSON.stringify(favorites.value));
  }
};

const clearFavorites = () => {
  favorites.value = [];
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('jk_favorite_brands');
  }
};

onMounted(() => {
  try {
    const params = new URLSearchParams(window.location.search);
    const qBrands = params.get('brands');
    if (qBrands) {
      const validIds = qBrands
        .split(',')
        .map((s) => s.trim())
        .filter((id) => brandsData.some((b) => b.id === id))
        .slice(0, 4);
      if (validIds.length >= 2) {
        selectedBrandIds.value = validIds;
      }
    }
    const saved = window.localStorage.getItem('jk_favorite_brands');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) favorites.value = parsed;
    }
  } catch {
    // ignore storage/query errors
  }
});
</script>

<template>
  <div class="jk-compare-root">
    <!-- Brand Selector -->
    <section class="jk-compare-box" aria-label="选择 2 至 4 家机场品牌进行对比">
      <div class="jk-compare-head">
        <div>
          <span class="jk-badge jk-badge-violet">K-Compare 横向比较</span>
          <h2>选择 2–4 家品牌客观对照（不生成虚构评分）</h2>
        </div>
        <div class="jk-compare-actions">
          <button type="button" class="jk-btn jk-btn-outline jk-share-btn" @click="copyShareUrl">
            {{ copiedShareLink ? '✓ 已生成并复制对比链接' : '复制当前对比链接' }}
          </button>
          <div class="jk-fav-bar">
            <span>本地收藏（{{ favorites.length }}）：</span>
            <span v-if="!favorites.length" class="jk-muted">暂无收藏</span>
            <template v-else>
              <span v-for="fid in favorites" :key="fid" class="jk-badge jk-badge-mint">
                {{ brandsData.find(b => b.id === fid)?.name || fid }}
              </span>
              <button type="button" class="jk-link-btn" @click="clearFavorites">清除记录</button>
            </template>
          </div>
        </div>
      </div>

      <div class="jk-brand-pills">
        <button
          v-for="b in brandsData"
          :key="b.id"
          type="button"
          class="jk-pill-btn"
          :class="{ 'is-selected': selectedBrandIds.includes(b.id) }"
          :disabled="!selectedBrandIds.includes(b.id) && selectedBrandIds.length >= 4"
          @click="toggleCompareBrand(b.id)"
        >
          {{ b.name }}
        </button>
      </div>

      <!-- Comparison Table -->
      <div class="jk-table-wrap" style="margin-top: 16px;">
        <table class="jk-table">
          <thead>
            <tr>
              <th>比较维度</th>
              <th v-for="b in comparedBrands" :key="b.id">
                <a :href="b.canonicalUrl">{{ b.name }}</a>
                <button
                  type="button"
                  class="jk-fav-btn"
                  :aria-label="`收藏${b.name}`"
                  @click="toggleFavorite(b.id)"
                >
                  {{ favorites.includes(b.id) ? '★ 已收藏' : '☆ 收藏' }}
                </button>
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>商业位置与档案状态</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.tierLabel }} · {{ b.archiveStatus }}</td>
            </tr>
            <tr>
              <td><strong>价格与套餐摘要</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.pricingSummary || '详见品牌档案' }}</td>
            </tr>
            <tr>
              <td><strong>典型套餐明细（前4条）</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">
                <ul v-if="getBrandPlans(b.id).length" style="margin: 0; padding-left: 16px;">
                  <li v-for="pl in getBrandPlans(b.id)" :key="pl.planId">
                    {{ pl.name }}：{{ pl.priceRaw }}（{{ pl.billingCycleLabel }} / {{ pl.trafficRaw || '未知流量' }}）
                  </li>
                </ul>
                <span v-else>无独立价格表（见上方摘要）</span>
              </td>
            </tr>
            <tr>
              <td><strong>客户端与订阅条件</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.clientCapabilities.summary }}</td>
            </tr>
            <tr>
              <td><strong>协议与线路资料</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">
                协议：{{ b.protocols.length ? b.protocols.join(' / ') : '未知' }}；线路：{{ b.routes.length ? b.routes.join(' / ') : '未知' }}
              </td>
            </tr>
            <tr>
              <td><strong>性能证据状态</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.performanceNote }}</td>
            </tr>
            <tr>
              <td><strong>核心限制与来源</strong></td>
              <td v-for="b in comparedBrands" :key="b.id">{{ b.limits || '请核对官网条款' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- One-click Import Preset Plan into Calculators -->
    <div class="jk-preset-bar">
      <label class="jk-preset-label">
        <span>一键导入站内真实套餐参数至下方计算器：</span>
        <select v-model="selectedPresetPlanId" @change="applyPresetPlan">
          <option value="">-- 选择任意在售记录套餐自动填表 --</option>
          <option v-for="p in importablePlans" :key="p.planId" :value="p.planId">
            {{ p.brandName }} · {{ p.name }}（{{ p.priceRaw }} / {{ p.billingCycleLabel }} / {{ p.trafficRaw }}）
          </option>
        </select>
      </label>
    </div>

    <!-- Four Transparent Cost Calculators -->
    <section class="jk-calc-grid" aria-label="四项消费成本与流量计算器">
      <div class="jk-calc-card">
        <h3>1. 年付折合月价计算器</h3>
        <p class="jk-calc-formula">公式：实际年付总金额 ÷ 12（仅作折算参考，实际需一次支付全年总额）</p>
        <label class="jk-calc-input">
          <span>实际年付总价（元）：</span>
          <input v-model.number="yearlyTotalPrice" type="number" min="0" step="1" />
        </label>
        <div class="jk-calc-out tabular-nums">
          <template v-if="yearlyMonthlyEquivalent !== null">
            折合约 <strong>{{ yearlyMonthlyEquivalent }} 元 / 月</strong>（实付 {{ yearlyTotalPrice }} 元）
          </template>
          <span v-else class="jk-warn-text">请输入大于 0 的年付总金额，缺少真实总价不予反推。</span>
        </div>
      </div>

      <div class="jk-calc-card">
        <h3>2. 周期套餐名义每 GB 成本</h3>
        <p class="jk-calc-formula">公式：周期实付金额 ÷（周期内名义可用总流量 ÷ 倍率）</p>
        <div class="jk-calc-row">
          <label class="jk-calc-input"><span>周期实付（元）</span><input v-model.number="cyclePayAmount" type="number" min="0" /></label>
          <label class="jk-calc-input"><span>名义流量（GB）</span><input v-model.number="cycleTrafficGb" type="number" min="0" /></label>
          <label class="jk-calc-input"><span>倍率</span><input v-model.number="cycleMultiplier" type="number" min="0.1" step="0.1" /></label>
        </div>
        <div class="jk-calc-out tabular-nums">
          <template v-if="cyclePerGbCost !== null">
            名义成本：<strong>{{ cyclePerGbCost }} 元 / GB</strong>（按月重置流量不可跨月结转）
          </template>
          <span v-else class="jk-warn-text">缺少金额、流量或倍率时拒绝输出无效计算。</span>
        </div>
      </div>

      <div class="jk-calc-card">
        <h3>3. 一次性流量成本与预计月数</h3>
        <p class="jk-calc-formula">公式：购买金额 ÷ 总流量；总流量 ÷ 预计月用量（非期限保证）</p>
        <div class="jk-calc-row">
          <label class="jk-calc-input"><span>一次性实付（元）</span><input v-model.number="onetimePayAmount" type="number" min="0" /></label>
          <label class="jk-calc-input"><span>总流量（GB）</span><input v-model.number="onetimeTotalGb" type="number" min="0" /></label>
          <label class="jk-calc-input"><span>预计月用量（GB）</span><input v-model.number="estimatedMonthlyUsageGb" type="number" min="0" /></label>
        </div>
        <div class="jk-calc-out tabular-nums">
          <template v-if="onetimePerGb !== null && onetimeMonths !== null">
            每 GB <strong>{{ onetimePerGb }} 元</strong>；预计约可用 <strong>{{ onetimeMonths }} 个月</strong>
          </template>
          <span v-else class="jk-warn-text">需全部填写大于 0 的数值，且预计月数不代表商家运营年限承诺。</span>
        </div>
      </div>

      <div class="jk-calc-card">
        <h3>4. 月度流量需求估算</h3>
        <p class="jk-calc-formula">按日常网页办公、AI 工具使用与流媒体时长保守估算</p>
        <div class="jk-calc-row">
          <label class="jk-calc-input"><span>日均视频小时</span><input v-model.number="videoHoursPerDay" type="number" min="0" max="16" step="0.5" /></label>
          <label class="jk-calc-input"><span>常用设备数</span><input v-model.number="devicesCount" type="number" min="1" max="10" /></label>
          <label class="jk-calc-check"><input v-model="workAiActive" type="checkbox" /> <span>含 AI 与远程办公</span></label>
        </div>
        <div class="jk-calc-out tabular-nums">
          参考月度需求：<strong>约 {{ estimatedMonthlyTraffic }} GB / 月</strong>（实际消耗受画质与倍率影响）
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.jk-compare-root {
  min-width: 0;
  max-width: 100%;
}

.jk-compare-box {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 16px;
  padding: 20px;
  margin-bottom: 18px;
  min-width: 0;
}

.jk-compare-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.jk-compare-head h2 {
  margin: 6px 0 0;
  border: none;
  padding: 0;
  font-size: 1.28rem;
}

.jk-compare-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.jk-share-btn {
  padding: 6px 12px;
  font-size: 0.82rem;
}

.jk-fav-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 0.84rem;
}

.jk-muted {
  color: var(--jk-text-muted);
}

.jk-link-btn {
  background: transparent;
  border: none;
  color: var(--jk-primary);
  cursor: pointer;
  font-size: 0.82rem;
  text-decoration: underline;
}

.jk-brand-pills {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.jk-pill-btn {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid var(--jk-border);
  background: var(--jk-bg);
  color: var(--jk-text);
  font-size: 0.84rem;
  font-weight: 600;
  cursor: pointer;
}

.jk-pill-btn.is-selected {
  background: var(--jk-primary);
  color: #FFFFFF;
  border-color: var(--jk-primary);
}

.jk-pill-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.jk-fav-btn {
  margin-left: 8px;
  padding: 2px 8px;
  border-radius: 6px;
  border: 1px solid var(--jk-border);
  background: var(--jk-surface);
  font-size: 0.76rem;
  cursor: pointer;
}

.jk-preset-bar {
  background: var(--jk-violet-soft);
  border: 1px solid #C7BEEA;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 18px;
}

.jk-preset-label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 0.88rem;
  font-weight: 700;
}

.jk-preset-label select {
  flex: 1;
  min-width: 220px;
  max-width: 100%;
  padding: 8px 12px;
  border-radius: 9px;
  border: 1px solid var(--jk-border);
  background: var(--jk-surface);
  font-size: 0.88rem;
}

.jk-calc-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}

@media (min-width: 768px) {
  .jk-calc-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.jk-calc-card {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 14px;
  padding: 18px;
  min-width: 0;
}

.jk-calc-card h3 {
  margin: 0 0 6px;
  font-size: 1.04rem;
}

.jk-calc-formula {
  font-size: 0.82rem;
  color: var(--jk-text-muted);
  margin: 0 0 12px;
}

.jk-calc-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(110px, 1fr));
  gap: 10px;
}

.jk-calc-input {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 0.82rem;
  font-weight: 600;
  min-width: 0;
}

.jk-calc-input input {
  width: 100%;
  min-width: 0;
  padding: 8px 10px;
  border: 1px solid var(--jk-border);
  border-radius: 8px;
  font-size: 0.9rem;
}

.jk-calc-check {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  margin-top: 18px;
}

.jk-calc-out {
  margin-top: 12px;
  padding: 10px 12px;
  background: var(--jk-violet-soft);
  border-radius: 9px;
  font-size: 0.92rem;
}

.jk-warn-text {
  color: var(--st-warn-text);
  font-size: 0.84rem;
}
</style>
