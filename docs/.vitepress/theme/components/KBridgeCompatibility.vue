<script setup lang="ts">
import { ref, computed } from 'vue';
import brandsData from '../../../../data/ui/brands-ui.json';
import clientsData from '../../../../data/ui/clients-ui.json';
import platformsData from '../../../../data/platforms.json';
import compatData from '../../../../data/compatibility.json';
import plansUi from '../../../../data/ui/plans-ui.json';

const selectedPlatform = ref('windows');
const selectedClient = ref('clash-verge-rev');
const selectedBrand = ref('guangsuyun');
const selectedPlan = ref('all');
const matrixTab = ref<'brand_client' | 'client_os' | 'client_protocol' | 'plan_format' | 'plan_device'>('brand_client');
const matrixFilter = ref('');

const statusMeta: Record<string, { label: string; badge: string }> = {
  verified_compatible: { label: '已验证兼容', badge: 'jk-badge-ok' },
  vendor_supported: { label: '品牌资料支持', badge: 'jk-badge-mint' },
  conditional: { label: '条件支持', badge: 'jk-badge-warn' },
  unsupported: { label: '明确不支持', badge: 'jk-badge-fail' },
  pending: { label: '待核实', badge: 'jk-badge-unknown' },
  unknown: { label: '未知（非不支持）', badge: 'jk-badge-unknown' },
  not_tested: { label: '尚未实测', badge: 'jk-badge-unknown' }
};

const availableClients = computed(() =>
  clientsData.filter((c) => c.platformIds.includes(selectedPlatform.value))
);

const brandPlans = computed(() =>
  plansUi.filter((p) => p.brandId === selectedBrand.value)
);

const currentBrandObj = computed(() => brandsData.find((b) => b.id === selectedBrand.value));
const currentClientObj = computed(() => clientsData.find((c) => c.id === selectedClient.value));

const queryResult = computed(() => {
  const brand = currentBrandObj.value;
  const client = currentClientObj.value;
  if (!brand || !client) return null;

  // Check exact match in compatibilityData
  const exact = compatData.find(
    (r) =>
      r.brandId === selectedBrand.value &&
      r.clientId === selectedClient.value &&
      (selectedPlan.value === 'all' || r.planId === selectedPlan.value || r.planId === 'all' || r.planId === 'all-standard')
  );

  // Special explicit plan check for Kuaili
  if (selectedBrand.value === 'kuaili') {
    const isThirdParty = ['clash-verge-rev', 'shadowrocket', 'v2rayn', 'v2rayng', 'flclash', 'hiddify', 'karing', 'stash', 'openclash'].includes(selectedClient.value);
    if (isThirdParty && selectedPlan.value !== 'kuaili-onetime') {
      return {
        status: 'unsupported',
        ...statusMeta.unsupported,
        limitations: '快狸原资料注明：常规月付/周期套餐不支持第三方订阅，仅一次性套餐支持 Clash 与 Shadowrocket（且当前缺少一次性价格表）。',
        formats: '仅自研客户端（常规套餐）',
        source: '推广机场品牌清单 V2.2 · 快狸档案',
        priceNote: brand.pricingSummary
      };
    }
    if (isThirdParty && selectedPlan.value === 'kuaili-onetime') {
      return {
        status: 'conditional',
        ...statusMeta.conditional,
        limitations: '仅限快狸一次性套餐支持 Clash / Shadowrocket 第三方订阅，具体一次性价格表与格式细则待核实。',
        formats: 'Clash / Shadowrocket（条件支持）',
        source: '推广机场品牌清单 V2.2 · 快狸档案',
        priceNote: '当前资料缺少一次性套餐定价'
      };
    }
  }

  if (exact) {
    return {
      status: exact.status,
      ...(statusMeta[exact.status] || statusMeta.unknown),
      limitations: exact.limitations,
      formats: exact.formatIds.length ? exact.formatIds.join(' / ') : '未在资料中明确指定',
      source: brand.originalRecordRef || '推广机场品牌清单 V2.2',
      priceNote: brand.pricingSummary || '详见品牌档案'
    };
  }

  // Never infer compatibility solely from protocol match!
  if (brand.isHistorical) {
    return {
      status: 'unknown',
      ...statusMeta.unknown,
      limitations: `${brand.name} 属于历史档案，当前在售与客户端兼容状态均未知（未知不等于不支持）。`,
      formats: '未知',
      source: brand.originalRecordRef || '推广机场品牌清单 V2.2',
      priceNote: brand.pricingSummary
    };
  }

  if (brand.clientCapabilities.proprietary && !brand.clientCapabilities.thirdPartyGeneral) {
    return {
      status: 'pending',
      ...statusMeta.pending,
      limitations: `${brand.name} 资料主要列出专属/自研客户端，未明确是否兼容 ${client.name}，不凭协议自动推断兼容。`,
      formats: '待核实',
      source: brand.originalRecordRef || '推广机场品牌清单 V2.2',
      priceNote: brand.pricingSummary
    };
  }

  if (brand.clientCapabilities.thirdPartyGeneral) {
    return {
      status: 'vendor_supported',
      ...statusMeta.vendor_supported,
      limitations: `${brand.name} 资料列出支持第三方订阅（${brand.clientCapabilities.summary}）；实际导入 ${client.name} 前请核对具体格式（YAML/JSON/URI）与版本。`,
      formats: client.formats.join(' / ') || '待核对订阅链接类型',
      source: brand.originalRecordRef || '推广机场品牌清单 V2.2',
      priceNote: brand.pricingSummary
    };
  }

  return {
    status: 'unknown',
    ...statusMeta.unknown,
    limitations: `${brand.name} 原资料未提供针对 ${client.name} 的明确兼容记录，保持「未知」状态（绝不把缺失字段标为不支持）。`,
    formats: '未知',
    source: brand.originalRecordRef || '推广机场品牌清单 V2.2',
    priceNote: brand.pricingSummary
  };
});

const filteredBrands = computed(() => {
  const q = matrixFilter.value.trim().toLowerCase();
  if (!q) return brandsData;
  return brandsData.filter(
    (b) =>
      b.name.toLowerCase().includes(q) ||
      b.slug.toLowerCase().includes(q) ||
      b.clientCapabilities.summary.toLowerCase().includes(q)
  );
});

const getBrandClashStatus = (b: typeof brandsData[number]) => {
  if (b.id === 'kuaili') return { text: '条件支持（仅一次性）', cls: 'jk-badge-warn' };
  if (b.isHistorical) return { text: '未知（历史档案）', cls: 'jk-badge-unknown' };
  if (b.clientCapabilities.clashMentioned) return { text: '品牌资料支持', cls: 'jk-badge-mint' };
  if (b.clientCapabilities.thirdPartyGeneral) return { text: '待核实（称支持第三方）', cls: 'jk-badge-unknown' };
  if (b.clientCapabilities.proprietary) return { text: '待核实（列专属客户端）', cls: 'jk-badge-unknown' };
  return { text: '未知', cls: 'jk-badge-unknown' };
};

const getBrandRocketStatus = (b: typeof brandsData[number]) => {
  if (b.id === 'kuaili') return { text: '条件支持（仅一次性）', cls: 'jk-badge-warn' };
  if (b.isHistorical) return { text: '未知（历史档案）', cls: 'jk-badge-unknown' };
  if (b.clientCapabilities.shadowrocketMentioned) return { text: '品牌资料支持', cls: 'jk-badge-mint' };
  if (b.clientCapabilities.thirdPartyGeneral) return { text: '待核实（称支持第三方）', cls: 'jk-badge-unknown' };
  return { text: '未知', cls: 'jk-badge-unknown' };
};
</script>

<template>
  <div class="jk-kbridge">
    <!-- Interactive Query Card -->
    <section class="jk-query-panel" aria-label="K-Bridge 跨平台兼容性查询器">
      <div class="jk-query-header">
        <div>
          <span class="jk-badge jk-badge-violet">K-Bridge 交互查询</span>
          <h2>按设备、客户端与具体套餐核查真实兼容条件</h2>
        </div>
        <p class="jk-query-rule">判定原则：未知不等于不支持；不按单一协议自动推导全套订阅兼容；不采集私人订阅链接。</p>
      </div>

      <div class="jk-query-controls">
        <label class="jk-field">
          <span>1. 选择操作系统</span>
          <select v-model="selectedPlatform" @change="selectedClient = availableClients[0]?.id || 'clash-verge-rev'">
            <option v-for="p in platformsData" :key="p.id" :value="p.id">{{ p.name }} — {{ p.fullName }}</option>
          </select>
        </label>

        <label class="jk-field">
          <span>2. 选择目标客户端</span>
          <select v-model="selectedClient">
            <option v-for="c in availableClients" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </label>

        <label class="jk-field">
          <span>3. 选择机场品牌（34家）</span>
          <select v-model="selectedBrand" @change="selectedPlan = 'all'">
            <option v-for="b in brandsData" :key="b.id" :value="b.id">{{ String(b.rank).padStart(2, '0') }}. {{ b.name }}（{{ b.tierLabel }}）</option>
          </select>
        </label>

        <label class="jk-field">
          <span>4. 选择套餐或核查范围</span>
          <select v-model="selectedPlan">
            <option value="all">全部通用套餐 / 品牌默认口径</option>
            <option v-if="selectedBrand === 'kuaili'" value="kuaili-onetime">快狸 · 一次性套餐（第三方订阅特殊规则）</option>
            <option v-for="pl in brandPlans" :key="pl.planId" :value="pl.planId">
              {{ pl.name }}（{{ pl.priceRaw }} / {{ pl.billingCycleLabel }}）
            </option>
          </select>
        </label>
      </div>

      <div v-if="queryResult && currentBrandObj && currentClientObj" class="jk-query-result">
        <div class="jk-result-top">
          <div class="jk-result-title">
            <strong>{{ currentBrandObj.name }} × {{ currentClientObj.name }}（{{ selectedPlatform }}）</strong>
            <span class="jk-badge" :class="queryResult.badge">{{ queryResult.label }}</span>
          </div>
          <div class="jk-result-links">
            <a :href="currentBrandObj.canonicalUrl" class="jk-btn jk-btn-outline" style="padding: 6px 12px; font-size: 0.84rem;">查看品牌档案 →</a>
            <a :href="currentClientObj.canonicalUrl" class="jk-btn jk-btn-outline" style="padding: 6px 12px; font-size: 0.84rem;">查看客户端档案 →</a>
          </div>
        </div>

        <div class="jk-result-grid">
          <div class="jk-res-cell">
            <div class="jk-res-k">适用条件与限制</div>
            <div class="jk-res-v">{{ queryResult.limitations }}</div>
          </div>
          <div class="jk-res-cell">
            <div class="jk-res-k">配置 / 订阅格式</div>
            <div class="jk-res-v">{{ queryResult.formats }}</div>
          </div>
          <div class="jk-res-cell">
            <div class="jk-res-k">客户端授权条件</div>
            <div class="jk-res-v">{{ currentClientObj.licenseType }}</div>
          </div>
          <div class="jk-res-cell">
            <div class="jk-res-k">已知价格与来源</div>
            <div class="jk-res-v">{{ queryResult.priceNote }}（来源：{{ queryResult.source }}）</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Five Filterable Static Matrices -->
    <section class="jk-matrices" aria-label="五大专业兼容性矩阵">
      <div class="jk-matrix-bar">
        <div class="jk-tabs" role="tablist">
          <button type="button" role="tab" :aria-selected="matrixTab === 'brand_client'" :class="{ 'is-active': matrixTab === 'brand_client' }" @click="matrixTab = 'brand_client'">品牌 × 客户端（34家）</button>
          <button type="button" role="tab" :aria-selected="matrixTab === 'client_os'" :class="{ 'is-active': matrixTab === 'client_os' }" @click="matrixTab = 'client_os'">客户端 × 操作系统（28款）</button>
          <button type="button" role="tab" :aria-selected="matrixTab === 'client_protocol'" :class="{ 'is-active': matrixTab === 'client_protocol' }" @click="matrixTab = 'client_protocol'">客户端 × 内核与格式</button>
          <button type="button" role="tab" :aria-selected="matrixTab === 'plan_format'" :class="{ 'is-active': matrixTab === 'plan_format' }" @click="matrixTab = 'plan_format'">典型套餐 × 订阅限制</button>
          <button type="button" role="tab" :aria-selected="matrixTab === 'plan_device'" :class="{ 'is-active': matrixTab === 'plan_device' }" @click="matrixTab = 'plan_device'">套餐 × 设备并发权益</button>
        </div>
        <input
          v-if="matrixTab === 'brand_client'"
          v-model="matrixFilter"
          type="search"
          placeholder="筛选品牌或客户端条件..."
          aria-label="筛选品牌兼容性矩阵"
          class="jk-matrix-search"
        />
      </div>

      <!-- Matrix 1: Brand x Client -->
      <div v-show="matrixTab === 'brand_client'" class="jk-table-wrap">
        <table class="jk-table jk-sticky-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>机场品牌</th>
              <th>自研/专属客户端</th>
              <th>Clash 系列兼容</th>
              <th>Shadowrocket 兼容</th>
              <th>资料记载摘要与限制</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="b in filteredBrands" :key="b.id">
              <td class="tabular-nums">{{ String(b.rank).padStart(2, '0') }}</td>
              <td><a :href="b.canonicalUrl"><strong>{{ b.name }}</strong></a></td>
              <td>
                <span class="jk-badge" :class="b.clientCapabilities.proprietary ? 'jk-badge-mint' : 'jk-badge-unknown'">
                  {{ b.clientCapabilities.proprietary ? '资料记载支持' : '未见记载/未知' }}
                </span>
              </td>
              <td>
                <span class="jk-badge" :class="getBrandClashStatus(b).cls">{{ getBrandClashStatus(b).text }}</span>
              </td>
              <td>
                <span class="jk-badge" :class="getBrandRocketStatus(b).cls">{{ getBrandRocketStatus(b).text }}</span>
              </td>
              <td>{{ b.clientCapabilities.summary }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Matrix 2: Client x OS -->
      <div v-show="matrixTab === 'client_os'" class="jk-table-wrap">
        <table class="jk-table jk-sticky-table">
          <thead>
            <tr>
              <th>客户端</th>
              <th>Windows</th>
              <th>macOS</th>
              <th>Android</th>
              <th>iOS / iPadOS</th>
              <th>Linux</th>
              <th>OpenWrt</th>
              <th>授权方式</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in clientsData" :key="c.id">
              <td><a :href="c.canonicalUrl"><strong>{{ c.name }}</strong></a></td>
              <td v-for="os in ['windows', 'macos', 'android', 'ios', 'linux', 'openwrt']" :key="os">
                <span class="jk-badge" :class="c.platformIds.includes(os) ? 'jk-badge-ok' : 'jk-badge-unknown'">
                  {{ c.platformIds.includes(os) ? '资料支持' : '不适用' }}
                </span>
              </td>
              <td>{{ c.licenseType }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Matrix 3: Client x Core & Format -->
      <div v-show="matrixTab === 'client_protocol'" class="jk-table-wrap">
        <table class="jk-table jk-sticky-table">
          <thead>
            <tr>
              <th>客户端</th>
              <th>相关内核</th>
              <th>配置 / 订阅格式</th>
              <th>核心研究方向</th>
              <th>维护状态提示</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in clientsData" :key="c.id">
              <td><a :href="c.canonicalUrl"><strong>{{ c.name }}</strong></a></td>
              <td>{{ c.cores.length ? c.cores.join(' / ') : '独立或专有内核（以官方说明为准）' }}</td>
              <td>{{ c.formats.length ? c.formats.join(' / ') : '以官方说明为准' }}</td>
              <td>{{ c.focus }}</td>
              <td>{{ c.maintenanceStatus }}</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Matrix 4: Plan x Format Limitations -->
      <div v-show="matrixTab === 'plan_format'" class="jk-table-wrap">
        <table class="jk-table">
          <thead>
            <tr>
              <th>品牌与套餐范围</th>
              <th>订阅格式说明</th>
              <th>已知状态</th>
              <th>核心限制提示</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><a href="/brands/guangsuyun/">光速云（全系列）</a></td>
              <td>Clash YAML / Shadowrocket / 自研客户端</td>
              <td><span class="jk-badge jk-badge-mint">品牌资料支持</span></td>
              <td>原资料列出 VLESS 与 Clash/Shadowrocket，具体单档限制需核对面板。</td>
            </tr>
            <tr>
              <td><a href="/brands/kuaili/">快狸（常规月付 15–180 元）</a></td>
              <td>自研客户端专用</td>
              <td><span class="jk-badge jk-badge-fail">明确不支持第三方</span></td>
              <td>第三方订阅仅限一次性套餐，常规月付不能直接用于 Clash/Shadowrocket。</td>
            </tr>
            <tr>
              <td><a href="/brands/kuaili/">快狸（一次性套餐）</a></td>
              <td>Clash / Shadowrocket</td>
              <td><span class="jk-badge jk-badge-warn">条件支持</span></td>
              <td>原资料注明仅限一次性套餐，但当前资料库缺少一次性套餐价格明细。</td>
            </tr>
            <tr>
              <td><a href="/brands/flycat/">飞猫云（含 84 元学生版）</a></td>
              <td>专属客户端（第三方未知）</td>
              <td><span class="jk-badge jk-badge-unknown">未知</span></td>
              <td>第三方兼容字段缺失，未知不等于不支持。</td>
            </tr>
            <tr>
              <td><a href="/brands/roxi/">Roxi（VIP / SVIP / 免费档）</a></td>
              <td>客户端与协议均未给出</td>
              <td><span class="jk-badge jk-badge-unknown">未知</span></td>
              <td>原资料未记录客户端与协议要求，购买前须核对面板说明。</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Matrix 5: Plan x Device Entitlements -->
      <div v-show="matrixTab === 'plan_device'" class="jk-table-wrap">
        <table class="jk-table">
          <thead>
            <tr>
              <th>品牌</th>
              <th>代表套餐</th>
              <th>设备与同时在线资料</th>
              <th>关键核查点</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><a href="/brands/guangsuyun/">光速云</a></td>
              <td>极速版 / 轻量版 / 147 元 / 定制版</td>
              <td>前三档标注不限设备；定制版标注不限客户端数量与多端同时在线无门槛</td>
              <td>不限设备数量 ≠ 必然不限同时在线 IP，以对应档位说明为准</td>
            </tr>
            <tr>
              <td><a href="/brands/twilight/">暮光加速</a></td>
              <td>基础版 20 元 / 年付 109 元 / 不限时</td>
              <td>资料列多平台支持与多设备同时在线</td>
              <td>具体同时在线台数限制需在购买页核实</td>
            </tr>
            <tr>
              <td><a href="/brands/roxi/">Roxi</a></td>
              <td>免费档 / VIP / SVIP</td>
              <td>明确区分：免费档 1 台、VIP 3 台、SVIP 5 台同时在线</td>
              <td>设备台数随套餐档位阶梯变化，免费档每日限额未知</td>
            </tr>
            <tr>
              <td><a href="/brands/xingdaomeng/">星岛梦</a></td>
              <td>九档多周期产品</td>
              <td>资料列多设备支持</td>
              <td>不同周期额度与同时在线条款需按具体档位核实</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<style scoped>
.jk-query-panel {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 16px;
  padding: 22px;
  box-shadow: var(--jk-shadow);
  margin-bottom: 26px;
}

.jk-query-header h2 {
  margin: 8px 0 6px;
  border: none;
  padding: 0;
  font-size: 1.35rem;
}

.jk-query-rule {
  margin: 0 0 18px;
  font-size: 0.88rem;
  color: var(--jk-text-muted);
}

.jk-query-controls {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 768px) {
  .jk-query-controls {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1100px) {
  .jk-query-controls {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.jk-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--jk-text);
}

.jk-field select {
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--jk-border);
  background: var(--jk-bg);
  color: var(--jk-text);
  font-size: 0.9rem;
}

.jk-query-result {
  margin-top: 20px;
  padding: 18px;
  background: var(--jk-bg);
  border: 1px solid var(--jk-border);
  border-radius: 12px;
}

.jk-result-top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.jk-result-title {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  font-size: 1.04rem;
}

.jk-result-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.jk-result-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

@media (min-width: 768px) {
  .jk-result-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.jk-res-cell {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 10px;
  padding: 12px 14px;
}

.jk-res-k {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--jk-text-muted);
  margin-bottom: 4px;
}

.jk-res-v {
  font-size: 0.9rem;
  color: var(--jk-text);
}

.jk-matrix-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.jk-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.jk-tabs button {
  padding: 8px 14px;
  border-radius: 9px;
  border: 1px solid var(--jk-border);
  background: var(--jk-surface);
  color: var(--jk-text);
  font-weight: 600;
  font-size: 0.86rem;
  cursor: pointer;
}

.jk-tabs button.is-active {
  background: var(--jk-primary);
  color: #FFFFFF;
  border-color: var(--jk-primary);
}

.jk-matrix-search {
  padding: 8px 12px;
  border: 1px solid var(--jk-border);
  border-radius: 9px;
  min-width: 220px;
  font-size: 0.88rem;
}

.jk-sticky-table {
  display: table !important;
  min-width: 760px;
}

@media (min-width: 1024px) {
  .jk-sticky-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
  }
}
</style>
