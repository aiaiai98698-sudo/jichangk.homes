# 网站信息架构与工程说明（ARCHITECTURE）

## 1. 八大一级导航与核心专题
1. `/recommend/`（机场推荐）→ `/recommend/ranking/`、`/offers/`
2. `/platforms/`（跨端指南）→ `windows/`、`macos/`、`android/`、`ios/`、`linux/`、`openwrt/`
3. `/clients/`（客户端中心）→ `clash-verge-rev/`、`shadowrocket/`、`v2rayn/`、`sing-box/`、`openclash/` 及全部 28 份档案
4. `/brands/`（品牌评测）→ `/reviews/` 及全部 34 家独立品牌规范页面（`/brands/{slug}/`）
5. `/pricing/`（套餐价格）→ `ranking/`、`yearly/`、`one-time/`、`/compare/`、`/tools/`
6. `/scenarios/`（应用场景）→ 多设备、AI 办公、流媒体、VPN 与加速器边界
7. `/knowledge/`（技术知识）→ `/formats/`、`/formats/clash-yaml/`、`/protocols/`、`/network/`、`/compatibility/`、`/diagnostics/`、`/intel/`、`/evidence/`、`/lab/`
8. `/resources/`（工具资源）→ `/ai/`（45 份 AI 工具）、`/resources/`（48 份免费资源）

## 2. 可信度中心与全站辅助入口
- `/search/`（Pagefind Extended 中文搜索，强制 `noindex, nofollow`）
- `/about/`、`/methodology/`、`/editorial-policy/`、`/disclosure/`、`/privacy/`、`/terms/`、`/disclaimer/`、`/contact/`、`/corrections/`、`/changelog/`、`/sitemap/`

## 3. 双环境索引控制
- 默认开发构建（`npm run build`）：`INDEXABLE` 未设或非 `true` → `indexable: false`，所有页面输出 `noindex, nofollow`，`robots.txt` 输出 `Disallow: /`。
- 生产候选构建（`npm run build:prod-candidate`）：`INDEXABLE=true` 输出至独立目录 `docs/.vitepress/dist-prod`，公开页输出 `index, follow`（`404.html` 与 `/search/` 始终 `noindex, nofollow`），生成正式 `robots.txt` 与真实 `lastmod` `sitemap.xml`。
