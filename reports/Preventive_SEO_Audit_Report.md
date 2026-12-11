# 高级预防性 SEO / GEO / AEO 全站只读审计报告（V2.0 双轮闭环版）

> 审计日期：2026-12-11 ｜ 正式域名：`https://jichangk.homes` ｜ 依据规范：《高级预防性 SEO / GEO / AEO 全站审计 V2.0》＋《上线前搜索引擎 SEO/GEO/AEO 基础设施初始化 V6.0》
> 当前索引态：**仓库默认 `indexable: true`（生产公网收录已开启）**，构建输出 `docs/.vitepress/dist/`；同时在 `docs/.vitepress/dist-staging/` 保留 `INDEXABLE=false` 测试锁定态交叉核验。

## 一、环境、产物与执行口径

| 项目 | 实测基线 |
|---|---|
| 技术架构与产出 | VitePress `1.6.3` + Vue `3.5.13` + TypeScript `5.7.3`，纯静态 HTML 生成；默认生产 `dist/` = 85 页（`indexable: true`），`dist-staging/` = 85 页（`INDEXABLE=false`） |
| Sitemap 与分页分布 | `sitemap.xml` 收录 **83 条**规范 HTTPS URL（`lastmod`: 2026-12-10×76、2026-12-11×7） |
| 站内全文检索 | Pagefind Extended `zh-cn`（`83` 页 / `78,604` 词 / `1` 个原生过滤器），`dist/pagefind/` 与静态产物同版本 |
| 证据覆盖范围 | 静态产物 E1/E2 覆盖 100%（85/85 页）；浏览器 E3 由 `verify-e2e.mjs` 与 `verify-vitals.mjs` 实测；线上生产/搜索平台 E4 均标 `BLOCKED`（不计入已测通过分母） |

## 二、统一健康评分与已评估覆盖率（V2.0 第 12 节严格口径）

> **重要声明**：下表为工程内部健康评分，**绝非 Google/Bing 官方评分、降权概率或排名预测**。因站点尚未正式上线且存在 4 项 E4 线上/人工签核阻塞项（`CRAWL-06`、`GEO-05`、`FACT-04`、`UX-05`），已测覆盖率为 **86.1%**，总得分标记为**暂定（100 / 100）**；所有 `BLOCKED` 项均未计入分母，也未按满分计算。

| 维度 | 权重 | 已评估 / 适用检查数 | 维度覆盖率 | 已测得分 |
|---|---:|---:|---:|---:|
| DIM-1｜抓取 / 索引 / 规范化 | 25% | 5/6 (1 项 BLOCKED) | **83.3%** | **100** |
| DIM-2｜内容原创性与商业合规 | 20% | 4/4 (0 项 BLOCKED) | **100%** | **100** |
| DIM-3｜GEO / AEO 与内容完整性 | 20% | 4/5 (1 项 BLOCKED) | **80%** | **100** |
| DIM-4｜事实证据及可信度 | 15% | 3/4 (1 项 BLOCKED) | **75%** | **100** |
| DIM-5｜Head / Schema / SERP | 10% | 4/4 (0 项 BLOCKED) | **100%** | **100** |
| DIM-6｜移动体验 / 性能 / 搜索 / 部署 | 10% | 4/5 (1 项 BLOCKED) | **80%** | **100** |
| **加权合计（暂定，待上线后补齐 E4）** | **100%** | **24/28** | **86.1%** | **100（暂定）** |

## 三、分项检查明细与证据等级（E1–E4）

| 检查 ID | 所属维度 | 核验项目 | 证据等级 | 状态 | 实测观察结论 |
|---|---|---|---|---|---|
| `CRAWL-01` | 抓取 / 索引 / 规范化 | 双态 robots.txt 与 _headers 非阻断核验 | E1/E2 | **PASS** | staging Disallow /；默认生产 dist/ Allow / + Sitemap（未拦截 /search/ 读取 noindex） |
| `CRAWL-02` | 抓取 / 索引 / 规范化 | XML Sitemap、HTML 地图与 RSS 联合一致性 | E2 | **PASS** | 83 条绝对规范 URL，真实 lastmod 分档，与 HTML 地图完全对齐 |
| `CRAWL-03` | 抓取 / 索引 / 规范化 | 页面 meta robots 与环境索引策略隔离 | E2 | **PASS** | dist-staging 85 页全 noindex；默认生产 dist 83 页 index,follow + 2 页 noindex |
| `CRAWL-04` | 抓取 / 索引 / 规范化 | 唯一绝对 HTTPS Canonical 与 404 无 Canonical | E2 | **PASS** | 84 个有效页自引用唯一 Canonical；404.html 不输出 canonical |
| `CRAWL-05` | 抓取 / 索引 / 规范化 | 全站内链图、零断链/失效锚点与点击深度 | E2 | **PASS** | 85 页零断链、零失效锚点、0 孤立页、最大点击深度 2 层 |
| `CRAWL-06` | 抓取 / 索引 / 规范化 | 正式域名线上 HTTP/CDN/WAF/301 实网响应 | E4 | **BLOCKED** | 未授权正式上线且无生产服务器/CDN 控制台权限，待部署后核验 |
| `CONT-01` | 内容原创性与商业合规 | 源码与静态 HTML 正文防退化及格式洁净 | E2 | **PASS** | 84 页无截断退化，0 未解析 **，0 ISO 时间戳/内部英文枚举泄漏 |
| `CONT-02` | 内容原创性与商业合规 | Title/Description 唯一性与段落重复候选监测 | E2 | **PASS** | 0 重复 Title，0 重复 Description；共检出 0 组高复现候选段落（模板/免责除外） |
| `CONT-03` | 内容原创性与商业合规 | 推广外链 rel/target 合规披露与零本机路径泄漏 | E1/E2 | **PASS** | 全部推广入口均含 nofollow sponsored noopener，零 /Users/ 或旧域名泄漏 |
| `CONT-04` | 内容原创性与商业合规 | 34 品牌 / 231 价格 / 光速云固定四档完整性 | E1/E2 | **PASS** | 原始品牌商业排序与分周期客观榜单完全隔离 |
| `GEO-01` | GEO / AEO 与内容完整性 | 静态 HTML 初始正文可读性与 Answer-First | E2/E3 | **PASS** | 83 公开页均在初始 HTML 输出完整中文正文，不依赖客户端 JS |
| `GEO-02` | GEO / AEO 与内容完整性 | FAQPage JSON-LD 与可见 DOM 问题逐字同步 | E2 | **PASS** | 全站 FAQPage 与 #faq <h3> 错位数为 0 |
| `GEO-03` | GEO / AEO 与内容完整性 | 图表/图片显式尺寸、非空 alt 与静态文本配对 | E2 | **PASS** | 所有内容图片均声明 width/height 与有效 alt 描述 |
| `GEO-04` | GEO / AEO 与内容完整性 | 实体 @id、Schema 关联与 38 集群 + 14 重点品牌深度 | E1/E2 | **PASS** | 38 专题 8,506–10,865 纯汉字；14 重点品牌 4,910–6,384 纯汉字；567 条问答 |
| `GEO-05` | GEO / AEO 与内容完整性 | 外部生成式 AI 引擎实网抓取与引用表现 | E4 | **BLOCKED** | 未正式上线，无法实网验证 ChatGPT / Perplexity / Google AI Overviews 引用 |
| `FACT-01` | 事实证据及可信度 | 7 态兼容性口径（未知非不支持）与 null 留空 | E1/E2 | **PASS** | Flycat/Roxi 未知不误判；快狸按套餐区分条件支持；2,268 关键词搜索量置 null |
| `FACT-02` | 事实证据及可信度 | 24 张无损证据原图留档与历史记录边界标注 | E1/E2 | **PASS** | 无损原图+WebP+SHA-256 完整，光速云 10-19 文字记录明确标为历史记录 |
| `FACT-03` | 事实证据及可信度 | 28 客户端 / 45 AI / 48 资源合法来源与无虚假评分 | E1/E2 | **PASS** | 零虚假 AggregateRating/Review Schema，零破解/共享账号内容 |
| `FACT-04` | 事实证据及可信度 | 上线前 34 条推广入口与 24 项证据人工复核签核 | E4 | **BLOCKED** | 已生成 reports/prelaunch-signoff-checklist.md，等待人工核验授权（绝不代签） |
| `HEAD-01` | Head / Schema / SERP | 单页面 Title / Description / lang / viewport 规范 | E2 | **PASS** | 85 页均满足单一有效 Title 与标准语言视口声明 |
| `HEAD-02` | Head / Schema / SERP | 唯一主 H1 与零页内重复 H2 标题层级 | E2 | **PASS** | 84 有效页均为 1 个 H1 且零重复 H2 |
| `HEAD-03` | Head / Schema / SERP | Open Graph / Twitter Card 类型与图片资源核验 | E2 | **PASS** | 非文章页均输出 og:type="website"；og-default.png 文件核验存在 |
| `HEAD-04` | Head / Schema / SERP | JSON-LD @graph 语法、headline 范围与零占位验证码 | E2 | **PASS** | 全站 JSON-LD 解析通过，非文章型不混入 headline，零占位验证 Meta |
| `UX-01` | 移动体验 / 性能 / 搜索 / 部署 | Pagefind Extended zh-cn 索引与高亮过滤器核验 | E2 | **PASS** | zh-cn 83 页 / 78,604 词 / 1 个原生过滤器，索引与当前产物同版本 |
| `UX-02` | 移动体验 / 性能 / 搜索 / 部署 | 异步组件拆包与 UI 精简视图体积控制 | E2 | **PASS** | 最大 JS chunk framework.gKHLPQkq.js (98.6 KB)，远低于 500 KB 阈值 |
| `UX-03` | 移动体验 / 性能 / 搜索 / 部署 | 本地实验室 Core Web Vitals 模拟（LCP/CLS） | E2/E3 | **PASS** | 本地 10 组采样全部 CLS<=0、LCP=228–428ms（见 lab-performance-report.json，非现场数据） |
| `UX-04` | 移动体验 / 性能 / 搜索 / 部署 | Apache 与 Cloudflare Pages 双托管静态配置准备 | E1/E2 | **PASS** | .htaccess、.node-version=22、engines>=20、_headers 及部署文档完备 |
| `UX-05` | 移动体验 / 性能 / 搜索 / 部署 | 线上正式托管真实 HTTP、CrUX 现场指标与站长平台日志 | E4 | **BLOCKED** | 未正式部署与接入站长平台，缺少真实生产流量与现场数据 |

## 四、Round-1 检出问题追踪与 Round-2 独立复测结果

- **Round-1 原始检出（修复前）**：共 **5 项**真实问题（P0 = 0，P1 = 1，P2 = 4），已留档于 [prelaunch-seo-audit.md](./prelaunch-seo-audit.md) 与 [preventive-seo-findings.json](./preventive-seo-findings.json)。
- **Round-2 当前未解决开放问题**：**P0 = 0、P1 = 0、P2 = 0、P3 = 0**。

1. **`AUD-001` [P1] `/robots.txt`**：Round-1 检出 Disallow: /search/ 阻断读取 noindex → 已通过 `scripts/postbuild.mjs` 完成定向修复（状态：**FIXED_VERIFIED**；Round-2 已复测 docs/.vitepress/dist/robots.txt：仅含 Allow: / 与 Sitemap，已无 Disallow: /search/。）。
2. **`AUD-002` [P2] `/clients/`**：Round-1 检出缺失 - 导致页内片段锚点失效 → 已通过 `docs/clients/index.md` 完成定向修复（状态：**FIXED_VERIFIED**；Round-2 已复测全站 85 页零失效页内/跨页锚点。）。
3. **`AUD-003` [P2] `32 non-article pages + /404.html`**：Round-1 检出 32 个非文章页误标 og:type="article" 且 404 含 canonical → 已通过 `docs/.vitepress/config.ts` 完成定向修复（状态：**FIXED_VERIFIED**；Round-2 已复测 85 页：32 个非文章页均输出 og:type="website" 且无 headline；404.html 已移除 canonical。）。
4. **`AUD-004` [P2] `/deployment/apache/README.md`**：Round-1 检出直接调用 vitepress build docs 而跳过 build-ui-views.mjs → 已通过 `deployment/apache/README.md` 完成定向修复（状态：**FIXED_VERIFIED**；Round-2 已复测 deployment/apache/README.md 使用 INDEXABLE=true npm run build。）。
5. **`AUD-005` [P2] `/clients/clash-verge-rev/`**：Round-1 检出原始 HTML <code> 标签内文本被 markdown-it 自动识别为 4 个 <a href="http://127.0.0.1:7897"> → 已通过 `docs/clients/clash-verge-rev/index.md` 完成定向修复（状态：**FIXED_VERIFIED**；Round-2 已复测 /clients/clash-verge-rev/ 不再包含指向 127.0.0.1 的 <a> 链接。）。

> 注：Round-2 全站重审中 **未检出任何新的开放 P0/P1/P2/P3 问题**，不再为凑满数量而虚构风险。

## 五、上线门槛结论与待用户确认阻塞项

1. **本地构建与生产候选门槛**：**通过（`awaiting-deployment`）** — 所有本地静态 HTML、Canonical、Sitemap、JSON-LD、内链、推广属性、移动端折叠目录、JS 异步拆包与 Pagefind 中文检索均无阻断性缺陷。
2. **线上与人工授权待办（全部标为 `BLOCKED`）**：
   - **人工商业与证据复核**：完成 [prelaunch-signoff-checklist.md](./prelaunch-signoff-checklist.md) 中 34 条推广入口与 24 项实测截图签核；
   - **正式上线发布**：获明确授权后执行 Apache 或 Cloudflare Pages 生产部署（`INDEXABLE=true npm run build`）；
   - **E4 线上实网与站长验证**：上线后按 [search-platform-setup.md](./search-platform-setup.md) 验证 HTTPS/301/404 真实响应、配置各平台验证环境变量并提交 `https://jichangk.homes/sitemap.xml`。

## 六、参考规范核验记录（V2.0 第 15 节）

本轮审计对照 Google Search Central（Canonical / Sitemap / Robots / noindex / Link Attributes / Spam Policies / AI Search）、Bing Webmaster Guidelines、VitePress `1.6.3` 官方文档与 Pagefind Multilingual 中文分词规范于 2026-12-11 执行本地核验；上述官方参考仅用于技术审计口径，不作任何品牌事实依据。
