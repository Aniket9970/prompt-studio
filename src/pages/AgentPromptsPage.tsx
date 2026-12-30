import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Terminal } from 'lucide-react';
import { AGENT_PAGES, getAgentPageBySlug } from '../data/agentPages';
import { usePrompts } from '../context/PromptsContext';
import { PromptCard } from '../components/PromptCard';
import { SEO } from '../components/SEO';

const SITE_URL = 'https://www.propromptstudio.in';

export const AgentPromptsPage: React.FC<{ slug: string }> = ({ slug }) => {
  const config = getAgentPageBySlug(slug);
  const { prompts, isLoading, getPromptPopularity } = usePrompts();

  const orderedPrompts = useMemo(() => {
    if (!config) return [];
    const prioritySet = new Set(config.priorityCategories.map((c) => c.toLowerCase()));
    return [...prompts]
      .sort((a, b) => {
        const aMatch = prioritySet.has((a.category || '').toLowerCase()) ? 1 : 0;
        const bMatch = prioritySet.has((b.category || '').toLowerCase()) ? 1 : 0;
        if (bMatch !== aMatch) return bMatch - aMatch;
        return getPromptPopularity(b) - getPromptPopularity(a);
      })
      .slice(0, 12);
  }, [prompts, config, getPromptPopularity]);

  if (!config) {
    return (
      <main className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center px-4 py-20">
        <SEO title="Page Not Found" noIndex />
        <Link
          to="/browse"
          className="h-10 px-5 rounded-full bg-ink text-canvas text-xs font-medium inline-flex items-center justify-center"
        >
          Browse Prompts
        </Link>
      </main>
    );
  }

  const canonicalPath = `/${config.slug}`;
  const fullUrl = `${SITE_URL}${canonicalPath}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: config.heading,
        description: config.description,
        url: fullUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
          { '@type': 'ListItem', position: 2, name: 'Browse', item: `${SITE_URL}/browse` },
          { '@type': 'ListItem', position: 3, name: config.navLabel, item: fullUrl },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: config.faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  };

  const otherPages = AGENT_PAGES.filter((p) => p.slug !== config.slug);

  return (
    <main className="bg-canvas text-ink pb-24">
      <SEO
        title={config.seoTitle}
        description={config.description}
        canonical={canonicalPath}
        schema={schema}
      />

      {/* Editorial Hero Header */}
      <header className="py-12 sm:py-16 border-b border-hairline hero-studio-light">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-5"
          >
            <Link to="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <Link to="/browse" className="hover:text-ink transition-colors">
              Browse
            </Link>
            <span>/</span>
            <span className="text-ink">{config.navLabel}</span>
          </nav>

          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal mb-3">
            {config.eyebrow}
          </p>
          <h1 className="font-display font-medium text-4xl sm:text-6xl tracking-[-0.04em] leading-[0.98] text-ink max-w-[18ch] mb-4">
            {config.heading}
          </h1>
          <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl mb-7">
            {config.subheading}
          </p>

          <div className="flex flex-wrap items-center gap-3 mb-8">
            <Link
              to="/browse"
              className="h-11 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-standard"
            >
              <span>Browse Full Catalog</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/#pricing"
              className="h-11 px-6 rounded-full bg-surface border border-hairline text-ink text-sm font-medium inline-flex items-center hover:border-ink/30 transition-standard"
            >
              Start 30-Day Free Trial
            </Link>
            <Link
              to="/account?tab=mcp"
              className="h-11 px-5 rounded-full bg-surface border border-hairline text-ink text-sm font-medium inline-flex items-center gap-2 hover:border-ink/30 transition-standard"
            >
              <Terminal className="w-4 h-4 text-signal" />
              <span>Connect via MCP</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {otherPages.map((p) => (
              <Link
                key={p.slug}
                to={`/${p.slug}`}
                className="h-8 px-3.5 rounded-full bg-surface border border-hairline text-xs font-medium text-ink/80 hover:text-ink hover:border-ink/30 inline-flex items-center gap-1.5 transition-standard"
              >
                <span>{p.navLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-muted" />
              </Link>
            ))}
          </div>
        </div>
      </header>

      {/* Featured Prompts Grid */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18">
        <div className="flex items-end justify-between gap-4 mb-10">
          <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink">
            Curated builds ready to copy.
          </h2>
          <Link
            to="/browse"
            className="text-sm font-medium text-ink hover:text-signal transition-colors shrink-0"
          >
            View all →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="flex flex-col">
                <div className="aspect-video rounded-[12px] bg-surface border border-hairline animate-pulse" />
                <div className="pt-3 px-0.5 flex items-center justify-between gap-3">
                  <div className="h-4 w-3/5 rounded bg-surface animate-pulse" />
                  <div className="h-4 w-16 rounded bg-surface animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8">
            {orderedPrompts.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} />
            ))}
          </div>
        )}
      </section>

      {/* Workflow Highlights */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-hairline">
        <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink mb-8">
          {config.workflowHeading}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {config.highlights.map((item) => (
            <div
              key={item.step}
              className="rounded-[24px] bg-elevated border border-hairline p-6 card-shadow"
            >
              <span className="font-mono text-[10px] text-signal tracking-[0.14em] block mb-4">
                {item.step}
              </span>
              <h3 className="font-display font-medium text-lg text-ink mb-2">
                {item.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Visible FAQ (matches FAQPage JSON-LD) */}
      <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 py-14 border-t border-hairline">
        <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink mb-8">
          Frequently Asked Questions
        </h2>
        <div className="space-y-4">
          {config.faqs.map((faq) => (
            <article
              key={faq.q}
              className="rounded-[18px] bg-elevated border border-hairline p-6 card-shadow"
            >
              <h3 className="font-display font-medium text-base sm:text-lg text-ink mb-2">
                {faq.q}
              </h3>
              <p className="text-sm text-muted leading-relaxed">{faq.a}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
};
