import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, 'data');
const UI_DIR = path.join(DATA_DIR, 'ui');
await fs.mkdir(UI_DIR, { recursive: true });

const readJson = async (name) => JSON.parse(await fs.readFile(path.join(DATA_DIR, name), 'utf8'));
const writeUi = async (name, data) =>
  fs.writeFile(path.join(UI_DIR, name), JSON.stringify(data), 'utf8');

const [brands, plansData, clients, aiTools, resources] = await Promise.all([
  readJson('brands.json'),
  readJson('plans.json'),
  readJson('clients.json'),
  readJson('ai-tools.json'),
  readJson('resources.json')
]);

const brandsUi = brands.map((b) => ({
  id: b.id,
  slug: b.slug,
  rank: b.rank,
  name: b.name,
  tier: b.tier,
  tierLabel: b.tierLabel,
  focus: b.focus,
  canonicalUrl: b.canonicalUrl,
  isHistorical: b.isHistorical,
  archiveStatus: b.archiveStatus,
  originalRecordRef: b.originalRecordRef,
  protocols: b.protocols,
  routes: b.routes,
  clientCapabilities: b.clientCapabilities,
  pricingSummary: b.pricingSummary,
  limits: b.limits,
  performanceNote: b.performanceNote
}));

const plansUi = plansData.rawPlans.map((p) => ({
  planId: p.planId,
  brandId: p.brandId,
  brandName: p.brandName,
  name: p.name,
  priceRaw: p.priceRaw,
  priceCny: p.priceCny,
  billingCycle: p.billingCycle,
  billingCycleLabel: p.billingCycleLabel,
  trafficRaw: p.trafficRaw,
  trafficGb: p.trafficGb,
  trafficResetCycle: p.trafficResetCycle,
  multiplier: p.multiplier,
  isHistorical: p.isHistorical,
  isLimited: p.isLimited
}));

const clientsUi = clients.map((c) => ({
  id: c.id,
  name: c.name,
  platformsRaw: c.platformsRaw,
  platformIds: c.platformIds,
  officialUrl: c.officialUrl,
  facts: c.facts,
  focus: c.focus,
  answerFirst: c.answerFirst,
  cores: c.cores,
  formats: c.formats,
  licenseType: c.licenseType,
  maintenanceStatus: c.maintenanceStatus,
  hasDedicatedPage: c.hasDedicatedPage,
  canonicalUrl: c.canonicalUrl,
  faqs: c.faqs
}));

const aiToolsUi = aiTools.map((t) => ({
  code: t.code,
  id: t.id,
  name: t.name,
  category: t.category,
  provider: t.provider,
  officialUrl: t.officialUrl,
  isHistorical: t.isHistorical,
  answerFirst: t.answerFirst,
  limits: t.limits,
  faqs: t.faqs
}));

const resourcesUi = resources.map((r) => ({
  code: r.code,
  id: r.id,
  name: r.name,
  category: r.category,
  provider: r.provider,
  platform: r.platform,
  officialUrl: r.officialUrl,
  freeType: r.freeType,
  answerFirst: r.answerFirst,
  limits: r.limits,
  relatedAiToolId: r.relatedAiToolId,
  faqs: r.faqs
}));

await Promise.all([
  writeUi('brands-ui.json', brandsUi),
  writeUi('plans-ui.json', plansUi),
  writeUi('clients-ui.json', clientsUi),
  writeUi('ai-tools-ui.json', aiToolsUi),
  writeUi('resources-ui.json', resourcesUi)
]);

console.log('Generated slim UI views in data/ui/:', {
  brandsUi: brandsUi.length,
  plansUi: plansUi.length,
  clientsUi: clientsUi.length,
  aiToolsUi: aiToolsUi.length,
  resourcesUi: resourcesUi.length
});
