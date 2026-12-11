import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const brands = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'brands.json'), 'utf8'));
const plansData = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'plans.json'), 'utf8'));
const evidenceData = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'evidence.json'), 'utf8'));

const sanitizeText = (s) => {
  if (!s) return '';
  // Replace bare URLs with inline code or markdown link so linkify never eats CJK punctuation
  let out = String(s).replace(/`?(https?:\/\/[^\s`<>|]+)`?/g, (m, url) => {
    const clean = url.replace(/[。，；、）)]+$/, '');
    const trail = url.slice(clean.length);
    return `\`${clean}\`${trail}`;
  });
  // Convert **bold** to <strong>bold</strong> to guarantee 0 unparsed ** next to CJK punctuation
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  return out;
};

const escapeYaml = (s) => String(s || '').replace(/"/g, '\\"').replace(/\n/g, ' ');

let count = 0;
for (const b of brands) {
  if (b.id === 'guangsuyun') continue; // S-tier flagship already hand-written

  const bPlans = plansData.rawPlans.filter((p) => p.brandId === b.id);
  const bEvidence = evidenceData.filter((e) => e.brandId === b.id);
  const dir = path.join(ROOT, 'docs', 'brands', b.slug);
  await fs.mkdir(dir, { recursive: true });

  const faqYaml = (b.faqs || [])
    .map(
      (f) =>
        `  - q: "${escapeYaml(f.q)}"\n    a: "${escapeYaml(f.a)}"`
    )
    .join('\n');

  const sectionTag = b.isHistorical
    ? '历史档案 · 在售状态未知'
    : b.tier === 'featured'
      ? `重点商业推荐 #${String(b.rank).padStart(2, '0')} · A级评测`
      : `收录品牌档案 #${String(b.rank).padStart(2, '0')} · B级评测`;

  const dataStatusLabel = bEvidence.length
    ? `品牌资料 + ${bEvidence.length}张实测截图（待复核）`
    : b.isHistorical
      ? '历史资料（待核验）'
      : '用户提供资料（未独立实测）';

  const planSection = bPlans.length
    ? `### 套餐价格明细表（共 ${bPlans.length} 条记录）

| 套餐名称 | 付款周期 | 实际付款 | 标称流量 | 流量重置 | 状态与说明 |
|---|---|---:|---|---|---|
${bPlans
  .map((p) => {
    const eq =
      p.billingCycle === 'yearly' && p.priceCny
        ? `（折合 ${(p.priceCny / 12).toFixed(2)} 元/月）`
        : '';
    const st = p.isHistorical ? '历史记录' : p.isLimited ? '限量/节日' : '资料记录';
    return `| ${sanitizeText(p.name)} | ${p.billingCycleLabel} | ${p.priceRaw}${eq} | ${p.trafficRaw || '缺失'} | ${p.trafficResetCycle} | ${st} |`;
  })
  .join('\n')}`
    : `### 价格与套餐摘要说明

本品牌在原始档案中未附带完整多档位价格表，已知基础价格线索为：${sanitizeText(b.pricingSummary)}。依照机场跨数据治理规范，当缺少真实付款总价或流量周期时，本站不从近似折算价反推总额，亦不生成无效的单 GB 成本排名。`;

  const evidenceSection = bEvidence.length
    ? `## 五、真实节点测速与解锁截图证据（共 ${bEvidence.length} 张）

本站收录了 ${b.name} 的原始测试截图（均保留原始文件字节与 SHA-256 校验值）。以下结果仅代表截图所示日期、测试工具与网络后端下的单次观测，<strong>不代表长期稳定性、全部用户体验或当前在售节点必然表现</strong>。

<EvidenceGallery brand-id="${b.id}" />`
    : `## 五、性能测量与证据完整度说明

目前资料库中<strong>尚未收录 ${b.name} 的可验证原始测速截图</strong>（${sanitizeText(b.performanceNote)}）。本站不以“官方宣称速率”“第三方未附证据文字摘要”代替独立实测，亦不生成模拟测速图表。`;

  const specialNotes = [];
  if (b.id === 'kuaili') {
    specialNotes.push(
      '<strong>第三方订阅分套餐限制</strong>：原始资料明确记载，快狸常规月付套餐需使用自研客户端，Clash 与 Shadowrocket 第三方订阅仅限一次性套餐使用，且当前原始档案缺少一次性套餐具体价格明细。此外，年付 30GB 套餐未标明重置周期。'
    );
  }
  if (b.id === 'flycat' || b.id === 'roxi') {
    specialNotes.push(
      `<strong>缺失兼容性字段说明</strong>：${b.name} 当前资料未完整提供第三方客户端（Clash/Shadowrocket/v2rayN）兼容细则，本站将其在 K-Bridge 矩阵中严格标为「未知（非不支持）」，不为了填满表格而凭空推定兼容。`
    );
  }
  if (b.id === 'roxi') {
    specialNotes.push(
      '<strong>Roxi 资料并存与优惠口径</strong>：档案已保留注册入口 <code>https://www.roxi123.us/leon</code> 与 2026 运营记载，同时保留原始文档末尾关于条款尚待获取的备注；邀请码 <code>leon</code> 属用户提供入口参数，不视为已知固定折扣。'
    );
  }
  if (b.isHistorical) {
    specialNotes.push(
      `<strong>历史档案风险提示</strong>：${b.name} 已被归类为历史档案，原有价格、活动优惠与链接均不视为当前仍在售或有效，本站将其排除在现行客观价格排行榜之外。`
    );
  }

const ctaAttrs = [
  `brand-name="${escapeYaml(b.name)}"`,
  `register-url="${escapeYaml(b.registrationUrl)}"`,
  b.couponCode ? `coupon-code="${escapeYaml(b.couponCode)}"` : '',
  `:is-historical="${b.isHistorical ? 'true' : 'false'}"`,
  `status-note="${escapeYaml(b.isHistorical ? '本品牌属历史档案，原入口仅作历史留档追溯，不代表当前可正常注册或运营。' : `研究聚焦：${b.focus}。购买前请核对当前官网实际套餐、流量周期与客户端条件。`)}"`
].filter(Boolean).join(' ');

  const md = `---
title: "${escapeYaml(b.seo.title)}"
shortTitle: "${escapeYaml(b.name)}"
description: "${escapeYaml(b.seo.description)}"
schemaType: Article
sectionTag: "${escapeYaml(sectionTag)}"
dataStatusLabel: "${escapeYaml(dataStatusLabel)}"
sourceNote: "${escapeYaml(b.originalRecordRef || '推广机场品牌清单 V2.2')}"
datePublished: '2026-12-10'
dateModified: '2026-12-10'
faqs:
${faqYaml}
---

# ${b.seo.h1}

## 一、Answer-First 核心结论与档案概览

${sanitizeText(b.answerFirst)}

<CommercialCta ${ctaAttrs} />

${specialNotes.length ? specialNotes.map((n) => `> ${n}`).join('\n\n') : ''}

## 二、GEO 实体事实表与来源属性

| 事实维度 | 资料记载内容与适用边界 | 核验状态 |
|---|---|---|
| 品牌名称与排序 | ${b.name}（商业推荐/收录位次 #${String(b.rank).padStart(2, '0')} · ${b.tierLabel}） | 编辑分类 |
| 套餐价格摘要 | ${sanitizeText(b.pricingSummary)} | ${b.isHistorical ? '历史记录' : '用户提供资料；在售未核验'} |
| 线路与协议 | ${sanitizeText(b.facts?.network?.value || '待补充')} | 品牌资料 / 未独立抓包 |
| 客户端与订阅 | ${sanitizeText(b.clientCapabilities.summary)} | 依实际套餐与面板条件 |
| 适用场景方向 | ${sanitizeText(b.facts?.scenario?.value || b.focus)} | 编辑归纳（非用户调查） |
| 已知限制与待核 | ${sanitizeText(b.limits || '请核对官方购买条款')} | 待核实 / 条件说明 |
| 横向可比对象 | ${sanitizeText(b.compareTargets || '详见 K-Compare')} | 编辑选题（非性能排名） |

## 三、套餐价格与周期结构拆解

${planSection}

### 消费口径与重置边界提醒

1. 周期套餐的月付重置额度<strong>不可跨月结转</strong>；若存在流量倍率，实际可用流量须按「名义流量 ÷ 节点倍率」计算。
2. 年付套餐的「折合月价」仅是「年付实付总价 ÷ 12」的算术结果，购买时仍须一次性承担全年金额与长期运营风险。
3. 可前往 [K-Compare 消费计算器与横向对比](/compare/) 将 ${b.name} 与其他品牌并行对照。

## 四、跨平台客户端支持与使用条件

- <strong>自研/专属客户端资料</strong>：${b.clientCapabilities.proprietary ? '资料提及具备专属或定制客户端，使用前应在官方面板核对实际支持的操作系统（Windows / macOS / Android / iOS）与校验途径。' : '原始资料未重点强调自研客户端。'}
- <strong>第三方订阅（Clash / Shadowrocket / v2rayN）资料</strong>：${sanitizeText(b.clientCapabilities.summary)}。
- <strong>跨端核查入口</strong>：支持某种传输协议（如 ${b.protocols.length ? b.protocols.join('、') : '未知协议'}）并不自动等于支持全部第三方客户端订阅格式，建议在 [K-Bridge 兼容性查询](/compatibility/) 按设备与套餐进一步核对，并参考 [K-Format 订阅格式中心](/formats/) 与 [28 份客户端档案](/clients/)。

${evidenceSection}

## 六、横向比较、消费风险与购买前检查

1. <strong>同类型横向比较</strong>：建议结合 [光速云旗舰深评](/brands/guangsuyun/) 以及原档案推荐可比对象（${sanitizeText(b.compareTargets)}），在 [K-Compare 比较页](/compare/) 查看实际周期与设备权益差异。
2. <strong>适用与不适用情形</strong>：若您的日常工作高度依赖特定地区 AI 工具或流媒体解锁，请注意没有任何非定制普通节点能保证永久全区解锁；若您对客户端灵活性要求极高，下单前务必在面板确认是否开放 Clash YAML 或通用节点订阅。
3. <strong>购买前 4 项核查</strong>：核实入口域名有效性 → 确认是否支持月付先行测试 → 核查设备与同时在线限制 → 妥善保管订阅令牌不上传不明在线转换站。

## 七、相关内链与资料来源

- 返回 [34 家机场品牌数据库](/brands/) ｜ [分周期套餐价格排行](/pricing/ranking/) ｜ [常见网络故障诊断](/diagnostics/)
- 事实溯源：${sanitizeText(b.originalRecordRef || '推广机场品牌清单 V2.2')}（最近整理日期：${b.updatedAt}）。发现资料变更或失效欢迎前往 [内容纠错](/corrections/) 反馈。
`;

  await fs.writeFile(path.join(dir, 'index.md'), md, 'utf8');
  count++;
}

console.log(`Generated ${count} brand pages cleanly.`);
