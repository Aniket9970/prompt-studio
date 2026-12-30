import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const spaShellDir = path.join(rootDir, '.vercel-seo');
const spaShellPath = path.join(spaShellDir, 'spa-shell.html');

const SITE_URL = (
  process.env.VITE_SITE_URL ||
  process.env.PROPROMPT_SITE_URL ||
  'https://www.propromptstudio.in'
).replace(/\/+$/, '');
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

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

const CATEGORY_META = [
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

const HOME_FAQ_ITEMS = [
  {
    q: 'How does the 1 month free offer work?',
    a: 'Sign in with a free account and claim your 30-day Studio Pro trial instantly — no credit card required. After 30 days, continue at $9/month via Dodo Payments, upgrade to Unlimited Lifetime, or stay on Free Access.',
  },
  {
    q: 'What is included in Unlimited Lifetime?',
    a: 'Pay $149 once via Dodo Payments for ongoing access to every current and future 3D, WebGL, and motion prompt in the library, with zero recurring monthly fees and a multi-client agency license.',
  },
  {
    q: 'Which AI builders are these prompts formatted for?',
    a: 'Each prompt is structured as a single-file specification formatted for Claude, Antigravity, and Codex.',
  },
  {
    q: 'What is inside each Master Prompt?',
    a: 'Every release follows a 6-section layout: color and typography tokens, viewport bounds, inline GLSL/JS animation engines, motion timing, hosted media references, and a completion checklist.',
  },
  {
    q: 'Can I use the generated sites for commercial client work?',
    a: 'Yes. Both Studio Pro ($9/month) and Unlimited Lifetime ($149 one-time) include a commercial license for client projects.',
  },
  {
    q: 'Can I cancel anytime once monthly billing starts?',
    a: 'Yes. No card is collected during your free month. Once subscribed at $9/month via Dodo Payments, manage or cancel anytime from your Account page.',
  },
  {
    q: 'Can I connect ProPrompt Studio directly inside Cursor, Claude Code, or Antigravity via MCP?',
    a: 'Yes. Connect our Remote Streamable HTTP MCP server at https://www.propromptstudio.in/api/mcp. Anyone can browse the catalog and pull the open Solaire Atlas sample with no key, while Studio Pro, 30-day Trial, and Unlimited Lifetime members can generate a personal API key to unlock full Master Prompts directly inside their AI agent.',
  },
];

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeHttpUrl(url) {
  if (!url) return false;
  const trimmed = String(url).trim().toLowerCase();
  return trimmed.startsWith('https://') || trimmed.startsWith('http://');
}

function isExcludedPrompt(prompt) {
  const id = String(prompt?.id || '').trim();
  const title = String(prompt?.title || '').toLowerCase().trim();
  if (!id || !title) return true;
  if (PERMANENTLY_EXCLUDED_IDS.has(id)) return true;
  if (PERMANENTLY_EXCLUDED_TITLES.has(title)) return true;
  return false;
}

function getPromptUrl(prompt) {
  const slug = slugify(prompt.title);
  return slug ? `/prompt/${slug}--${prompt.id}` : `/prompt/${prompt.id}`;
}

function getCategoryBySlugOrName(value) {
  const norm = slugify(value);
  return CATEGORY_META.find((c) => c.slug === norm || slugify(c.name) === norm);
}

function isSamplePrompt(prompt) {
  return (
    prompt.isFree === true ||
    prompt.price === 'Free' ||
    Number(prompt.price || 0) === 0
  );
}

function renderSeoPage(templateHtml, opts) {
  const fullTitle = /propromptstudio/i.test(opts.title)
    ? opts.title
    : `${opts.title} | propromptstudio`;
  const description = opts.description;
  const robots = opts.robots || DEFAULT_ROBOTS;
  const ogType = opts.ogType || 'website';
  const ogImage = isSafeHttpUrl(opts.ogImage) ? opts.ogImage : DEFAULT_IMAGE;
  const ogUrl = opts.canonical ? `${SITE_URL}${opts.canonical}` : '';

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(fullTitle)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(description)}" />`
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
    `<meta property="og:description" content="${escapeHtml(description)}" />`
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
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`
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
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${opts.rootHtml}</div>`
    );
  }

  return html;
}

function parseStaticPrompts() {
  const promptsFilePath = path.join(rootDir, 'src', 'data', 'prompts.ts');
  const fileContent = fs.readFileSync(promptsFilePath, 'utf-8');
  const marker = 'export const promptItems: PromptItem[] = ';
  const idx = fileContent.indexOf(marker);
  if (idx === -1) return [];
  let arrayStr = fileContent.slice(idx + marker.length).trim();
  if (arrayStr.endsWith(';')) arrayStr = arrayStr.slice(0, -1);
  try {
    const rows = JSON.parse(arrayStr);
    // Explicitly strip promptTemplate so it can never leak into prerendered HTML
    return (Array.isArray(rows) ? rows : []).map((r) => ({
      id: String(r.id || ''),
      title: String(r.title || ''),
      description: String(r.description || ''),
      category: String(r.category || ''),
      model: String(r.model || 'AI APP'),
      typeLabel: String(r.typeLabel || 'Interactive App'),
      price: r.price,
      isFree: r.price === 'Free' || Number(r.price || 0) === 0,
      imageUrl: r.imageUrl || null,
      creatorName: r.creator?.name || 'propromptstudio',
      creatorHandle: String(r.creator?.handle || 'propromptstudio').replace(/^@+/, ''),
      keyFeatures: Array.isArray(r.keyFeatures) ? r.keyFeatures : [],
    }));
  } catch (err) {
    console.warn('Prerender: could not parse static prompts:', err?.message || err);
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

  if (!supabaseUrl || !supabaseAnonKey) return null;

  try {
    // NEVER select prompt_template in prerender script
    const cols =
      'id,title,description,category,model,type_label,price,is_free,image_url,creator_name,creator_handle,key_features';
    const resp = await fetch(`${supabaseUrl}/rest/v1/prompts?select=${cols}`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      signal: AbortSignal.timeout(4000),
    });
    if (!resp.ok) {
      console.warn(`Prerender: Supabase returned HTTP ${resp.status}, using static prompts.`);
      return null;
    }
    const rows = await resp.json();
    if (!Array.isArray(rows)) return null;
    return rows.map((r) => ({
      id: String(r.id || ''),
      title: String(r.title || ''),
      description: String(r.description || ''),
      category: String(r.category || ''),
      model: String(r.model || 'AI APP'),
      typeLabel: String(r.type_label || 'Interactive App'),
      price: r.is_free ? 'Free' : Number(r.price || 0),
      isFree: Boolean(r.is_free) || Number(r.price || 0) === 0,
      imageUrl: r.image_url || null,
      creatorName: r.creator_name || 'propromptstudio',
      creatorHandle: String(r.creator_handle || 'propromptstudio').replace(/^@+/, ''),
      keyFeatures: Array.isArray(r.key_features) ? r.key_features : [],
    }));
  } catch (err) {
    console.warn(`Prerender: Supabase fetch failed (${err?.message || err}), using static prompts.`);
    return null;
  }
}

function writeHtml(relativePath, html) {
  const fullPath = path.join(distDir, relativePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, html, 'utf-8');
}

function shellWrap(inner) {
  return `<main class="min-h-screen bg-canvas text-ink px-6 py-12 max-w-[1100px] mx-auto">${inner}</main>`;
}

function renderPromptLinksList(prompts) {
  return `<ul>${prompts
    .map(
      (p) =>
        `<li><a href="${escapeHtml(getPromptUrl(p))}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.description)}</li>`
    )
    .join('')}</ul>`;
}

async function run() {
  const indexHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found. Run vite build first.');
  }

  const cleanTemplate = fs.readFileSync(indexHtmlPath, 'utf-8');
  fs.mkdirSync(spaShellDir, { recursive: true });
  fs.writeFileSync(spaShellPath, cleanTemplate, 'utf-8');

  const promptMap = new Map();
  for (const p of parseStaticPrompts()) {
    if (!isExcludedPrompt(p)) promptMap.set(p.id, p);
  }
  const livePrompts = await fetchLiveSupabasePrompts();
  let liveCount = 0;
  if (livePrompts) {
    for (const p of livePrompts) {
      if (!isExcludedPrompt(p)) {
        promptMap.set(p.id, p);
        liveCount += 1;
      }
    }
  }
  const prompts = Array.from(promptMap.values());

  const activeCategoryPairs = CATEGORY_META.map((meta) => ({
    meta,
    items: prompts.filter(
      (p) => getCategoryBySlugOrName(p.category)?.slug === meta.slug
    ),
  })).filter((entry) => entry.items.length > 0);

  const categoryNavHtml = `<nav aria-label="Categories">${activeCategoryPairs
    .map(
      ({ meta }) =>
        `<a href="/category/${escapeHtml(meta.slug)}">${escapeHtml(meta.name)} Prompts</a>`
    )
    .join(' · ')}</nav>`;

  let written = 0;

  // 1. Homepage (dist/index.html)
  const homeFaqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: HOME_FAQ_ITEMS.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };
  const homeHtml = renderSeoPage(cleanTemplate, {
    title: '3D Website & Motion AI Prompts | propromptstudio',
    description:
      'Single-file 3D website, WebGL, and scroll-animation AI prompts built for Claude, Antigravity, and Codex. Try free samples or start a 30-day trial.',
    canonical: '/',
    jsonLd: homeFaqSchema,
    rootHtml: shellWrap(
      `<h1>3D &amp; motion prompts that ship like a studio.</h1>
      <p>Single-file 3D, WebGL, and scroll-motion prompt specs formatted for Claude, Antigravity, and Codex.</p>
      <nav aria-label="AI Agents"><a href="/claude-website-prompts">Claude Prompts</a> · <a href="/antigravity-prompts">Antigravity Prompts</a> · <a href="/codex-prompts">Codex Prompts</a> · <a href="/3d-motion-websites">3D &amp; Motion Sites</a></nav>
      ${categoryNavHtml}
      <section><h2>Featured Master Prompts</h2>${renderPromptLinksList(prompts.slice(0, 12))}<p><a href="/browse">Browse all ${prompts.length} prompts</a></p></section>
      <section><h2>Plans &amp; Pricing</h2><p>Start with a 30-day Studio Pro free trial with no credit card required, continue at $9/month, or unlock Unlimited Lifetime for $149 one-time.</p></section>
      <section><h2>Frequently Asked Questions</h2>${HOME_FAQ_ITEMS.map((f) => `<article><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></article>`).join('')}</section>
      <footer><a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Service</a> · <a href="/refund">Refund Policy</a></footer>`
    ),
  });
  writeHtml('index.html', homeHtml);
  written += 1;

  // 2. Browse page (dist/browse.html)
  const browseSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: 'AI Website Design Prompts & 3D Templates',
        description:
          'Explore AI website design prompts and 3D website templates built for Claude, Antigravity, and Codex. Filter by category, format, and price.',
        url: `${SITE_URL}/browse`,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
        ],
      },
    ],
  };
  writeHtml(
    'browse.html',
    renderSeoPage(cleanTemplate, {
      title: 'AI Website Design Prompts & 3D Templates',
      description:
        'Explore AI website design prompts and 3D website templates built for Claude, Antigravity, and Codex. Filter by category, format, and price.',
      canonical: '/browse',
      jsonLd: browseSchema,
      rootHtml: shellWrap(
        `<nav aria-label="Breadcrumb"><a href="/">Home</a> / Browse</nav>
        <h1>AI Website Design Prompts &amp; 3D Templates</h1>
        <p>Verified single-file 3D website templates, WebGL specs, and scroll-animation prompts formatted for Claude, Antigravity, and Codex.</p>
        ${categoryNavHtml}
        <section><h2>All Prompts (${prompts.length})</h2>${renderPromptLinksList(prompts)}</section>`
      ),
    })
  );
  written += 1;

  // 2b. Dedicated agent & motion landing pages
  const AGENT_PAGES = [
    {
      slug: 'claude-website-prompts',
      navLabel: 'Claude Prompts',
      seoTitle: 'Claude Design & Website Prompts for 3D & Motion',
      description: 'Curated Claude website design prompts and Claude Code frontend specs for 3D WebGL, scroll animations, and production landing pages.',
      heading: 'Claude Website & Design Prompts',
      subheading: 'Single-file engineering specs written specifically for Claude and Claude Code — combining typography tokens, shader lighting, scroll motion, and verification checks.',
      workflowHeading: 'How to build websites with Claude prompts',
      highlights: [
        { step: '01', title: 'Structured for long-context precision', body: 'Each Master Prompt separates palette variables, layout bounds, animation engines, and responsive rules so Claude avoids generic boilerplate.' },
        { step: '02', title: 'Built for Claude Code & Artifacts', body: 'Paste into a fresh Claude Code session to scaffold multi-component React/Vite apps or preview single-file HTML builds directly in Claude.' },
        { step: '03', title: 'Acceptance checklists included', body: 'Every spec ends with concrete motion, viewport, and contrast checks so Claude can self-verify its own rendered output before handing off.' },
      ],
      faqs: [
        { q: 'Do these website prompts work with Claude Code and Claude desktop?', a: 'Yes. Every prompt is formatted as a clean Markdown specification you can paste into Claude Code, Claude desktop, or Claude web chats to generate working 3D and motion pages.' },
        { q: 'What makes a Claude design prompt different from a generic UI prompt?', a: 'Instead of vague style adjectives, each spec defines exact hex tokens, fluid clamp() type scales, GPU-friendly transform rules, and explicit mobile breakpoints so Claude ships studio-grade layout and motion on the first pass.' },
        { q: 'Can I test a Claude website prompt before paying?', a: 'Yes. You can inspect interactive previews, copy the open sample prompt immediately, or claim a 30-day Studio Pro free trial with no credit card required.' },
      ],
      priorityCategories: ['Landing Page', 'Hero', 'Creative'],
    },
    {
      slug: 'antigravity-prompts',
      navLabel: 'Antigravity Prompts',
      seoTitle: 'Google Antigravity Prompts for 3D & Motion Websites',
      description: 'Production-ready Google Antigravity website prompts for 3D WebGL scenes, scroll animations, and responsive editorial interfaces.',
      heading: 'Antigravity Website & 3D Prompts',
      subheading: 'Structured single-file frontend blueprints engineered for Google Antigravity agent sessions — giving your workspace exact tokens, shader specs, and visual QA goals.',
      workflowHeading: 'How to ship faster in Antigravity',
      highlights: [
        { step: '01', title: 'One prompt, complete build brief', body: 'Hand Antigravity a complete architecture spec covering design tokens, component hierarchy, animation timing, and hosted asset references in a single turn.' },
        { step: '02', title: 'Agent-verifiable acceptance rules', body: 'Specs include mobile, tablet, and desktop framing targets plus reduced-motion rules so Antigravity can run browser checks and fix visual drift automatically.' },
        { step: '03', title: 'Easy brand remixing', body: 'Use the built-in remix bar to swap palettes, brand names, and copy before pasting into a fresh Antigravity project.' },
      ],
      faqs: [
        { q: 'Are these prompts tested for Google Antigravity workflows?', a: 'Yes. Each specification is structured cleanly for autonomous multi-step coding agents like Google Antigravity, with clear section order, dependencies, and acceptance checks.' },
        { q: 'Can Antigravity adapt these 3D prompts to an existing React repo?', a: 'Yes. Paste the Master Prompt into your workspace session and ask Antigravity to match your existing Tailwind tokens and route structure.' },
        { q: 'Do Antigravity prompts include responsive mobile layouts?', a: 'Yes. Every spec covers desktop, tablet, and mobile framing rules along with reduced-motion accessibility fallbacks.' },
      ],
      priorityCategories: ['3d', 'Hero', 'Portfolio'],
    },
    {
      slug: 'codex-prompts',
      navLabel: 'Codex Prompts',
      seoTitle: 'OpenAI Codex Prompts for 3D & Frontend Websites',
      description: 'Deterministic OpenAI Codex website prompts for interactive 3D WebGL, animated landing pages, and clean React/TypeScript UI engineering.',
      heading: 'Codex Website & Frontend Prompts',
      subheading: 'Explicit, unambiguous frontend specifications tuned for OpenAI Codex — minimizing guesswork with deterministic layout ratios, animation loops, and asset contracts.',
      workflowHeading: 'How to run website builds in Codex',
      highlights: [
        { step: '01', title: 'Deterministic engineering constraints', body: 'Codex performs best when colors, spacing, easing curves, and shader math are specified explicitly rather than described casually.' },
        { step: '02', title: 'Zero-confusion DOM & state rules', body: 'Each prompt spells out scroll phases, pointer behavior, fallback behavior, and cleanup rules so Codex outputs clean, bug-free TypeScript and CSS.' },
        { step: '03', title: 'Commercial client licensing', body: 'Use the generated React, Vite, or single-file HTML output across unlimited personal and client repositories with Studio Pro or Lifetime access.' },
      ],
      faqs: [
        { q: 'Why use dedicated OpenAI Codex prompts for frontend design?', a: 'Codex executes explicit technical specs reliably. Providing exact typography scales, contrast ratios, motion math, and acceptance checks produces far more cohesive websites than one-line prompts.' },
        { q: 'What stacks do these Codex website prompts output?', a: 'Most specs target clean single-file HTML/CSS/JS or modern React + TypeScript + Tailwind CSS setups with lightweight animation engines like GSAP, Lenis, or Three.js.' },
        { q: 'Do you include a free sample to test with Codex?', a: 'Yes. Open our free sample prompt with no sign-up required, or claim the 30-day Studio Pro trial to unlock the full library.' },
      ],
      priorityCategories: ['Landing Page', '3d', 'Creative'],
    },
    {
      slug: '3d-motion-websites',
      navLabel: '3D & Motion Sites',
      seoTitle: '3D Animation & Scroll Motion Website Prompts',
      description: 'Interactive 3D animation website samples, scroll-linked WebGL specs, and motion site prompts built for Claude, Antigravity, and Codex.',
      heading: '3D Animation & Motion Website Prompts',
      subheading: 'Explore live 3D website samples and scroll-choreographed motion blueprints — ready to paste into Claude, Antigravity, or Codex and ship in minutes.',
      workflowHeading: 'What powers every 3D & motion prompt',
      highlights: [
        { step: '01', title: 'True 16:9 video & responsive previews', body: 'Inspect desktop, tablet, and mobile motion before copying the spec so you know exactly how the scroll rhythm and lighting behave.' },
        { step: '02', title: 'GPU-friendly animation architecture', body: 'Prompts specify transform/opacity compositing, single requestAnimationFrame loops, and prefers-reduced-motion guards for smooth 60fps playback.' },
        { step: '03', title: 'Three.js, GLSL & scroll-linked rigs', body: 'From spatial 3D galleries to scroll-scrubbed product showcases, each spec documents camera bounds, materials, and graceful mobile fallbacks.' },
      ],
      faqs: [
        { q: 'Can I preview 3D animation website samples before unlocking?', a: 'Yes. Every listing includes a 16:9 interactive preview stage so you can inspect the motion, composition, and responsive framing before choosing a build.' },
        { q: 'Will these 3D motion websites stay smooth on mobile?', a: 'Every prompt defines explicit responsive breakpoints, mobile-safe touch behavior, and reduced-motion fallbacks to keep load and interaction fast across phones and laptops.' },
        { q: 'Which AI agents work best with these motion website prompts?', a: 'They are engineered specifically for Claude (including Claude Code), Google Antigravity, and OpenAI Codex.' },
      ],
      priorityCategories: ['3d', 'Hero', 'Portfolio'],
    },
  ];

  for (const page of AGENT_PAGES) {
    const pagePath = `/${page.slug}`;
    const fullUrl = `${SITE_URL}${pagePath}`;
    const prioritySet = new Set(page.priorityCategories.map((c) => c.toLowerCase()));
    const ordered = [...prompts]
      .sort((a, b) => {
        const am = prioritySet.has((a.category || '').toLowerCase()) ? 1 : 0;
        const bm = prioritySet.has((b.category || '').toLowerCase()) ? 1 : 0;
        return bm - am;
      })
      .slice(0, 12);
    const otherNav = AGENT_PAGES.filter((o) => o.slug !== page.slug)
      .map((o) => `<a href="/${escapeHtml(o.slug)}">${escapeHtml(o.navLabel)}</a>`)
      .join(' · ');

    const pageSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: page.heading,
          description: page.description,
          url: fullUrl,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
            { '@type': 'ListItem', position: 3, name: page.navLabel, item: fullUrl },
          ],
        },
        {
          '@type': 'FAQPage',
          mainEntity: page.faqs.map((f) => ({
            '@type': 'Question',
            name: f.q,
            acceptedAnswer: { '@type': 'Answer', text: f.a },
          })),
        },
      ],
    };

    writeHtml(
      `${page.slug}.html`,
      renderSeoPage(cleanTemplate, {
        title: page.seoTitle,
        description: page.description,
        canonical: pagePath,
        jsonLd: pageSchema,
        rootHtml: shellWrap(
          `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/browse">Browse</a> / ${escapeHtml(page.navLabel)}</nav>
          <h1>${escapeHtml(page.heading)}</h1>
          <p>${escapeHtml(page.subheading)}</p>
          <nav aria-label="Related guides">${otherNav}</nav>
          <section><h2>Curated Builds</h2>${renderPromptLinksList(ordered)}</section>
          <section><h2>${escapeHtml(page.workflowHeading)}</h2>${page.highlights.map((h) => `<article><h3>${escapeHtml(h.title)}</h3><p>${escapeHtml(h.body)}</p></article>`).join('')}</section>
          <section><h2>Frequently Asked Questions</h2>${page.faqs.map((f) => `<article><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></article>`).join('')}</section>`
        ),
      })
    );
    written += 1;
  }

  // 3. Category landing pages (dist/category/<slug>.html)
  for (const { meta, items } of activeCategoryPairs) {
    const catPath = `/category/${meta.slug}`;
    const catSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: meta.heading,
          description: meta.description,
          url: `${SITE_URL}${catPath}`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
            { '@type': 'ListItem', position: 3, name: meta.name, item: `${SITE_URL}${catPath}` },
          ],
        },
      ],
    };
    writeHtml(
      `category/${meta.slug}.html`,
      renderSeoPage(cleanTemplate, {
        title: meta.seoTitle,
        description: meta.description,
        canonical: catPath,
        jsonLd: catSchema,
        rootHtml: shellWrap(
          `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/browse">Browse</a> / ${escapeHtml(meta.name)}</nav>
          <h1>${escapeHtml(meta.heading)}</h1>
          <p>${escapeHtml(meta.intro)}</p>
          ${categoryNavHtml}
          <section><h2>${escapeHtml(meta.name)} Prompts (${items.length})</h2>${renderPromptLinksList(items)}</section>`
        ),
      })
    );
    written += 1;
  }

  // 4. Individual prompt detail pages (dist/prompt/<slug>--<id>.html) — NEVER emit promptTemplate!
  for (const p of prompts) {
    const promptUrl = getPromptUrl(p);
    const fullUrl = `${SITE_URL}${promptUrl}`;
    const catMeta = getCategoryBySlugOrName(p.category);
    const sample = isSamplePrompt(p);
    const features =
      p.keyFeatures.length > 0
        ? p.keyFeatures
        : [
            { title: 'Single-File Architecture', subtitle: 'Exact tokens, layout, and JS engine bundled cleanly for direct AI generation.' },
            { title: 'GPU-Friendly Motion', subtitle: 'Structured CSS and JS transforms designed for smooth animation.' },
            { title: 'Responsive Framing', subtitle: 'Desktop, tablet, and mobile layout rules included in the spec.' },
          ];
    const related = prompts.filter((r) => r.id !== p.id).slice(0, 6);

    const breadcrumbItems = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
    ];
    if (catMeta) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: p.category,
        item: `${SITE_URL}/category/${catMeta.slug}`,
      });
    }
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: breadcrumbItems.length + 1,
      name: p.title,
      item: fullUrl,
    });

    const offer = sample
      ? {
          '@type': 'Offer',
          price: '0.00',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: fullUrl,
        }
      : {
          '@type': 'Offer',
          price: '9.00',
          priceCurrency: 'USD',
          availability: 'https://schema.org/InStock',
          url: fullUrl,
          description:
            'Included with Studio Pro ($9/month after 30-day free trial) or Unlimited Lifetime ($149 one-time).',
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            price: '9.00',
            priceCurrency: 'USD',
            billingDuration: 1,
            unitCode: 'MON',
          },
        };

    const promptSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          '@id': `${fullUrl}#product`,
          name: p.title,
          description: p.description,
          category: p.category,
          image: isSafeHttpUrl(p.imageUrl) ? p.imageUrl : DEFAULT_IMAGE,
          offers: offer,
          brand: { '@type': 'Brand', name: p.creatorName || 'propromptstudio' },
        },
        { '@type': 'BreadcrumbList', itemListElement: breadcrumbItems },
      ],
    };

    const relativeOut = `${promptUrl.replace(/^\//, '')}.html`;
    writeHtml(
      relativeOut,
      renderSeoPage(cleanTemplate, {
        title: `${p.title} — Master Prompt`,
        description: `${p.description} Formatted for AI builders by @${p.creatorHandle}.`,
        canonical: promptUrl,
        ogType: 'product',
        ogImage: p.imageUrl,
        jsonLd: promptSchema,
        rootHtml: shellWrap(
          `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/browse">Browse</a>${
            catMeta ? ` / <a href="/category/${escapeHtml(catMeta.slug)}">${escapeHtml(p.category)}</a>` : ''
          } / ${escapeHtml(p.title)}</nav>
          <article>
            <h1>${escapeHtml(p.title)}</h1>
            <p>${escapeHtml(p.description)}</p>
            <p>Category: ${escapeHtml(p.category)} · Format: ${escapeHtml(p.typeLabel)} · Engine: ${escapeHtml(p.model)} · Creator: @${escapeHtml(p.creatorHandle)}</p>
            <section>
              <h2>Architecture &amp; Features</h2>
              <ul>${features
                .map(
                  (f) =>
                    `<li><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.subtitle)}</li>`
                )
                .join('')}</ul>
            </section>
            <section>
              <h2>Use Cases &amp; AI Builder Compatibility</h2>
              <p>Structured single-file Master Prompt formatted for Claude, Antigravity, and Codex. Ideal for production product launches, interactive client prototypes, and reusable motion design systems.</p>
            </section>
            <section>
              <h2>Related Studio Builds</h2>
              ${renderPromptLinksList(related)}
            </section>
          </article>`
        ),
      })
    );
    written += 1;
  }

  // 4b. Dedicated /mcp landing & documentation page
  const mcpFaqs = [
    {
      q: 'Can I try the ProPrompt Studio MCP server for free without an API key?',
      a: 'Yes. Connect https://www.propromptstudio.in/api/mcp with no headers or API key to search the full catalog, inspect category counts and previews, and pull the complete open Solaire Atlas Master Prompt sample.',
    },
    {
      q: 'Which plans unlock full paid Master Prompts inside MCP?',
      a: 'Studio Pro ($9/month), active 30-day free trial accounts (no credit card required), and Unlimited Lifetime ($149 one-time) accounts unlock every full Master Prompt template via a personal pps_live_... API key.',
    },
    {
      q: 'Which AI coding clients support this MCP server?',
      a: 'Any MCP client supporting Remote Streamable HTTP works — including Cursor, Claude Code, Google Antigravity, and VS Code Copilot. No local npm package or server process is required.',
    },
    {
      q: 'How are personal MCP API keys secured?',
      a: 'Keys are generated from your Clerk-authenticated Account page, shown only once at creation, stored as SHA-256 hashes in Supabase, capped at 5 active keys per account, and revocable instantly at any time.',
    },
  ];
  const mcpSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'SoftwareApplication',
        name: 'ProPrompt Studio MCP Server',
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Cross-platform',
        url: `${SITE_URL}/mcp`,
        description:
          'Remote Streamable HTTP MCP server for Cursor, Claude Code, and Google Antigravity providing structured 3D, WebGL, and motion Master Prompts.',
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'MCP Server', item: `${SITE_URL}/mcp` },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: mcpFaqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };
  writeHtml(
    'mcp.html',
    renderSeoPage(cleanTemplate, {
      title: 'MCP Server for Cursor, Claude Code & Antigravity',
      description:
        'Connect ProPrompt Studio directly to Cursor, Claude Code, and Google Antigravity via Remote Streamable HTTP MCP. Browse free samples or unlock full 3D & WebGL Master Prompts with Studio Pro.',
      canonical: '/mcp',
      jsonLd: mcpSchema,
      rootHtml: shellWrap(
        `<nav aria-label="Breadcrumb"><a href="/">Home</a> / MCP Server</nav>
        <h1>Pull Master Prompts directly inside your AI agent.</h1>
        <p>Connect ${escapeHtml(SITE_URL)}/api/mcp to Cursor, Claude Code, or Google Antigravity via Remote Streamable HTTP MCP — browse 3D, WebGL, and scroll-motion specs without copy-pasting.</p>
        <section>
          <h2>Tools, Resources &amp; Prompts</h2>
          <ul>
            <li><strong>search_prompts</strong> (Public): Search and filter prompts by keyword, category, model, popularity, or free sample status.</li>
            <li><strong>list_categories</strong> (Public): List all prompt categories with live counts.</li>
            <li><strong>get_prompt</strong> (Free Sample / Pro): Fetch full 6-layer Master Prompts for Solaire Atlas or Studio Pro, 30-day Trial, and Unlimited Lifetime API keys.</li>
            <li><strong>list_favorites</strong> (API Key): Read bookmarked prompts from your account.</li>
            <li><strong>whoami</strong> (Public / Key): Inspect authentication and unlock status.</li>
            <li><strong>prompts://catalog</strong> &amp; <strong>prompt://{id}</strong> (Resources) and <strong>use_master_prompt</strong> (MCP Prompt).</li>
          </ul>
        </section>
        <section>
          <h2>Frequently Asked Questions</h2>
          ${mcpFaqs
            .map((f) => `<article><h3>${escapeHtml(f.q)}</h3><p>${escapeHtml(f.a)}</p></article>`)
            .join('')}
        </section>
        <p><a href="/account?tab=mcp">Get Personal API Key</a> · <a href="/checkout?plan=pro">Start 30-Day Free Trial</a> · <a href="/browse">Browse Catalog</a></p>`
      ),
    })
  );
  written += 1;

  // 5. Legal pages
  const legalPages = [
    {
      file: 'privacy.html',
      canonical: '/privacy',
      title: 'Privacy Policy',
      description: 'How propromptstudio collects, uses, and protects your account, usage, and payment information.',
      body: 'propromptstudio (www.propromptstudio.in) uses Clerk for authentication, Dodo Payments as Merchant of Record for billing and taxes, Supabase for database storage, Cloudflare R2 for media hosting, and Vercel for web hosting. We never sell, rent, or trade your personal information. Email contact@propromptstudio.in for privacy or data deletion requests.',
    },
    {
      file: 'terms.html',
      canonical: '/terms',
      title: 'Terms of Service',
      description: 'Terms of Service and commercial license terms for using propromptstudio Master Prompts and subscriptions.',
      body: 'Studio Pro Monthly includes a 30-day free trial with no credit card required, then $9/month via Dodo Payments. Unlimited Lifetime is a one-time $149 payment for ongoing access. Active members receive a commercial license for websites and code generated for personal and client projects. Redistribution or resale of the Master Prompts themselves is prohibited.',
    },
    {
      file: 'refund.html',
      canonical: '/refund',
      title: 'Refund & Cancellation Policy',
      description: 'Cancellation and refund policy for propromptstudio Studio Pro Monthly subscriptions and Unlimited Lifetime purchases.',
      body: 'You can try our open sample Master Prompt and claim a 30-day Studio Pro free trial with no card required. Monthly subscriptions can be canceled anytime from your Account page. Duplicate charges, accidental renewals within 48 hours without usage, or billing access issues can be refunded by emailing contact@propromptstudio.in within 7 days.',
    },
  ];
  for (const page of legalPages) {
    writeHtml(
      page.file,
      renderSeoPage(cleanTemplate, {
        title: page.title,
        description: page.description,
        canonical: page.canonical,
        rootHtml: shellWrap(
          `<nav aria-label="Breadcrumb"><a href="/">Home</a> / ${escapeHtml(page.title)}</nav>
          <h1>${escapeHtml(page.title)}</h1>
          <p>${escapeHtml(page.body)}</p>
          <p>Contact: <a href="mailto:contact@propromptstudio.in">contact@propromptstudio.in</a></p>`
        ),
      })
    );
    written += 1;
  }

  // 6. Custom 404.html (noindex, NO canonical)
  writeHtml(
    '404.html',
    renderSeoPage(cleanTemplate, {
      title: 'Page Not Found',
      description: "The page you're looking for doesn't exist or may have moved.",
      canonical: null,
      robots: 'noindex, nofollow',
      rootHtml: shellWrap(
        `<p>Error 404</p>
        <h1>Page not found.</h1>
        <p>The page you're looking for doesn't exist or may have moved.</p>
        <p><a href="/browse">Browse Prompts</a> · <a href="/">Back Home</a></p>`
      ),
    })
  );
  written += 1;

  console.log(
    `Prerendered ${written} HTML pages (${prompts.length} prompts, ${activeCategoryPairs.length} categories; live Supabase merged: ${liveCount}). SPA shell saved to .vercel-seo/spa-shell.html.`
  );
}

run().catch((err) => {
  console.error('Prerender failed:', err);
  process.exitCode = 1;
});
