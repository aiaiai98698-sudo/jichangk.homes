<script setup lang="ts">
import measurementsData from '../../../../data/measurements.json';
import plansUi from '../../../../data/ui/plans-ui.json';

const props = defineProps<{
  mode: 'gsy-history' | 'gsy-regions' | 'monthly-price-bars';
}>();

const gsyHist = measurementsData[0];

const gsyRegionCounts = [
  { region: '香港', count: 20 },
  { region: '日本', count: 10 },
  { region: '新加坡', count: 10 },
  { region: '美国', count: 10 },
  { region: '台湾', count: 5 },
  { region: '马来西亚', count: 2 }
];

const monthlySamplePlans = plansUi
  .filter((p) => !p.isHistorical && p.billingCycle === 'monthly' && p.priceCny && p.priceCny <= 40 && p.trafficGb)
  .slice(0, 12);

const maxMbps = 529;
</script>

<template>
  <div class="jk-observatory">
    <template v-if="mode === 'gsy-history'">
      <div class="jk-obs-head">
        <div>
          <span class="jk-badge jk-badge-warn">历史文字记录 · 非本站独立实测</span>
          <h3>光速云 2026-10-19 非晚高峰历史测速记录</h3>
        </div>
        <span class="jk-obs-wm">机场跨 JichangK · jichangk.homes</span>
      </div>
      <p class="jk-obs-note">{{ gsyHist.limitations }}</p>

      <div class="jk-bars">
        <div v-for="r in gsyHist.regions" :key="r.region" class="jk-bar-row">
          <div class="jk-bar-label">{{ r.region }}</div>
          <div class="jk-bar-track">
            <div class="jk-bar-fill" :style="{ width: `${Math.round((r.downloadMbps / maxMbps) * 100)}%` }"></div>
          </div>
          <div class="jk-bar-val tabular-nums">{{ r.downloadMbps }} Mbps · {{ r.latencyMs }} ms</div>
        </div>
      </div>

      <div class="jk-table-wrap">
        <table class="jk-table">
          <thead>
            <tr>
              <th>地区</th>
              <th>延迟 (ms)</th>
              <th>下载速度 (Mbps)</th>
              <th>时段</th>
              <th>数据来源</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in gsyHist.regions" :key="r.region">
              <td>{{ r.region }}</td>
              <td class="tabular-nums">{{ r.latencyMs }}</td>
              <td class="tabular-nums">{{ r.downloadMbps }}</td>
              <td>{{ gsyHist.timeWindow }}</td>
              <td>{{ gsyHist.sourceLabel }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>

    <template v-else-if="mode === 'gsy-regions'">
      <div class="jk-obs-head">
        <div>
          <span class="jk-badge jk-badge-mint">品牌资料节点覆盖分布</span>
          <h3>光速云文档记载地区节点数量（不含未标注数量欧美地区）</h3>
        </div>
        <span class="jk-obs-wm">机场跨 JichangK · jichangk.homes</span>
      </div>
      <p class="jk-obs-note">仅统计原始资料明确给出数量的主要地区（另有英国、法国、德国、土耳其、泰国、巴西等未列具体数量），不代表实时在线节点总数。</p>
      <div class="jk-bars">
        <div v-for="item in gsyRegionCounts" :key="item.region" class="jk-bar-row">
          <div class="jk-bar-label">{{ item.region }}</div>
          <div class="jk-bar-track">
            <div class="jk-bar-fill jk-bar-mint" :style="{ width: `${Math.round((item.count / 20) * 100)}%` }"></div>
          </div>
          <div class="jk-bar-val tabular-nums">{{ item.count }} 个（资料记载）</div>
        </div>
      </div>
    </template>

    <template v-else-if="mode === 'monthly-price-bars'">
      <div class="jk-obs-head">
        <div>
          <span class="jk-badge jk-badge-violet">同周期月付价格对照</span>
          <h3>40 元以内月付在售记录套餐名义成本与流量对照（仅同周期比较）</h3>
        </div>
        <span class="jk-obs-wm">机场跨 JichangK · jichangk.homes</span>
      </div>
      <p class="jk-obs-note">严格仅对比月付周期套餐，不含年付折算价与历史档案品牌。</p>
      <div class="jk-table-wrap">
        <table class="jk-table">
          <thead>
            <tr>
              <th>品牌</th>
              <th>套餐名称</th>
              <th>实付月价</th>
              <th>月度流量</th>
              <th>名义每 GB 成本</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in monthlySamplePlans" :key="p.planId">
              <td><a :href="`/brands/${p.brandId}/`" style="color: #B8E7D8;">{{ p.brandName }}</a></td>
              <td>{{ p.name }}</td>
              <td class="tabular-nums">{{ p.priceRaw }}</td>
              <td class="tabular-nums">{{ p.trafficRaw }}</td>
              <td class="tabular-nums">{{ p.priceCny && p.trafficGb ? `${(p.priceCny / p.trafficGb).toFixed(3)} 元/GB` : '未知' }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </div>
</template>

<style scoped>
.jk-obs-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 10px;
}

.jk-obs-head h3 {
  margin: 8px 0 0;
  font-size: 1.12rem;
  border: none;
  padding: 0;
}

.jk-obs-wm {
  font-size: 0.76rem;
  color: var(--obs-muted);
  opacity: 0.35;
}

.jk-obs-note {
  font-size: 0.86rem;
  margin: 0 0 16px;
}

.jk-bars {
  display: grid;
  gap: 10px;
  margin-bottom: 18px;
}

.jk-bar-row {
  display: grid;
  grid-template-columns: 70px 1fr 160px;
  gap: 12px;
  align-items: center;
  font-size: 0.86rem;
}

@media (max-width: 560px) {
  .jk-bar-row {
    grid-template-columns: 1fr;
    gap: 6px;
    font-size: 0.82rem;
  }
  .jk-bar-val {
    text-align: left;
  }
}

.jk-bar-track {
  height: 12px;
  background: var(--obs-panel-2);
  border-radius: 999px;
  overflow: hidden;
}

.jk-bar-fill {
  height: 100%;
  background: linear-gradient(90deg, #7256C7, #54C6A0);
  border-radius: 999px;
}

.jk-bar-mint {
  background: linear-gradient(90deg, #359B8C, #B8E7D8);
}

.jk-bar-val {
  text-align: right;
  color: var(--obs-text);
}
</style>
