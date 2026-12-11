import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const BRAND_INFO_DIR = process.env.BRAND_INFO_DIR;
const SPEEDTEST_DIR = process.env.SPEEDTEST_DIR;
const GSY_IMG_DIR = process.env.GSY_IMG_DIR;

if (!BRAND_INFO_DIR || !SPEEDTEST_DIR || !GSY_IMG_DIR) {
  console.error('Missing required env vars: BRAND_INFO_DIR, SPEEDTEST_DIR, GSY_IMG_DIR');
  process.exit(1);
}

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const RAW_EVIDENCE_DIR = path.join(ROOT, 'docs', 'public', 'evidence', 'raw');
const WEBP_EVIDENCE_DIR = path.join(ROOT, 'docs', 'public', 'evidence', 'webp');

await fs.mkdir(DATA_DIR, { recursive: true });
await fs.mkdir(RAW_EVIDENCE_DIR, { recursive: true });
await fs.mkdir(WEBP_EVIDENCE_DIR, { recursive: true });

const readText = async (dir, name) =>
  (await fs.readFile(path.join(dir, name), 'utf8')).replace(/\r\n/g, '\n');

const sha256File = async (filePath) => {
  const buf = await fs.readFile(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex').toUpperCase();
};

// 1. Site Config
const siteConfig = {
  domain: 'https://jichangk.homes',
  host: 'jichangk.homes',
  brandZh: '机场跨',
  brandEn: 'JichangK',
  concept: 'Kinetic · Knowledge · Konnect',
  positioning: '中文机场推荐与跨平台网络知识门户',
  slogan: '跨越设备边界，连接更多可能。',
  subtitle: '机场推荐、跨平台客户端、品牌评测与网络使用指南。',
  visualTheme: 'Kinetic Bridge 数字连接之桥',
  language: 'zh-CN',
  primaryBrandId: 'guangsuyun',
  primaryBrandName: '光速云',
  telegramHandle: '@XXFF555333',
  telegramUrl: 'https://t.me/XXFF555333',
  disclosureText: '含推广链接，通过链接注册可能为本站带来佣金。商业推荐顺序不构成客观性能、稳定性或安全性排名。',
  defaultIndexable: false,
  watermark: '机场跨 JichangK · jichangk.homes',
  copyright: 'Copyright © 2026 机场跨 JichangK',
  auditDate: '2026-12-10'
};

// 2. Parse Brands (34 brands + 231 raw price rows)
const brandListText = await readText(BRAND_INFO_DIR, '推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt');
const gsyText = await readText(BRAND_INFO_DIR, '主推光速云品牌信息.txt');

const brandIndexMeta = [
  { rank: 1, name: '光速云', slug: 'guangsuyun', tier: 'primary', tierLabel: '第一主推', focus: '七档套餐、IEPL/IPLC与Clash订阅' },
  { rank: 2, name: '暮光加速', slug: 'twilight', tier: 'featured', tierLabel: '重点商业推荐', focus: '九档套餐、BGP调度与不限时流量' },
  { rank: 3, name: '飞猫云', slug: 'flycat', tier: 'featured', tierLabel: '重点商业推荐', focus: '专属客户端、84元学生版与新手使用' },
  { rank: 4, name: '微风网络', slug: 'breezenet', tier: 'featured', tierLabel: '重点商业推荐', focus: '详细价格表、清风年付与VLESS' },
  { rank: 5, name: '大佬云', slug: 'dalaoyun', tier: 'featured', tierLabel: '重点商业推荐', focus: '低预算60GB年付与实际支付核查' },
  { rank: 6, name: '星岛梦', slug: 'xingdaomeng', tier: 'featured', tierLabel: '重点商业推荐', focus: '九档产品、1倍流量与多设备' },
  { rank: 7, name: '极连云', slug: 'jilianyun', tier: 'featured', tierLabel: '重点商业推荐', focus: '18元100GB与光年梯同价位比较' },
  { rank: 8, name: '速界', slug: 'speedworld', tier: 'featured', tierLabel: '重点商业推荐', focus: '25元150GB、VLESS与AI应用条件' },
  { rank: 9, name: '隐形人', slug: 'invisible', tier: 'featured', tierLabel: '重点商业推荐', focus: '专属客户端、24元144GB与IPLC' },
  { rank: 10, name: 'U1S1', slug: 'u1s1', tier: 'featured', tierLabel: '重点商业推荐', focus: 'IPLC、20元120GB与1500GB大流量' },
  { rank: 11, name: '唯兔云', slug: 'weitu', tier: 'featured', tierLabel: '重点商业推荐', focus: '19.9元常规档、限量年付及Trojan' },
  { rank: 12, name: '光年梯', slug: 'guangnianti', tier: 'featured', tierLabel: '重点商业推荐', focus: '18元110GB、IEPL与VLESS' },
  { rank: 13, name: '快狸', slug: 'kuaili', tier: 'featured', tierLabel: '重点商业推荐', focus: '15元起、五档月付与第三方订阅限制' },
  { rank: 14, name: '二猫云', slug: 'ermaoyun', tier: 'featured', tierLabel: '重点商业推荐', focus: '20元130GB、89元年付与定制客户端' },
  { rank: 15, name: 'Roxi', slug: 'roxi', tier: 'featured', tierLabel: '重点商业推荐', focus: 'VIP/SVIP、免费套餐与设备权益' },
  { rank: 16, name: '小明 Cloud', slug: 'xiaoming-cloud', tier: 'standard', tierLabel: '其他收录', focus: '5元600GB与365天总流量' },
  { rank: 17, name: '无忧链接', slug: 'worryfree', tier: 'standard', tierLabel: '其他收录', focus: '79元MINI、19元月付与专属客户端' },
  { rank: 18, name: 'Firefly', slug: 'firefly', tier: 'standard', tierLabel: '其他收录', focus: '96元年付、Lite系列与历史多周期产品' },
  { rank: 19, name: '宇宙云', slug: 'yuzoucloud', tier: 'standard', tierLabel: '其他收录', focus: '历史96元年付、节点资料与信息核查' },
  { rank: 20, name: '灵猫网络', slug: 'civetnet', tier: 'standard', tierLabel: '其他收录', focus: '85元年付、Small/Big与专属客户端' },
  { rank: 21, name: '一翻云', slug: 'yifanyun', tier: 'standard', tierLabel: '其他收录', focus: '三种协议、20元150GB与多档流量' },
  { rank: 22, name: 'SOGO云', slug: 'sogoyun', tier: 'standard', tierLabel: '其他收录', focus: '98元年付、九档产品与专属客户端' },
  { rank: 23, name: '可信云', slug: 'kexinyun', tier: 'standard', tierLabel: '其他收录', focus: '25元150GB、第三方客户端与中性证据' },
  { rank: 24, name: '闪跃', slug: 'flashleap', tier: 'standard', tierLabel: '其他收录', focus: '24元150GB、96元年付与活动规则' },
  { rank: 25, name: '全球云', slug: 'globalcloud', tier: 'standard', tierLabel: '其他收录', focus: 'Trojan/Shadowsocks、99元年付与多周期' },
  { rank: 26, name: '闪电鼠', slug: 'shandianshu', tier: 'standard', tierLabel: '其他收录', focus: '60GB年付折算与季付优惠核对' },
  { rank: 27, name: '云界线', slug: 'yunjiexian', tier: 'standard', tierLabel: '其他收录', focus: '低价60GB年付与双入口资料' },
  { rank: 28, name: '榴莲云', slug: 'liulianyun', tier: 'standard', tierLabel: '其他收录', focus: '低预算年付、协议未知与兼容条件' },
  { rank: 29, name: '神行加速', slug: 'shenxing', tier: 'standard', tierLabel: '其他收录', focus: '14元年付折算、120GB与新客优惠' },
  { rank: 30, name: '环球梯', slug: 'huanqiuti', tier: 'standard', tierLabel: '其他收录', focus: '60GB低预算年付与原始入口核对' },
  { rank: 31, name: '梯子云', slug: 'tiziyun', tier: 'standard', tierLabel: '其他收录', focus: '自研客户端与通用订阅双支持、60GB年付' },
  { rank: 32, name: '灵动云', slug: 'lingdongcloud', tier: 'historical', tierLabel: '历史档案', focus: '2026年8月历史多周期、流量包与测试摘要' },
  { rank: 33, name: '浪网', slug: 'wavenet', tier: 'historical', tierLabel: '历史档案', focus: '历史商业2000G、多周期价格及缺失流量' },
  { rank: 34, name: '边缘节点', slug: 'edgenova', tier: 'historical', tierLabel: '历史档案', focus: '历史极界套餐、限时月付与年付资料' }
];

const splitBrandBlocks = brandListText.split(/(?=^## \d+｜)/m);
const brandBlockMap = new Map();
for (const block of splitBrandBlocks) {
  const firstLine = block.split('\n')[0];
  const m = firstLine.match(/^## (\d+)｜(.+?)(?:\s·|$)/);
  if (m && !firstLine.includes('品牌总索引')) {
    const rankNum = parseInt(m[1], 10);
    brandBlockMap.set(rankNum, block);
  }
}

const parsePriceNum = (s) => {
  if (!s) return null;
  const m = s.match(/([0-9]+(?:\.[0-9]+)?)/);
  return m ? parseFloat(m[1]) : null;
};

const parseTrafficGB = (s) => {
  if (!s || /未知|未提供|缺失|-/.test(s.trim())) return null;
  const tb = s.match(/([0-9]+(?:\.[0-9]+)?)\s*TB?/i);
  if (tb) return Math.round(parseFloat(tb[1]) * 1024 * 100) / 100;
  const gb = s.match(/([0-9]+(?:\.[0-9]+)?)\s*GB?/i);
  if (gb) return parseFloat(gb[1]);
  return null;
};

const normalizeCycle = (c) => {
  if (!c) return 'unknown';
  if (/月/.test(c)) return 'monthly';
  if (/季/.test(c)) return 'quarterly';
  if (/半年/.test(c)) return 'semiannual';
  if (/两年|2年/.test(c)) return 'biennial';
  if (/三年|3年/.test(c)) return 'triennial';
  if (/年/.test(c)) return 'yearly';
  if (/一次|永久|不限时/.test(c)) return 'one_time';
  if (/免费/.test(c)) return 'free';
  return 'unknown';
};

const brands = [];
const rawPlans = [];
const allQuestions = [];
const allKeywords = [];
const affiliateLinks = [];
const coupons = [];

const parseSectionField = (block, regex) => {
  const m = block.match(regex);
  return m ? m[1].trim() : '';
};

for (const meta of brandIndexMeta) {
  const block = brandBlockMap.get(meta.rank);
  if (!block) {
    throw new Error(`Missing block for rank ${meta.rank} ${meta.name}`);
  }
  const appendixPos = block.indexOf('\n## 附录');
  const cleanBlock = appendixPos !== -1 ? block.slice(0, appendixPos) : block;

  const archiveStatusRaw = parseSectionField(cleanBlock, /\*\*档案状态：\*\*\s*([^\n｜]+)/);
  const isHistorical = meta.tier === 'historical' || /历史档案/.test(archiveStatusRaw);
  const origRecord = parseSectionField(cleanBlock, /\*\*原始档案：\*\*\s*([^\n]+)/);

  const secA = cleanBlock.match(/### A\.[\s\S]*?(?=### B\.)/)?.[0] || '';
  const secB = cleanBlock.match(/### B\.[\s\S]*?(?=### C\.)/)?.[0] || '';
  const secC = cleanBlock.match(/### C\.[\s\S]*?(?=### D\.)/)?.[0] || '';
  const secD = cleanBlock.match(/### D\.[\s\S]*?(?=### E\.)/)?.[0] || '';
  const secE = cleanBlock.match(/### E\.[\s\S]*?(?=### F\.)/)?.[0] || '';
  const secF = cleanBlock.match(/### F\.[\s\S]*?(?=### G\.)/)?.[0] || '';
  const secG = cleanBlock.match(/### G\.[\s\S]*?(?=### H\.)/)?.[0] || '';
  const secH = cleanBlock.match(/### H\.[\s\S]*/)?.[0] || '';

  const titleCandidate = parseSectionField(secA, /\*\*Title 候选：\*\*\s*([^\n]+)/).replace('｜{{SITE_NAME}}', '').trim();
  const h1Candidate = parseSectionField(secA, /\*\*H1 候选：\*\*\s*([^\n]+)/);
  const descCandidate = parseSectionField(secA, /\*\*Meta Description 候选：\*\*\s*([^\n]+)/);

  const answerFirst = secB.replace(/^### B\.[^\n]*\n+/, '').trim();

  // Extract GEO facts from Section C table
  const factRows = {};
  for (const line of secC.split('\n')) {
    if (line.startsWith('| `')) {
      const cols = line.split('|').map((c) => c.trim());
      if (cols.length >= 5) {
        const key = cols[1].replace(/`/g, '').replace(`${meta.slug}-`, '');
        factRows[key] = { relation: cols[2], value: cols[3], status: cols[4] };
      }
    }
  }

  // Extract keywords from Section D
  const brandKeywords = [];
  for (const line of secD.split('\n')) {
    if (line.startsWith('|') && !line.startsWith('| 搜索意图') && !line.startsWith('|---')) {
      const cols = line.split('|').map((c) => c.trim());
      if (cols.length >= 4 && cols[2]) {
        for (const kw of cols[2].split('、')) {
          const cleanKw = kw.trim();
          if (cleanKw) {
            brandKeywords.push({ intent: cols[1], keyword: cleanKw, anchor: cols[3].replace(/`/g, '') });
            allKeywords.push({
              id: `kw-${meta.slug}-${allKeywords.length + 1}`,
              entityType: 'brand',
              entityId: meta.slug,
              keyword: cleanKw,
              intent: cols[1],
              targetUrl: `/brands/${meta.slug}/`,
              anchor: cols[3].replace(/`/g, ''),
              searchVolume: null,
              source: '推广机场品牌清单 V2.2',
              researchDate: '2026-12-09'
            });
          }
        }
      }
    }
  }

  // Extract AEO Q&A from Section F
  const faqs = [];
  const qaMatches = [...secF.matchAll(/\*\*Q\d+[\.\．]\s*([^\n*]+)\*\*\s*\n([^\n]+(?:\n(?!\*\*Q)[^\n]+)*)/g)];
  for (const qm of qaMatches) {
    const q = qm[1].trim();
    const a = qm[2].trim();
    faqs.push({ q, a });
    allQuestions.push({
      id: `qa-${meta.slug}-${faqs.length}`,
      entityType: 'brand',
      entityId: meta.slug,
      entityName: meta.name,
      question: q,
      answer: a,
      source: '推广机场品牌清单 V2.2'
    });
  }

  // Extract registration link from Section H or C
  let regUrl = '';
  const regMatchH = secH.match(/\*\*注册链接：\*\*\s*`([^`]+)`/);
  const regMatchC = factRows.entry?.value?.match(/`([^`]+)`/);
  if (regMatchH) regUrl = regMatchH[1];
  else if (regMatchC) regUrl = regMatchC[1];
  // Check archived/duplicate/candidate URLs in Section H
  const archivedUrls = [];
  for (const m of secH.matchAll(/`((?:https?:\/\/|https:\/\/https:\/\/)[^`]+)`/g)) {
    if (m[1] !== regUrl && !archivedUrls.includes(m[1])) {
      archivedUrls.push(m[1]);
    }
  }

  // Extract coupon info
  const offerRaw = factRows.offer?.value || '';
  const couponMatch = secH.match(/优惠码[：:\s]*`?([A-Za-z0-9_-]+)`?/) || offerRaw.match(/优惠码[：:\s]*`?([A-Za-z0-9_-]+)`?/);
  const couponCode = couponMatch ? couponMatch[1] : null;
  if (couponCode) {
    coupons.push({
      brandId: meta.slug,
      brandName: meta.name,
      code: couponCode,
      details: factRows.limits?.value || offerRaw,
      status: 'unverified_vendor_record',
      source: '推广机场品牌清单 V2.2'
    });
  }

  affiliateLinks.push({
    brandId: meta.slug,
    brandName: meta.name,
    rank: meta.rank,
    tier: meta.tier,
    url: regUrl,
    archivedOrCandidateUrls: archivedUrls,
    status: isHistorical ? 'historical_unverified' : 'raw_preserved_unverified',
    rel: 'nofollow sponsored noopener',
    disclosureRequired: true,
    source: '推广机场品牌清单 V2.2'
  });

  // Extract all ¥ table rows in Section H
  const brandPlans = [];
  const hLines = secH.split('\n');
  let currentSubHeading = '';
  for (let i = 0; i < hLines.length; i++) {
    const line = hLines[i];
    if (line.startsWith('#### ')) {
      currentSubHeading = line.replace(/^####\s*/, '').trim();
    }
    if (line.startsWith('|') && line.includes('¥')) {
      const cols = line.split('|').map((c) => c.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      // Skip header/separator
      if (cols.length >= 3 && !/价格（CNY）|套餐名称/.test(cols[0])) {
        const planName = cols[0] || `${meta.name}套餐`;
        // Identify cycle, price, traffic, resetCycle
        let cycleStr = cols[1] || '';
        let priceStr = '';
        let trafficStr = '';
        let resetStr = '';
        let extraNote = '';

        // Find the col with ¥
        const yenIdx = cols.findIndex((c) => c.includes('¥'));
        if (yenIdx !== -1) {
          priceStr = cols[yenIdx];
          if (yenIdx === 2) {
            cycleStr = cols[1];
            trafficStr = cols[3] || '';
            resetStr = cols[4] || '';
            extraNote = cols.slice(5).join(' | ');
          } else if (yenIdx === 1) {
            cycleStr = cols[2] || '';
            trafficStr = cols[3] || '';
            resetStr = cols[4] || '';
            extraNote = cols.slice(5).join(' | ');
          }
        }
        const priceCny = parsePriceNum(priceStr);
        const trafficGb = parseTrafficGB(trafficStr);
        const billingCycle = normalizeCycle(cycleStr || planName);
        const isHistoricalPlan = isHistorical || /历史/.test(currentSubHeading) || /历史/.test(planName);
        const isLimited = /限量|节日|节假日/.test(planName) || /限量|节日/.test(extraNote);

        const planObj = {
          planId: `${meta.slug}-p${brandPlans.length + 1}`,
          rawRowIndex: rawPlans.length + 1,
          brandId: meta.slug,
          brandName: meta.name,
          name: planName,
          priceRaw: priceStr,
          priceCny,
          currency: 'CNY',
          billingCycle,
          billingCycleLabel: cycleStr || '未注明',
          trafficRaw: trafficStr || null,
          trafficGb,
          trafficResetCycle: resetStr || (/一次性/.test(cycleStr) ? '一次性总量' : '未知'),
          multiplier: meta.slug === 'guangsuyun' && /极速版|定制/.test(planName) ? 1 : null,
          isHistorical: isHistoricalPlan,
          isLimited,
          saleStatus: isHistoricalPlan ? 'historical' : isLimited ? 'limited_unverified' : 'vendor_reported',
          sectionContext: currentSubHeading,
          extraNote: extraNote || null,
          source: '推广机场品牌清单 V2.2'
        };
        rawPlans.push(planObj);
        brandPlans.push(planObj);
      }
    }
  }

  // Extract operating year, protocols, routes, clients, regions, devices from factRows & secH
  const netStr = (factRows.network?.value || '') + ' ' + secH;
  const protocols = [];
  for (const p of ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'Hysteria2', 'AnyTLS']) {
    if (new RegExp(p.replace(' ', '\\s*'), 'i').test(netStr)) {
      protocols.push(p === 'Hysteria2' ? 'Hysteria 2' : p);
    }
  }
  const routes = [];
  for (const r of ['IEPL', 'IPLC', 'BGP', '内网专线', '企业级内网专线', '中转', '直连']) {
    if (netStr.includes(r)) routes.push(r);
  }
  const clientStr = (factRows.client?.value || '') + '\n' + secH;
  const hasProprietaryClient = /自研客户端|专属客户端|定制客户端/.test(clientStr);
  const hasClashSupport = /Clash/i.test(clientStr) && !/Clash与Shadowrocket仅限一次性/.test(clientStr);
  const hasShadowrocketSupport = /Shadowrocket/i.test(clientStr);
  const hasThirdPartySupport = /第三方订阅|第三方客户端|通用订阅/.test(clientStr) || hasClashSupport || hasShadowrocketSupport;

  const yearMatch = (offerRaw + ' ' + netStr).match(/(20\d{2})\s*年(?:开始)?(?:运营|开业)/);

  brands.push({
    id: meta.slug,
    slug: meta.slug,
    rank: meta.rank,
    name: meta.name,
    tier: meta.tier,
    tierLabel: meta.tierLabel,
    focus: meta.focus,
    canonicalUrl: `/brands/${meta.slug}/`,
    isHistorical,
    archiveStatus: archiveStatusRaw || '用户提供资料；未独立核验',
    originalRecordRef: origRecord,
    operatingSince: yearMatch ? parseInt(yearMatch[1], 10) : null,
    seo: {
      title: `${titleCandidate}｜机场跨 JichangK`,
      h1: h1Candidate,
      description: descCandidate
    },
    answerFirst,
    facts: factRows,
    couponCode,
    registrationUrl: regUrl,
    archivedUrls,
    protocols: [...new Set(protocols)],
    routes: [...new Set(routes)],
    clientCapabilities: {
      proprietary: hasProprietaryClient,
      thirdPartyGeneral: hasThirdPartySupport,
      clashMentioned: /Clash/i.test(clientStr),
      shadowrocketMentioned: /Shadowrocket/i.test(clientStr),
      summary: factRows.client?.value || '未知'
    },
    pricingSummary: factRows.plans?.value || '',
    hasPriceTable: brandPlans.length > 0,
    planCount: brandPlans.length,
    limits: factRows.limits?.value || '',
    compareTargets: factRows.compare?.value || '',
    performanceNote: factRows.performance?.value || '无独立测试记录',
    availabilityNote: factRows.availability?.value || '未独立测试',
    rawArchiveMarkdown: secH.replace(/^### H\.[^\n]*\n+/, '').trim(),
    faqs,
    keywords: brandKeywords,
    updatedAt: '2026-12-10'
  });
}

// Mark Guangsuyun fixed 4 homepage plans explicitly and enrich from 主推光速云品牌信息.txt
const gsyFixedOrder = [
  { match: '极速版', fixedSlot: 1, label: '第 1 档 · 月付' },
  { match: '量子版', fixedSlot: 2, label: '第 2 档 · 月付' },
  { match: '轻量版', fixedSlot: 3, label: '第 3 档 · 年付' },
  { match: '147', fixedSlot: 4, label: '第 4 档 · 一次性' }
];
for (const p of rawPlans) {
  if (p.brandId === 'guangsuyun') {
    const slot = gsyFixedOrder.find((s) => p.name.includes(s.match));
    p.homepageFixedSlot = slot ? slot.fixedSlot : null;
    p.homepageSlotLabel = slot ? slot.label : null;
    p.deviceLimit = /定制/.test(p.name) ? '不限客户端数量，多端同时在线无门槛' : '原资料标注：不限设备（同时在线规则以实际条款为准）';
    p.discountRule =
      /轻量版|147/.test(p.name)
        ? '原资料注明不打折'
        : /极速版|定制/.test(p.name)
          ? '半年9折 / 年付8折 / 两年75折 / 三年7折（原资料）'
          : '未在单档明细注明，需以购买页为准';
  }
}

// Compute deduplicated plans count (exact key: brandId + name + priceCny + billingCycle + trafficGb)
const dedupKeySet = new Set();
const dedupPlans = [];
for (const p of rawPlans) {
  const k = `${p.brandId}|${p.name}|${p.priceCny}|${p.billingCycle}|${p.trafficGb}`;
  if (!dedupKeySet.has(k)) {
    dedupKeySet.add(k);
    dedupPlans.push(p);
  }
}

// 3. Parse 28 Clients
const clientsText = await readText(BRAND_INFO_DIR, '通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt');
const clientBlocks = clientsText.split(/(?=^================================================================\n04\.\d+｜)/m).slice(1);
const clients = [];
const deepClientSlugs = new Set(['clash-verge-rev', 'shadowrocket', 'v2rayn', 'sing-box-desktop', 'openclash']);

for (const cb of clientBlocks) {
  const getF = (prefix) => {
    const m = cb.match(new RegExp(`^${prefix}：(.+)$`, 'm'));
    return m ? m[1].trim() : '';
  };
  const id = getF('客户端ID');
  const name = getF('名称/别名');
  const platformsRaw = getF('平台范围');
  const officialUrl = getF('官方项目/产品入口');
  const checkNote = getF('资料检查');
  const facts = getF('功能事实与更新');
  const focus = getF('独立研究方向');
  const answerFirst = getF('Answer-First介绍');
  const seoTitle = getF('SEO Title');
  const h1 = getF('H1');
  const description = getF('Meta Description');
  const kwsRaw = getF('搜索关键词（12组候选）');
  const intent = getF('搜索意图');
  const geoRel = getF('GEO实体关系');

  const qaList = [];
  for (const num of ['一', '二', '三']) {
    const qm = cb.match(new RegExp(`AEO问答${num}：(.+)\\n答：(.+)`));
    if (qm) {
      qaList.push({ q: qm[1].trim(), a: qm[2].trim() });
      allQuestions.push({
        id: `qa-client-${id}-${qaList.length}`,
        entityType: 'client',
        entityId: id,
        entityName: name,
        question: qm[1].trim(),
        answer: qm[2].trim(),
        source: '通用机场代理客户端大全 V2.0'
      });
    }
  }

  const platformIds = [];
  if (/Windows/i.test(platformsRaw)) platformIds.push('windows');
  if (/macOS/i.test(platformsRaw)) platformIds.push('macos');
  if (/Android/i.test(platformsRaw)) platformIds.push('android');
  if (/iOS|iPadOS/i.test(platformsRaw)) platformIds.push('ios');
  if (/Linux/i.test(platformsRaw)) platformIds.push('linux');
  if (/OpenWrt|ImmortalWrt/i.test(platformsRaw)) platformIds.push('openwrt');

  const combinedText = `${name} ${facts} ${focus} ${geoRel}`;
  const cores = [];
  if (/Mihomo|ClashMeta|Clash\.Meta/i.test(combinedText)) cores.push('mihomo');
  if (/Xray|v2ray/i.test(combinedText)) cores.push('xray');
  if (/sing-box/i.test(combinedText)) cores.push('sing-box');

  const formats = [];
  if (/Clash|YAML|Mihomo|Stash|OpenClash|Nikki/i.test(combinedText)) formats.push('clash-yaml');
  if (/sing-box|JSON|Hiddify|Karing|HomeProxy/i.test(combinedText)) formats.push('sing-box-json');
  if (/URI|v2ray|Shadowrocket|Quantumult|Streisand|PassWall|NekoBox/i.test(combinedText)) formats.push('node-uri');

  const isPaidApp = /Shadowrocket|Stash|Quantumult X|Surge/i.test(name);
  const isArchived = /归档|停止|不再维护|archived/i.test(facts);

  const kwList = kwsRaw.split('；').map((k) => k.trim()).filter(Boolean);
  for (const kw of kwList) {
    allKeywords.push({
      id: `kw-client-${id}-${allKeywords.length + 1}`,
      entityType: 'client',
      entityId: id,
      keyword: kw,
      intent,
      targetUrl: deepClientSlugs.has(id) ? `/clients/${id === 'sing-box-desktop' ? 'sing-box' : id}/` : `/clients/#${id}`,
      anchor: `#${id}`,
      searchVolume: null,
      source: '通用机场代理客户端大全 V2.0',
      researchDate: '2026-12-09'
    });
  }

  clients.push({
    id,
    slug: id,
    name,
    platformsRaw,
    platformIds,
    officialUrl,
    checkNote,
    facts,
    focus,
    answerFirst,
    cores,
    formats,
    licenseType: isPaidApp ? '付费购买（官方应用商店）' : '开源 / 免费（以官方仓库许可为准）',
    maintenanceStatus: isArchived ? '历史 / 归档项目（核对仓库状态）' : '活跃或持续关注（以官方仓库为准）',
    hasDedicatedPage: deepClientSlugs.has(id),
    canonicalUrl: deepClientSlugs.has(id)
      ? `/clients/${id === 'sing-box-desktop' ? 'sing-box' : id}/`
      : `/clients/#${id}`,
    seo: { title: seoTitle, h1, description },
    keywords: kwList,
    faqs: qaList,
    geoRelations: geoRel,
    updatedAt: '2026-12-09'
  });
}

// 4. Parse 45 AI Tools
const aiText = await readText(BRAND_INFO_DIR, '通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt');
const aiBlocks = aiText.split(/(?=^===== AI-\d+｜)/m).slice(1);
const aiTools = [];

for (const ab of aiBlocks) {
  const headM = ab.match(/^===== (AI-\d+)｜(.+?) =====/);
  if (!headM) continue;
  const code = headM[1];
  const name = headM[2].trim();
  const getF = (prefix) => {
    const m = ab.match(new RegExp(`^${prefix}：(.+)$`, 'm'));
    return m ? m[1].trim() : '';
  };
  const category = getF('分类');
  const id = getF('实体ID');
  const provider = getF('提供方');
  const officialUrl = getF('入口');
  const statusText = getF('状态');
  const sources = getF('来源').split(';').map((s) => s.trim()).filter(Boolean);
  const answerFirst = getF('B｜Answer-First原创介绍') || ab.match(/B｜Answer-First原创介绍\n([^\n]+)/)?.[1]?.trim() || '';
  const limits = getF('实际限制');
  const mainTask = getF('主要研究任务');

  const qaList = [];
  for (const n of ['1', '2', '3']) {
    const qm = ab.match(new RegExp(`Q${n}：(.+)\\nA：(.+)`));
    if (qm) {
      qaList.push({ q: qm[1].trim(), a: qm[2].trim() });
      allQuestions.push({
        id: `qa-ai-${id}-${n}`,
        entityType: 'ai_tool',
        entityId: id,
        entityName: name,
        question: qm[1].trim(),
        answer: qm[2].trim(),
        source: '通用AI工具大全 V1.0'
      });
    }
  }
  const kwsRaw = getF('关键词候选（12组）');
  const kwList = kwsRaw.split('、').map((k) => k.trim()).filter(Boolean);
  for (const kw of kwList) {
    allKeywords.push({
      id: `kw-ai-${id}-${allKeywords.length + 1}`,
      entityType: 'ai_tool',
      entityId: id,
      keyword: kw,
      intent: 'AI应用研究',
      targetUrl: `/ai/#${id}`,
      anchor: `#${id}`,
      searchVolume: null,
      source: '通用AI工具大全 V1.0',
      researchDate: '2026-12-09'
    });
  }

  const isHistorical = /历史档案|Sora/.test(name + statusText);
  aiTools.push({
    code,
    id,
    name,
    category,
    provider,
    officialUrl,
    statusText,
    isHistorical,
    sources,
    answerFirst,
    limits,
    mainTask,
    faqs: qaList,
    keywords: kwList,
    canonicalUrl: `/ai/#${id}`,
    updatedAt: '2026-12-09'
  });
}

// 5. Parse 48 Free Resources
const resText = await readText(BRAND_INFO_DIR, '通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt');
const resBlocks = resText.split(/(?=^### FR-\d+｜)/m).slice(1);
const resources = [];

const aiCrossRefMap = {
  'chatgpt-free': 'ai-chatgpt',
  'claude-free': 'ai-claude',
  'gemini-free': 'ai-gemini',
  'perplexity-free': 'ai-perplexity',
  'ollama-local': 'ai-ollama',
  'lm-studio-free': 'ai-lm-studio'
};

for (const rb of resBlocks) {
  const headM = rb.match(/^### (FR-\d+)｜(.+)/);
  if (!headM) continue;
  const code = headM[1];
  const name = headM[2].trim();
  const line2 = rb.split('\n')[1] || '';
  const id = line2.match(/资源ID：([^；]+)/)?.[1]?.trim() || code.toLowerCase();
  const provider = line2.match(/提供方：([^；]+)/)?.[1]?.trim() || '';
  const category = line2.match(/所属分类：([^；]+)/)?.[1]?.trim() || '';
  const platform = line2.match(/访问平台：([^。\n]+)/)?.[1]?.trim() || '';

  const getF = (prefix) => {
    const m = rb.match(new RegExp(`^${prefix}：(.+)$`, 'm'));
    return m ? m[1].trim() : '';
  };

  const officialUrl = getF('官方入口');
  const freeType = getF('免费类型');
  const answerFirst = getF('Answer-First介绍');
  const limits = getF('使用条件与限制');
  const kwsRaw = getF('SEO候选词（不代表实际搜索量）');
  const kwList = kwsRaw.split('；').map((k) => k.trim()).filter(Boolean);

  const qaList = [];
  for (const n of ['1', '2', '3']) {
    const qm = rb.match(new RegExp(`AEO Q${n}：(.+)\\nA${n}：(.+)`));
    if (qm) {
      qaList.push({ q: qm[1].trim(), a: qm[2].trim() });
      allQuestions.push({
        id: `qa-res-${id}-${n}`,
        entityType: 'free_resource',
        entityId: id,
        entityName: name,
        question: qm[1].trim(),
        answer: qm[2].trim(),
        source: '通用免费资源分享大全 V1.0'
      });
    }
  }

  for (const kw of kwList) {
    allKeywords.push({
      id: `kw-res-${id}-${allKeywords.length + 1}`,
      entityType: 'free_resource',
      entityId: id,
      keyword: kw,
      intent: '免费资源查询',
      targetUrl: `/resources/#${id}`,
      anchor: `#${id}`,
      searchVolume: null,
      source: '通用免费资源分享大全 V1.0',
      researchDate: '2026-12-09'
    });
  }

  resources.push({
    code,
    id,
    name,
    category,
    provider,
    platform,
    officialUrl,
    freeType,
    answerFirst,
    limits,
    relatedAiToolId: aiCrossRefMap[id] || null,
    faqs: qaList,
    keywords: kwList,
    canonicalUrl: `/resources/#${id}`,
    updatedAt: '2026-12-09'
  });
}

// 6. Platforms, Cores, Protocols, Formats
const platforms = [
  { id: 'windows', name: 'Windows', fullName: 'Windows 10 / 11 桌面系统', archs: ['x86_64 (amd64)', 'ARM64'], recommendedClients: ['clash-verge-rev', 'v2rayn', 'flclash', 'hiddify', 'karing', 'clash-party'], canonicalUrl: '/platforms/windows/', summary: '桌面端生态最完整，Clash Verge Rev、v2rayN 等支持系统代理与 TUN 虚拟网卡模式。' },
  { id: 'macos', name: 'macOS', fullName: 'macOS (Apple Silicon & Intel)', archs: ['arm64 (M系列)', 'x86_64 (Intel)'], recommendedClients: ['clash-verge-rev', 'surge-mac', 'flclash', 'hiddify', 'karing', 'sing-box-macos'], canonicalUrl: '/platforms/macos/', summary: '区分 Apple Silicon 与 Intel 安装包，注意系统代理、增强模式与 Gatekeeper 安装权限。' },
  { id: 'android', name: 'Android', fullName: 'Android 移动系统', archs: ['arm64-v8a', 'armeabi-v7a'], recommendedClients: ['v2rayng', 'clash-meta-for-android', 'flclash', 'nekobox-android', 'hiddify', 'karing', 'sing-box-android'], canonicalUrl: '/platforms/android/', summary: '通过官方 GitHub Release 或 F-Droid/Play 商店安装，注意内核与 VpnService 权限冲突。' },
  { id: 'ios', name: 'iOS / iPadOS', fullName: 'iPhone 与 iPad 系统', archs: ['arm64'], recommendedClients: ['shadowrocket', 'stash', 'quantumult-x', 'surge-ios', 'sing-box-ios', 'streisand'], canonicalUrl: '/platforms/ios/', summary: '需通过对应地区 App Store 获取正版客户端，Shadowrocket 与 Stash 为常见付费选项。' },
  { id: 'linux', name: 'Linux', fullName: 'Linux 桌面与服务端发行版', archs: ['amd64', 'arm64'], recommendedClients: ['clash-verge-rev', 'v2raya', 'sing-box-desktop', 'hiddify', 'flclash'], canonicalUrl: '/platforms/linux/', summary: '支持 AppImage/deb/rpm/tar 包与 Web UI（如 v2rayA），TUN 模式需检查内核与权限配置。' },
  { id: 'openwrt', name: 'OpenWrt', fullName: 'OpenWrt / ImmortalWrt 路由器固件', archs: ['x86_64', 'aarch64', 'mipsel'], recommendedClients: ['openclash', 'passwall2', 'nikki', 'homeproxy'], canonicalUrl: '/platforms/openwrt/', summary: '高度依赖固件架构、nftables/iptables 防火墙及内核版本，安装前必须核对固件与磁盘空间。' }
];

const cores = [
  { id: 'mihomo', name: 'Mihomo (原 Clash.Meta)', description: '目前 Clash 系第三方客户端的主流开源内核，支持 Clash YAML 配置及 VLESS、Hysteria 2 等现代协议。', formats: ['clash-yaml'], protocols: ['Shadowsocks', 'VMess', 'Trojan', 'VLESS', 'Hysteria 2'] },
  { id: 'xray', name: 'Xray-core', description: 'V2Ray 衍生核心，广泛用于 v2rayN、v2rayNG 等客户端，主打 VLESS、Reality、XTLS 等传输特性。', formats: ['node-uri', 'xray-json'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks'] },
  { id: 'sing-box', name: 'sing-box', description: '统一通用代理平台内核，采用结构化 JSON 配置，被 sing-box 官方客户端、Hiddify、Karing、HomeProxy 等采用。', formats: ['sing-box-json', 'node-uri'], protocols: ['VLESS', 'VMess', 'Trojan', 'Shadowsocks', 'Hysteria 2', 'AnyTLS'] }
];

const protocols = [
  { id: 'vless', name: 'VLESS', category: '传输协议', summary: '轻量级无状态代理协议，常与 TLS / XTLS-Reality 配合使用，需要客户端与内核版本同步支持。' },
  { id: 'vmess', name: 'VMess', category: '传输协议', summary: '早期 V2Ray 核心加密传输协议，依赖系统时间同步（误差通常需在 90 秒内）。' },
  { id: 'trojan', name: 'Trojan', category: '传输协议', summary: '基于 TLS 伪装 HTTPS 流量的代理协议，广泛兼容 Mihomo、Xray 与 sing-box。' },
  { id: 'shadowsocks', name: 'Shadowsocks', category: '传输协议', summary: '经典轻量级加密代理协议（含 AEAD 与 2022 现代加密套件），几乎所有主流内核均支持。' },
  { id: 'hysteria2', name: 'Hysteria 2', category: 'QUIC 协议', summary: '基于 QUIC/UDP 的高速传输协议，对网络 UDP 策略与内核版本要求较高。' },
  { id: 'anytls', name: 'AnyTLS', category: '新近协议', summary: '在部分光速云 2026-08-19 实测截图中出现的协议类型，需核对客户端与内核支持状态。' }
];

const formats = [
  { id: 'clash-yaml', name: 'Clash YAML 配置文件', extension: '.yaml / .yml', summary: '包含 proxies、proxy-groups、rules 分流规则的声明式 YAML 配置，供 Mihomo/Clash/Stash/OpenClash 等读取。', canonicalUrl: '/formats/clash-yaml/' },
  { id: 'sing-box-json', name: 'sing-box JSON 配置文件', extension: '.json', summary: 'sing-box 生态专用结构化 JSON，区分 inbounds、outbounds、route 与 dns 模块。', canonicalUrl: '/formats/' },
  { id: 'node-uri', name: '节点分享链接（URI）', extension: 'vless:// / ss:// / trojan://', summary: '单节点参数编码或 Base64 节点列表，不含完整规则集，需由客户端自行套用本地分流规则。', canonicalUrl: '/formats/' }
];

// 7. K-Bridge Compatibility Matrix Records (Strictly factual, no protocol auto-inference!)
const compatibility = [];
const addCompat = (rec) => compatibility.push({ compatibilityId: `compat-${compatibility.length + 1}`, ...rec });

// Explicitly model key documented & unknown cases for all 34 brands across core clients
const coreSampleClients = ['clash-verge-rev', 'shadowrocket', 'v2rayn', 'v2rayng', 'hiddify', 'openclash'];
for (const b of brands) {
  if (b.id === 'guangsuyun') {
    addCompat({ brandId: 'guangsuyun', planId: 'all-standard', clientId: 'clash-verge-rev', platformId: 'windows', coreId: 'mihomo', protocolIds: ['VLESS', 'Shadowsocks'], formatIds: ['clash-yaml'], supportType: 'third_party_subscription', sourceId: 'src-gsy-vendor', evidenceId: null, verifiedAt: '2026-12-10', limitations: '原资料列出支持 Clash 第三方订阅；具体版本及分套餐细则需在面板核对', status: 'vendor_supported' });
    addCompat({ brandId: 'guangsuyun', planId: 'all-standard', clientId: 'clash-verge-rev', platformId: 'macos', coreId: 'mihomo', protocolIds: ['VLESS', 'Shadowsocks'], formatIds: ['clash-yaml'], supportType: 'third_party_subscription', sourceId: 'src-gsy-vendor', evidenceId: null, verifiedAt: '2026-12-10', limitations: '原资料列出支持 Clash 第三方订阅；macOS 需选对应芯片架构安装包', status: 'vendor_supported' });
    addCompat({ brandId: 'guangsuyun', planId: 'all-standard', clientId: 'shadowrocket', platformId: 'ios', coreId: null, protocolIds: ['VLESS', 'Shadowsocks'], formatIds: ['node-uri'], supportType: 'third_party_subscription', sourceId: 'src-gsy-vendor', evidenceId: null, verifiedAt: '2026-12-10', limitations: '原资料列出支持 Shadowrocket 第三方订阅；App Store 付费软件需自备外区账号', status: 'vendor_supported' });
    addCompat({ brandId: 'guangsuyun', planId: 'all-standard', clientId: 'v2rayn', platformId: 'windows', coreId: 'xray', protocolIds: ['VLESS', 'Shadowsocks'], formatIds: ['node-uri'], supportType: 'pending_check', sourceId: 'src-gsy-vendor', evidenceId: null, verifiedAt: '2026-12-10', limitations: '资料明确提供 VLESS 节点与 Clash/Shadowrocket 订阅，v2rayN 订阅格式待核实', status: 'pending' });
    addCompat({ brandId: 'guangsuyun', planId: 'all-standard', clientId: 'openclash', platformId: 'openwrt', coreId: 'mihomo', protocolIds: ['VLESS', 'Shadowsocks'], formatIds: ['clash-yaml'], supportType: 'conditional', sourceId: 'src-gsy-vendor', evidenceId: null, verifiedAt: '2026-12-10', limitations: '若 Clash 订阅为标准 Mihomo YAML，则需同时核对 OpenWrt 固件内核与路由器性能', status: 'conditional' });
  } else if (b.id === 'kuaili') {
    addCompat({ brandId: 'kuaili', planId: 'kuaili-monthly', clientId: 'clash-verge-rev', platformId: 'windows', coreId: 'mihomo', protocolIds: ['VLESS'], formatIds: ['clash-yaml'], supportType: 'proprietary_only', sourceId: 'src-v22-kuaili', evidenceId: null, verifiedAt: '2026-12-10', limitations: '原始资料明确：常规月付/周期套餐需使用自研客户端，Clash/Shadowrocket 仅限一次性订阅', status: 'unsupported' });
    addCompat({ brandId: 'kuaili', planId: 'kuaili-onetime', clientId: 'clash-verge-rev', platformId: 'windows', coreId: 'mihomo', protocolIds: ['VLESS'], formatIds: ['clash-yaml'], supportType: 'conditional', sourceId: 'src-v22-kuaili', evidenceId: null, verifiedAt: '2026-12-10', limitations: '仅限一次性套餐支持第三方订阅，且当前清单缺失一次性套餐具体价格表', status: 'conditional' });
    addCompat({ brandId: 'kuaili', planId: 'kuaili-onetime', clientId: 'shadowrocket', platformId: 'ios', coreId: null, protocolIds: ['VLESS'], formatIds: ['node-uri'], supportType: 'conditional', sourceId: 'src-v22-kuaili', evidenceId: null, verifiedAt: '2026-12-10', limitations: '仅限一次性套餐支持 Shadowrocket 第三方订阅；常规月付不支持', status: 'conditional' });
  } else if (b.id === 'flycat' || b.id === 'roxi') {
    for (const cid of ['clash-verge-rev', 'shadowrocket', 'v2rayn']) {
      addCompat({
        brandId: b.id,
        planId: 'all',
        clientId: cid,
        platformId: cid === 'shadowrocket' ? 'ios' : 'windows',
        coreId: null,
        protocolIds: b.protocols,
        formatIds: [],
        supportType: 'missing_field',
        sourceId: `src-v22-${b.id}`,
        evidenceId: null,
        verifiedAt: null,
        limitations: b.id === 'flycat' ? '飞猫云原资料仅列出专属客户端，第三方订阅兼容字段缺失，保持未知（不等于不支持）' : 'Roxi 原资料未给出具体客户端与协议字段，保持未知（不等于不支持）',
        status: 'unknown'
      });
    }
  } else if (b.id === 'invisible') {
    addCompat({ brandId: 'invisible', planId: 'all', clientId: 'clash-verge-rev', platformId: 'windows', coreId: null, protocolIds: b.protocols, formatIds: [], supportType: 'proprietary_vs_thirdparty', sourceId: 'src-v22-invisible', evidenceId: null, verifiedAt: '2026-12-10', limitations: '隐形人资料标注自研专属客户端，通用第三方订阅支持条件待核实', status: 'pending' });
    addCompat({ brandId: 'invisible', planId: 'all', clientId: 'shadowrocket', platformId: 'ios', coreId: null, protocolIds: b.protocols, formatIds: [], supportType: 'proprietary_vs_thirdparty', sourceId: 'src-v22-invisible', evidenceId: null, verifiedAt: '2026-12-10', limitations: '未确认是否向第三方客户端开放通用订阅链接', status: 'unknown' });
  } else {
    const statusClash = b.isHistorical ? 'unknown' : b.clientCapabilities.clashMentioned ? 'vendor_supported' : b.clientCapabilities.thirdPartyGeneral ? 'pending' : b.clientCapabilities.proprietary ? 'pending' : 'unknown';
    const statusRocket = b.isHistorical ? 'unknown' : b.clientCapabilities.shadowrocketMentioned ? 'vendor_supported' : b.clientCapabilities.thirdPartyGeneral ? 'pending' : 'unknown';
    addCompat({
      brandId: b.id,
      planId: 'all',
      clientId: 'clash-verge-rev',
      platformId: 'windows',
      coreId: 'mihomo',
      protocolIds: b.protocols,
      formatIds: b.clientCapabilities.clashMentioned ? ['clash-yaml'] : [],
      supportType: b.clientCapabilities.clashMentioned ? 'third_party_subscription' : 'needs_verification',
      sourceId: `src-v22-${b.id}`,
      evidenceId: null,
      verifiedAt: b.clientCapabilities.clashMentioned ? '2026-12-10' : null,
      limitations: b.isHistorical ? '历史档案，当前兼容性未知' : b.clientCapabilities.summary,
      status: statusClash
    });
    addCompat({
      brandId: b.id,
      planId: 'all',
      clientId: 'shadowrocket',
      platformId: 'ios',
      coreId: null,
      protocolIds: b.protocols,
      formatIds: b.clientCapabilities.shadowrocketMentioned ? ['node-uri'] : [],
      supportType: b.clientCapabilities.shadowrocketMentioned ? 'third_party_subscription' : 'needs_verification',
      sourceId: `src-v22-${b.id}`,
      evidenceId: null,
      verifiedAt: b.clientCapabilities.shadowrocketMentioned ? '2026-12-10' : null,
      limitations: b.isHistorical ? '历史档案，当前兼容性未知' : b.clientCapabilities.summary,
      status: statusRocket
    });
  }
}

// 8. Process all 24 Evidence Images (Lossless copy to raw/ + WebP to webp/)
const manifest = JSON.parse(await readText(SPEEDTEST_DIR, 'speedtest-manifest.json'));
const brandSlugByName = new Map([
  ['SOGO云', 'sogoyun'],
  ['SOGO 云', 'sogoyun'],
  ['U1S1', 'u1s1'],
  ['二猫云', 'ermaoyun'],
  ['飞猫云', 'flycat'],
  ['光年梯', 'guangnianti'],
  ['光速云', 'guangsuyun'],
  ['极连云', 'jilianyun'],
  ['可信云', 'kexinyun'],
  ['快狸', 'kuaili'],
  ['灵猫网络', 'civetnet'],
  ['全球云', 'globalcloud'],
  ['速界', 'speedworld'],
  ['唯兔云', 'weitu'],
  ['星岛梦', 'xingdaomeng'],
  ['一翻云', 'yifanyun'],
  ['宇宙云', 'yuzoucloud'],
  ['微风', 'breezenet'],
  ['微风网络', 'breezenet'],
  ['无忧链接', 'worryfree']
]);

const evidence = [];

const processImageAsset = async ({ srcPath, outBaseName, meta }) => {
  const ext = path.extname(srcPath).toLowerCase();
  const rawName = `${outBaseName}${ext}`;
  const webpName = `${outBaseName}.webp`;
  const rawDest = path.join(RAW_EVIDENCE_DIR, rawName);
  const webpDest = path.join(WEBP_EVIDENCE_DIR, webpName);

  await fs.copyFile(srcPath, rawDest);
  const imgMeta = await sharp(rawDest).metadata();
  await sharp(rawDest).webp({ quality: 84, effort: 4 }).toFile(webpDest);
  const sha = await sha256File(rawDest);

  evidence.push({
    ...meta,
    rawUrl: `/evidence/raw/${rawName}`,
    webpUrl: `/evidence/webp/${webpName}`,
    width: imgMeta.width || 1122,
    height: imgMeta.height || 1402,
    sha256: sha,
    originalFilename: path.basename(srcPath)
  });
};

// Batch 1: 16 manifest assets (2026-08-11)
for (const asset of manifest.assets) {
  const brandId = brandSlugByName.get(asset.brand) || asset.brand.toLowerCase();
  await processImageAsset({
    srcPath: path.join(SPEEDTEST_DIR, asset.file),
    outBaseName: `${brandId}-2026-08-11-speedtest`,
    meta: {
      evidenceId: `ev-${brandId}-20260811`,
      batchId: manifest.batchId,
      brandId,
      brandName: asset.brand,
      category: 'speedtest',
      title: `${asset.brand} 节点测速原始截图（2026-08-11）`,
      testedAt: asset.testedAt,
      dateDisplay: '2026-08-11',
      protocolDisplayed: asset.protocolDisplayed,
      toolFamily: asset.toolFamily,
      dateConfidence: asset.dateConfidence,
      reviewNote: asset.reviewNote || null,
      dataStatus: 'measured',
      dataStatusLabel: '实测记录（待复核）',
      reviewStatus: 'review-required',
      caption: `测试时间：${asset.testedAt.replace('T', ' ').replace('+08:00', ' (CST)')}。图内协议：${asset.protocolDisplayed}，测试工具：${asset.toolFamily}。本图仅反映当次测试环境与节点结果，不代表长期稳定性、全部用户体验或 AI/流媒体解锁。`,
      altText: `${asset.brand} 2026-08-11 节点测速截图，包含节点地区、协议、延迟和速度结果。`,
      limitations: manifest.commonLimitations
    }
  });
}

// Batch 2: 3 supplementary assets in SPEEDTEST_DIR (微风 2026-07-19, 无忧链接 2026-07-18 x2)
const batch2Extras = [
  {
    file: '微风-节点测速实测.png',
    outBaseName: 'breezenet-2026-07-19-vless-speed',
    brandId: 'breezenet',
    brandName: '微风网络',
    category: 'speedtest',
    title: '微风网络 VLESS 50节点测速原始截图（2026-07-19）',
    testedAt: '2026-07-19T18:38:20+08:00',
    dateDisplay: '2026-07-19',
    protocolDisplayed: 'VLESS',
    toolFamily: '主端 4.3.3 (696) / 喵速 4.7.0 ([A11-32] 珠海联通 9Gbps 32线程)',
    caption: '测试时间：2026-07-19 18:38:20 (CST)。图内记录 50/50 节点 VLESS 协议测试（含 0.00B 节点与不同地区延迟），仅供当次历史批次回溯，不作为长期稳定性保证。'
  },
  {
    file: '无忧链接.jpg',
    outBaseName: 'worryfree-2026-07-18-vless-speed',
    brandId: 'worryfree',
    brandName: '无忧链接',
    category: 'speedtest',
    title: '无忧链接 VLESS 50节点测速原始截图（2026-07-18）',
    testedAt: '2026-07-18T21:40:48+08:00',
    dateDisplay: '2026-07-18',
    protocolDisplayed: 'VLESS',
    toolFamily: '主端 4.3.3 (696) / 喵速 4.7.0 ([A11-32] 珠海联通 9Gbps 32线程)',
    caption: '测试时间：2026-07-18 21:40:48 (CST)。图内展示 50/50 节点 VLESS 协议 TLS RTT、HTTPS 延迟、平均/最高速度与 UDP 类型，不代表所有时段及地区表现。'
  },
  {
    file: '无忧链接2.jpg',
    outBaseName: 'worryfree-2026-07-18-streaming-unlock',
    brandId: 'worryfree',
    brandName: '无忧链接',
    category: 'unlock',
    title: '无忧链接 御三家流媒体解锁测试原始截图（2026-07-18）',
    testedAt: '2026-07-18T21:47:23+08:00',
    dateDisplay: '2026-07-18',
    protocolDisplayed: 'VLESS',
    toolFamily: '主端 4.3.3 (696) / 喵速 4.7.0 ([A11-32] 珠海联通 9Gbps 32线程)',
    caption: '测试时间：2026-07-18 21:47:23 (CST)。图内测试 YouTube、Netflix、Disney+ 节点解锁探测（含香港部分送中记录），仅反映当次脚本探测结果，不保证账号或长期解锁。'
  }
];

for (const item of batch2Extras) {
  await processImageAsset({
    srcPath: path.join(SPEEDTEST_DIR, item.file),
    outBaseName: item.outBaseName,
    meta: {
      evidenceId: `ev-${item.outBaseName}`,
      batchId: 'speedtest-supplement-2026-07',
      brandId: item.brandId,
      brandName: item.brandName,
      category: item.category,
      title: item.title,
      testedAt: item.testedAt,
      dateDisplay: item.dateDisplay,
      protocolDisplayed: item.protocolDisplayed,
      toolFamily: item.toolFamily,
      dateConfidence: 'visible-in-image',
      reviewNote: '补充批次原图（未登记于 2026-08-11 16 品牌 manifest），发布前需复核测试环境',
      dataStatus: 'measured',
      dataStatusLabel: '实测记录（待复核）',
      reviewStatus: 'review-required',
      caption: item.caption,
      altText: `${item.brandName} ${item.dateDisplay} ${item.category === 'unlock' ? '流媒体解锁' : '节点测速'}原始截图。`,
      limitations: ['single-day snapshot', 'not a controlled cross-brand ranking', 'does not prove long-term stability']
    }
  });
}

// Batch 3: 5 Guangsuyun images (2026-08-19, filename-derived date)
const gsyAssets = [
  {
    file: 'photo_2026-08-19_12-13-01.jpg',
    outBaseName: 'guangsuyun-2026-08-19-ct-62nodes-ss',
    category: 'speedtest_and_unlock',
    title: '光速云 62节点 Shadowsocks 测速与流媒体/AI解锁（长沙电信@2Gbps）',
    protocolDisplayed: 'Shadowsocks',
    toolFamily: '主端 4.3.3 (697) / 喵速 SC-2.3.1 (A-长沙电信@2Gbps, 线程=6)',
    caption: '文件命名时间：2026-08-19 12:13:01（图内底部无时间戳，正式发布前需复核）。展示 62/62 节点 Shadowsocks 协议下 Disney+、Netflix、YouTube、OpenAI、Gemini 探测状态与速度（含 仅APP(HK) 与 Gemini 失败节点）。'
  },
  {
    file: 'photo_2026-08-19_12-13-50.jpg',
    outBaseName: 'guangsuyun-2026-08-19-cm-62nodes-ss',
    category: 'speedtest_and_unlock',
    title: '光速云 62节点 Shadowsocks 测速与流媒体/AI解锁（广西移动@2Gbps）',
    protocolDisplayed: 'Shadowsocks',
    toolFamily: '主端 4.3.3 (697) / 喵速 SC-2.3.1 (A-广西移动@2Gbps, 线程=6)',
    caption: '文件命名时间：2026-08-19 12:13:50（图内底部无时间戳，正式发布前需复核）。展示 62/62 节点广西移动环境测试结果，包含德国01节点 43.08KB/s 低速记录与部分流媒体/AI探测状态。'
  },
  {
    file: 'photo_2026-08-19_12-13-58.jpg',
    outBaseName: 'guangsuyun-2026-08-19-cu-62nodes-ss',
    category: 'speedtest_and_unlock',
    title: '光速云 62节点 Shadowsocks 测速与流媒体/AI解锁（河北联通@2Gbps）',
    protocolDisplayed: 'Shadowsocks',
    toolFamily: '主端 4.3.3 (697) / 喵速 SC-2.3.1 (河北联通@2Gbps, 线程=6)',
    caption: '文件命名时间：2026-08-19 12:13:58（图内底部无时间戳，正式发布前需复核）。展示 62/62 节点河北联通环境测试结果，用于对照三网同一批次快照差异。'
  },
  {
    file: 'photo_2026-08-19_12-18-40.jpg',
    outBaseName: 'guangsuyun-2026-08-19-70nodes-vless-anytls-unlock',
    category: 'unlock',
    title: '光速云 70节点 VLESS/AnyTLS 基础流媒体与 OpenAI 解锁测试',
    protocolDisplayed: 'VLESS / AnyTLS',
    toolFamily: '主端 4.3.3 (696) / 喵速 4.7.0 ([A14-1] 珠海联通 9Gbps 单线程)',
    caption: '文件命名时间：2026-08-19 12:18:40（图内底部无时间戳，正式发布前需复核）。展示 70 个节点（含 10 个电信专线标记节点）在 YouTube、Netflix、Disney+、Bilibili、TikTok、DAZN、Abema、巴哈姆特、OpenAI 与 Steam 货币探测结果。'
  },
  {
    file: 'photo_2026-08-19_12-20-10.jpg',
    outBaseName: 'guangsuyun-2026-08-19-70nodes-vless-speed',
    category: 'speedtest',
    title: '光速云 70节点 VLESS 单线程订阅速度测试（珠海联通 9Gbps）',
    protocolDisplayed: 'VLESS',
    toolFamily: '主端 4.3.3 (696) / 喵速 4.7.0 ([A14-1] 珠海联通 9Gbps 单线程)',
    caption: '文件命名时间：2026-08-19 12:20:10（图内底部无时间戳，正式发布前需复核）。展示单线程测试下的节点速度与 FullCone/RestrictedCone/Unknown NAT 状态（含美国02 1.60KB 低速样本）。'
  }
];

for (const g of gsyAssets) {
  await processImageAsset({
    srcPath: path.join(GSY_IMG_DIR, g.file),
    outBaseName: g.outBaseName,
    meta: {
      evidenceId: `ev-${g.outBaseName}`,
      batchId: 'guangsuyun-unlock-2026-08-19',
      brandId: 'guangsuyun',
      brandName: '光速云',
      category: g.category,
      title: g.title,
      testedAt: '2026-08-19T12:13:00+08:00',
      dateDisplay: '2026-08-19',
      protocolDisplayed: g.protocolDisplayed,
      toolFamily: g.toolFamily,
      dateConfidence: 'filename-timestamp-only',
      reviewNote: '图内底部无测试日期时间戳，日期取自文件名 2026-08-19，正式发布前需复核原始测试记录',
      dataStatus: 'measured',
      dataStatusLabel: '实测记录（待复核）',
      reviewStatus: 'review-required',
      caption: g.caption,
      altText: `${g.title}（2026-08-19 批次原始截图）`,
      limitations: ['date derived from filename', 'single-day snapshot', 'does not guarantee future unlock or speed']
    }
  });
}

// 9. Historical Text Measurements (e.g., GSY 2026-10-19)
const measurements = [
  {
    measurementId: 'meas-gsy-20261019-text',
    brandId: 'guangsuyun',
    brandName: '光速云',
    observedAt: '2026-10-19',
    timeWindow: '非晚高峰',
    sourceType: 'user_supplied',
    sourceLabel: '用户提供文字记录（缺少原始截图与测试环境说明）',
    reviewStatus: 'historical',
    limitations: '缺少原始测速图、后端运营商、并发数、客户端版本与套餐说明，不可作为本站独立实测或长期稳定性保证。',
    regions: [
      { region: '香港', latencyMs: 22, downloadMbps: 529 },
      { region: '台湾', latencyMs: 41, downloadMbps: 114 },
      { region: '新加坡', latencyMs: 46, downloadMbps: 387 },
      { region: '日本', latencyMs: 57, downloadMbps: 135 },
      { region: '美国', latencyMs: 143, downloadMbps: 18 }
    ]
  }
];

// 10. Diagnostics Rules (16 failure scenarios)
const diagnostics = [
  { id: 'diag-win-start', platform: 'windows', clientType: 'desktop', issue: 'Windows 客户端无法启动或闪退', answerFirst: '优先检查系统位数（x64/ARM64）、.NET / WebView2 运行时依赖、安全软件误拦截与端口占用。', causes: ['缺少 WebView2 或 VC++ 运行库', '安装包架构与 CPU 不匹配', '安全软件将内核进程隔离', '7890/10808 等本地端口被占用'], steps: ['对照官方仓库确认系统架构（amd64 或 arm64）', '检查安装目录是否被安全软件隔离内核可执行文件', '更换无中文/特殊字符路径或检查端口占用后重试', '如更改过系统设置，先记录原配置再恢复默认'], reversible: true, link: '/platforms/windows/' },
  { id: 'diag-mac-gatekeeper', platform: 'macos', clientType: 'desktop', issue: 'macOS 安装提示已损坏或无法打开', answerFirst: '通常是 macOS Gatekeeper 校验与芯片架构（Apple Silicon arm64 vs Intel x86_64）匹配问题，切勿安装来历不明的修改版。', causes: ['下载了错误芯片架构包', '非 App Store 分发的开源软件首次运行受拦截'], steps: ['先核对软件是否来自官方 GitHub Releases 或官方 App Store', '核对芯片类型（关于本机：Apple M 系列选 arm64，Intel 选 x86_64）', '在系统设置「隐私与安全性」中按官方指南确认来源'], reversible: true, link: '/platforms/macos/' },
  { id: 'diag-android-vpn', platform: 'android', clientType: 'mobile', issue: 'Android 客户端无法连接或后台被杀', answerFirst: '检查是否同时开启了多个 VPN 应用（Android 同一时间仅允许一个 VpnService），以及省电策略与内核匹配。', causes: ['与其它 VPN/加速器冲突', '系统省电策略限制后台存活', 'APK 架构（arm64-v8a）不匹配'], steps: ['关闭其他正在运行的 VPN 服务', '在系统设置检查应用的电池优化与后台权限', '从官方发行渠道核对最新版与架构'], reversible: true, link: '/platforms/android/' },
  { id: 'diag-ios-sub', platform: 'ios', clientType: 'mobile', issue: 'iPhone / Shadowrocket 订阅导入失败', answerFirst: '最常见原因包括机场套餐本身不支持第三方订阅、导入时复制了多余空格、网络环境阻断订阅域名或软件格式不匹配。', causes: ['部分品牌/套餐仅限自研客户端（如快狸常规月付）', '订阅接口要求特定 User-Agent 或格式转换', '本地网络无法解析订阅域名'], steps: ['先在 K-Bridge 兼容性查询核对当前品牌与套餐是否支持第三方订阅', '确认复制的完整订阅 URL 无首尾空格或换行', '切勿将私人订阅上传到不明在线转换网站；优先使用机场面板自带的对应客户端导入入口'], reversible: true, link: '/platforms/ios/' },
  { id: 'diag-linux-tun', platform: 'linux', clientType: 'desktop', issue: 'Linux 客户端 TUN 模式无法接管流量', answerFirst: 'Linux 下 TUN 虚拟网卡通常需要内核 `tun` 模块与提权能力（`CAP_NET_ADMIN` / root），与普通用户态系统代理不同。', causes: ['缺少 `/dev/net/tun` 设备权限', '未赋予内核 `cap_net_admin` 权限', '桌面环境（Wayland/X11）未读取环境变量代理'], steps: ['先测试标准系统代理或手动配置 HTTP/SOCKS5 端口确认节点本身可用', '检查服务管理脚本或官方教程对 `setcap` 权限的要求', '修改网络服务前记录原始 `resolv.conf` 与路由状态'], reversible: true, link: '/platforms/linux/' },
  { id: 'diag-openwrt-fw', platform: 'openwrt', clientType: 'router', issue: 'OpenWrt 固件安装失败或无法转发', answerFirst: 'OpenWrt 插件高度绑定防火墙架构（iptables vs nftables）、CPU 指令集及剩余 Flash 空间，不能跨大版本混装 ipk。', causes: ['fw3 (iptables) 与 fw4 (nftables) 防火墙不匹配', '路由器剩余存储空间不足以放下 Mihomo/sing-box 内核', '缺少 kmod-nft-tproxy 等内核模块'], steps: ['确认固件是 OpenWrt 21/22/23/24 或 ImmortalWrt 及架构', '核对 OpenClash/Nikki/HomeProxy 各自依赖的防火墙类型', '保留原始路由器配置备份，出现断网可回滚配置'], reversible: true, link: '/platforms/openwrt/' },
  { id: 'diag-format-err', platform: 'all', clientType: 'all', issue: '订阅格式错误或节点全部不可见', answerFirst: '支持某个协议（如 VLESS）不代表能直接解析另一种配置格式（如将 Clash YAML 强行导入仅读节点 URI 的工具，或反之）。', causes: ['客户端期望 Clash YAML 但机场只返回 Base64 节点或 sing-box JSON', '内核版本过旧无法识别新协议字段（如 Hysteria 2 / AnyTLS）'], steps: ['在 K-Format 核对客户端与配置格式映射', '检查机场后台是否区分「Clash 订阅」与「通用/V2Ray 订阅」入口', '更新到官方最新维护版本（勿使用已归档停止维护的老旧内核）'], reversible: true, link: '/formats/' },
  { id: 'diag-sub-update', platform: 'all', clientType: 'all', issue: '订阅更新超时或拉取失败', answerFirst: '订阅拉取本身是一次 HTTPS 请求，本地代理开启全局或旧规则失效时常会自相矛盾导致更新超时。', causes: ['订阅域名在当前网络环境被阻断或 DNS 污染', '开启了失效节点作为代理去更新订阅', '订阅令牌已重置或套餐已过期'], steps: ['记录原代理状态后，尝试直连或切换可用节点后更新订阅', '登录机场官网核对套餐余量、有效期与最新订阅入口'], reversible: true, link: '/diagnostics/' },
  { id: 'diag-timeout', platform: 'all', clientType: 'all', issue: '全部节点超时或局部地区突然断流', answerFirst: '单次连接超时不能立即等同于机场跑路，需区分本地时间误差、本地网络切换、DNS 解析失败与单节点维护。', causes: ['系统时间误差过大（影响 TLS 与 VMess 鉴权）', '宽带/Wi-Fi 切换导致本地监听或 TUN 路由失效', '单节点或单地区临时维护'], steps: ['先同步系统时间（建议开启自动网络对时）', '切换 2–3 个不同地区节点交叉测试，排除单节点波动', '更新一次订阅并检查机场公告'], reversible: true, link: '/diagnostics/' },
  { id: 'diag-dns', platform: 'all', clientType: 'all', issue: '能连上节点但网页打不开（DNS 异常）', answerFirst: 'DNS 解析异常表现为 IP 可通但域名无法打开，或国内网站变慢，通常源于系统代理与客户端内置 DNS 冲突。', causes: ['客户端 Fake-IP / Redir-Host DNS 与浏览器安全 DNS (DoH) 冲突', '关闭客户端后未正常恢复系统 DNS 配置'], steps: ['尝试暂关浏览器内单独开启的自定义 DoH 排查冲突', '核对客户端退出前是否自动清理系统代理与 DNS 设置'], reversible: true, link: '/network/' },
  { id: 'diag-sysproxy', platform: 'all', clientType: 'desktop', issue: '系统代理开启后部分终端或软件不走代理', answerFirst: '系统代理仅是操作系统提供的推荐环境变量，命令行工具、部分桌面应用及游戏默认不遵循系统代理，需理解系统代理与 TUN 模式的区别。', causes: ['CLI/终端、Docker 或部分 Electron 应用默认忽略系统 HTTP 代理', '系统代理地址被其他软件覆盖'], steps: ['阅读系统代理与 TUN 原理对比，按需仅在必要场景启用 TUN 或应用内单独配置代理端口', '使用完毕确认恢复原网络设置'], reversible: true, link: '/formats/' },
  { id: 'diag-ai-block', platform: 'all', clientType: 'all', issue: '能打开普通网站但 ChatGPT / Claude / Gemini 提示不可用', answerFirst: '网络连接畅通不等于满足 AI 平台条件，AI 工具同时核查出口 IP 地区、风控标记、账户注册地、组织策略与会员资格。', causes: ['出口 IP 落在平台未支持地区（如香港节点常见不可直接访问网页版 AI）', 'IP 风险分值过高或浏览器缓存残留旧地区 Cookie', '账号自身受地区、年龄或组织规则限制'], steps: ['查看机场跨 AI 场景说明，区分网络连通与账号资格', '核对官方支持地区列表，不采用违规绕过手段', '清除对应平台本地异常会话后按合规地区与账户规则访问'], reversible: true, link: '/scenarios/' }
];

// 11. Risk Events & Intelligence
const riskEvents = [
  { id: 'risk-promo-vs-measured', title: '“官方宣称/历史文字”不得冒充“本站独立实测”', severity: 'P0治理口径', summary: '原始品牌文案中出现的“亲测”“独立验证”“晚高峰流畅”“100%解锁”等措辞均属于品牌方或历史资料描述，本站全部重标为 vendor_reported 或 historical，严禁直接升格为实测结论。' },
  { id: 'risk-onetime-vs-unlimited', title: '“一次性永久流量”不等于“无限流量”或“永久运营”', severity: '消费避坑', summary: '以光速云 147 元 247GB 等一次性套餐为例，“永久/不过期”指流量不按月清零，而非无限流量，亦不构成对服务商无限期存续的商业担保。' },
  { id: 'risk-device-vs-concurrent', title: '“不限设备数量”不等同于“不限同时在线终端”', severity: '消费避坑', summary: '部分品牌允许在多台设备上安装并登录客户端，但对同时在线 IP 数或并发会话仍有额外限制，购买前须核对具体套餐条款。' },
  { id: 'risk-sub-leak', title: '订阅链接属于高敏感访问令牌，严禁公开或上传不明转换站', severity: '隐私安全', summary: '订阅 URL 往往直接包含用户身份令牌（token/code），泄露将导致流量被盗用；请勿将私人订阅链接粘贴至来历不明的在线订阅转换服务。' },
  { id: 'risk-historical-brands', title: '历史档案品牌（宇宙云、灵动云、浪网、边缘节点）', severity: '时效提示', summary: '这 4 家品牌在 V2.2 清单中被归为历史档案，现行价格、在售状态与客户端兼容均处于未知或未核实状态，不纳入现行价格排行榜。' }
];

// 12. Data Conflicts & Audit Records
const dataConflicts = [
  { id: 'conf-kuaili-url', brandId: 'kuaili', field: 'registrationUrl', detail: '原清单曾记录错误双 HTTPS 文本；现采纳原始已修正版 https://work.kuailicloud.cc/#/?code=AiqyM8oG，错误原文仅留档追溯。' },
  { id: 'conf-kuaili-sub', brandId: 'kuaili', field: 'thirdPartySubscription', detail: '快狸第三方订阅（Clash/Shadowrocket）仅限一次性套餐，但当前资料缺少一次性套餐价格明细；年付 30GB 未说明重置周期。' },
  { id: 'conf-worryfree-client', brandId: 'worryfree', field: 'clientCompatibility', detail: '旧汇总提及第三方订阅，但专属客户端正文存在冲突，本站保留待核实状态，不自动标为兼容。' },
  { id: 'conf-roxi-metadata', brandId: 'roxi', field: 'entryAndMissing', detail: '档案开头已提供注册链接 https://www.roxi123.us/leon 与 2026 运营记载，末尾缺失列表仍记未获取；两处事实并存保留，邀请码 leon 非已知折扣。' },
  { id: 'conf-breezenet-prices', brandId: 'breezenet', field: 'planPrices', detail: '详细价格表（137元/年100GB/月、27元/月200GB）与旧摘要并存，以详细价格表优先、旧摘要留档。' },
  { id: 'conf-lingdong-wavenet', brandId: 'lingdongcloud / wavenet', field: 'missingTrafficCol', detail: '灵动云、浪网个别历史价格行存在流量列缺失或列数不齐，解析时将缺失流量置 null，绝不将“每月”充当流量值。' },
  { id: 'conf-indexable-rule', brandId: 'site-wide', field: 'indexableDefault', detail: '全局默认规范要求 indexable: true，V27.0 要求开发默认 indexable: false；按用户访谈确认采纳开发默认 indexable: false + 生产候选构建 INDEXABLE=true 双态机制。' },
  { id: 'conf-missing-seo-docs', brandId: 'site-wide', field: 'v60AndV20Docs', detail: '工作区及外部资料目录未附带《上线前搜索引擎_SEO_GEO_AEO_基础设施初始化_V6.0.txt》与《高级预防性_SEO_GEO_AEO_全站审计_V2.0.txt》原文，已按 V27.0 第 02.3、28–31 节规范落地全套 SEO 初始化与只读审计。' }
];

const sourceRegistry = [
  { sourceId: 'src-v22-brands', filename: '推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt', version: 'V2.2 (2026-12-09)', role: '34家品牌、231条价格行、推广链接、关键词与问答母库', access: 'internal_read_only' },
  { sourceId: 'src-gsy-vendor', filename: '主推光速云品牌信息.txt', version: '2026-12-10', role: '光速云主推优惠码 AMM、套餐详情、地区节点与线路资料', access: 'internal_read_only' },
  { sourceId: 'src-clients-v20', filename: '通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt', version: 'V2.0 (2026-12-09)', role: '28份跨平台客户端档案、336组候选词、84条问答', access: 'internal_read_only' },
  { sourceId: 'src-ai-v10', filename: '通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt', version: 'V1.0 (2026-12-09)', role: '45份AI工具档案、540组候选词、135条问答', access: 'internal_read_only' },
  { sourceId: 'src-res-v10', filename: '通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt', version: 'V1.0 (2026-12-09)', role: '48份免费资源档案、576组候选词、144条问答', access: 'internal_read_only' },
  { sourceId: 'src-matrix-v20', filename: '内容矩阵.txt', version: 'V2.0', role: 'S/A/B/C 分级与九大全站内容矩阵规划', access: 'internal_read_only' },
  { sourceId: 'src-charts-v20', filename: '机场品牌图表样式.txt', version: 'V2.0', role: 'Dark Network Observatory 与十二类专业图表规范', access: 'internal_read_only' },
  { sourceId: 'src-fusion-v21', filename: '七份知识资料融合补充指令.txt', version: 'V21.0 (被V27.0统领)', role: '资料融合补充说明', access: 'internal_read_only' },
  { sourceId: 'src-speedtest-v2', filename: 'speedtest-manifest.json + 19张测速/解锁图', version: '2026-08-12 V2 + 2026-07补充', role: '16张 2026-08-11 测速截图 + 3张 2026-07 补充截图', access: 'public_evidence_review_required' },
  { sourceId: 'src-gsy-unlock-0819', filename: '光速云 2026-08-19 5张测试解锁图', version: '2026-08-19', role: '三网 Shadowsocks 测速解锁 + VLESS/AnyTLS 测试截图', access: 'public_evidence_review_required' },
  { sourceId: 'missing-seo-v60', filename: '上线前搜索引擎_SEO_GEO_AEO_基础设施初始化_V6.0.txt', version: '缺失', role: '已记录缺失，按 V27.0 第 28–29 节落地实施', access: 'missing' },
  { sourceId: 'missing-audit-v20', filename: '高级预防性_SEO_GEO_AEO_全站审计_V2.0.txt', version: '缺失', role: '已记录缺失，按 V27.0 第 30–31 节落地审计', access: 'missing' }
];

// Write all JSON files
const writeJson = (name, obj) =>
  fs.writeFile(path.join(DATA_DIR, name), JSON.stringify(obj, null, 2), 'utf8');

await Promise.all([
  writeJson('site-config.json', siteConfig),
  writeJson('brands.json', brands),
  writeJson('plans.json', {
    summary: {
      rawPriceRowsCount: rawPlans.length,
      dedupPlansCount: dedupPlans.length,
      historicalPlansCount: rawPlans.filter((p) => p.isHistorical).length,
      activeOrVendorReportedCount: rawPlans.filter((p) => !p.isHistorical).length,
      brandsWithPriceTable: brands.filter((b) => b.hasPriceTable).length,
      brandsWithSummaryOnlyPricing: brands.filter((b) => !b.hasPriceTable).length
    },
    rawPlans,
    dedupPlans
  }),
  writeJson('coupons.json', coupons),
  writeJson('affiliate-links.json', affiliateLinks),
  writeJson('clients.json', clients),
  writeJson('platforms.json', platforms),
  writeJson('cores.json', cores),
  writeJson('protocols.json', protocols),
  writeJson('formats.json', formats),
  writeJson('compatibility.json', compatibility),
  writeJson('ai-tools.json', aiTools),
  writeJson('resources.json', resources),
  writeJson('evidence.json', evidence),
  writeJson('measurements.json', measurements),
  writeJson('diagnostics.json', diagnostics),
  writeJson('risk-events.json', riskEvents),
  writeJson('data-conflicts.json', dataConflicts),
  writeJson('source-registry.json', sourceRegistry),
  writeJson('questions.json', allQuestions),
  writeJson('keywords.json', allKeywords)
]);

// Write missing-fields.csv
const missingRows = ['entityType,entityId,entityName,missingField,handling'];
for (const b of brands) {
  if (!b.hasPriceTable) missingRows.push(`brand,${b.id},${b.name},fullPriceTable,保留摘要字段不反推总价`);
  if (!b.protocols.length) missingRows.push(`brand,${b.id},${b.name},protocols,标为未知`);
  if (!b.operatingSince) missingRows.push(`brand,${b.id},${b.name},operatingSince,标为未知`);
}
for (const p of rawPlans) {
  if (p.trafficGb === null) missingRows.push(`plan,${p.planId},${p.brandName}-${p.name},trafficGb,置null不参与每GB计算`);
}
await fs.writeFile(path.join(DATA_DIR, 'missing-fields.csv'), missingRows.join('\n') + '\n', 'utf8');

// Write DATA-AUDIT.md (zero local paths!)
const dataAuditMd = `# 数据底座审计报告（DATA-AUDIT）

> 生成时间：2026-12-10 ｜ 对应项目：机场跨 JichangK (\`https://jichangk.homes\`)

## 1. 原始资料清点与缺失记录

- **已完整读取并结构化抽取（8 份文本资料 + 2 批共 24 张图片）**：
  1. \`推广机场品牌清单_SEO_GEO_AEO全品牌增强版_V2.2.txt\`
  2. \`主推光速云品牌信息.txt\`
  3. \`通用机场代理客户端大全与SEO_GEO_AEO知识库_V2.0.txt\`
  4. \`通用AI工具大全与SEO_GEO_AEO知识库_V1.0.txt\`
  5. \`通用免费资源分享大全与SEO_GEO_AEO知识库_V1.0.txt\`
  6. \`内容矩阵.txt\`
  7. \`机场品牌图表样式.txt\`
  8. \`七份知识资料融合补充指令.txt\`
  9. 测速与解锁图片包：2026-08-11 批次（16 张 PNG，含 \`speedtest-manifest.json\`）+ 2026-07 补充批次（3 张）+ 光速云 2026-08-19 批次（5 张 JPG）。
- **明确记录缺失文件（按 V27.0 第 02.3 节处理）**：
  - \`上线前搜索引擎_SEO_GEO_AEO_基础设施初始化_V6.0.txt\`：**未在资料目录提供**。已依据 V27.0 第 28–29 节完整落地 SEO 基础设施工程。
  - \`高级预防性_SEO_GEO_AEO_全站审计_V2.0.txt\`：**未在资料目录提供**。已依据 V27.0 第 30–31 节完整落地只读审计与复测闭环。

## 2. 实际统计基线（来自结构化抽取结果）

| 数据实体 | 实际数量 | 口径说明 |
|---|---:|---|
| 机场品牌总数 | ${brands.length} | 第1主推光速云 + 14家重点商业推荐 + 19家其他收录（含4家历史档案） |
| 原始含价格表格行（¥） | ${rawPlans.length} | 来自 V2.2 品牌清单 H 节价格表逐行抽取（历史套餐 ${rawPlans.filter((p) => p.isHistorical).length} 条） |
| 去重后套餐记录数 | ${dedupPlans.length} | 按品牌+套餐名+实付金额+周期+流量去重；另有 ${brands.filter((b) => !b.hasPriceTable).length} 家品牌仅在摘要/基础数据记载参考价格 |
| 代理客户端档案 | ${clients.length} | 涵盖 Windows/macOS/Android/iOS/Linux/OpenWrt |
| AI 工具档案 | ${aiTools.length} | 8 大分类，含 Sora 历史档案标注 |
| 免费资源档案 | ${resources.length} | 8 大分类，含免费类型与许可分级 |
| 兼容性记录 | ${compatibility.length} | 严格区分 verified_compatible / vendor_supported / conditional / unsupported / pending / unknown / not_tested |
| 实测/解锁图片证据 | ${evidence.length} | 无损原图保留于 \`docs/public/evidence/raw/\`，展示用 WebP 位于 \`docs/public/evidence/webp/\` |
| 归并 AEO 问答条目 | ${allQuestions.length} | 覆盖品牌(${brands.length * 6}左右)、客户端(${clients.length * 3})、AI工具(${aiTools.length * 3})、免费资源(${resources.length * 3}) |
| 候选关键词台账条目 | ${allKeywords.length} | 搜索量字段全部标为 \`null\`（未虚构任何搜索量） |

## 3. 已知事实冲突与治理记录

${dataConflicts.map((c, i) => `${i + 1}. **${c.brandId} · ${c.field}**：${c.detail}`).join('\n')}
`;

await fs.writeFile(path.join(ROOT, 'DATA-AUDIT.md'), dataAuditMd, 'utf8');

console.log('Extraction complete:');
console.log({
  brands: brands.length,
  rawPlans: rawPlans.length,
  dedupPlans: dedupPlans.length,
  clients: clients.length,
  aiTools: aiTools.length,
  resources: resources.length,
  compatibility: compatibility.length,
  evidence: evidence.length,
  questions: allQuestions.length,
  keywords: allKeywords.length
});
