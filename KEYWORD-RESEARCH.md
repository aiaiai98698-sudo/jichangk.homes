# 关键词研究台账与规范 URL 映射（KEYWORD-RESEARCH）

> 数据来源于 7 份核心知识库与 V27.0 总指令。全站所有候选关键词均标记 `searchVolume: null`（不虚构任何搜索量、流量或难度评分）。完整 2,268 条实体级候选词存储于 `data/keywords.json`。

| 搜索主题 / 意图集群 | 核心关键词代表 | 规范目标 URL | 防止内耗分工说明 |
|---|---|---|---|
| 综合机场推荐与排行 | 机场推荐、梯子推荐、稳定机场、专线机场、机场排行 | `/recommend/`、`/recommend/ranking/` | 推荐页面承接商业与选型指南，客观分周期排行分流至 `/pricing/ranking/` |
| 光速云旗舰评测 | 光速云、光速云评测、光速云99元年付、光速云AMM | `/brands/guangsuyun/` | 统一在单页覆盖套餐、Clash/Shadowrocket、节点与实测证据 |
| 其他 33 家品牌精准词 | {品牌名}评测、{品牌名}套餐价格、{品牌名}注册入口 | `/brands/{slug}/` | 每品牌仅设 1 个规范页面，避免拆出“官网/优惠/评测”空壳页 |
| 跨平台兼容性（K-Bridge） | 跨平台机场、手机电脑通用机场、支持第三方订阅 | `/compatibility/` | 承载交互兼容性矩阵与客户端×品牌关系查询 |
| 六大系统安装指南 | Windows/macOS/Android/iPhone/Linux/OpenWrt 机场 | `/platforms/{os}/` | 聚焦系统权限、架构与安装渠道，具体软件明细连回 `/clients/` |
| 客户端知识（28 份） | Clash Verge Rev、Shadowrocket、v2rayN、OpenClash | `/clients/` 及 5 大深页 | 避免与系统指南重叠，围绕客户端内核、配置与故障展开 |
| 订阅格式与协议（K-Format） | 机场订阅格式、Clash YAML、Mihomo、sing-box、VLESS | `/formats/`、`/formats/clash-yaml/`、`/protocols/` | 专注分层原理与格式安全，不抢品牌关键词 |
| 价格排行与消费计算 | 机场价格、月付/年付/不限时机场、每GB成本 | `/pricing/`、`/pricing/ranking/`、`/compare/`、`/tools/` | 严格分周期独立对比，不混排月付与一次性 |
| 应用、网络、故障与风险 | IEPL/IPLC、节点超时、机场跑路避坑、AI办公网络 | `/scenarios/`、`/network/`、`/diagnostics/`、`/intel/` | 按问题与场景聚类，避免 567 条问答机械拆页 |
| AI 工具与免费资源 | AI工具大全、免费资源分享、免费测速与DNS | `/ai/`、`/resources/` | 完整承载 45 份 AI 工具与 48 份免费资源，与主站网络专题互链 |
