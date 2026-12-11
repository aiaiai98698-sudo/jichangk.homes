import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const readJson = async (name) => JSON.parse(await fs.readFile(path.join(ROOT, 'data', name), 'utf8'));

const brands = await readJson('brands.json');
const plans = await readJson('plans.json');
const clients = await readJson('clients.json');
const aiTools = await readJson('ai-tools.json');
const resources = await readJson('resources.json');
const compatibility = await readJson('compatibility.json');
const evidence = await readJson('evidence.json');
const affiliateLinks = await readJson('affiliate-links.json');
const questions = await readJson('questions.json');
const keywords = await readJson('keywords.json');

// 1. Exact counts
assert.equal(brands.length, 34, 'Must have exactly 34 brands');
assert.equal(brands[0].id, 'guangsuyun', 'Rank 1 must be guangsuyun');
assert.equal(brands[14].id, 'roxi', 'Rank 15 must be roxi');
assert.equal(plans.rawPlans.length, 231, 'Must have 231 raw price rows');
assert.equal(clients.length, 28, 'Must have 28 clients');
assert.equal(aiTools.length, 45, 'Must have 45 AI tools');
assert.equal(resources.length, 48, 'Must have 48 free resources');
assert.equal(evidence.length, 24, 'Must have 24 evidence assets');
assert.equal(questions.length, 567, 'Must have 567 questions');
assert.equal(keywords.length, 2268, 'Must have 2268 keywords');

// 2. Guangsuyun 7 plans & fixed 4 slots
const gsyPlans = plans.rawPlans.filter((p) => p.brandId === 'guangsuyun');
assert.equal(gsyPlans.length, 7, 'Guangsuyun must have 7 plans');
const fixedSlots = gsyPlans.filter((p) => p.homepageFixedSlot).sort((a, b) => a.homepageFixedSlot - b.homepageFixedSlot);
assert.equal(fixedSlots.length, 4, 'Guangsuyun must have 4 fixed homepage slots');
assert.match(fixedSlots[0].name, /极速版/);
assert.match(fixedSlots[1].name, /量子版/);
assert.match(fixedSlots[2].name, /轻量版/);
assert.match(fixedSlots[3].name, /147/);

// 3. Affiliate links verbatim check
const gsyLink = affiliateLinks.find((l) => l.brandId === 'guangsuyun')?.url;
const roxiLink = affiliateLinks.find((l) => l.brandId === 'roxi')?.url;
const kuailiLink = affiliateLinks.find((l) => l.brandId === 'kuaili')?.url;
assert.equal(gsyLink, 'https://sahude.gsyvipaff.com/#/?code=keqgvT5Y');
assert.equal(roxiLink, 'https://www.roxi123.us/leon');
assert.equal(kuailiLink, 'https://work.kuailicloud.cc/#/?code=AiqyM8oG');

// 4. Compatibility 7-enum check & special safeguards
const allowedStatuses = new Set(['verified_compatible', 'vendor_supported', 'conditional', 'unsupported', 'pending', 'unknown', 'not_tested']);
for (const c of compatibility) {
  assert.ok(allowedStatuses.has(c.status), `Invalid compatibility status: ${c.status}`);
}
const flycatCompat = compatibility.filter((c) => c.brandId === 'flycat');
const roxiCompat = compatibility.filter((c) => c.brandId === 'roxi');
assert.ok(flycatCompat.every((c) => c.status === 'unknown'), 'Flycat missing fields must remain unknown');
assert.ok(roxiCompat.every((c) => c.status === 'unknown'), 'Roxi missing fields must remain unknown');

// 5. All 24 raw & webp files exist and have positive dimensions
for (const ev of evidence) {
  await fs.access(path.join(ROOT, 'docs', 'public', ev.rawUrl.slice(1)));
  await fs.access(path.join(ROOT, 'docs', 'public', ev.webpUrl.slice(1)));
  assert.ok(ev.width > 0 && ev.height > 0, `Invalid image dimensions for ${ev.evidenceId}`);
}

// 6. Zero search volume fabrication
assert.ok(keywords.every((k) => k.searchVolume === null), 'Keywords searchVolume must stay null');

console.log('Data verification PASSED: 34 brands, 231 plans, 28 clients, 45 AI, 48 resources, 24 evidence pairs, 567 Q&A, 2268 keywords.');
