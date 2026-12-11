# Apache 静态托管部署说明（默认开启公网索引 `indexable: true`）

1. 生产构建命令（默认 `INDEXABLE !== 'false'`，会自动先运行 `build-ui-views.mjs` 生成 `data/ui/*.json`，再执行 VitePress 构建与 `postbuild.mjs`）：
   `npm run build`
   - 如需锁定为测试环境禁止收录，显式传入 `INDEXABLE=false npm run build`（或运行 `npm run build:staging`）。
2. 将 `docs/.vitepress/dist/` 全量上传至服务器 `DocumentRoot`（例如 `/var/www/jichangk.homes/dist`），并将 `deployment/apache/.htaccess` 复制到站点根目录，VirtualHost 参考 `deployment/apache/vhost-jichangk.homes.conf`。
3. 上线后必测清单：
   - `/robots.txt` 返回 `User-agent: *`、`Allow: /`、`Sitemap: https://jichangk.homes/sitemap.xml`；
   - `/sitemap.xml` 返回 `application/xml` 且非首页 HTML；
   - `/pagefind/pagefind.js` 与 `.pf_index`/`.pf_fragment` 返回正确二进制/JS 且可正常搜索；
   - 访问不存在路径返回 HTTP `404` 状态码并展示 `/404.html`。
