# 搜索引擎平台接入与上线后提交操作手册（V6.0 第 08、09、20 节）

> 适用域名：`https://jichangk.homes` ｜ 更新日期：2026-12-11
> 当前授权状态：**未配置线上验证码、未正式上线、未向任何搜索引擎提交**。以下全部为本地技术接口与授权上线后的标准人工操作路径。

## 一、零占位符环境变量验证钩子（已在 `docs/.vitepress/config.ts` 就绪）

本项目已采用按需环境变量注入方式预留 4 个主流中文/国际搜索平台 `<meta>` 所有权验证入口（仅当环境变量真实非空时才写入静态 `<head>`，未配置时零输出、绝不写入示例占位符）：

| 搜索平台 | 环境变量名 | 生成 HTML `<meta name>` | 当前仓库态 | 说明与适用边界 |
|---|---|---|---|---|
| **Google Search Console** | `SITE_VERIFY_GOOGLE` | `google-site-verification` | 未配置 | 若采用网址前缀资源可填入此变量后重构建；若采用 Domain 域名资源，建议在 DNS 添加 TXT 记录（无需重构建 HTML） |
| **Bing Webmaster Tools** | `SITE_VERIFY_BING` | `msvalidate.01` | 未配置 | 可选通过 HTML Meta 注入、上传官网下载的 `BingSiteAuth.xml` 至 `docs/public/` 或 DNS CNAME 验证 |
| **百度搜索资源平台** | `SITE_VERIFY_BAIDU` | `baidu-site-verification` | 未配置 | 以实际登录百度账号后后台提供的 Meta/文件/CNAME 验证方式为准；核对大小写逐字留存 |
| **神马站长平台 / UC / 夸克** | `SITE_VERIFY_SHENMA` | `shenma-site-verification` | 未配置 | **待核实**：仅当神马站长后台真实提供该验证字段时才启用，不可凭模板推测直接填写；UC/夸克各自当前接入规则亦以上线时官网公告为准 |

---

## 二、正式上线并完成线上 HTTP 核验后的分平台操作清单

> **前置门槛**：请先获得明确部署授权并以 `INDEXABLE=true npm run build` 部署至正式域名 `https://jichangk.homes`，使用浏览器或 HTTP 检查确认 `/robots.txt`（含 `Allow: /` 与 `Sitemap: https://jichangk.homes/sitemap.xml`）、`/sitemap.xml`（返回 `application/xml` 且非首页 HTML）、`/404.html`（返回真实 404 状态码）与深层路由均可稳定直达后，再依次执行以下人工提交：

### 1. Google Search Console (`https://search.google.com/search-console`)
1. 点击「添加资源（Add property）」，优先选择 **网域（Domain）** 验证 DNS TXT 或 **网址前缀（URL prefix）** `https://jichangk.homes/` 配合 `SITE_VERIFY_GOOGLE` 重构建验证。
2. 验证通过后进入左侧 **站点地图（Sitemaps）**，提交：`https://jichangk.homes/sitemap.xml`。
3. 使用 **网址检查（URL Inspection）** 对 `/`、`/brands/guangsuyun/`、`/compatibility/` 与 `/clients/` 执行实时测试，确认 Googlebot 能完整抓取静态 HTML。
4. 注意：IndexNow **不会**通知 Google，普通内容页切勿使用特定内容接口批量推送。

### 2. Bing Webmaster Tools (`https://www.bing.com/webmasters`) 与 IndexNow
1. 登录 Bing Webmaster Tools 添加站点 `https://jichangk.homes/`（可通过已验证的 GSC 授权导入，或配置 `SITE_VERIFY_BING` 后验证）。
2. 提交站点地图：`https://jichangk.homes/sitemap.xml`。
3. 如需按变更增量启用 **IndexNow**（仅限正式上线后授权执行）：
   - 按 IndexNow 协议生成独立 32 位十六进制随机 Key，在 `docs/public/<INDEXNOW_KEY>.txt` 放置仅含该 Key 文本的公开验证文件并随生产产物上线（注意区分公开 Key 文件与私密 API 凭据）；
   - 当前本地已实现演练脚本：
     ```bash
     npm run indexnow:dry
     ```
   - 当前仅运行 `--dry-run`（已验证 83 条规范 URL 且零网络请求）；`scripts/indexnow.mjs` 默认拒绝未经明确授权的 `--submit` 外部推送，未来启用时仅针对真实新增、更新或删除的规范 URL 分批限速提交，严禁重复轰炸全站。

### 3. 百度搜索资源平台 (`https://ziyuan.baidu.com/`)
1. 登录账号并添加站点 `https://jichangk.homes`（核对后台是否要求 HTTPS 站点认证与当前账号实际权限）。
2. 将平台返回的真实 `content` 写入构建环境 `SITE_VERIFY_BAIDU` 完成重构建上传后点击「完成验证」。
3. 若当前账号开放 Sitemap 权限，提交 `https://jichangk.homes/sitemap.xml`；禁止虚构或绕过账号权限。

### 4. 神马站长平台 / UC / 夸克（能力待核实）
1. 人工访问并核实神马站长平台当前正式可用入口、账号验证流程及对 UC/夸克移动端抓取的现行支持政策。
2. 若平台明确提供 HTML 标签验证字段，再设置 `SITE_VERIFY_SHENMA` 并上传重构建产物；不可预设各产品共用同一验证或提交接口。

---

## 三、八阶段可验证漏斗口径声明（V6.0 第 20 节）

后续运营跟踪严格按以下 8 个独立阶段留存证据，**禁止**将前一步等同于后一步成功：

1. **所有权验证**（DNS TXT / 验证文件 / `<meta>` 核验截图或响应头）
2. **Sitemap / URL 请求提交**（平台后台提交回执或合法 IndexNow 200/202 响应）
3. **平台接受请求**（Sitemap 状态显示「成功」且解析 URL 数匹配 `83` 条）
4. **URL 被发现**（站长后台「已发现 - 尚未编入索引」或抓取队列日志）
5. **抓取**（服务器真实访问日志中 Googlebot / bingbot / Baiduspider / yisouspider `200 OK` 记录）
6. **索引**（站长平台「网址已编入索引」覆盖率报告，而非主观推测）
7. **排名**（Search Console / Bing 真实展示与平均排名导出区间数据）
8. **AI 引用**（人工核查或平台明确开放的外部来源日志，不虚构引用次数）
