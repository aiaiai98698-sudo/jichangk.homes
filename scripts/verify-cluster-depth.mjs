import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();

const TARGETS = [
  { file: 'docs/recommend/index.md', minZh: 8000, mustInclude: ['<FlagshipGuangsuyun />', '<BrandDirectory'] },
  { file: 'docs/recommend/ranking/index.md', minZh: 8000, mustInclude: ['<PricingTable'] },
  { file: 'docs/offers/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/platforms/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/platforms/windows/index.md', minZh: 8000, mustInclude: ['/diagrams/proxy-vs-tun.svg'] },
  { file: 'docs/platforms/macos/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/platforms/android/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/platforms/ios/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/platforms/linux/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/platforms/openwrt/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/clients/index.md', minZh: 8000, mustInclude: ['<ClientDirectory />'] },
  { file: 'docs/clients/clash-verge-rev/index.md', minZh: 8000, mustInclude: ['/diagrams/client-core-map.svg'] },
  { file: 'docs/clients/shadowrocket/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/clients/v2rayn/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/clients/sing-box/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/clients/openclash/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/brands/index.md', minZh: 8000, mustInclude: ['<BrandDirectory />'] },
  { file: 'docs/brands/guangsuyun/index.md', minZh: 10000, mustInclude: ['<CommercialCta', '<KChartObservatory', '<EvidenceGallery'] },
  { file: 'docs/reviews/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/pricing/index.md', minZh: 8000, mustInclude: ['<PricingTable'] },
  { file: 'docs/pricing/ranking/index.md', minZh: 8000, mustInclude: ['<PricingTable', '<KChartObservatory'] },
  { file: 'docs/pricing/yearly/index.md', minZh: 8000, mustInclude: ['<PricingTable'] },
  { file: 'docs/pricing/one-time/index.md', minZh: 8000, mustInclude: ['<PricingTable'] },
  { file: 'docs/compare/index.md', minZh: 8000, mustInclude: ['<KCompareTool />'] },
  { file: 'docs/tools/index.md', minZh: 8000, mustInclude: ['<KCompareTool />'] },
  { file: 'docs/scenarios/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/compatibility/index.md', minZh: 8000, mustInclude: ['<KBridgeCompatibility />'] },
  { file: 'docs/knowledge/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/formats/index.md', minZh: 8000, mustInclude: ['/diagrams/subscription-flow.svg', '/diagrams/protocol-format-map.svg'] },
  { file: 'docs/formats/clash-yaml/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/protocols/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/network/index.md', minZh: 8000, mustInclude: ['/diagrams/network-path-concept.svg'] },
  { file: 'docs/evidence/index.md', minZh: 8000, mustInclude: ['<EvidenceGallery />'] },
  { file: 'docs/lab/index.md', minZh: 8000, mustInclude: ['<KChartObservatory'] },
  { file: 'docs/diagnostics/index.md', minZh: 8000, mustInclude: ['<KDiagnosticsTool />'] },
  { file: 'docs/intel/index.md', minZh: 8000, mustInclude: [] },
  { file: 'docs/resources/index.md', minZh: 8000, mustInclude: ['<ResourceDirectory />'] },
  { file: 'docs/ai/index.md', minZh: 8000, mustInclude: ['<AiDirectory />'] }
];

const onlyArg = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const filterPrefixes = onlyArg ? onlyArg.split(',') : null;

const rows = [];
let failed = 0;

for (const t of TARGETS) {
  if (filterPrefixes && !filterPrefixes.some((p) => t.file.includes(p))) continue;
  const full = path.join(ROOT, t.file);
  const raw = await fs.readFile(full, 'utf8');
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fm = fmMatch ? fmMatch[1] : '';
  const body = fmMatch ? fmMatch[2] : raw;

  const zhCount = (body.replace(/<[^>]+>/g, ' ').match(/[\u4e00-\u9fff]/g) || []).length;
  const faqCount = (fm.match(/^\s*-\s*q:/gm) || []).length;

  const errs = [];
  if (zhCount < t.minZh) errs.push(`zh=${zhCount} < ${t.minZh}`);
  if (faqCount < 8) errs.push(`faqs=${faqCount} < 8`);
  for (const reqTag of t.mustInclude) {
    if (!body.includes(reqTag)) errs.push(`missing ${reqTag}`);
  }
  if (/https?:\/\/[^\s)>"'`]+[。，；、！？]/.test(body)) errs.push('bare URL next to CJK punctuation');
  if (/\*\*[^*\n]+\*\*/.test(body)) errs.push('raw ** bold found (use <strong> to avoid CJK boundary bugs)');
  if (/\b(vendor_reported|user_supplied|verified_compatible|raw_preserved_unverified)\b/.test(body)) errs.push('internal enum leaked');
  if (/\/Users\//.test(raw)) errs.push('/Users/ leaked');

  const h2s = [...body.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].trim());
  const h2Seen = new Set();
  for (const h2 of h2s) {
    if (h2Seen.has(h2)) errs.push(`duplicate H2 "${h2}"`);
    h2Seen.add(h2);
  }
  const h1Count = (body.match(/^#\s+/gm) || []).length;
  if (h1Count !== 1) errs.push(`H1 count=${h1Count}`);

  if (errs.length) failed++;
  rows.push({
    file: t.file.replace('docs/', ''),
    zhCount,
    faqs: faqCount,
    h2s: h2s.length,
    status: errs.length ? `FAIL: ${errs.join('; ')}` : 'PASS'
  });
}

console.table(rows);
if (failed > 0) {
  console.error(`Cluster depth validation FAILED for ${failed} page(s).`);
  process.exit(1);
}
console.log(`Cluster depth validation PASSED for all ${rows.length} checked pages.`);
