import fs from 'node:fs/promises';
import path from 'node:path';

const ROOT = process.cwd();
const args = process.argv.slice(2);
const isDryRun = args.includes('--dry-run') || !args.includes('--submit');

if (!isDryRun) {
  console.error('Refused: live external IndexNow submission requires explicit user authorization and INDEXNOW_KEY.');
  process.exit(1);
}

const sitemapPath = path.join(ROOT, 'docs', '.vitepress', 'dist', 'sitemap.xml');
let sitemapXml = '';
try {
  sitemapXml = await fs.readFile(sitemapPath, 'utf8');
} catch {
  sitemapXml = await fs.readFile(path.join(ROOT, 'docs', '.vitepress', 'dist-prod', 'sitemap.xml'), 'utf8');
}

const urls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
console.log(`[IndexNow --dry-run] Ready with ${urls.length} canonical URLs for https://jichangk.homes (no network requests sent).`);
console.log('Sample URLs:', urls.slice(0, 8));
