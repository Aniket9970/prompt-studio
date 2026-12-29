import fs from 'fs';
import path from 'path';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  DEFAULT_IMAGE,
  SITE_URL,
  escapeHtml,
  extractPromptId,
  getCategorySeoMeta,
  isExcludedPrompt,
  isSafeHttpUrl,
  renderSeoPage,
  slugify,
} from './_lib/seoHtml.js';

let cachedShell: string | null = null;

function loadSpaShell(): string {
  if (cachedShell) return cachedShell;
  const candidates = [
    path.resolve(process.cwd(), '.vercel-seo/spa-shell.html'),
    path.resolve(process.cwd(), 'dist/index.html'),
    path.resolve(process.cwd(), 'index.html'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      cachedShell = fs.readFileSync(candidate, 'utf-8');
      return cachedShell;
    }
  }
  return '<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><title>propromptstudio</title><meta name="description" content="Curated 3D, WebGL & Motion AI Prompts" /><meta name="robots" content="index, follow" /></head><body><div id="root"></div></body></html>';
}

function getSupabaseCredentials(): { url: string; key: string } | null {
  const url = (
    process.env.SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.VITE_SUPABASE_URL ||
    ''
  )
    .trim()
    .replace(/\/+$/, '');
  const key = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  if (!url || !key) return null;
  return { url, key };
}

function shellWrap(inner: string): string {
  return `<main class="min-h-screen bg-canvas text-ink px-6 py-12 max-w-[1100px] mx-auto">${inner}</main>`;
}

function sendNotFound(res: VercelResponse, shell: string, title = 'Page Not Found') {
  const html = renderSeoPage(shell, {
    title,
    description: "The page you're looking for doesn't exist or may have moved.",
    canonical: null,
    robots: 'noindex, nofollow',
    rootHtml: shellWrap(
      `<p>Error 404</p>
      <h1>Page not found.</h1>
      <p>The page you're looking for doesn't exist or may have moved.</p>
      <p><a href="/browse">Browse Prompts</a> · <a href="/">Back Home</a></p>`
    ),
  });
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return res.status(404).send(html);
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const shell = loadSpaShell();
  const route = String(req.query.route || 'notfound').trim().toLowerCase();

  // Private/auth routes: HTTP 200, noindex, no homepage canonical
  if (route === 'private') {
    const html = renderSeoPage(shell, {
      title: 'propromptstudio',
      description: 'Account, checkout, and creator studio portal for propromptstudio.',
      canonical: null,
      robots: 'noindex, nofollow',
    });
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).send(html);
  }

  // Dynamic category fallback (for categories with newly added Supabase prompts)
  if (route === 'category') {
    const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : String(req.query.slug || '');
    const catMeta = getCategorySeoMeta(rawSlug);
    if (!catMeta) {
      return sendNotFound(res, shell, 'Category Not Found');
    }

    const creds = getSupabaseCredentials();
    let items: Array<{ id: string; title: string; description: string }> = [];
    if (creds) {
      try {
        const resp = await fetch(
          `${creds.url}/rest/v1/prompts?select=id,title,description,category`,
          {
            headers: {
              apikey: creds.key,
              Authorization: `Bearer ${creds.key}`,
            },
            signal: AbortSignal.timeout(4000),
          }
        );
        if (resp.ok) {
          const rows = (await resp.json()) as Array<Record<string, any>>;
          if (Array.isArray(rows)) {
            items = rows
              .filter(
                (r) =>
                  !isExcludedPrompt({ id: r.id, title: r.title }) &&
                  getCategorySeoMeta(r.category)?.slug === catMeta.slug
              )
              .map((r) => ({
                id: String(r.id),
                title: String(r.title),
                description: String(r.description || ''),
              }));
          }
        }
      } catch {
        // Fall through with empty items -> 404 below
      }
    }

    if (items.length === 0) {
      return sendNotFound(res, shell, 'Category Not Found');
    }

    const catPath = `/category/${catMeta.slug}`;
    const catSchema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'CollectionPage',
          name: catMeta.heading,
          description: catMeta.description,
          url: `${SITE_URL}${catPath}`,
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
            { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
            { '@type': 'ListItem', position: 3, name: catMeta.name, item: `${SITE_URL}${catPath}` },
          ],
        },
      ],
    };

    const listHtml = `<ul>${items
      .map((p) => {
        const slug = slugify(p.title);
        const href = slug ? `/prompt/${slug}--${p.id}` : `/prompt/${p.id}`;
        return `<li><a href="${escapeHtml(href)}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.description)}</li>`;
      })
      .join('')}</ul>`;

    const html = renderSeoPage(shell, {
      title: catMeta.seoTitle,
      description: catMeta.description,
      canonical: catPath,
      jsonLd: catSchema,
      rootHtml: shellWrap(
        `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/browse">Browse</a> / ${escapeHtml(catMeta.name)}</nav>
        <h1>${escapeHtml(catMeta.heading)}</h1>
        <p>${escapeHtml(catMeta.intro)}</p>
        <section><h2>${escapeHtml(catMeta.name)} Prompts (${items.length})</h2>${listHtml}</section>`
      ),
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // Dynamic prompt detail fallback (newly published Supabase prompts, slug redirects, real 404s)
  if (route === 'prompt') {
    const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : String(req.query.slug || '');
    const promptId = extractPromptId(rawSlug);
    if (!promptId || !UUID_REGEX.test(promptId)) {
      return sendNotFound(res, shell, 'Prompt Not Found');
    }

    const creds = getSupabaseCredentials();
    if (!creds) {
      return sendNotFound(res, shell, 'Prompt Not Found');
    }

    let row: Record<string, any> | null = null;
    try {
      // NEVER select prompt_template in public HTML renderer
      const cols =
        'id,title,description,category,model,type_label,price,is_free,image_url,creator_name,creator_handle,key_features';
      const resp = await fetch(
        `${creds.url}/rest/v1/prompts?id=eq.${encodeURIComponent(promptId)}&select=${cols}&limit=1`,
        {
          headers: {
            apikey: creds.key,
            Authorization: `Bearer ${creds.key}`,
          },
          signal: AbortSignal.timeout(4000),
        }
      );
      if (resp.ok) {
        const rows = (await resp.json()) as Array<Record<string, any>>;
        if (Array.isArray(rows) && rows.length > 0) {
          row = rows[0];
        }
      }
    } catch {
      return sendNotFound(res, shell, 'Prompt Not Found');
    }

    if (!row || isExcludedPrompt({ id: row.id, title: row.title })) {
      return sendNotFound(res, shell, 'Prompt Not Found');
    }

    const canonicalSlug = slugify(row.title);
    const canonicalPath = canonicalSlug
      ? `/prompt/${canonicalSlug}--${row.id}`
      : `/prompt/${row.id}`;
    const incomingPath = `/prompt/${rawSlug}`;

    if (incomingPath !== canonicalPath) {
      res.setHeader('Location', `${SITE_URL}${canonicalPath}`);
      res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
      return res.status(301).end();
    }

    const title = String(row.title);
    const description = String(row.description || '');
    const category = String(row.category || '');
    const model = String(row.model || 'AI APP');
    const typeLabel = String(row.type_label || 'Interactive App');
    const creatorName = String(row.creator_name || 'propromptstudio');
    const creatorHandle = String(row.creator_handle || 'propromptstudio').replace(/^@+/, '');
    const imageUrl = row.image_url ? String(row.image_url) : null;
    const isSample = Boolean(row.is_free) || Number(row.price || 0) === 0;
    const fullUrl = `${SITE_URL}${canonicalPath}`;
    const catMeta = getCategorySeoMeta(category);

    const keyFeatures: Array<{ title: string; subtitle: string }> =
      Array.isArray(row.key_features) && row.key_features.length > 0
        ? row.key_features.map((f: any) => ({
            title: String(f?.title || ''),
            subtitle: String(f?.subtitle || ''),
          }))
        : [
            { title: 'Single-File Architecture', subtitle: 'Exact tokens, layout, and JS engine bundled cleanly for direct AI generation.' },
            { title: 'GPU-Friendly Motion', subtitle: 'Structured CSS and JS transforms designed for smooth animation.' },
            { title: 'Responsive Framing', subtitle: 'Desktop, tablet, and mobile layout rules included in the spec.' },
          ];

    const breadcrumbItems: Array<Record<string, unknown>> = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
    ];
    if (catMeta) {
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 3,
        name: category,
        item: `${SITE_URL}/category/${catMeta.slug}`,
      });
    }
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: breadcrumbItems.length + 1,
      name: title,
      item: fullUrl,
    });

    const offer = isSample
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

    const jsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Product',
          '@id': `${fullUrl}#product`,
          name: title,
          description,
          category,
          image: isSafeHttpUrl(imageUrl) ? imageUrl : DEFAULT_IMAGE,
          offers: offer,
          brand: { '@type': 'Brand', name: creatorName },
        },
        { '@type': 'BreadcrumbList', itemListElement: breadcrumbItems },
      ],
    };

    const html = renderSeoPage(shell, {
      title: `${title} — Master Prompt`,
      description: `${description} Formatted for AI builders by @${creatorHandle}.`,
      canonical: canonicalPath,
      ogType: 'product',
      ogImage: imageUrl,
      jsonLd,
      rootHtml: shellWrap(
        `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/browse">Browse</a>${
          catMeta ? ` / <a href="/category/${escapeHtml(catMeta.slug)}">${escapeHtml(category)}</a>` : ''
        } / ${escapeHtml(title)}</nav>
        <article>
          <h1>${escapeHtml(title)}</h1>
          <p>${escapeHtml(description)}</p>
          <p>Category: ${escapeHtml(category)} · Format: ${escapeHtml(typeLabel)} · Engine: ${escapeHtml(model)} · Creator: @${escapeHtml(creatorHandle)}</p>
          <section>
            <h2>Architecture &amp; Features</h2>
            <ul>${keyFeatures
              .map(
                (f) =>
                  `<li><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.subtitle)}</li>`
              )
              .join('')}</ul>
          </section>
          <section>
            <h2>Use Cases &amp; AI Builder Compatibility</h2>
            <p>Structured single-file Master Prompt formatted for Claude, Antigravity, and Codex.</p>
          </section>
        </article>`
      ),
    });

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).send(html);
  }

  // Default fallback: true HTTP 404
  return sendNotFound(res, shell, 'Page Not Found');
}
