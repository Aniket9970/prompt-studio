import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  Copy,
  Check,
  ArrowRight,
  ArrowUpRight,
  KeyRound,
  Globe,
  ShieldCheck,
  ChevronDown,
} from 'lucide-react';
import { SEO } from '../components/SEO';

const SITE_URL = 'https://www.propromptstudio.in';
const MCP_ENDPOINT = `${SITE_URL}/api/mcp`;

type ClientTab = 'public' | 'cursor' | 'claude-code' | 'antigravity';

const CLIENT_CONFIGS: Record<ClientTab, { label: string; hint: string; code: string }> = {
  public: {
    label: 'Public (No Key)',
    hint: 'Connect in 10 seconds with zero API key to browse catalog, previews, and the open Solaire Atlas sample.',
    code: JSON.stringify(
      {
        mcpServers: {
          propromptstudio: {
            url: MCP_ENDPOINT,
          },
        },
      },
      null,
      2
    ),
  },
  cursor: {
    label: 'Cursor',
    hint: 'Paste into ~/.cursor/mcp.json (or project .cursor/mcp.json) and reload MCP servers.',
    code: JSON.stringify(
      {
        mcpServers: {
          propromptstudio: {
            url: MCP_ENDPOINT,
            headers: {
              Authorization: 'Bearer pps_live_YOUR_API_KEY',
            },
          },
        },
      },
      null,
      2
    ),
  },
  'claude-code': {
    label: 'Claude Code',
    hint: 'Run once in your terminal to connect ProPrompt Studio to Claude Code.',
    code: `claude mcp add --transport http propromptstudio ${MCP_ENDPOINT} \\\n  --header "Authorization: Bearer pps_live_YOUR_API_KEY"`,
  },
  antigravity: {
    label: 'Antigravity',
    hint: 'Add to your Google Antigravity MCP server configuration JSON.',
    code: JSON.stringify(
      {
        mcpServers: {
          propromptstudio: {
            serverUrl: MCP_ENDPOINT,
            headers: {
              Authorization: 'Bearer pps_live_YOUR_API_KEY',
            },
          },
        },
      },
      null,
      2
    ),
  },
};

const REFERENCE_ITEMS = [
  {
    kind: 'Tool',
    name: 'search_prompts',
    access: 'Public',
    description:
      'Search and filter published 3D, WebGL, and motion prompts by keyword, category, model, popularity, or free sample status. Returns metadata and preview snippets only.',
  },
  {
    kind: 'Tool',
    name: 'list_categories',
    access: 'Public',
    description:
      'List all ProPrompt Studio categories with live prompt counts and canonical category URLs.',
  },
  {
    kind: 'Tool',
    name: 'get_prompt',
    access: 'Free Sample / Pro',
    description:
      'Fetch a single Master Prompt by UUID, slug, or title. Returns the full 6-layer template for open free samples (Solaire Atlas) and active Studio Pro, 30-day Trial, or Unlimited Lifetime API keys.',
  },
  {
    kind: 'Tool',
    name: 'list_favorites',
    access: 'API Key',
    description:
      'Read your bookmarked prompts from your ProPrompt Studio account directly inside your AI coding agent.',
  },
  {
    kind: 'Tool',
    name: 'whoami',
    access: 'Public / Key',
    description:
      'Return authentication status, active membership plan (free, pro_monthly, or lifetime), and whether paid Master Prompts are unlocked.',
  },
  {
    kind: 'Resource',
    name: 'prompts://catalog',
    access: 'Public',
    description:
      'Static JSON index of published ProPrompt Studio Master Prompts (metadata and previews only).',
  },
  {
    kind: 'Resource',
    name: 'prompt://{id}',
    access: 'Free Sample / Pro',
    description:
      'Read a single Master Prompt specification as Markdown — full template when unlocked, preview and upgrade link otherwise.',
  },
  {
    kind: 'Prompt',
    name: 'use_master_prompt',
    access: 'Free Sample / Pro',
    description:
      'Native MCP prompt template that loads a Master Prompt together with your optional project goal.',
  },
];

const EXAMPLE_PROMPTS = [
  {
    label: 'Discover',
    text: 'Search ProPrompt Studio for a 3D hero prompt and show the top 3 matches.',
  },
  {
    label: 'Inspect Free Sample',
    text: 'Fetch the Solaire Atlas free sample from ProPrompt Studio and summarize its 6 architecture layers.',
  },
  {
    label: 'Build with Pro',
    text: 'Call whoami on ProPrompt Studio, pick my favorite landing page prompt, and scaffold the hero section.',
  },
];

const MCP_FAQS = [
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

const MCP_SCHEMA = {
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
      mainEntity: MCP_FAQS.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ],
};

export const McpPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ClientTab>('public');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const copyText = useCallback(async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 2000);
    } catch {
      // Clipboard API unavailable
    }
  }, []);

  const currentConfig = CLIENT_CONFIGS[activeTab];

  return (
    <main className="bg-canvas text-ink pb-24">
      <SEO
        title="MCP Server for Cursor, Claude Code & Antigravity"
        description="Connect ProPrompt Studio directly to Cursor, Claude Code, and Google Antigravity via Remote Streamable HTTP MCP. Browse free samples or unlock full 3D & WebGL Master Prompts with Studio Pro."
        canonical="/mcp"
        schema={MCP_SCHEMA}
      />

      {/* Section 1: Editorial Hero */}
      <header className="py-12 sm:py-16 lg:py-20 border-b border-hairline hero-studio-light">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-5"
          >
            <Link to="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink">MCP Server</span>
          </nav>

          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-signal mb-3 inline-flex items-center gap-2">
            <Terminal className="w-3.5 h-3.5" />
            <span>Model Context Protocol · Streamable HTTP</span>
          </p>

          <h1 className="font-display font-medium text-4xl sm:text-6xl tracking-[-0.04em] leading-[0.98] text-ink max-w-[17ch] mb-4">
            Pull Master Prompts directly inside your{' '}
            <span className="font-editorial italic font-normal text-[1.08em] text-muted tracking-normal">
              AI agent
            </span>
            .
          </h1>

          <p className="text-sm sm:text-base text-muted leading-relaxed max-w-2xl mb-7">
            Connect{' '}
            <code className="font-mono text-xs sm:text-[13px] text-ink bg-surface border border-hairline px-1.5 py-0.5 rounded-md">
              {MCP_ENDPOINT}
            </code>{' '}
            to Cursor, Claude Code, or Google Antigravity — browse 3D, WebGL, and scroll-motion specs without copy-pasting.
          </p>

          {/* Live Copyable Endpoint Bar */}
          <div className="max-w-xl flex items-center gap-2 p-2 pl-4 rounded-2xl bg-elevated border border-hairline card-shadow mb-7">
            <code className="flex-1 min-w-0 font-mono text-xs sm:text-[13px] text-ink truncate">
              {MCP_ENDPOINT}
            </code>
            <button
              type="button"
              onClick={() => copyText('hero-endpoint', MCP_ENDPOINT)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-hairline text-xs font-medium text-ink hover:border-ink/30 transition-standard"
            >
              {copiedId === 'hero-endpoint' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy URL</span>
                </>
              )}
            </button>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/account?tab=mcp"
              className="h-11 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-standard"
            >
              <KeyRound className="w-4 h-4" />
              <span>Get Personal API Key</span>
            </Link>
            <Link
              to="/checkout?plan=pro"
              className="h-11 px-6 rounded-full bg-surface border border-hairline text-ink text-sm font-medium inline-flex items-center gap-2 hover:border-ink/30 transition-standard"
            >
              <span>Start 30-Day Free Trial</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/browse"
              className="h-11 px-4 text-sm font-medium text-muted hover:text-ink inline-flex items-center gap-1 transition-colors"
            >
              <span>Browse Catalog</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Section 2: 10-Second Client Setup + Access Breakdown */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
              Quick Setup
            </p>
            <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink">
              Connect in 10 seconds.
            </h2>
          </div>
          <p className="text-sm text-muted max-w-md leading-relaxed">
            Zero local installs. Works natively over Streamable HTTP with public discovery and optional API key authentication.
          </p>
        </div>

        <div className="rounded-[24px] border border-hairline bg-elevated p-5 sm:p-8 card-shadow space-y-6 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-full bg-surface border border-hairline w-fit max-w-full overflow-x-auto no-scrollbar">
              {(Object.keys(CLIENT_CONFIGS) as ClientTab[]).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setActiveTab(tabKey)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-standard ${
                    activeTab === tabKey
                      ? 'bg-elevated text-ink shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {CLIENT_CONFIGS[tabKey].label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => copyText(`setup-${activeTab}`, currentConfig.code)}
              className="self-start sm:self-auto shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-surface border border-hairline text-xs font-medium text-ink hover:border-ink/30 transition-standard"
            >
              {copiedId === `setup-${activeTab}` ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Config</span>
                </>
              )}
            </button>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs sm:text-sm text-muted">{currentConfig.hint}</p>
            <pre className="p-4 sm:p-5 rounded-2xl bg-surface border border-hairline overflow-x-auto text-[11px] sm:text-xs font-mono text-ink leading-relaxed">
              <code>{currentConfig.code}</code>
            </pre>
          </div>
        </div>

        {/* 2-Column Hairline Access Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-2 border border-hairline rounded-[20px] bg-elevated divide-y md:divide-y-0 md:divide-x divide-hairline overflow-hidden card-shadow">
          <div className="p-6 sm:p-8 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                <Globe className="w-3.5 h-3.5" />
                Public / Free
              </span>
              <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-surface border border-hairline text-muted">
                $0 · No Key
              </span>
            </div>
            <h3 className="font-display font-medium text-xl text-ink">
              Browse &amp; test instantly
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Search the entire catalog, inspect categories and previews, and pull the complete <strong className="text-ink font-medium">Solaire Atlas</strong> open sample prompt with zero authentication.
            </p>
          </div>

          <div className="p-6 sm:p-8 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-signal">
                <ShieldCheck className="w-3.5 h-3.5" />
                Studio Pro / Trial / Lifetime
              </span>
              <span className="font-mono text-[10px] px-2.5 py-0.5 rounded-full bg-signal/10 border border-signal/30 text-signal">
                pps_live_ Key
              </span>
            </div>
            <h3 className="font-display font-medium text-xl text-ink">
              Unlock every Master Prompt
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Send your personal API key from{' '}
              <Link to="/account?tab=mcp" className="text-ink underline underline-offset-4 hover:text-signal transition-colors">
                Account → MCP Access
              </Link>{' '}
              to unlock all full 6-layer templates via{' '}
              <code className="font-mono text-xs text-ink">get_prompt</code>,{' '}
              <code className="font-mono text-xs text-ink">prompt://&#123;id&#125;</code>,{' '}
              <code className="font-mono text-xs text-ink">use_master_prompt</code>, plus your saved{' '}
              <code className="font-mono text-xs text-ink">list_favorites</code>.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: Tools, Resources & Prompts Reference Ledger */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-18 border-t border-hairline">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-8">
          <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink">
            Tools, resources &amp; prompts
          </h2>
          <span className="font-mono text-[11px] text-muted">
            5 tools · 2 resources · 1 prompt
          </span>
        </div>

        <div className="divide-y divide-hairline border-y border-hairline mb-14">
          {REFERENCE_ITEMS.map((item) => (
            <div
              key={item.name}
              className="py-4 sm:py-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
            >
              <span className="md:col-span-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
                {item.kind}
              </span>
              <code className="md:col-span-3 font-mono text-sm font-medium text-ink">
                {item.name}
              </code>
              <span className="md:col-span-2">
                <span
                  className={`inline-block font-mono text-[10px] px-2.5 py-0.5 rounded-full border ${
                    item.access === 'Public'
                      ? 'bg-surface border-hairline text-muted'
                      : 'bg-signal/10 border-signal/25 text-signal'
                  }`}
                >
                  {item.access}
                </span>
              </span>
              <p className="md:col-span-5 text-sm text-muted leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        {/* Copyable Example Prompts Strip */}
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-4">
            Try Asking Your Agent
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {EXAMPLE_PROMPTS.map((example, idx) => (
              <div
                key={example.label}
                className="rounded-[20px] border border-hairline bg-elevated p-5 card-shadow flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-signal">
                    0{idx + 1} · {example.label}
                  </span>
                  <p className="text-sm text-ink leading-relaxed">
                    &ldquo;{example.text}&rdquo;
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => copyText(`example-${idx}`, example.text)}
                  className="self-start inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors"
                >
                  {copiedId === `example-${idx}` ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied prompt</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: FAQ Accordion */}
      <section className="max-w-[900px] mx-auto px-4 sm:px-6 lg:px-8 pt-14 border-t border-hairline">
        <h2 className="font-display font-medium text-2xl sm:text-4xl tracking-[-0.035em] text-ink mb-8">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-hairline border-y border-hairline">
          {MCP_FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left"
                >
                  <span className="font-display font-medium text-base sm:text-lg text-ink">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-muted shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-ink' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-muted leading-relaxed">
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
};
