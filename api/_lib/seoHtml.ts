export const SITE_URL = (
  process.env.VITE_SITE_URL ||
  process.env.PROPROMPT_SITE_URL ||
  'https://www.propromptstudio.in'
).replace(/\/+$/, '');

export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
export const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const PERMANENTLY_EXCLUDED_IDS = new Set<string>([
  'ab5fed01-7def-4fda-ae08-2e096d481928',
  'fb773d9d-3444-412d-b620-04f9cc3b6b92',
  'cb090fcf-9f6c-45ee-9dd5-820a7dcef230',
  'd044676f-9179-4394-b70c-c2f914501437',
  'e05f043f-9092-49f2-b747-60e5b34f024a',
  'f7e4d51a-12ec-426d-97ef-57cce5149152',
]);

export const PERMANENTLY_EXCLUDED_TITLES = new Set<string>([
  'test',
  'agent grove system',
  'rls test',
  'cloudflare r2 test prompt',
  'hello',
]);

export interface CategorySeoMeta {
  slug: string;
  name: string;
  seoTitle: string;
  heading: string;
  description: string;
  intro: string;
}

export const CATEGORY_SEO_META: CategorySeoMeta[] = [
  { slug: 'sections', name: 'Sections', seoTitle: 'Interactive UI Section AI Prompts', heading: 'Interactive Section Prompts', description: 'Structured AI prompts for high-craft website sections, scroll reveals, cards, and footers formatted for Claude, Cursor, and Codex.', intro: 'Drop-in section specifications with responsive layout rules, typography scales, and GPU-friendly transitions.' },
  { slug: 'hero', name: 'Hero', seoTitle: 'Animated Hero & 3D Scroll Motion Website Prompts', heading: 'Animated Hero & Scroll Motion Prompts', description: 'Curated above-the-fold hero section prompts with cinematic motion, WebGL visuals, and responsive grids for Claude, Antigravity, and Codex.', intro: 'Launch high-impact hero sections built with precise spacing, motion choreography, and responsive breakpoints.' },
  { slug: 'landing-page', name: 'Landing Page', seoTitle: '3D Landing Page & Scroll Animation Website Prompts', heading: '3D Landing Page & Scroll Animation Prompts', description: 'End-to-end landing page Master Prompts with design tokens, section flow, scroll motion, and conversion-focused layouts.', intro: 'Build complete, multi-section product and startup landing pages from one structured specification.' },
  { slug: 'saas', name: 'SaaS', seoTitle: 'SaaS Website & Product AI Prompts', heading: 'SaaS Website AI Prompts', description: 'Structured AI prompts for SaaS marketing pages, pricing grids, product showcases, and interactive dashboards.', intro: 'Ship polished SaaS websites tailored for developer tools, AI platforms, and modern B2B software teams.' },
  { slug: 'agency', name: 'Agency', seoTitle: 'Creative Agency Website AI Prompts', heading: 'Agency Website AI Prompts', description: 'Editorial and motion-driven AI prompts designed for digital agencies, design studios, and client showcases.', intro: 'Present studio work, case studies, and services with gallery-grade typography and smooth scroll pacing.' },
  { slug: 'creative', name: 'Creative', seoTitle: 'Creative Coding & Editorial Web AI Prompts', heading: 'Creative Web AI Prompts', description: 'Art-directed, interactive creative web prompts combining expressive typography, shaders, and micro-interactions.', intro: 'Distinctive visual concepts and experimental layouts built for studios, brands, and creative technologists.' },
  { slug: 'portfolio', name: 'Portfolio', seoTitle: '3D Portfolio Website Prompts & Interactive Templates', heading: '3D Portfolio Website Prompts', description: 'Curated portfolio prompts for designers, developers, and 3D creators with smooth motion and responsive project grids.', intro: 'Stand out with editorial and 3D portfolio specifications that highlight craft across desktop and mobile.' },
  { slug: '3d', name: '3D', seoTitle: 'Interactive 3D Website Prompts & Templates (WebGL)', heading: 'Interactive 3D Website Prompts & Templates', description: 'Interactive 3D, Three.js, and WebGL Master Prompts with lighting, shaders, camera movement, and fallback specs.', intro: 'Create smooth 3D web experiences using structured shader, scene, and scroll-choreography specifications.' },
  { slug: 'ai', name: 'AI', seoTitle: 'AI Product & Startup Website AI Prompts', heading: 'AI Product Website Prompts', description: 'Modern AI startup and agent product prompts with dark/light surfaces, interactive demos, and clean visual hierarchy.', intro: 'Prompt blueprints built specifically for AI tools, LLM platforms, agents, and technical product launches.' },
  { slug: 'fintech', name: 'Fintech', seoTitle: 'Fintech Website & UI AI Prompts', heading: 'Fintech Website AI Prompts', description: 'Precision-crafted AI prompts for fintech landing pages, trust-focused layouts, and crisp data interfaces.', intro: 'Clean, high-contrast financial interface specs designed for clarity, credibility, and responsive speed.' },
  { slug: 'technology', name: 'Technology', seoTitle: 'Technology & Hardware Website AI Prompts', heading: 'Technology Website AI Prompts', description: 'Structured AI prompts for hardware, deep-tech, and engineering platforms with interactive product storytelling.', intro: 'Technical product pages featuring crisp spec tables, visual depth, and smooth interactive reveals.' },
  { slug: 'travel', name: 'Travel', seoTitle: 'Travel & Hospitality Website AI Prompts', heading: 'Travel Website AI Prompts', description: 'Immersive travel, destination, and hospitality web prompts with cinematic framing and editorial pacing.', intro: 'Story-driven layouts built for travel films, boutique stays, expeditions, and interactive destination guides.' },
  { slug: 'wellness', name: 'Wellness', seoTitle: 'Wellness & Botanical Brand AI Prompts', heading: 'Wellness Website AI Prompts', description: 'Calm, tactile AI prompts for wellness, skincare, and botanical brand websites with refined typography and motion.', intro: 'Atmospheric editorial experiences tuned for hospitality, mindfulness, and sensory consumer brands.' },
  { slug: '3d-website', name: '3D Website', seoTitle: 'Full 3D Website AI Prompts for WebGL Builders', heading: '3D Website AI Prompts', description: 'Full-site 3D WebGL website Master Prompts with scroll-linked cameras, spatial galleries, and responsive mobile fallbacks.', intro: 'Complete architectural 3D website specs ready to paste into Claude, Antigravity, or Codex.' },
  { slug: 'ecommerce', name: 'Ecommerce', seoTitle: 'Ecommerce Storefront & Product AI Prompts', heading: 'Ecommerce AI Prompts', description: 'High-converting ecommerce storefront, product showcase, and interactive offer card AI prompts.', intro: 'Merchandising-ready product pages and launch storefronts with crisp visual polish and smooth transitions.' },
  { slug: 'carousel', name: 'Carousel', seoTitle: 'Interactive Carousel & Slider AI Prompts', heading: 'Carousel & Slider AI Prompts', description: 'Smooth touch-friendly carousel, marquee, and horizontal gallery AI prompts built for modern web apps.', intro: 'Physics-tuned horizontal sliders and showcase rails with keyboard navigation and mobile swipe support.' },
];

export function slugify(text?: string | null): string {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function extractPromptId(param?: string | null): string | undefined {
  if (!param) return undefined;
  const trimmed = String(param).trim();
  if (!trimmed) return undefined;
  if (trimmed.includes('--')) {
    const parts = trimmed.split('--');
    return parts[parts.length - 1] || undefined;
  }
  return trimmed;
}

export function isExcludedPrompt(prompt: { id?: string | null; title?: string | null }): boolean {
  const id = String(prompt?.id || '').trim();
  const title = String(prompt?.title || '').toLowerCase().trim();
  if (!id || !title) return true;
  if (PERMANENTLY_EXCLUDED_IDS.has(id)) return true;
  if (PERMANENTLY_EXCLUDED_TITLES.has(title)) return true;
  return false;
}

export function getCategorySeoMeta(value?: string | null): CategorySeoMeta | undefined {
  const norm = slugify(value);
  if (!norm) return undefined;
  return CATEGORY_SEO_META.find((c) => c.slug === norm || slugify(c.name) === norm);
}

export function escapeHtml(str?: string | null): string {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function isSafeHttpUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = String(url).trim().toLowerCase();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

export interface RenderSeoOptions {
  title: string;
  description: string;
  canonical: string | null;
  robots?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string | null;
  jsonLd?: Record<string, unknown> | null;
  rootHtml?: string;
}

export function renderSeoPage(templateHtml: string, opts: RenderSeoOptions): string {
  const fullTitle = /propromptstudio/i.test(opts.title)
    ? opts.title
    : `${opts.title} | propromptstudio`;
  const robots = opts.robots || DEFAULT_ROBOTS;
  const ogType = opts.ogType || 'website';
  const ogImage = isSafeHttpUrl(opts.ogImage) ? String(opts.ogImage) : DEFAULT_IMAGE;
  const ogUrl = opts.canonical ? `${SITE_URL}${opts.canonical}` : '';

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(fullTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(opts.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtml(robots)}" />`
  );

  if (opts.canonical) {
    const canonicalTag = `<link rel="canonical" href="${escapeHtml(SITE_URL + opts.canonical)}" />`;
    if (/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i.test(html)) {
      html = html.replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, canonicalTag);
    } else {
      html = html.replace('</head>', `    ${canonicalTag}\n  </head>`);
    }
  } else {
    html = html.replace(/\s*<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '');
  }

  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(fullTitle)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(opts.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(ogImage)}" />`
  );
  if (ogUrl) {
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtml(ogUrl)}" />`
    );
  } else {
    html = html.replace(/\s*<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i, '');
  }

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(fullTitle)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(opts.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`
  );

  if (opts.jsonLd) {
    const safeJson = JSON.stringify(opts.jsonLd).replace(/</g, '\\u003c');
    html = html.replace(
      '</head>',
      `    <script id="seo-dynamic-schema" type="application/ld+json">${safeJson}</script>\n  </head>`
    );
  }

  if (opts.rootHtml) {
    html = html.replace('<div id="root"></div>', `<div id="root">${opts.rootHtml}</div>`);
  }

  return html;
}
