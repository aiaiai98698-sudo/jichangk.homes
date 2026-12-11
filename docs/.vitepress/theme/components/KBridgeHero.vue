<script setup lang="ts">
import { ref, onMounted } from 'vue';

const activePlatform = ref('windows');
const glowX = ref(50);
const glowY = ref(50);

const platforms = [
  { id: 'windows', label: 'Windows', href: '/platforms/windows/', tip: 'Clash Verge Rev / v2rayN / FlClash · 支持系统代理与 TUN' },
  { id: 'macos', label: 'macOS', href: '/platforms/macos/', tip: '区分 Apple Silicon 与 Intel · 支持 Surge Mac / Clash Verge Rev' },
  { id: 'android', label: 'Android', href: '/platforms/android/', tip: 'v2rayNG / Clash Meta / FlClash · 依赖系统 VpnService' },
  { id: 'ios', label: 'iOS / iPadOS', href: '/platforms/ios/', tip: 'Shadowrocket / Stash / Surge 5 · App Store 正版获取' },
  { id: 'linux', label: 'Linux', href: '/platforms/linux/', tip: 'v2rayA / sing-box / Clash Verge Rev · TUN 需权限核对' },
  { id: 'openwrt', label: 'OpenWrt', href: '/platforms/openwrt/', tip: 'OpenClash / PassWall2 / Nikki / HomeProxy · 核对固件防火墙' }
];

const currentTip = () => platforms.find((p) => p.id === activePlatform.value)?.tip || '';

const onMouseMove = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement;
  if (!target) return;
  const rect = target.getBoundingClientRect();
  glowX.value = Math.round(((e.clientX - rect.left) / rect.width) * 100);
  glowY.value = Math.round(((e.clientY - rect.top) / rect.height) * 100);
};

const reducedMotion = ref(false);
onMounted(() => {
  reducedMotion.value = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
});
</script>

<template>
  <section
    class="jk-hero"
    :style="reducedMotion ? {} : { '--glow-x': `${glowX}%`, '--glow-y': `${glowY}%` }"
    @mousemove="onMouseMove"
  >
    <div class="jk-container">
      <div class="jk-hero-grid">
        <div class="jk-hero-left">
          <div class="jk-hero-kicker">
            <span class="jk-badge jk-badge-violet">Kinetic · Knowledge · Konnect</span>
            <span class="jk-hero-slogan">跨越设备边界，连接更多可能。</span>
          </div>

          <h1 class="jk-hero-h1">
            机场推荐与跨平台使用指南：机场排行榜、品牌评测、客户端及套餐价格
          </h1>

          <p class="jk-hero-desc">
            机场跨（JichangK）汇集 34 家机场品牌、231 条原始套餐价格记录、28 份跨平台客户端档案、订阅格式研究、AI 工具及免费资源，通过真实资料、原创评测与兼容性研究，帮助用户理清不同网络服务的设备支持、使用条件与实际消费成本。
          </p>

          <div class="jk-hero-ctas">
            <a href="/recommend/" class="jk-btn jk-btn-primary">浏览机场推荐与排行榜</a>
            <a href="/compatibility/" class="jk-btn jk-btn-accent">K-Bridge 跨平台兼容查询</a>
            <a href="/brands/guangsuyun/" class="jk-btn jk-btn-outline">光速云旗舰深评</a>
          </div>
        </div>

        <div class="jk-hero-right">
          <div class="jk-bridge-diagram">
            <div class="jk-bridge-head">
              <span class="jk-badge jk-badge-mint">数字连接之桥 · 技术概念视觉示意</span>
              <span class="jk-bridge-sub">非真实网络测试或实时连接状态</span>
            </div>

            <svg
              width="520"
              height="270"
              viewBox="0 0 520 270"
              fill="none"
              role="img"
              aria-label="跨平台设备与机场跨连接核心概念示意图"
              class="jk-bridge-svg"
            >
              <!-- Left Device Nodes -->
              <g class="jk-node" @click="activePlatform = 'windows'">
                <rect x="16" y="18" width="128" height="44" rx="10" :fill="activePlatform === 'windows' ? '#F0EDFA' : '#FFFFFF'" :stroke="activePlatform === 'windows' ? '#7256C7' : '#DFE0EA'" stroke-width="1.8" />
                <text x="34" y="45" font-size="13" font-weight="700" fill="#28263B">Windows 桌面</text>
              </g>
              <g class="jk-node" @click="activePlatform = 'macos'">
                <rect x="16" y="76" width="128" height="44" rx="10" :fill="activePlatform === 'macos' ? '#F0EDFA' : '#FFFFFF'" :stroke="activePlatform === 'macos' ? '#7256C7' : '#DFE0EA'" stroke-width="1.8" />
                <text x="34" y="103" font-size="13" font-weight="700" fill="#28263B">macOS 电脑</text>
              </g>
              <g class="jk-node" @click="activePlatform = 'linux'">
                <rect x="16" y="134" width="128" height="44" rx="10" :fill="activePlatform === 'linux' ? '#F0EDFA' : '#FFFFFF'" :stroke="activePlatform === 'linux' ? '#7256C7' : '#DFE0EA'" stroke-width="1.8" />
                <text x="34" y="161" font-size="13" font-weight="700" fill="#28263B">Linux 终端</text>
              </g>
              <g class="jk-node" @click="activePlatform = 'openwrt'">
                <rect x="16" y="192" width="128" height="44" rx="10" :fill="activePlatform === 'openwrt' ? '#F0EDFA' : '#FFFFFF'" :stroke="activePlatform === 'openwrt' ? '#7256C7' : '#DFE0EA'" stroke-width="1.8" />
                <text x="34" y="219" font-size="13" font-weight="700" fill="#28263B">OpenWrt 路由</text>
              </g>

              <!-- Bridge Animated Paths -->
              <path d="M144 40 C205 40, 200 128, 232 128" stroke="#7256C7" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />
              <path d="M144 98 C195 98, 200 128, 232 128" stroke="#7256C7" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />
              <path d="M144 156 C195 156, 200 128, 232 128" stroke="#359B8C" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />
              <path d="M144 214 C205 214, 200 128, 232 128" stroke="#359B8C" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />

              <!-- Center Konnect Core -->
              <rect x="220" y="74" width="108" height="108" rx="20" fill="#343053" stroke="#7256C7" stroke-width="2" />
              <text x="274" y="114" text-anchor="middle" font-size="12" font-weight="700" fill="#B8E7D8">K-BRIDGE</text>
              <text x="274" y="135" text-anchor="middle" font-size="14" font-weight="800" fill="#FFFFFF">格式 · 内核</text>
              <text x="274" y="156" text-anchor="middle" font-size="11" fill="#B3C0D1">YAML / JSON / URI</text>

              <!-- Right Paths -->
              <path d="M328 128 C355 128, 355 68, 376 68" stroke="#359B8C" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />
              <path d="M328 128 C355 128, 355 128, 376 128" stroke="#7256C7" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />
              <path d="M328 128 C355 128, 355 188, 376 188" stroke="#359B8C" stroke-width="2" stroke-dasharray="5 5" class="jk-flow-line" />

              <!-- Right Mobile & Knowledge Nodes -->
              <g class="jk-node" @click="activePlatform = 'android'">
                <rect x="376" y="42" width="128" height="48" rx="10" :fill="activePlatform === 'android' ? '#E7F4F0' : '#FFFFFF'" :stroke="activePlatform === 'android' ? '#359B8C' : '#DFE0EA'" stroke-width="1.8" />
                <text x="394" y="71" font-size="13" font-weight="700" fill="#28263B">Android 手机</text>
              </g>
              <g class="jk-node" @click="activePlatform = 'ios'">
                <rect x="376" y="104" width="128" height="48" rx="10" :fill="activePlatform === 'ios' ? '#E7F4F0' : '#FFFFFF'" :stroke="activePlatform === 'ios' ? '#359B8C' : '#DFE0EA'" stroke-width="1.8" />
                <text x="394" y="133" font-size="13" font-weight="700" fill="#28263B">iPhone / iPad</text>
              </g>
              <g>
                <rect x="376" y="166" width="128" height="48" rx="10" fill="#F0EDFA" stroke="#7256C7" stroke-width="1.5" />
                <text x="392" y="195" font-size="12.5" font-weight="700" fill="#5D42B0">34 品牌事实底座</text>
              </g>
            </svg>

            <div class="jk-bridge-tip">
              <strong>当前焦点平台（{{ platforms.find(p => p.id === activePlatform)?.label }}）：</strong>
              <span>{{ currentTip() }}</span>
              <a :href="platforms.find(p => p.id === activePlatform)?.href">查看指南 →</a>
            </div>
          </div>
        </div>
      </div>

      <!-- Six Platforms Quick Bar -->
      <div class="jk-os-bar" aria-label="六大操作系统快捷入口">
        <a
          v-for="p in platforms"
          :key="p.id"
          :href="p.href"
          class="jk-os-pill"
          @mouseenter="activePlatform = p.id"
        >
          <span class="jk-os-name">{{ p.label }}</span>
          <span class="jk-os-arrow">指南 →</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.jk-hero {
  position: relative;
  padding: 36px 0 30px;
  background: radial-gradient(circle at var(--glow-x, 50%) var(--glow-y, 40%), rgba(114, 86, 199, 0.08), transparent 48%),
              linear-gradient(180deg, #FFFFFF 0%, #FAFAFC 100%);
  border-bottom: 1px solid var(--jk-border);
}

.jk-hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 28px;
  align-items: center;
}

@media (min-width: 1024px) {
  .jk-hero-grid {
    grid-template-columns: 1.12fr 1fr;
    gap: 36px;
  }
}

.jk-hero-kicker {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.jk-hero-slogan {
  font-size: 0.96rem;
  font-weight: 700;
  color: var(--jk-accent);
}

.jk-hero-h1 {
  font-size: clamp(1.65rem, 3vw, 2.35rem);
  line-height: 1.28;
  font-weight: 800;
  color: var(--jk-text);
  margin: 0 0 16px;
}

.jk-hero-desc {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--jk-text-muted);
  margin: 0 0 22px;
}

.jk-hero-ctas {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.jk-bridge-diagram {
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 16px;
  padding: 16px;
  box-shadow: var(--jk-shadow);
}

.jk-bridge-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.jk-bridge-sub {
  font-size: 0.78rem;
  color: var(--jk-text-muted);
}

.jk-bridge-svg {
  width: 100%;
  height: auto;
}

.jk-node {
  cursor: pointer;
}

.jk-flow-line {
  animation: jkFlow 18s linear infinite;
}

@keyframes jkFlow {
  to {
    stroke-dashoffset: -160;
  }
}

.jk-bridge-tip {
  margin-top: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--jk-bg);
  border: 1px solid var(--jk-border);
  font-size: 0.84rem;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}

.jk-os-bar {
  margin-top: 26px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

@media (min-width: 640px) {
  .jk-os-bar {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (min-width: 1024px) {
  .jk-os-bar {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }
}

.jk-os-pill {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 14px;
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 11px;
  color: var(--jk-text);
  font-weight: 700;
  font-size: 0.9rem;
  text-decoration: none !important;
  transition: border-color 140ms ease, transform 140ms ease;
}

.jk-os-pill:hover {
  border-color: var(--jk-primary);
  transform: translateY(-2px);
}

.jk-os-arrow {
  font-size: 0.78rem;
  color: var(--jk-primary);
  font-weight: 600;
}
</style>
