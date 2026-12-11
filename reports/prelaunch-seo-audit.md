# 上线前搜索引擎 SEO / GEO / AEO 第一轮只读基线审计（Round-1）

> 审计日期：2026-12-11 ｜ 正式域名：`https://jichangk.homes` ｜ 审计范围：`docs/.vitepress/dist`（开发态 `indexable: false`）与 `docs/.vitepress/dist-prod`（生产候选态 `INDEXABLE=true`）共 85 页。
> 说明：本基线忠实记录按《高级预防性 SEO/GEO/AEO 全站审计 V2.0》与《上线前搜索引擎 SEO/GEO/AEO 基础设施初始化 V6.0》原文开展只读核验后于实施修复前检出的真实问题，共 5 项（P0 = 0，P1 = 1，P2 = 4）。

## 一、环境与授权基线

- **框架与构建产物**：VitePress `1.6.3` + Vue `3.5.13` + TypeScript `5.7.3`，静态 HTML 生成，构建输出 `docs/.vitepress/dist/`（dev）与 `docs/.vitepress/dist-prod/`（prod-candidate）。
- **索引授权态**：仓库默认 `indexable: false`；未执行任何线上正式部署、Git 提交推送、DNS/WAF 修改、搜索引擎主动提交或真实 IndexNow 外部请求。
- **Pagefind 索引基线**：`83` 页公开内容、Extended `zh-cn` 分词、`78,604` 词、`1` 个原生过滤器（`category`），已排除 `404.html` 与 `/search/`。

## 二、Round-1 只读检查真实检出清单（待 V6.0 定向修复）

| 问题 ID | 风险等级 | 检查项 ID | 涉及位置 / URL | 预期行为 | Round-1 实测现象（E1/E2 证据） | 修复策略与回退方案 |
|---|---|---|---|---|---|---|
| `AUD-001` | **P1（高影响）** | `CRAWL-01` | `/robots.txt` (`scripts/postbuild.mjs` L66) | 生产态 `/search/` 既已通过 `<meta name="robots" content="noindex, nofollow">` 禁止索引，应允许爬虫读取该元标签，不在 `robots.txt` 拦截抓取（V2.0 §03.1、V6.0 §07/§18）。 | `dist-prod/robots.txt` 同时包含 `Disallow: /search/` 与 `/search/index.html` 的 `noindex, nofollow`，爬虫被阻断抓取后无法读取 `noindex` 指令。 | 从 `scripts/postbuild.mjs` `INDEXABLE=true` 的 `robots.txt` 模板移除 `Disallow: /search/`；若需回退可恢复该行。 |
| `AUD-002` | **P2（优化）** | `LINK-02` | `/clients/#一、全部-28-份客户端档案检索交互筛选与完整收录` (`docs/clients/index.md` L222) | 页内 `#fragment` 锚点应与目标 `<h2 id="...">` 精确匹配。 | `docs/clients/index.md` L38 实际生成的 ID 为 `一、全部-28-份客户端档案检索-交互筛选与完整收录`（含 `-` 分隔符），L222 链接遗漏 `-` 导致页内锚点失效（全局 85 页唯一 1 处）。 | 修正 `docs/clients/index.md` L222 锚点拼写为 `#一、全部-28-份客户端档案检索-交互筛选与完整收录`；单行文本修改可随时回退。 |
| `AUD-003` | **P2（优化）** | `HEAD-03` | 全站 32 个非文章类型页面 + `/404.html` (`docs/.vitepress/config.ts` L209–L269) | 非文章类型（`CollectionPage`、`WebApplication`、`SoftwareApplication`、`AboutPage`、`WebPage`、`Dataset`）的 `og:type` 应为 `website` 且不应混入 `Article` 专用 `headline`；`404.html` 错误页不应输出自引用 `<link rel="canonical">`。 | `config.ts` 对除 `/` 外所有页面均输出 `og:type="article"`，对所有非 404 页面均写入 `headline`，且对 `404.html` 仍输出 `canonical="https://jichangk.homes/404.html"`。 | 在 `docs/.vitepress/config.ts` 增加 `isArticleLike = schemaType === 'Article' || schemaType === 'TechArticle'` 判断，仅文章页输出 `headline` 与 `og:type="article"`，且 `!is404` 时才输出 `canonical`。 |
| `AUD-004` | **P2（优化）** | `DEPLOY-02` | `deployment/apache/README.md` L4 | Apache 生产构建说明命令应在构建前执行 `node scripts/build-ui-views.mjs` 生成 `data/ui/*.json`。 | 第 4 行命令直接调用 `vitepress build docs`，在未生成 `data/ui/*.json` 的干净检出环境直接执行会缺少精简 UI JSON 视图。 | 将 `deployment/apache/README.md` L4 更新为统一入口 `INDEXABLE=true npm run build`（按 `package.json` 顺序先生成 UI JSON 视图再构建与后处理）。 |
| `AUD-005` | **P2（优化）** | `CONT-03` | `/clients/clash-verge-rev/` (`docs/clients/clash-verge-rev/index.md` L152) | 命令行代码示例中的本地代理 `http://127.0.0.1:7897` 应渲染为纯代码文本，不得由 `markdown-it` 自动转换为可点击 `<a href="http://127.0.0.1:7897">` 链接。 | 原始 HTML `<code>...</code>` 标签内文本被 Markdown 自动识别为 4 个指向本地回环端口的 `<a>` 链接。 | 改为 Markdown 反引号行内代码 `` `...` `` 包裹示例命令；纯格式替换可随时回退。 |

## 三、基线核验无异常的核心维度摘要

- **断链、孤立页与点击深度**：全站 85 页、内部路径零断链（0）、零尾斜杠错位（0）、零不可达/孤立页（0）、最大点击深度 `2` 层。
- **正文完整性与防退化**：源码与生产渲染 HTML `<main>` 纯汉字比对未发现 `renderRatio < 0.85` 的截断或渲染遗漏（`diffs = []`）；38 个一二级专题页（8,506–10,865 纯汉字）与 14 家重点品牌（4,910–6,384 纯汉字）全项达标。
- **推广链接与敏感路径合规**：所有推广链接均具备 `target="_blank"` 及 `rel="nofollow sponsored noopener"`（0 缺失）；全局零 `/Users/` 路径或旧域名泄漏。
