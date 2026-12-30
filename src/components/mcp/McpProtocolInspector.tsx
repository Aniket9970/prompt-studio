import React, { useState, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';

type PrimitiveKind = 'All' | 'Tool' | 'Resource' | 'Prompt';
type PayloadTab = 'request' | 'response';

interface PrimitiveSpec {
  id: string;
  kind: Exclude<PrimitiveKind, 'All'>;
  name: string;
  access: 'Public' | 'Free Sample / Pro' | 'API Key' | 'Public / Key';
  description: string;
  requestLabel: string;
  requestPayload: string;
  responsePayload: string;
}

const PRIMITIVES: PrimitiveSpec[] = [
  {
    id: 'search_prompts',
    kind: 'Tool',
    name: 'search_prompts',
    access: 'Public',
    description:
      'Search and filter published 3D, WebGL, and motion prompts by keyword, category, model, popularity, or free sample status. Returns metadata and preview snippets only.',
    requestLabel: 'tools/call · search_prompts',
    requestPayload: JSON.stringify(
      {
        name: 'search_prompts',
        arguments: {
          category: '3d',
          limit: 3,
        },
      },
      null,
      2
    ),
    responsePayload: JSON.stringify(
      {
        totalMatches: 4,
        returned: 3,
        access: { authenticated: false, plan: 'free', canAccessPaidPrompts: false },
        prompts: [
          {
            title: 'Feathers Atlas',
            category: '3d',
            model: 'WebGL',
            isFreeSample: false,
            unlocked: false,
            snippet: '6-layer specification with custom vertex shader & scroll rig...',
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'list_categories',
    kind: 'Tool',
    name: 'list_categories',
    access: 'Public',
    description:
      'List all ProPrompt Studio categories with live prompt counts and canonical category URLs.',
    requestLabel: 'tools/call · list_categories',
    requestPayload: JSON.stringify({ name: 'list_categories', arguments: {} }, null, 2),
    responsePayload: JSON.stringify(
      {
        totalCategories: 16,
        categories: [
          {
            slug: 'hero',
            name: 'Hero',
            count: 5,
            url: 'https://www.propromptstudio.in/category/hero',
          },
          {
            slug: '3d',
            name: '3D',
            count: 3,
            url: 'https://www.propromptstudio.in/category/3d',
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'get_prompt',
    kind: 'Tool',
    name: 'get_prompt',
    access: 'Free Sample / Pro',
    description:
      'Fetch a single Master Prompt by UUID, slug, or title. Returns the full 6-layer template for open free samples (Solaire Atlas) and active Studio Pro, 30-day Trial, or Unlimited Lifetime API keys.',
    requestLabel: 'tools/call · get_prompt',
    requestPayload: JSON.stringify(
      {
        name: 'get_prompt',
        arguments: {
          idOrSlug: 'Solaire Atlas',
        },
      },
      null,
      2
    ),
    responsePayload: JSON.stringify(
      {
        title: 'Solaire Atlas',
        isFreeSample: true,
        unlocked: true,
        accessReason: 'free_sample',
        promptTemplate:
          '# Solaire Atlas — Master Prompt\n## 01 Tokens & Type Scale\n## 02 Layout & Stage Bounds\n## 03 Verbatim Shaders & Scripts\n...',
      },
      null,
      2
    ),
  },
  {
    id: 'list_favorites',
    kind: 'Tool',
    name: 'list_favorites',
    access: 'API Key',
    description:
      'Read your bookmarked prompts from your ProPrompt Studio account directly inside your AI coding agent.',
    requestLabel: 'tools/call · list_favorites',
    requestPayload: JSON.stringify({ name: 'list_favorites', arguments: {} }, null, 2),
    responsePayload: JSON.stringify(
      {
        authenticated: true,
        totalFavorites: 2,
        favorites: [
          {
            title: 'Orbit Lilly Flower',
            category: 'Hero',
            unlocked: true,
            url: 'https://www.propromptstudio.in/prompt/orbit-lilly-flower',
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'whoami',
    kind: 'Tool',
    name: 'whoami',
    access: 'Public / Key',
    description:
      'Return authentication status, active membership plan (free, pro_monthly, or lifetime), and whether paid Master Prompts are unlocked.',
    requestLabel: 'tools/call · whoami',
    requestPayload: JSON.stringify({ name: 'whoami', arguments: {} }, null, 2),
    responsePayload: JSON.stringify(
      {
        authenticated: true,
        plan: 'pro_monthly',
        status: 'trialing',
        canAccessPaidPrompts: true,
        accountUrl: 'https://www.propromptstudio.in/account?tab=mcp',
        upgradeUrl: 'https://www.propromptstudio.in/checkout?plan=pro',
      },
      null,
      2
    ),
  },
  {
    id: 'catalog',
    kind: 'Resource',
    name: 'prompts://catalog',
    access: 'Public',
    description:
      'Static JSON index of published ProPrompt Studio Master Prompts (metadata and previews only).',
    requestLabel: 'resources/read · prompts://catalog',
    requestPayload: JSON.stringify({ uri: 'prompts://catalog' }, null, 2),
    responsePayload: JSON.stringify(
      {
        total: 19,
        access: { authenticated: false, plan: 'free', canAccessPaidPrompts: false },
        prompts: [
          {
            slug: 'anchor-ai-landing',
            title: 'Anchor AI Landing',
            category: 'Landing Page',
            unlocked: false,
          },
        ],
      },
      null,
      2
    ),
  },
  {
    id: 'prompt_uri',
    kind: 'Resource',
    name: 'prompt://{id}',
    access: 'Free Sample / Pro',
    description:
      'Read a single Master Prompt specification as Markdown — full template when unlocked, preview and upgrade link otherwise.',
    requestLabel: 'resources/read · prompt://{id}',
    requestPayload: JSON.stringify({ uri: 'prompt://solaire-atlas' }, null, 2),
    responsePayload:
      '# Solaire Atlas\n\n- **Access:** Unlocked (Free Sample)\n- **URL:** https://www.propromptstudio.in/prompt/solaire-atlas\n\n## Master Prompt Template\n\n### 01 Tokens & Type Scale\n...',
  },
  {
    id: 'use_master_prompt',
    kind: 'Prompt',
    name: 'use_master_prompt',
    access: 'Free Sample / Pro',
    description:
      'Native MCP prompt template that loads a Master Prompt together with your optional project goal.',
    requestLabel: 'prompts/get · use_master_prompt',
    requestPayload: JSON.stringify(
      {
        name: 'use_master_prompt',
        arguments: {
          promptIdOrSlug: 'Solaire Atlas',
          projectGoal: 'Adapt for an architectural robotics launch page',
        },
      },
      null,
      2
    ),
    responsePayload: JSON.stringify(
      {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: 'Follow this ProPrompt Studio Master Prompt ("Solaire Atlas") strictly...\n\n## Project Goal\nAdapt for an architectural robotics launch page',
            },
          },
        ],
      },
      null,
      2
    ),
  },
];

const FILTERS: { value: PrimitiveKind; label: string }[] = [
  { value: 'All', label: 'All · 8' },
  { value: 'Tool', label: 'Tools · 5' },
  { value: 'Resource', label: 'Resources · 2' },
  { value: 'Prompt', label: 'Prompts · 1' },
];

export const McpProtocolInspector: React.FC = () => {
  const [filter, setFilter] = useState<PrimitiveKind>('All');
  const [selectedId, setSelectedId] = useState<string>('get_prompt');
  const [payloadTab, setPayloadTab] = useState<PayloadTab>('request');
  const [copied, setCopied] = useState(false);

  const visibleItems =
    filter === 'All' ? PRIMITIVES : PRIMITIVES.filter((item) => item.kind === filter);

  const activeItem =
    visibleItems.find((item) => item.id === selectedId) || visibleItems[0] || PRIMITIVES[0];

  const activePayload =
    payloadTab === 'request' ? activeItem.requestPayload : activeItem.responsePayload;

  const handleFilterChange = (next: PrimitiveKind) => {
    setFilter(next);
    const nextList = next === 'All' ? PRIMITIVES : PRIMITIVES.filter((p) => p.kind === next);
    if (nextList.length && !nextList.some((p) => p.id === selectedId)) {
      setSelectedId(nextList[0].id);
    }
  };

  const handleCopyPayload = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(activePayload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }, [activePayload]);

  return (
    <section className="py-16 sm:py-24 border-b border-hairline bg-canvas">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header & Filter Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-10">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
              Protocol Reference
            </p>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Inspect every{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                endpoint
              </span>
              .
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter protocol primitives"
            className="flex items-center gap-1 p-1 rounded-full bg-surface border border-hairline w-fit max-w-full overflow-x-auto no-scrollbar"
          >
            {FILTERS.map((opt) => {
              const isActive = opt.value === filter;
              return (
                <button
                  key={opt.value}
                  role="tab"
                  type="button"
                  aria-selected={isActive}
                  onClick={() => handleFilterChange(opt.value)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-standard ${
                    isActive
                      ? 'bg-elevated text-ink shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 12-Column Master-Detail Ledger */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Interactive Hairline List */}
          <div className="lg:col-span-6 divide-y divide-hairline border-y border-hairline">
            {visibleItems.map((item) => {
              const isSelected = item.id === activeItem.id;
              const isPublic = item.access === 'Public';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`relative w-full py-4 px-3 sm:px-4 text-left flex items-start justify-between gap-4 transition-colors ${
                    isSelected
                      ? 'bg-surface/90 text-ink'
                      : 'hover:bg-surface/40 text-muted'
                  }`}
                >
                  {isSelected && (
                    <span className="absolute inset-y-0 left-0 w-[2.5px] bg-signal" />
                  )}
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                        {item.kind}
                      </span>
                      <code
                        className={`font-mono text-sm font-medium ${
                          isSelected ? 'text-ink' : 'text-ink/85'
                        }`}
                      >
                        {item.name}
                      </code>
                    </div>
                    <p className="text-xs text-muted leading-relaxed line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <span
                    className={`shrink-0 whitespace-nowrap font-mono text-[10px] px-2.5 py-0.5 rounded-full border mt-0.5 ${
                      isPublic
                        ? 'bg-surface border-hairline text-muted'
                        : 'bg-signal/10 border-signal/25 text-signal'
                    }`}
                  >
                    {item.access}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Live Payload Inspector */}
          <div className="lg:col-span-6 lg:sticky lg:top-24 rounded-[16px] border border-hairline bg-[#0D0D10] text-[#E4E4E7] [color-scheme:dark] overflow-hidden card-shadow">
            <div className="p-5 border-b border-white/10 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <code className="font-mono text-sm font-medium text-[#F4F4F5]">
                  {activeItem.name}
                </code>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#9A9AA6]">
                  {activeItem.kind} · {activeItem.access}
                </span>
              </div>
              <p className="text-xs text-[#9A9AA6] leading-relaxed">
                {activeItem.description}
              </p>
            </div>

            <div className="px-5 py-2.5 border-b border-white/10 flex items-center justify-between gap-3 bg-white/[0.02]">
              <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.05] border border-white/10">
                <button
                  type="button"
                  onClick={() => setPayloadTab('request')}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    payloadTab === 'request'
                      ? 'bg-[#F4F4F5] text-[#09090B]'
                      : 'text-[#9A9AA6] hover:text-white'
                  }`}
                >
                  Request
                </button>
                <button
                  type="button"
                  onClick={() => setPayloadTab('response')}
                  className={`px-3 py-1 rounded-md text-[11px] font-medium transition-colors ${
                    payloadTab === 'response'
                      ? 'bg-[#F4F4F5] text-[#09090B]'
                      : 'text-[#9A9AA6] hover:text-white'
                  }`}
                >
                  Sample Response
                </button>
              </div>

              <button
                type="button"
                onClick={handleCopyPayload}
                className="h-7 px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-[11px] font-medium text-[#F4F4F5] inline-flex items-center gap-1.5 transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            <div className="p-5 overflow-auto max-h-[340px]">
              <pre className="font-mono text-[12px] leading-[1.68] text-[#D4D4D8] whitespace-pre-wrap break-words">
                <code>{activePayload}</code>
              </pre>
            </div>

            <div className="px-5 py-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10px] font-mono text-[#71717A]">
              <span className="truncate">{activeItem.requestLabel}</span>
              <span className="shrink-0">Streamable HTTP</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
