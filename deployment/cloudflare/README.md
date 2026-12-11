# Cloudflare Pages 零配置部署说明

本项目已按 Cloudflare Pages 生产上线默认开启公网收录（`INDEXABLE !== 'false'`）配置就绪：

- **Node 版本**：仓库根目录 `.node-version` 已锁定为 `22`，`package.json` 已声明 `"engines": { "node": ">=20" }`，无需手动添加 `NODE_VERSION` 环境变量。
- **构建命令**：
  - 生产正式上线（默认开启收录 `index, follow`）：`npm run build`
  - 私有测试预览分支封锁收录（`noindex, nofollow`）：`INDEXABLE=false npm run build`
- **构建输出目录**：`docs/.vitepress/dist`
- **静态产物与安全头**：`docs/public/robots.txt`、`docs/public/_headers` 与 `docs/public/favicon.ico` 在构建时自动输出至 `docs/.vitepress/dist/`，配置全局安全头与分级缓存策略，**绝不设置 `X-Robots-Tag: noindex`**。
- **404 行为**：Cloudflare Pages 检测到输出目录根目录存在 `404.html` 时，对不存在的路径将自动返回 HTTP `404` 状态码并渲染自定义 404 页面。
