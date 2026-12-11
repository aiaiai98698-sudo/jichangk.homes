<script setup lang="ts">
import siteConfig from '../../../../data/site-config.json';

const gsyRegisterUrl = 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y';

// Strictly fixed 4 homepage tiers in fixed order: 月付 → 年付 → 一次性
// No smart sorting, no personalized badges, no dynamic reordering
const fixedPlans = [
  {
    slot: '第 1 档 · 月付',
    name: '极速版',
    price: '25 元 / 月',
    traffic: '168 GB / 月',
    cycleNote: '按月重置 · 全节点 1 倍率',
    discount: '半年9折 / 年付8折 / 两年75折 / 三年7折（原资料）'
  },
  {
    slot: '第 2 档 · 月付',
    name: '量子版',
    price: '68 元 / 月',
    traffic: '568 GB / 月',
    cycleNote: '按月重置 · 较大流量月付',
    discount: '具体折扣与条款以购买页为准'
  },
  {
    slot: '第 3 档 · 年付',
    name: '轻量版',
    price: '99 元 / 年',
    traffic: '69 GB / 月',
    cycleNote: '折合约 8.25 元/月（实付 99 元）',
    discount: '原资料注明不打折'
  },
  {
    slot: '第 4 档 · 一次性',
    name: '致敬斯诺克 147 永久套餐',
    price: '147 元 / 次',
    traffic: '247 GB 总流量',
    cycleNote: '一次性总流量（不代表无限流量或永久运营）',
    discount: '原资料注明不打折'
  }
];
</script>

<template>
  <section class="jk-flagship" aria-label="光速云第一主推旗舰区">
    <div class="jk-container">
      <div class="jk-flagship-top">
        <div>
          <div class="jk-flagship-tags">
            <span class="jk-badge" style="background: rgba(184, 231, 216, 0.16); color: #B8E7D8;">第一主推机场 · 商业推荐第 01 位</span>
            <span class="jk-badge" style="background: rgba(255, 255, 255, 0.12); color: #F1F5F9;">2020 年运营资料记载</span>
            <span class="jk-badge" style="background: rgba(114, 86, 199, 0.35); color: #EDE9FE;">自研客户端 + Clash / Shadowrocket</span>
          </div>
          <h2 class="jk-flagship-title">光速云｜七档套餐、IEPL/IPLC 资料与跨平台订阅双支持</h2>
          <p class="jk-flagship-desc">
            品牌资料记载采用 IEPL 专线与企业级内网专线架构，部分套餐含 IPLC 与 VLESS，覆盖香港×20、日本×10、新加坡×10、美国×10、台湾×5、马来西亚×2 等地区。站内已收录其 5 张 2026-08-19 实测解锁截图、1 张 2026-08-11 测速截图与 2026-10-19 历史文字记录。
          </p>
        </div>

        <div class="jk-flagship-cta-box">
          <div class="jk-coupon-box">
            <span class="jk-coupon-label">新人优惠码（原资料）</span>
            <code class="jk-coupon-code">AMM</code>
          </div>
          <a
            :href="gsyRegisterUrl"
            target="_blank"
            rel="nofollow sponsored noopener"
            class="jk-btn jk-btn-accent"
            style="width: 100%;"
          >
            前往光速云注册入口 →
          </a>
          <a href="/brands/guangsuyun/" class="jk-btn jk-btn-outline jk-flagship-detail-btn">
            阅读光速云万字旗舰深评
          </a>
          <p class="jk-disclosure-note">{{ siteConfig.disclosureText }}</p>
        </div>
      </div>

      <div class="jk-fixed-four-grid">
        <div v-for="plan in fixedPlans" :key="plan.name" class="jk-fixed-card">
          <div class="jk-fixed-slot">{{ plan.slot }}</div>
          <h3 class="jk-fixed-name">{{ plan.name }}</h3>
          <div class="jk-fixed-price tabular-nums">{{ plan.price }}</div>
          <div class="jk-fixed-traffic tabular-nums">{{ plan.traffic }}</div>
          <p class="jk-fixed-note">{{ plan.cycleNote }}</p>
          <p class="jk-fixed-discount">{{ plan.discount }}</p>
        </div>
      </div>

      <p class="jk-flagship-footnote">
        固定四档展示顺序：月付 → 年付 → 一次性（严禁智能排序或自动修改）。完整七档套餐（含 34 元流光版、138 元无界版、680 元定制版）与限制条款请见
        <a href="/brands/guangsuyun/" style="color: #B8E7D8; text-decoration: underline;">光速云品牌评测页</a>。
      </p>
    </div>
  </section>
</template>

<style scoped>
.jk-flagship {
  background: var(--jk-flagship-bg);
  color: #F1F5F9;
  padding: 40px 0;
}

.jk-flagship-top {
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;
  align-items: start;
  margin-bottom: 26px;
}

@media (min-width: 960px) {
  .jk-flagship-top {
    grid-template-columns: 1.5fr 0.9fr;
    gap: 32px;
  }
}

.jk-flagship-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 12px;
}

.jk-flagship-title {
  margin: 0 0 12px;
  font-size: clamp(1.35rem, 2.2vw, 1.85rem);
  color: #FFFFFF;
  line-height: 1.3;
  border: none;
  padding: 0;
}

.jk-flagship-desc {
  margin: 0;
  color: #CBD5E1;
  font-size: 0.96rem;
  line-height: 1.75;
}

.jk-flagship-cta-box {
  background: rgba(16, 24, 39, 0.45);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 14px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.jk-coupon-box {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  border-radius: 9px;
  background: rgba(255, 255, 255, 0.08);
}

.jk-coupon-label {
  font-size: 0.84rem;
  color: #CBD5E1;
}

.jk-coupon-code {
  font-family: var(--jk-mono);
  font-weight: 800;
  font-size: 1rem;
  color: #B8E7D8;
  background: transparent;
}

.jk-flagship-detail-btn {
  width: 100%;
  background: rgba(255, 255, 255, 0.08) !important;
  color: #FFFFFF !important;
  border-color: rgba(255, 255, 255, 0.22) !important;
}

.jk-flagship-detail-btn:hover {
  background: rgba(255, 255, 255, 0.16) !important;
}

.jk-disclosure-note {
  margin: 0;
  font-size: 0.76rem;
  color: #94A3B8;
  line-height: 1.5;
}

.jk-fixed-four-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 14px;
}

@media (min-width: 640px) {
  .jk-fixed-four-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .jk-fixed-four-grid {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.jk-fixed-card {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.15);
  border-radius: 13px;
  padding: 18px;
}

.jk-fixed-slot {
  font-size: 0.78rem;
  font-weight: 700;
  color: #B8E7D8;
  margin-bottom: 6px;
}

.jk-fixed-name {
  margin: 0 0 8px;
  font-size: 1.06rem;
  color: #FFFFFF;
}

.jk-fixed-price {
  font-size: 1.45rem;
  font-weight: 800;
  color: #FFFFFF;
  margin-bottom: 4px;
}

.jk-fixed-traffic {
  font-size: 0.96rem;
  font-weight: 700;
  color: #B8E7D8;
  margin-bottom: 8px;
}

.jk-fixed-note, .jk-fixed-discount {
  margin: 0 0 4px;
  font-size: 0.8rem;
  color: #CBD5E1;
  line-height: 1.5;
}

.jk-flagship-footnote {
  margin: 16px 0 0;
  font-size: 0.82rem;
  color: #94A3B8;
}
</style>
