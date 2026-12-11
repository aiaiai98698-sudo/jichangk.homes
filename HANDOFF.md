# 工程交接与上线运行手册（HANDOFF）

## 1. 当前上线配置状态

按照项目上线默认规范与用户授权指令，本项目已完成：
- **开启公网索引（`indexable: true` 默认态）**：`docs/.vitepress/config.ts` 与 `scripts/postbuild.mjs` 均已切换为 `process.env.INDEXABLE !== 'false'`，并预置 `docs/public/robots.txt`（`Allow: /` + `Sitemap: https://jichangk.homes/sitemap.xml`），同时保留 `npm run build:staging`（`INDEXABLE=false`）用于测试环境隔离。
- **全部构建、数据、双轮 SEO/GEO/AEO 审计与浏览器端到端验收**：`npm run verify`（85 页、83 Sitemap URL、P0=0 / P1=0 / P2=0、10 视口 + JS 禁用 SSR + 16 词 Pagefind）、`verify-vitals.mjs`（本地实验室 `CLS = 0`）与 `indexnow:dry` 均通过。
- **GitHub 仓库初始化与推送准备**：`README.md` 与安全 `.gitignore` 已就绪，通过带缓冲 HTTP/1.1 参数推送至目标仓库 `main` 分支。

## 2. 上线后待用户平台侧绑定事项

以下依赖外部账号或控制台权限的事项需在托管/站长后台完成：
1. **托管平台部署与域名绑定**：
   - **Cloudflare Pages**（推荐 Git 联动）：连接 GitHub `main` 分支，构建命令 `npm run build`，输出目录 `docs/.vitepress/dist`，绑定自定义域 `jichangk.homes` 与 HTTPS；
   - **Apache**：运行 `npm run build` 上传 `docs/.vitepress/dist/` 与 `deployment/apache/.htaccess` 并参考 `deployment/apache/vhost-jichangk.homes.conf`。
2. **人工商业与证据复核**：逐步复核 `reports/prelaunch-signoff-checklist.md` 中 34 条原始推广链接与 24 张截图记录。
3. **搜索引擎所有权验证与提交**：按 `reports/search-platform-setup.md` 设置 `SITE_VERIFY_GOOGLE` / `SITE_VERIFY_BING` / `SITE_VERIFY_BAIDU` / `SITE_VERIFY_SHENMA` 并人工提交 `https://jichangk.homes/sitemap.xml`。
