<template>
  <footer class="jk-footer">
    <div class="jk-container">
      <div class="jk-footer-grid">
        <!-- Column 1: Brand -->
        <div class="jk-footer-col">
          <a href="/" class="jk-footer-brand">
            <img src="/brand/logo.svg" alt="机场跨 JichangK" width="180" height="42" />
          </a>
          <p class="jk-footer-slogan">跨越设备边界，连接更多可能。</p>
          <p class="jk-footer-desc">
            <strong>机场跨 JichangK</strong>（jichangk.homes）是面向中文用户的独立网络技术与机场消费研究门户，聚焦跨平台客户端知识、订阅格式兼容性（K-Bridge / K-Format）、34 家品牌档案及真实证据披露。
          </p>
          <p class="jk-footer-tg">
            官方联系 Telegram：
            <a href="https://t.me/XXFF555333" target="_blank" rel="noopener noreferrer">@XXFF555333</a>
          </p>
        </div>

        <!-- Column 2: Core Sections -->
        <div class="jk-footer-col">
          <h3 class="jk-footer-heading">内容与研究体系</h3>
          <ul class="jk-footer-links">
            <li><a href="/recommend/">机场推荐与选型</a></li>
            <li><a href="/platforms/">六大平台跨端指南</a></li>
            <li><a href="/clients/">28 份客户端中心</a></li>
            <li><a href="/brands/">34 家品牌评测库</a></li>
            <li><a href="/pricing/">套餐价格与排行榜</a></li>
            <li><a href="/scenarios/">多设备与 AI 应用场景</a></li>
            <li><a href="/knowledge/">订阅格式与技术知识</a></li>
            <li><a href="/ai/">45 份 AI 工具中心</a></li>
            <li><a href="/resources/">48 份免费资源分享</a></li>
          </ul>
        </div>

        <!-- Column 3: Trust & Methodology -->
        <div class="jk-footer-col">
          <h3 class="jk-footer-heading">可信度与治理中心</h3>
          <ul class="jk-footer-links">
            <li><a href="/compatibility/">K-Bridge 兼容性研究方法</a></li>
            <li><a href="/evidence/">K-Evidence 24 张实测证据图</a></li>
            <li><a href="/editorial-policy/">独立编辑与真实性原则</a></li>
            <li><a href="/disclosure/">商业推广与佣金披露说明</a></li>
            <li><a href="/methodology/">数据口径与评测方法论</a></li>
            <li><a href="/intel/">消费风险与订阅安全情报</a></li>
            <li><a href="/corrections/">事实纠错与反馈机制</a></li>
            <li><a href="/contact/">联系我们（@XXFF555333）</a></li>
          </ul>
        </div>
      </div>

      <div class="jk-footer-bottom">
        <nav class="jk-footer-legal" aria-label="底部法律与站点索引">
          <a href="/about/">关于我们</a>
          <span aria-hidden="true">｜</span>
          <a href="/privacy/">隐私政策</a>
          <span aria-hidden="true">｜</span>
          <a href="/terms/">服务条款</a>
          <span aria-hidden="true">｜</span>
          <a href="/disclaimer/">免责声明</a>
          <span aria-hidden="true">｜</span>
          <a href="/corrections/">内容纠错</a>
          <span aria-hidden="true">｜</span>
          <a href="/changelog/">更新记录</a>
          <span aria-hidden="true">｜</span>
          <a href="/sitemap/">HTML 网站地图</a>
        </nav>
        <p class="jk-footer-copy">Copyright © 2026 机场跨 JichangK · 仅整理可核验网络技术与公开品牌资料，不构成投资或违规访问建议。</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.jk-footer {
  background: var(--jk-surface);
  border-top: 1px solid var(--jk-border);
  padding: 44px 0 28px;
  color: var(--jk-text);
}

.jk-footer-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 32px;
}

@media (min-width: 768px) {
  .jk-footer-grid {
    grid-template-columns: 1.35fr 1fr 1fr;
    gap: 40px;
  }
}

.jk-footer-brand {
  display: inline-block;
  margin-bottom: 10px;
}

.jk-footer-slogan {
  font-weight: 700;
  color: var(--jk-primary);
  margin: 0 0 8px;
  font-size: 0.98rem;
}

.jk-footer-desc {
  font-size: 0.88rem;
  color: var(--jk-text-muted);
  margin: 0 0 12px;
  line-height: 1.65;
}

.jk-footer-tg {
  font-size: 0.88rem;
  margin: 0;
}

.jk-footer-heading {
  font-size: 0.96rem;
  font-weight: 700;
  margin: 0 0 12px;
  color: var(--jk-text);
}

.jk-footer-links {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 7px;
  font-size: 0.88rem;
}

.jk-footer-links a {
  color: var(--jk-text-muted);
}

.jk-footer-links a:hover {
  color: var(--jk-primary);
}

.jk-footer-bottom {
  margin-top: 32px;
  padding-top: 20px;
  border-top: 1px solid var(--jk-border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

@media (min-width: 960px) {
  .jk-footer-bottom {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}

.jk-footer-legal {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px;
  font-size: 0.84rem;
  color: var(--jk-text-muted);
}

.jk-footer-legal a {
  color: var(--jk-text);
  font-weight: 500;
}

.jk-footer-copy {
  margin: 0;
  font-size: 0.82rem;
  color: var(--jk-text-muted);
}
</style>
