import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const DOMAIN = process.env.VITE_SITE_URL || 'https://www.propromptstudio.in';

export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function generateSitemap() {
  const promptsFilePath = path.join(rootDir, 'src', 'data', 'prompts.ts');
  const fileContent = fs.readFileSync(promptsFilePath, 'utf-8');

  // Extract public static pages (administrative routes like /creator are omitted)
  const staticRoutes = [
    { loc: '/', changefreq: 'daily', priority: '1.0' },
    { loc: '/browse', changefreq: 'daily', priority: '0.9' },
    { loc: '/privacy', changefreq: 'monthly', priority: '0.4' },
    { loc: '/terms', changefreq: 'monthly', priority: '0.4' },
    { loc: '/refund', changefreq: 'monthly', priority: '0.4' },
  ];

  // Extract categories
  const categoryRegex = /id:\s*'([^']+)'/g;
  const categories = new Set();
  let catMatch;
  const categoriesSection = fileContent.substring(0, fileContent.indexOf('export const promptItems'));
  while ((catMatch = categoryRegex.exec(categoriesSection)) !== null) {
    if (catMatch[1] && catMatch[1] !== 'all') {
      categories.add(catMatch[1]);
    }
  }

  // Extract prompt items (id and title)
  // Matching "id": "...", "title": "..."
  const promptRegex = /"id":\s*"([^"]+)",\s*\n\s*"title":\s*"([^"]+)"/g;
  const prompts = [];
  let pMatch;
  while ((pMatch = promptRegex.exec(fileContent)) !== null) {
    prompts.push({
      id: pMatch[1],
      title: pMatch[2],
    });
  }

  const currentDate = new Date().toISOString().split('T')[0];

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
        xsi:schemaLocation="http://www.sitemaps.org/schemas/sitemap/0.9
        http://www.sitemaps.org/schemas/sitemap/0.9/sitemap.xsd">
`;

  // Static routes
  for (const route of staticRoutes) {
    xml += `  <url>
    <loc>${DOMAIN}${route.loc}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>\n`;
  }

  // Categories as browse filter URLs
  for (const cat of categories) {
    xml += `  <url>
    <loc>${DOMAIN}/browse?category=${encodeURIComponent(cat)}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>\n`;
  }

  // Individual prompts (both keyword slug and canonical ID support)
  for (const p of prompts) {
    const slug = slugify(p.title);
    const slugUrl = slug ? `/prompt/${slug}--${p.id}` : `/prompt/${p.id}`;
    xml += `  <url>
    <loc>${DOMAIN}${slugUrl}</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>\n`;
  }

  xml += `</urlset>\n`;

  const sitemapPath = path.join(rootDir, 'public', 'sitemap.xml');
  fs.writeFileSync(sitemapPath, xml, 'utf-8');
  console.log(`Generated sitemap with ${staticRoutes.length} static routes, ${categories.size} categories, and ${prompts.length} prompts.`);
}

generateSitemap();
