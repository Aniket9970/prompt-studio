import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  Copy,
  Check,
  ArrowRight,
  ArrowUpRight,
  KeyRound,
  ChevronDown,
} from 'lucide-react';
import { SEO } from '../components/SEO';
import { useTheme } from '../context/ThemeContext';
import { McpLiveWorkbench } from '../components/mcp/McpLiveWorkbench';
import { McpConnectionStudio } from '../components/mcp/McpConnectionStudio';
import { McpProtocolInspector } from '../components/mcp/McpProtocolInspector';

const SITE_URL = 'https://www.propromptstudio.in';
const MCP_ENDPOINT = `${SITE_URL}/api/mcp`;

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

const COMPAT_CLIENTS = ['CURSOR', 'CLAUDE CODE', 'CLAUDE', 'ANTIGRAVITY', 'CODEX'];

export const McpPage: React.FC = () => {
  const { scrollToTarget } = useTheme();
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleCopyEndpoint = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(MCP_ENDPOINT);
      setCopiedEndpoint(true);
      window.setTimeout(() => setCopiedEndpoint(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }, []);

  return (
    <main className="bg-canvas text-ink">
      <SEO
        title="MCP Server for Cursor, Claude Code & Antigravity"
        description="Connect ProPrompt Studio directly to Cursor, Claude Code, and Google Antigravity via Remote Streamable HTTP MCP. Browse free samples or unlock full 3D & WebGL Master Prompts with Studio Pro."
        canonical="/mcp"
        schema={MCP_SCHEMA}
      />

      {/* Section 1: Asymmetric 12-Column Architectural Split Hero */}
      <header className="relative hero-studio-light border-b border-hairline pt-8 sm:pt-14 lg:pt-16 pb-12 sm:pb-16 overflow-x-clip">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted mb-6 lg:mb-8"
          >
            <Link to="/" className="hover:text-ink transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-ink">MCP Server</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left: Authentic ProPrompt Studio Editorial Column */}
            <div className="lg:col-span-5">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-signal mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-signal" aria-hidden="true" />
                <Terminal className="w-3.5 h-3.5" />
                <span>Model Context Protocol · Streamable HTTP</span>
              </p>

              <h1 className="font-display font-medium text-[clamp(2.2rem,4.6vw,3.9rem)] leading-[0.98] tracking-[-0.04em] text-ink mb-5 max-w-[14ch]">
                Give your AI agent our entire{' '}
                <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                  3D studio
                </span>
                .
              </h1>

              <p className="text-[15px] sm:text-base text-muted leading-[1.6] max-w-[44ch] mb-6">
                Pull 6-layer WebGL, Three.js, and scroll-motion Master Prompts straight inside Cursor, Claude Code, Claude, and Antigravity — zero copy-pasting.
              </p>

              {/* Copyable Endpoint Bar */}
              <div className="flex items-center gap-2 p-2 pl-4 rounded-2xl bg-elevated border border-hairline card-shadow mb-6 max-w-md">
                <code className="flex-1 min-w-0 font-mono text-xs text-ink truncate">
                  {MCP_ENDPOINT}
                </code>
                <button
                  type="button"
                  onClick={handleCopyEndpoint}
                  className="shrink-0 h-8 px-3 rounded-xl bg-surface border border-hairline text-xs font-medium text-ink hover:border-ink/30 inline-flex items-center gap-1.5 transition-standard"
                >
                  {copiedEndpoint ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={() => scrollToTarget('#connect', -80)}
                  className="h-11 px-6 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center gap-2 hover:opacity-90 transition-standard"
                >
                  <span>Connect Your Agent</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/account?tab=mcp"
                  className="h-11 px-5 rounded-full bg-surface border border-hairline text-ink text-sm font-medium inline-flex items-center gap-2 hover:border-ink/30 transition-standard"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>Get Personal API Key</span>
                </Link>
              </div>

              {/* Quiet Monochrome Compatibility Row */}
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 pt-5 border-t border-hairline">
                {COMPAT_CLIENTS.map((name, idx) => (
                  <React.Fragment key={name}>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-muted/80">
                      {name}
                    </span>
                    {idx < COMPAT_CLIENTS.length - 1 && (
                      <span className="text-hairline font-mono text-[10px]">·</span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Right: Live Interactive Agent-to-Canvas Workbench */}
            <div className="lg:col-span-7">
              <McpLiveWorkbench />
            </div>
          </div>
        </div>
      </header>

      {/* Section 2: 12-Column Swiss Split Connection Studio */}
      <McpConnectionStudio />

      {/* Section 3: Interactive Master-Detail Protocol Inspector */}
      <McpProtocolInspector />

      {/* Section 4: 12-Column Editorial FAQ + Bottom Access Strip */}
      <section className="py-16 sm:py-24 bg-canvas">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-4 space-y-5">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
                  FAQ
                </p>
                <h2 className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.035em] leading-[1.04] text-ink">
                  Questions,{' '}
                  <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                    answered
                  </span>
                  .
                </h2>
              </div>
              <p className="text-sm text-muted leading-relaxed max-w-[34ch]">
                Remote Streamable HTTP works out of the box with no local packages or keys required for public browsing.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/checkout?plan=pro"
                  className="h-10 px-5 rounded-full bg-ink text-canvas text-xs font-medium inline-flex items-center gap-1.5 hover:opacity-90 transition-standard"
                >
                  <span>Start 30-Day Free Trial</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/browse"
                  className="h-10 px-4 rounded-full bg-surface border border-hairline text-ink text-xs font-medium inline-flex items-center gap-1 hover:border-ink/30 transition-standard"
                >
                  <span>Browse Catalog</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-8 divide-y divide-hairline border-y border-hairline">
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
                      <p className="pb-5 text-sm text-muted leading-relaxed max-w-2xl">
                        {faq.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
