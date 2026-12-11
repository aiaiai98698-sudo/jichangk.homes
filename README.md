<div align="center">
  <img src="docs/public/brand/horizontal-logo.svg" alt="机场跨 JichangK" width="280" height="52" />
  <h1>机场跨 JichangK · <code>jichangk.homes</code></h1>
  <p><strong>跨越设备边界，连接更多可能。</strong></p>
  <p>中文机场推荐与跨平台网络知识门户 · Kinetic · Knowledge · Konnect</p>

  <p>
    <img src="https://img.shields.io/badge/Framework-VitePress%201.6%20%2B%20Vue%203-7256C7?style=flat-square" alt="VitePress + Vue 3" />
    <img src="https://img.shields.io/badge/Search-Pagefind%20Extended%20zh--cn-359B8C?style=flat-square" alt="Pagefind Extended zh-cn" />
    <img src="https://img.shields.io/badge/Indexable-true%20(Production%20Default)-2E8540?style=flat-square" alt="Indexable true" />
    <img src="https://img.shields.io/badge/SEO%20Audit-P0%3D0%20%7C%20P1%3D0%20%7C%20P2%3D0-359B8C?style=flat-square" alt="SEO Audit Clean" />
    <img src="https://img.shields.io/badge/Node.js-%3E%3D20%20(v22%20locked)-28263B?style=flat-square" alt="Node 22" />
    <img src="https://img.shields.io/badge/Deploy-Cloudflare%20Pages%20%26%20Apache-F38020?style=flat-square" alt="Cloudflare Pages and Apache" />
  </p>
</div>

---

## 核心定位与八大独立工程体系

**机场跨（JichangK）**围绕中文用户「选品牌 → 选设备 → 选客户端 → 核对订阅格式 → 核查性能与成本」的完整任务链路设计 **Kinetic Bridge** 简白科技视觉，并将**商业推荐顺序**与**客观分周期价格、7 态跨平台兼容性、原始实测证据**严格解耦：

| 体系 | 核心能力与工程交付 | 对应路由 |
|---|---|---|
| **K-Select** | 第一主推光速云（首页固定四档顺序）与 15 家重点商业推荐序列、优惠与注册披露入口 | [`/recommend/`](/recommend/) · [`/offers/`](/offers/) |
| **K-Bridge** | 跨 6 大操作系统（Windows / macOS / Android / iOS / Linux / OpenWrt）× 28 款客户端的 7 态兼容性查询器（未知不等于不支持） | [`/compatibility/`](/compatibility/) · [`/platforms/`](/platforms/) |
| **K-Format** | 订阅链接、配置文件（Clash YAML / sing-box JSON / 节点 URI）、网络内核（Mihomo / Xray / sing-box）与代理协议六层解析 | [`/formats/`](/formats/) · [`/protocols/`](/protocols/) |
| **K-Review** | 34 家机场品牌独立规范档案（含光速云 S 级旗舰 10,865 纯汉字深评 + #02–#15 共 14 家 A 级重点评测） | [`/brands/`](/brands/) · [`/brands/guangsuyun/`](/brands/guangsuyun/) |
| **K-Compare** | 231 条原始含人民币价格记录、严格分周期排行、2–4 家品牌并行对比（`?brands=` 链接分享）与 4 项透明成本计算器 | [`/pricing/`](/pricing/) · [`/compare/`](/compare/) · [`/tools/`](/tools/) |
| **K-Evidence** | 24 张原始测速与流媒体/AI 解锁截图（无损原图 + WebP 预览 + SHA-256 摘要）与 Dark Observatory 观测图表 | [`/evidence/`](/evidence/) · [`/lab/`](/lab/) |
| **K-Workspace** | 多设备共用边界、AI 办公网络前置条件、流媒体地区规则与 12 类规则式跨平台故障诊断器 | [`/scenarios/`](/scenarios/) · [`/diagnostics/`](/diagnostics/) |
| **K-Knowledge** | 28 份全平台客户端官方渠道核验知识库、45 份 AI 工具档案、48 份合法免费资源与消费风险情报 | [`/clients/`](/clients/) · [`/ai/`](/ai/) · [`/resources/`](/resources/) |

---

## 核实工程规模与性能基线

| 验收维度 | 实测指标 | 说明与校验脚本 |
|---|---|---|
| 静态 HTML 页面 | **85 页** | 83 页公网可索引页面（`index, follow`）+ `/search/` & `/404.html`（`noindex, nofollow`） |
| `sitemap.xml` 与 HTML 地图 | **83 条规范 URL** | 按实际 `dateModified` 输出真实 `lastmod`；与 [`/sitemap/`](/sitemap/) 零遗漏同步 |
| 专题深度与重点品牌深度 | **38/38 专题 · 14/14 品牌 PASS** | 38 个一二级专题每页 8,506–10,865 纯汉字；14 家重点品牌每页 4,910–6,384 纯汉字（`verify-cluster-depth.mjs` / `verify-featured-brands.mjs`） |
| 数据底座与实测证据 | **34 品牌 · 231 价格 · 24 双图** | 28 客户端 · 45 AI · 48 免费资源 · 567 条问答 · 2,268 关键词（`searchVolume` 均置 `null`，`npm run test:data`） |
| Pagefind 中文全文检索 | **83 页 / 78,604 词 / 1 过滤器** | Pagefind Extended `zh-cn` 分词、`h1` 权重 10 与原生 `category` 分类筛选，16 核心词 E2E 全命中 |
| 前端异步拆包与瘦身 | **`theme.*.js` 35 KB** | `data/ui/*.json` 轻量视图 + 11 个异步组件拆包，最大 JS chunk < 100 KB |
| 本地实验室 Core Web Vitals | **`CLS = 0` / `LCP = 228–428ms`** | 10 组 Chrome 本地模拟采样（桌面 1440 / 移动 390，见 `reports/lab-performance-report.json`，**非 CrUX 真实用户现场数据**） |
| V2.0 + V6.0 双轮 SEO 审计 | **P0 = 0 / P1 = 0 / P2 = 0** | Round-1 检出 5 项（`AUD-001`–`AUD-005`）于 Round-2 全部 `FIXED_VERIFIED`（`npm run audit:seo`） |

---

## 项目目录结构

```text
.
├── .node-version                   # 锁定 Node 22（Cloudflare Pages 零配置自动识别）
├── package.json                    # engines >= 20；npm run build / build:staging / verify / audit:seo / test:e2e
├── data/                           # 结构化 JSON 数据底座与 data/ui/*.json 轻量 UI 视图
├── deployment/
│   ├── apache/                     # 首选 Apache .htaccess、VirtualHost 与部署说明
│   └── cloudflare/                 # Cloudflare Pages 零配置构建与自定义头说明
├── docs/
│   ├── .vitepress/                 # VitePress 配置（默认 INDEXABLE !== 'false'）与 Kinetic Bridge Vue 主题
│   ├── brands/ clients/ platforms/ # 34 品牌、28 客户端中心与 6 大操作系统指南
│   ├── compatibility/ formats/     # K-Bridge 7 态兼容查询与 K-Format 六层订阅协议百科
│   ├── pricing/ compare/ tools/    # 231 价格库、横向比较与 4 项透明成本计算器
│   ├── evidence/ lab/ intel/       # 24 张实测证据图库、观测台与风险情报
│   ├── ai/ resources/ scenarios/   # 45 AI 工具、48 免费资源、多设备场景与故障诊断
│   └── public/                     # robots.txt、_headers、favicon.ico、原创 SVG 标志、原理图与无损证据原图
├── reports/                        # 只读 SEO 审计报告（V2.0/V6.0）、URL 清单、实验室基准与人工签核清单
└── scripts/                        # 数据抽取/校验、build-ui-views、postbuild、audit-seo、verify-e2e、verify-vitals
```

---

## 本地开发、构建与全量验证

> 环境要求：**Node.js >= 20**（已配置 `.node-version = 22`）。仓库当前默认启用公网索引（`INDEXABLE !== 'false'`）。

```bash
npm install                   # 安装依赖
npm run dev                   # 启动本地开发调试
npm run build                 # 默认生产构建（indexable: true -> docs/.vitepress/dist）
npm run build:staging         # 测试锁定构建（INDEXABLE=false -> docs/.vitepress/dist-staging）
npm run preview               # 启动本地静态预览服务（http://localhost:4173/）

npm run test:data             # 校验 34 品牌 / 231 价格 / 28 客户端 / 24 证据双图与兼容性完整性
npm run audit:seo             # 执行 V2.0 + V6.0 双构建只读 SEO/GEO/AEO 审计
npm run test:e2e              # 启动随机空闲端口并用 Chrome 验证 10 视口 / JS 禁用 SSR / MIME / Pagefind
npm run verify                # 串行执行 test:data + build + build:staging + audit:seo + test:e2e
node scripts/verify-vitals.mjs # 本地实验室 Core Web Vitals 基准采样（输出 reports/lab-performance-report.json）
npm run indexnow:dry          # IndexNow 演练模式（校验 83 条规范 URL，不发出网络请求）
```

---

## 上线部署（Cloudflare Pages & Apache）

### 方案 A：Cloudflare Pages（Git 连接零配置自动部署）
1. 在 Cloudflare Pages 绑定 GitHub 仓库 `aiaiai98698-sudo/jichangk.homes`（分支 `main`）。
2. 构建设置：
   - **构建命令**：`npm run build`（自动生成 `data/ui/*.json`、静态 HTML、`robots.txt`、`sitemap.xml`、`rss.xml` 与 Pagefind `zh-cn` 索引）
   - **构建输出目录**：`docs/.vitepress/dist`
   - **Node 版本**：仓库根目录 `.node-version` 已锁定 `22`
3. 预置响应头：`docs/public/_headers` 自动输出全站安全头、`robots.txt`/`sitemap.xml`/`rss.xml` 短/零缓存及 `/assets/*` 不可变缓存（**绝不含 `X-Robots-Tag: noindex`**）；根目录 `404.html` 自动触发 HTTP `404`。
4. 绑定自定义域 `jichangk.homes` 与 HTTPS 证书；如需锁定私有预览分支，在该分支环境变量配置 `INDEXABLE=false` 即可。

### 方案 B：Apache 静态托管
- 运行 `npm run build` 后将 `docs/.vitepress/dist/` 与 [deployment/apache/.htaccess](deployment/apache/.htaccess) 部署至站点 `DocumentRoot`（VirtualHost 参考 [deployment/apache/vhost-jichangk.homes.conf](deployment/apache/vhost-jichangk.homes.conf)）。

### 搜索引擎验证与审计交接文档
- 按需在部署构建环境中配置以下零占位符环境变量（未配置时不生成任何无效 Meta）：`SITE_VERIFY_GOOGLE`、`SITE_VERIFY_BING`、`SITE_VERIFY_BAIDU`、`SITE_VERIFY_SHENMA`。
- 更多交接细节与验收证据：[PROGRESS.md](PROGRESS.md) · [QA-REPORT.md](QA-REPORT.md) · [HANDOFF.md](HANDOFF.md) · [reports/Preventive_SEO_Audit_Report.md](reports/Preventive_SEO_Audit_Report.md) · [reports/search-platform-setup.md](reports/search-platform-setup.md) · [reports/prelaunch-signoff-checklist.md](reports/prelaunch-signoff-checklist.md)
