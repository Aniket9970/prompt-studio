import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const DOMAIN = (
  process.env.VITE_SITE_URL ||
  process.env.PROPROMPT_SITE_URL ||
  'https://www.propromptstudio.in'
).replace(/\/+$/, '');

// Explicit content-edit date for static routes (do NOT bump with new Date() on every rebuild)
const STATIC_LASTMOD = '2026-12-30';

const PERMANENTLY_EXCLUDED_IDS = new Set([
  'ab5fed01-7def-4fda-ae08-2e096d481928',
  'fb773d9d-3444-412d-b620-04f9cc3b6b92',
  'cb090fcf-9f6c-45ee-9dd5-820a7dcef230',
  'd044676f-9179-4394-b70c-c2f914501437',
  'e05f043f-9092-49f2-b747-60e5b34f024a',
  'f7e4d51a-12ec-426d-97ef-57cce5149152',
]);

const PERMANENTLY_EXCLUDED_TITLES = new Set([
  'test',
  'agent grove system',
  'rls test',
  'cloudflare r2 test prompt',
  'hello',
]);

const KNOWN_CATEGORY_SLUGS = new Set([
  'sections',
  'hero',
  'landing-page',
  'saas',
  'agency',
  'creative',
  'portfolio',
  '3d',
  'ai',
  'fintech',
  'technology',
  'travel',
  'wellness',
  '3d-website',
  'ecommerce',
  'carousel',
]);

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toDateOnly(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().split('T')[0];
}

function isExcludedPrompt(prompt) {
  const id = String(prompt?.id || '').trim();
  const title = String(prompt?.title || '').toLowerCase().trim();
  if (!id || !title) return true;
  if (PERMANENTLY_EXCLUDED_IDS.has(id)) return true;
  if (PERMANENTLY_EXCLUDED_TITLES.has(title)) return true;
  return false;
}

function parseStaticPrompts(fileContent) {
  const marker = 'export const promptItems: PromptItem[] = ';
  const idx = fileContent.indexOf(marker);
  if (idx === -1) return [];
  let arrayStr = fileContent.slice(idx + marker.length).trim();
  if (arrayStr.endsWith(';')) arrayStr = arrayStr.slice(0, -1);
  try {
    const rows = JSON.parse(arrayStr);
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

async function fetchLiveSupabasePrompts() {
  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();

  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  try {
    const resp = await fetch(
      `${supabaseUrl}/rest/v1/prompts?select=id,title,category,updated_at,created_at`,
      {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
        signal: AbortSignal.timeout(4000),
      }
    );
    if (!resp.ok) {
      console.warn(
        `Sitemap: Supabase query returned HTTP ${resp.status}, falling back to static prompts.`
      );
      return null;
    }
    const rows = await resp.json();
    if (!Array.isArray(rows)) return null;
    return rows;
  } catch (err) {
    console.warn(
      `Sitemap: Supabase fetch failed (${err?.message || err}), falling back to static prompts.`
    );
    return null;
  }
}

async function generateSitemap() {
  const promptsFilePath = path.join(rootDir, 'src', 'data', 'prompts.ts');
  const fileContent = fs.readFileSync(promptsFilePath, 'utf-8');

  // Only canonical, indexable static routes
  const staticRoutes = [
    { loc: '/', changefreq: 'daily', priority: '1.0', lastmod: STATIC_LASTMOD },
    { loc: '/browse', changefreq: 'daily', priority: '0.9', lastmod: STATIC_LASTMOD },
    { loc: '/mcp', changefreq: 'weekly', priority: '0.9', lastmod: STATIC_LASTMOD },
    { loc: '/claude-website-prompts', changefreq: 'weekly', priority: '0.9', lastmod: STATIC_LASTMOD },
    { loc: '/antigravity-prompts', changefreq: 'weekly', priority: '0.9', lastmod: STATIC_LASTMOD },
    { loc: '/codex-prompts', changefreq: 'weekly', priority: '0.9', lastmod: STATIC_LASTMOD },
    { loc: '/3d-motion-websites', changefreq: 'weekly', priority: '0.9', lastmod: STATIC_LASTMOD },
    { loc: '/privacy', changefreq: 'monthly', priority: '0.4', lastmod: STATIC_LASTMOD },
    { loc: '/terms', changefreq: 'monthly', priority: '0.4', lastmod: STATIC_LASTMOD },
    { loc: '/refund', changefreq: 'monthly', priority: '0.4', lastmod: STATIC_LASTMOD },
  ];

  // Baseline static prompts from src/data/prompts.ts
  const promptMap = new Map();
  for (const row of parseStaticPrompts(fileContent)) {
    if (isExcludedPrompt(row)) continue;
    promptMap.set(String(row.id), {
      id: String(row.id),
      title: String(row.title),
      category: row.category ? String(row.category) : '',
      lastmod: toDateOnly(row.updated_at || row.created_at),
    });
  }

  // Merge live Supabase prompts when env vars are available (e.g. Vercel build)
  const livePrompts = await fetchLiveSupabasePrompts();
  let liveMergedCount = 0;
  if (livePrompts) {
    for (const row of livePrompts) {
      if (isExcludedPrompt(row)) continue;
      promptMap.set(String(row.id), {
        id: String(row.id),
        title: String(row.title),
        category: row.category ? String(row.category) : '',
        lastmod: toDateOnly(row.updated_at || row.created_at),
      });
      liveMergedCount += 1;
    }
  }

  const prompts = Array.from(promptMap.values());

  // Collect active category slugs (>= 1 prompt)
  const activeCategories = new Set();
  for (const p of prompts) {
    const slug = slugify(p.category);
    if (KNOWN_CATEGORY_SLUGS.has(slug)) {
      activeCategories.add(slug);
    }
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
`;

  // Static routes
  for (const route of staticRoutes) {
    xml += `  <url>
    <loc>${escapeXml(DOMAIN + route.loc)}</loc>
    <lastmod>${route.lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>\n`;
  }

  // Active indexable category landing pages
  for (const catSlug of Array.from(activeCategories).sort()) {
    xml += `  <url>
    <loc>${escapeXml(`${DOMAIN}/category/${catSlug}`)}</loc>
    <changefreq>weekly</changefreq>
    <priority>0.85</priority>
  </url>\n`;
  }

  // Individual canonical prompt detail pages (omit <lastmod> when no real timestamp exists)
  for (const p of prompts) {
    const slug = slugify(p.title);
    const slugUrl = slug ? `/prompt/${slug}--${p.id}` : `/prompt/${p.id}`;
    xml += `  <url>
    <loc>${escapeXml(DOMAIN + slugUrl)}</loc>${
      p.lastmod ? `\n    <lastmod>${p.lastmod}</lastmod>` : ''
    }
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>\n`;
  }

  xml += `</urlset>\n`;

  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
  fs.writeFileSync(sitemapPath, xml, 'utf-8');
  console.log(
    `Generated sitemap with ${staticRoutes.length} static routes, ${activeCategories.size} categories, and ${prompts.length} prompts (live Supabase merged: ${liveMergedCount}).`
  );
}

generateSitemap().catch((err) => {
  console.error('Failed to generate sitemap:', err);
  process.exitCode = 1;
});
