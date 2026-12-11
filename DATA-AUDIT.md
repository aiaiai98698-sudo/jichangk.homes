# 数据底座审计报告（DATA-AUDIT）

> 生成时间：2026-12-10 ｜ 对应项目：机场跨 JichangK (`https://jichangk.homes`)

## 1. 原始资料清点与缺失记录

- **已完整读取并结构化抽取（8 份文本资料 + 2 批共 24 张图片）**：
  1. `推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt`
  2. `主推光速云品牌信息.txt`
  3. `通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt`
  4. `通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt`
  5. `通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt`
  6. `内容矩阵.txt`
  7. `机场品牌图表样式.txt`
  8. `七份知识资料融合补充指令.txt`
  9. 测速与解锁图片包：2026-08-11 批次（16 张 PNG，含 `speedtest-manifest.json`）+ 2026-07 补充批次（3 张）+ 光速云 2026-08-19 批次（5 张 JPG）。
- **明确记录缺失文件（按 V27.0 第 02.3 节处理）**：
  - `上线前搜索引擎_SEO_GEO_AEO_基础设施初始化_V6.0.txt`：**未在资料目录提供**。已依据 V27.0 第 28–29 节完整落地 SEO 基础设施工程。
  - `高级预防性_SEO_GEO_AEO_全站审计_V2.0.txt`：**未在资料目录提供**。已依据 V27.0 第 30–31 节完整落地只读审计与复测闭环。

## 2. 实际统计基线（来自结构化抽取结果）

| 数据实体 | 实际数量 | 口径说明 |
|---|---:|---|
| 机场品牌总数 | 34 | 第1主推光速云 + 14家重点商业推荐 + 19家其他收录（含4家历史档案） |
| 原始含价格表格行（¥） | 231 | 来自 V2.2 品牌清单 H 节价格表逐行抽取（历史套餐 96 条） |
| 去重后套餐记录数 | 231 | 按品牌+套餐名+实付金额+周期+流量去重；另有 12 家品牌仅在摘要/基础数据记载参考价格 |
| 代理客户端档案 | 28 | 涵盖 Windows/macOS/Android/iOS/Linux/OpenWrt |
| AI 工具档案 | 45 | 8 大分类，含 Sora 历史档案标注 |
| 免费资源档案 | 48 | 8 大分类，含免费类型与许可分级 |
| 兼容性记录 | 74 | 严格区分 verified_compatible / vendor_supported / conditional / unsupported / pending / unknown / not_tested |
| 实测/解锁图片证据 | 24 | 无损原图保留于 `docs/public/evidence/raw/`，展示用 WebP 位于 `docs/public/evidence/webp/` |
| 归并 AEO 问答条目 | 567 | 覆盖品牌(204左右)、客户端(84)、AI工具(135)、免费资源(144) |
| 候选关键词台账条目 | 2268 | 搜索量字段全部标为 `null`（未虚构任何搜索量） |

## 3. 已知事实冲突与治理记录

1. **kuaili · registrationUrl**：原清单曾记录错误双 HTTPS 文本；现采纳原始已修正版 https://work.kuailicloud.cc/#/?code=AiqyM8oG，错误原文仅留档追溯。
2. **kuaili · thirdPartySubscription**：快狸第三方订阅（Clash/Shadowrocket）仅限一次性套餐，但当前资料缺少一次性套餐价格明细；年付 30GB 未说明重置周期。
3. **worryfree · clientCompatibility**：旧汇总提及第三方订阅，但专属客户端正文存在冲突，本站保留待核实状态，不自动标为兼容。
4. **roxi · entryAndMissing**：档案开头已提供注册链接 https://www.roxi123.us/leon 与 2026 运营记载，末尾缺失列表仍记未获取；两处事实并存保留，邀请码 leon 非已知折扣。
5. **breezenet · planPrices**：详细价格表（137元/年100GB/月、27元/月200GB）与旧摘要并存，以详细价格表优先、旧摘要留档。
6. **lingdongcloud / wavenet · missingTrafficCol**：灵动云、浪网个别历史价格行存在流量列缺失或列数不齐，解析时将缺失流量置 null，绝不将“每月”充当流量值。
7. **site-wide · indexableDefault**：全局默认规范要求 indexable: true，V27.0 要求开发默认 indexable: false；按用户访谈确认采纳开发默认 indexable: false + 生产候选构建 INDEXABLE=true 双态机制。
8. **site-wide · v60AndV20Docs**：工作区及外部资料目录未附带《上线前搜索引擎_SEO_GEO_AEO_基础设施初始化_V6.0.txt》与《高级预防性_SEO_GEO_AEO_全站审计_V2.0.txt》原文，已按 V27.0 第 02.3、28–31 节规范落地全套 SEO 初始化与只读审计。
