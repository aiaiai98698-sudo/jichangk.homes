<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vitepress';

const route = useRoute();

interface NavChild {
  label: string;
  href: string;
  desc: string;
}

interface NavItem {
  label: string;
  href: string;
  children: NavChild[];
}

const navItems: NavItem[] = [
  {
    label: '机场推荐',
    href: '/recommend/',
    children: [
      { label: '综合机场推荐', href: '/recommend/', desc: '第一主推光速云与 15 家重点推荐' },
      { label: '分维度对照参考', href: '/recommend/ranking/', desc: '稳定、专线、低价与多设备选型维度' },
      { label: '品牌优惠与入口', href: '/offers/', desc: '原始推广链接与优惠码适用范围' }
    ]
  },
  {
    label: '跨端指南',
    href: '/platforms/',
    children: [
      { label: '六大平台总览', href: '/platforms/', desc: '多设备共用与系统权限差异' },
      { label: 'Windows 指南', href: '/platforms/windows/', desc: 'x64/ARM64、系统代理与 TUN' },
      { label: 'macOS 指南', href: '/platforms/macos/', desc: 'Apple Silicon/Intel 与权限校验' },
      { label: 'Android 指南', href: '/platforms/android/', desc: 'VpnService 与官方发行渠道' },
      { label: 'iOS / iPadOS 指南', href: '/platforms/ios/', desc: 'Shadowrocket/Stash 与商店核对' },
      { label: 'Linux 指南', href: '/platforms/linux/', desc: 'AppImage/deb 与 TUN 内核权限' },
      { label: 'OpenWrt 指南', href: '/platforms/openwrt/', desc: 'fw3/fw4 防火墙与路由器插件' }
    ]
  },
  {
    label: '客户端中心',
    href: '/clients/',
    children: [
      { label: '28 份客户端大全', href: '/clients/', desc: '按平台、内核与开源状态检索' },
      { label: 'Clash Verge Rev', href: '/clients/clash-verge-rev/', desc: 'Mihomo 桌面图形客户端' },
      { label: 'Shadowrocket', href: '/clients/shadowrocket/', desc: 'iOS / iPadOS 经典付费客户端' },
      { label: 'v2rayN 详解', href: '/clients/v2rayn/', desc: 'Xray / sing-box 多核心客户端' },
      { label: 'sing-box 生态', href: '/clients/sing-box/', desc: '通用统一内核与 JSON 生态' },
      { label: 'OpenClash 详解', href: '/clients/openclash/', desc: 'OpenWrt 路由器端代理方案' }
    ]
  },
  {
    label: '品牌评测',
    href: '/brands/',
    children: [
      { label: '34 家品牌数据库', href: '/brands/', desc: '完整收录档案与原始价格表' },
      { label: '光速云旗舰深评', href: '/brands/guangsuyun/', desc: '7 档套餐、IEPL/IPLC 与 6 份证据图' },
      { label: '品牌评测聚合', href: '/reviews/', desc: '评测方法、实测批次与代表评测' }
    ]
  },
  {
    label: '套餐价格',
    href: '/pricing/',
    children: [
      { label: '全站套餐价格库', href: '/pricing/', desc: '231 条原始含价记录与口径说明' },
      { label: '分周期价格排行', href: '/pricing/ranking/', desc: '月付/年付/一次性严格独立排序' },
      { label: '年付机场研究', href: '/pricing/yearly/', desc: '年付实付金额与折合月价陷阱' },
      { label: '不限时一次性流量', href: '/pricing/one-time/', desc: '一次性流量总价与使用边界' },
      { label: '品牌横向比较', href: '/compare/', desc: '2-4 家品牌与套餐并行对照' },
      { label: '消费决策计算器', href: '/tools/', desc: '年付折算、每 GB 成本与核查清单' }
    ]
  },
  {
    label: '应用场景',
    href: '/scenarios/',
    children: [
      { label: '跨设备与应用指南', href: '/scenarios/', desc: '手机电脑共用、办公与流量分级' },
      { label: 'K-Bridge 兼容查询', href: '/compatibility/', desc: '系统→客户端→品牌→套餐 7 态核查' }
    ]
  },
  {
    label: '技术知识',
    href: '/knowledge/',
    children: [
      { label: '技术知识总索引', href: '/knowledge/', desc: 'K-Format、协议、证据与排障' },
      { label: 'K-Format 订阅格式', href: '/formats/', desc: '订阅、内核与协议分层原理' },
      { label: 'Clash YAML 详解', href: '/formats/clash-yaml/', desc: 'Mihomo 配置字段与安全提示' },
      { label: '代理协议百科', href: '/protocols/', desc: 'VLESS / Trojan / SS / Hysteria 2' },
      { label: '网络线路百科', href: '/network/', desc: 'IEPL / IPLC / BGP / IP 属性与延迟' },
      { label: 'K-Evidence 证据库', href: '/evidence/', desc: '24 张原始测速与解锁截图档案' },
      { label: '网络观测研究报告', href: '/lab/', desc: '观测台图表与历史性能解读' },
      { label: '跨平台故障诊断', href: '/diagnostics/', desc: '规则式排查器与 12 类常见故障' },
      { label: '风险与替代情报', href: '/intel/', desc: '跑路预警口径、订阅安全与避坑' }
    ]
  },
  {
    label: '工具资源',
    href: '/resources/',
    children: [
      { label: '48 份免费资源分享', href: '/resources/', desc: '网络检测、SEO、建站、字体与开源软件' },
      { label: '45 份 AI 工具中心', href: '/ai/', desc: '对话、编程、搜索、图像视频与本地 AI' }
    ]
  }
];

const openIndex = ref<number | null>(null);
const mobileOpen = ref(false);
const mobileExpanded = ref<number | null>(null);
let closeTimer: ReturnType<typeof setTimeout> | null = null;

const cancelClose = () => {
  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }
};

const handleMouseEnter = (idx: number) => {
  cancelClose();
  openIndex.value = idx;
};

const handleMouseLeave = () => {
  cancelClose();
  closeTimer = setTimeout(() => {
    openIndex.value = null;
  }, 220);
};

const toggleClick = (idx: number) => {
  openIndex.value = openIndex.value === idx ? null : idx;
};

const closeAll = () => {
  openIndex.value = null;
  mobileOpen.value = false;
};

const onKeyDown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    closeAll();
  }
};

onMounted(() => {
  window.addEventListener('keydown', onKeyDown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', onKeyDown);
  cancelClose();
});
</script>

<template>
  <header class="jk-header">
    <div class="jk-container jk-header-inner">
      <a href="/" class="jk-brand-link" aria-label="机场跨 JichangK 首页">
        <img src="/brand/logo.svg" alt="机场跨 JichangK" width="188" height="44" class="jk-logo-img" />
      </a>

      <nav class="jk-desktop-nav" aria-label="主导航">
        <div
          v-for="(item, idx) in navItems"
          :key="item.href"
          class="jk-nav-item"
          @mouseenter="handleMouseEnter(idx)"
          @mouseleave="handleMouseLeave"
        >
          <div class="jk-nav-trigger-wrap">
            <a
              :href="item.href"
              class="jk-nav-link"
              :class="{ 'is-active': route.path.startsWith(item.href) }"
              @click="openIndex = null"
            >
              {{ item.label }}
            </a>
            <button
              type="button"
              class="jk-nav-chevron"
              :aria-expanded="openIndex === idx"
              :aria-label="`展开${item.label}子菜单`"
              @click="toggleClick(idx)"
            >
              ▾
            </button>
          </div>

          <div
            v-show="openIndex === idx"
            class="jk-mega-bridge"
            @mouseenter="cancelClose"
            @mouseleave="handleMouseLeave"
          >
            <div class="jk-mega-panel" role="menu">
              <a
                v-for="sub in item.children"
                :key="sub.href"
                :href="sub.href"
                class="jk-mega-link"
                role="menuitem"
                @click="openIndex = null"
              >
                <span class="jk-mega-title">{{ sub.label }}</span>
                <span class="jk-mega-desc">{{ sub.desc }}</span>
              </a>
            </div>
          </div>
        </div>
      </nav>

      <div class="jk-header-actions">
        <a href="/search/" class="jk-search-btn" aria-label="站内全文搜索">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <span class="jk-search-text">搜索</span>
        </a>
        <a href="/compatibility/" class="jk-compat-pill">兼容查询</a>
        <button
          type="button"
          class="jk-mobile-toggle"
          :aria-expanded="mobileOpen"
          aria-label="打开或关闭导航菜单"
          @click="mobileOpen = !mobileOpen"
        >
          <span v-if="!mobileOpen">☰</span>
          <span v-else>✕</span>
        </button>
      </div>
    </div>

    <div v-if="mobileOpen" class="jk-mobile-drawer">
      <div class="jk-container jk-mobile-inner">
        <div v-for="(item, idx) in navItems" :key="item.href" class="jk-mobile-group">
          <div class="jk-mobile-head">
            <a :href="item.href" class="jk-mobile-top-link" @click="closeAll">{{ item.label }}</a>
            <button
              type="button"
              class="jk-mobile-expand"
              :aria-expanded="mobileExpanded === idx"
              :aria-label="`展开${item.label}`"
              @click="mobileExpanded = mobileExpanded === idx ? null : idx"
            >
              {{ mobileExpanded === idx ? '−' : '+' }}
            </button>
          </div>
          <div v-if="mobileExpanded === idx" class="jk-mobile-sub">
            <a
              v-for="sub in item.children"
              :key="sub.href"
              :href="sub.href"
              class="jk-mobile-sub-link"
              @click="closeAll"
            >
              {{ sub.label }}
            </a>
          </div>
        </div>
        <div class="jk-mobile-footer-links">
          <a href="/search/" class="jk-btn jk-btn-outline" @click="closeAll">全站搜索</a>
          <a href="/compatibility/" class="jk-btn jk-btn-primary" @click="closeAll">K-Bridge 兼容查询</a>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.jk-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--jk-border);
}

.jk-header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  height: 68px;
}

.jk-brand-link {
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
}

.jk-logo-img {
  width: 164px;
  height: 38px;
}

@media (min-width: 1200px) {
  .jk-logo-img {
    width: 180px;
    height: 42px;
  }
}

.jk-desktop-nav {
  display: none;
  align-items: center;
  gap: 4px;
}

@media (min-width: 1080px) {
  .jk-desktop-nav {
    display: flex;
  }
}

.jk-nav-item {
  position: relative;
}

.jk-nav-trigger-wrap {
  display: flex;
  align-items: center;
}

.jk-nav-link {
  display: inline-block;
  padding: 8px 8px;
  font-size: 0.91rem;
  font-weight: 600;
  color: var(--jk-text);
  border-radius: 8px;
  white-space: nowrap;
}

.jk-nav-link:hover,
.jk-nav-link.is-active {
  color: var(--jk-primary);
  background: var(--jk-violet-soft);
  text-decoration: none;
}

.jk-nav-chevron {
  background: transparent;
  border: none;
  color: var(--jk-text-muted);
  font-size: 0.72rem;
  padding: 6px 3px;
  cursor: pointer;
}

/* Invisible hover bridge prevents immediate close when moving mouse down */
.jk-mega-bridge {
  position: absolute;
  top: 100%;
  left: -16px;
  padding-top: 10px;
  z-index: 200;
}

.jk-mega-panel {
  min-width: 280px;
  max-width: 340px;
  background: var(--jk-surface);
  border: 1px solid var(--jk-border);
  border-radius: 14px;
  padding: 10px;
  box-shadow: 0 16px 40px rgba(40, 38, 59, 0.14);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.jk-mega-link {
  display: flex;
  flex-direction: column;
  padding: 8px 12px;
  border-radius: 9px;
  text-decoration: none !important;
}

.jk-mega-link:hover {
  background: var(--jk-violet-soft);
}

.jk-mega-title {
  font-size: 0.9rem;
  font-weight: 700;
  color: var(--jk-text);
}

.jk-mega-desc {
  font-size: 0.78rem;
  color: var(--jk-text-muted);
  line-height: 1.4;
}

.jk-header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.jk-search-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 11px;
  border: 1px solid var(--jk-border);
  border-radius: 9px;
  color: var(--jk-text);
  font-size: 0.86rem;
  font-weight: 600;
  background: var(--jk-bg);
  text-decoration: none !important;
}

.jk-search-btn:hover {
  border-color: var(--jk-primary);
  color: var(--jk-primary);
}

.jk-search-text {
  display: none;
}

@media (min-width: 640px) {
  .jk-search-text {
    display: inline;
  }
}

.jk-compat-pill {
  display: none;
  padding: 7px 12px;
  border-radius: 9px;
  background: var(--jk-primary);
  color: #FFFFFF !important;
  font-size: 0.86rem;
  font-weight: 600;
  white-space: nowrap;
  text-decoration: none !important;
}

.jk-compat-pill:hover {
  background: var(--jk-primary-hover);
}

@media (min-width: 480px) {
  .jk-compat-pill {
    display: inline-flex;
  }
}

.jk-mobile-toggle {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  height: 38px;
  border: 1px solid var(--jk-border);
  border-radius: 9px;
  background: var(--jk-surface);
  color: var(--jk-text);
  font-size: 1.15rem;
  cursor: pointer;
}

@media (min-width: 1080px) {
  .jk-mobile-toggle {
    display: none;
  }
}

.jk-mobile-drawer {
  background: var(--jk-surface);
  border-top: 1px solid var(--jk-border);
  border-bottom: 1px solid var(--jk-border);
  max-height: calc(100vh - 68px);
  overflow-y: auto;
  padding: 14px 0 22px;
}

@media (min-width: 1080px) {
  .jk-mobile-drawer {
    display: none;
  }
}

.jk-mobile-group {
  border-bottom: 1px solid var(--jk-border);
  padding: 8px 0;
}

.jk-mobile-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.jk-mobile-top-link {
  font-weight: 700;
  color: var(--jk-text);
  padding: 6px 0;
  font-size: 1rem;
}

.jk-mobile-expand {
  width: 34px;
  height: 34px;
  border: 1px solid var(--jk-border);
  border-radius: 8px;
  background: var(--jk-bg);
  color: var(--jk-text);
  font-size: 1.1rem;
  cursor: pointer;
}

.jk-mobile-sub {
  display: flex;
  flex-direction: column;
  padding: 6px 0 6px 14px;
  gap: 6px;
}

.jk-mobile-sub-link {
  color: var(--jk-text-muted);
  font-size: 0.9rem;
  padding: 4px 0;
}

.jk-mobile-footer-links {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 16px;
}
</style>
