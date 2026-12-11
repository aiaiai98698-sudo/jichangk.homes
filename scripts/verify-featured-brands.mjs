import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const evidenceData = JSON.parse(await fs.readFile(path.join(ROOT, 'data', 'evidence.json'), 'utf8'));

const FEATURED = [
  'twilight',
  'flycat',
  'breezenet',
  'dalaoyun',
  'xingdaomeng',
  'jilianyun',
  'speedworld',
  'invisible',
  'u1s1',
  'weitu',
  'guangnianti',
  'kuaili',
  'ermaoyun',
  'roxi'
];

const onlyArg = process.argv.find((a) => a.startsWith('--only='))?.slice(7);
const filterIds = onlyArg ? onlyArg.split(',') : null;

const rows = [];
let failed = 0;

for (const id of FEATURED) {
  if (filterIds && !filterIds.includes(id)) continue;
  const file = path.join(ROOT, 'docs', 'brands', id, 'index.md');
  const raw = await fs.readFile(file, 'utf8');
  const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const fm = fmMatch ? fmMatch[1] : '';
  const body = fmMatch ? fmMatch[2] : raw;

  const zhCount = (body.replace(/<[^>]+>/g, ' ').match(/[\u4e00-\u9fff]/g) || []).length;
  const faqCount = (fm.match(/^\s*-\s*q:/gm) || []).length;
  const hasEvidence = evidenceData.some((e) => e.brandId === id);

  const errs = [];
  if (zhCount < 4500) errs.push(`zh=${zhCount} < 4500`);
  if (faqCount < 6) errs.push(`faqs=${faqCount} < 6`);
  if (!body.includes('<CommercialCta ')) errs.push('missing <CommercialCta />');
  if (hasEvidence && !body.includes(`<EvidenceGallery brand-id="${id}"`)) {
    errs.push(`missing <EvidenceGallery brand-id="${id}" />`);
  }
  if (/https?:\/\/[^\s)>"'`]+[。，；、！？]/.test(body)) errs.push('bare URL next to CJK punctuation');
  if (/\*\*[^*\n]+\*\*/.test(body)) errs.push('raw ** bold found');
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
    brand: id,
    zhCount,
    faqs: faqCount,
    h2s: h2s.length,
    evidence: hasEvidence ? 'yes' : 'no',
    status: errs.length ? `FAIL: ${errs.join('; ')}` : 'PASS'
  });
}

console.table(rows);
if (failed > 0) {
  console.error(`Featured brands depth check FAILED for ${failed} brand(s).`);
  process.exit(1);
}
console.log(`Featured brands depth check PASSED for all ${rows.length} checked brands.`);
