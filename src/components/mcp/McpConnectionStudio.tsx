import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Copy,
  Check,
  ArrowUpRight,
  ArrowRight,
  KeyRound,
  ShieldCheck,
  Lock,
} from 'lucide-react';
import { useSubscription } from '../../context/SubscriptionContext';
import {
  CursorIcon,
  ClaudeCodeIcon,
  AntigravityIcon,
  ClaudeSparkleIcon,
  AgentCliIcon,
} from './McpBrandIcons';

const SITE_URL = 'https://www.propromptstudio.in';
const MCP_ENDPOINT = `${SITE_URL}/api/mcp`;
const CLAUDE_CONNECTOR_DEEP_LINK = `https://claude.ai/customize/connectors?modal=add-custom-connector&connectorName=ProPrompt%20Studio&connectorUrl=${encodeURIComponent(MCP_ENDPOINT)}`;

type ClientId = 'cursor' | 'claude-code' | 'antigravity' | 'claude' | 'agent';
type AccessMode = 'public' | 'pro';

interface ClientMeta {
  id: ClientId;
  name: string;
  sublabel: string;
  fileLabel: string;
  Icon: React.FC<{ className?: string }>;
  steps: { num: string; title: string; detail: string }[];
  testPrompts: string[];
}

const CLIENTS: ClientMeta[] = [
  {
    id: 'cursor',
    name: 'Cursor',
    sublabel: '~/.cursor/mcp.json',
    fileLabel: '~/.cursor/mcp.json',
    Icon: CursorIcon,
    steps: [
      {
        num: '01',
        title: 'Paste the config',
        detail: 'Add to your global ~/.cursor/mcp.json or project-level .cursor/mcp.json.',
      },
      {
        num: '02',
        title: 'Reload MCP servers',
        detail: 'Open Cursor Settings → MCP and confirm propromptstudio shows green.',
      },
      {
        num: '03',
        title: 'Pull prompts in chat',
        detail: 'Ask Composer or Agent to search_prompts or fetch a full Master Prompt.',
      },
    ],
    testPrompts: [
      'Search ProPrompt Studio for a 3D hero prompt and show the top 3 matches.',
      'Fetch the Solaire Atlas free sample and summarize its 6 architecture layers.',
      'Call whoami on ProPrompt Studio to check which Master Prompts are unlocked.',
    ],
  },
  {
    id: 'claude-code',
    name: 'Claude Code',
    sublabel: 'Terminal one-liner',
    fileLabel: 'zsh · claude mcp add',
    Icon: ClaudeCodeIcon,
    steps: [
      {
        num: '01',
        title: 'Run the command once',
        detail: 'Registers the remote Streamable HTTP server with zero local packages.',
      },
      {
        num: '02',
        title: 'Verify with /mcp',
        detail: 'Type /mcp inside Claude Code to inspect connected tools and resources.',
      },
      {
        num: '03',
        title: 'Scaffold directly',
        detail: 'Load a 6-layer spec and ask Claude Code to build matching React components.',
      },
    ],
    testPrompts: [
      'Run whoami on propromptstudio and list available prompt categories.',
      'Fetch Solaire Atlas from propromptstudio and scaffold it in this Vite app.',
      'List my saved favorites from propromptstudio.',
    ],
  },
  {
    id: 'antigravity',
    name: 'Google Antigravity',
    sublabel: 'serverUrl JSON',
    fileLabel: 'antigravity-mcp.json',
    Icon: AntigravityIcon,
    steps: [
      {
        num: '01',
        title: 'Add serverUrl entry',
        detail: 'Antigravity uses serverUrl for remote Streamable HTTP MCP servers.',
      },
      {
        num: '02',
        title: 'Refresh MCP tools',
        detail: 'Reload the MCP panel so search_prompts and get_prompt appear in your agent.',
      },
      {
        num: '03',
        title: 'Build in workspace',
        detail: 'Ask Antigravity to match tokens and motion specs against your existing Tailwind config.',
      },
    ],
    testPrompts: [
      'Search propromptstudio for a WebGL landing page prompt and inspect the top result.',
      'Fetch the Solaire Atlas sample and adapt it to my existing Tailwind tokens.',
      'Show my bookmarked prompts via list_favorites.',
    ],
  },
  {
    id: 'claude',
    name: 'Claude Web & Desktop',
    sublabel: 'Custom Connector',
    fileLabel: 'claude.ai/settings/connectors',
    Icon: ClaudeSparkleIcon,
    steps: [
      {
        num: '01',
        title: 'Open Connectors',
        detail: 'Visit claude.ai/settings/connectors or click 1-Click Add above.',
      },
      {
        num: '02',
        title: 'Paste the remote URL',
        detail: 'Name the connector "ProPrompt Studio" and use the URL shown in the console.',
      },
      {
        num: '03',
        title: 'Start designing',
        detail: 'Browse the full catalog and pull the open Solaire Atlas free sample immediately.',
      },
    ],
    testPrompts: [
      'Search ProPrompt Studio for a scroll-motion portfolio prompt.',
      'Fetch the Solaire Atlas free sample and explain its animation timing rules.',
      'List all ProPrompt Studio categories with live prompt counts.',
    ],
  },
  {
    id: 'agent',
    name: 'Prompt Any Agent',
    sublabel: 'Codex, Gemini CLI & others',
    fileLabel: 'Agent auto-setup prompt',
    Icon: AgentCliIcon,
    steps: [
      {
        num: '01',
        title: 'Copy the setup prompt',
        detail: 'Paste this natural-language brief into Codex, Gemini CLI, or any coding agent.',
      },
      {
        num: '02',
        title: 'Let your agent wire it up',
        detail: 'It adds the remote Streamable HTTP endpoint using your client’s config format.',
      },
      {
        num: '03',
        title: 'Auto-verify access',
        detail: 'It calls whoami and list_categories to confirm everything responds cleanly.',
      },
    ],
    testPrompts: [
      'Call whoami and list_categories on propromptstudio to confirm setup.',
      'Search propromptstudio for a 3D hero section with smooth scroll.',
      'Pull Solaire Atlas and inspect its 6 structured specification layers.',
    ],
  },
];

function getSnippet(clientId: ClientId, mode: AccessMode): string {
  const isPro = mode === 'pro';
  switch (clientId) {
    case 'cursor':
      return JSON.stringify(
        {
          mcpServers: {
            propromptstudio: isPro
              ? {
                  url: MCP_ENDPOINT,
                  headers: { Authorization: 'Bearer pps_live_YOUR_API_KEY' },
                }
              : { url: MCP_ENDPOINT },
          },
        },
        null,
        2
      );
    case 'claude-code':
      return isPro
        ? `claude mcp add --transport http propromptstudio ${MCP_ENDPOINT} \\\n  --header "Authorization: Bearer pps_live_YOUR_API_KEY"`
        : `claude mcp add --transport http propromptstudio ${MCP_ENDPOINT}`;
    case 'antigravity':
      return JSON.stringify(
        {
          mcpServers: {
            propromptstudio: isPro
              ? {
                  serverUrl: MCP_ENDPOINT,
                  headers: { Authorization: 'Bearer pps_live_YOUR_API_KEY' },
                }
              : { serverUrl: MCP_ENDPOINT },
          },
        },
        null,
        2
      );
    case 'claude':
      return `Connector Name : ProPrompt Studio\nRemote MCP URL : ${MCP_ENDPOINT}\nTransport      : Streamable HTTP\nAuth Mode      : ${
        isPro ? 'Personal API Key (pps_live_...)' : 'Public ($0 · No Key)'
      }`;
    case 'agent':
      return `Set up the ProPrompt Studio remote MCP server so I can pull 3D & WebGL Master Prompts here:\n\n1. Add a remote Streamable HTTP MCP server named "propromptstudio" with URL:\n   ${MCP_ENDPOINT}\n${
        isPro
          ? '2. Ask me for my pps_live_... API key from ' +
            SITE_URL +
            '/account?tab=mcp and send it as header:\n   Authorization: Bearer <KEY>\n'
          : '2. Connect with no auth headers to browse the catalog and pull the open Solaire Atlas free sample.\n'
      }3. Verify the connection by calling whoami and list_categories, then report back.`;
  }
}

export const McpConnectionStudio: React.FC = () => {
  const { subscription } = useSubscription();
  const [selectedClient, setSelectedClient] = useState<ClientId>('cursor');
  const [accessMode, setAccessMode] = useState<AccessMode>(
    subscription?.hasProAccess ? 'pro' : 'public'
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const client = CLIENTS.find((c) => c.id === selectedClient) || CLIENTS[0];
  const snippet = getSnippet(selectedClient, accessMode);
  const hasPro = Boolean(subscription?.hasProAccess);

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

  return (
    <section
      id="connect"
      className="py-16 sm:py-24 bg-surface/40 border-b border-hairline scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Swiss Editorial Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-10 sm:mb-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2">
              Connection Studio
            </p>
            <h2 className="font-display font-medium text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] text-ink">
              Connect in 10 seconds —{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                zero local installs
              </span>
              .
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
              Choose your AI coding client and auth mode. Every snippet updates live for either public browsing or your Studio Pro personal key.
            </p>
          </div>
        </div>

        {/* Asymmetric 12-Column Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Rail: Client Selector + Account-Aware Access Card */}
          <div className="lg:col-span-4 space-y-5">
            <div
              role="tablist"
              aria-label="Select AI client"
              className="rounded-[16px] border border-hairline bg-elevated divide-y divide-hairline overflow-hidden card-shadow"
            >
              {CLIENTS.map((item) => {
                const isActive = item.id === selectedClient;
                const IconComp = item.Icon;
                return (
                  <button
                    key={item.id}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setSelectedClient(item.id)}
                    className={`relative w-full px-4 py-3.5 text-left flex items-center gap-3.5 transition-colors ${
                      isActive
                        ? 'bg-surface text-ink'
                        : 'bg-elevated text-muted hover:text-ink hover:bg-surface/50'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute inset-y-0 left-0 w-[2.5px] bg-signal" />
                    )}
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? 'bg-elevated border-hairline text-signal'
                          : 'bg-surface border-hairline text-muted'
                      }`}
                    >
                      <IconComp className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-tight truncate">
                        {item.name}
                      </span>
                      <span className="block font-mono text-[10px] text-muted truncate mt-0.5">
                        {item.sublabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Access Mode Toggle + Live Account Status Card */}
            <div className="rounded-[16px] border border-hairline bg-elevated p-5 space-y-4 card-shadow">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                  {hasPro ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="text-emerald-600 dark:text-emerald-400">
                        {subscription.plan === 'lifetime'
                          ? 'Lifetime Active'
                          : subscription.status === 'trialing'
                          ? 'Pro Trial Active'
                          : 'Pro Active'}
                      </span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Free Preview Mode</span>
                    </>
                  )}
                </span>
                <span className="shrink-0 whitespace-nowrap font-mono text-[10px] px-2 py-0.5 rounded-full bg-surface border border-hairline text-muted">
                  {accessMode === 'pro' ? 'pps_live_ Key' : '$0 · No Key'}
                </span>
              </div>

              {/* Segmented Auth Mode Toggle */}
              <div
                role="group"
                aria-label="Snippet authentication mode"
                className="grid grid-cols-2 p-1 rounded-xl bg-surface border border-hairline"
              >
                <button
                  type="button"
                  onClick={() => setAccessMode('public')}
                  className={`h-8 rounded-lg text-[11px] font-medium transition-standard whitespace-nowrap ${
                    accessMode === 'public'
                      ? 'bg-elevated text-ink shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Public · $0 No Key
                </button>
                <button
                  type="button"
                  onClick={() => setAccessMode('pro')}
                  className={`h-8 rounded-lg text-[11px] font-medium transition-standard whitespace-nowrap ${
                    accessMode === 'pro'
                      ? 'bg-elevated text-ink shadow-sm'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  Studio Pro · Key
                </button>
              </div>

              <p className="text-xs text-muted leading-relaxed">
                {accessMode === 'public'
                  ? 'Browse the entire catalog, inspect categories and previews, and pull the open Solaire Atlas free sample with zero auth.'
                  : 'Unlocks every full 6-layer Master Prompt template plus your saved list_favorites using a SHA-256 hashed pps_live_ key.'}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/account?tab=mcp"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-ink hover:text-signal transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{hasPro ? 'Manage API Keys' : 'Get API Key'}</span>
                </Link>
                {!hasPro && (
                  <Link
                    to="/checkout?plan=pro"
                    className="inline-flex items-center gap-1 text-xs font-medium text-signal hover:opacity-80 transition-opacity"
                  >
                    <span>30-Day Free Trial</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>

          {/* Right Console: Dark Monospace Spec Console + Hairline Steps + Sample Prompts */}
          <div className="lg:col-span-8 space-y-5">
            <div className="rounded-[16px] border border-hairline bg-[#0D0D10] text-[#E4E4E7] [color-scheme:dark] overflow-hidden card-shadow">
              <div className="px-4 sm:px-5 py-3 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-[#9A9AA6] truncate">
                  {client.fileLabel}
                </span>
                <div className="flex items-center gap-2 shrink-0">
                  {client.id === 'claude' && (
                    <a
                      href={CLAUDE_CONNECTOR_DEEP_LINK}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="h-8 px-3 rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-white/12 text-xs font-medium text-[#F4F4F5] inline-flex items-center gap-1 transition-colors"
                    >
                      <span>1-Click Add</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        `snippet-${client.id}-${accessMode}`,
                        client.id === 'claude' ? MCP_ENDPOINT : snippet
                      )
                    }
                    className={`h-8 px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-standard ${
                      copiedId === `snippet-${client.id}-${accessMode}`
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#F4F4F5] text-[#09090B] hover:bg-white'
                    }`}
                  >
                    {copiedId === `snippet-${client.id}-${accessMode}` ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>{client.id === 'claude' ? 'Copy URL' : 'Copy'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="p-5 sm:p-6 overflow-x-auto">
                <pre className="font-mono text-[12px] sm:text-[13px] leading-[1.7] text-[#D4D4D8] whitespace-pre-wrap break-words">
                  <code>{snippet}</code>
                </pre>
              </div>
            </div>

            {/* 3-Column Hairline Setup Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 border border-hairline rounded-[16px] bg-elevated divide-y md:divide-y-0 md:divide-x divide-hairline overflow-hidden card-shadow">
              {client.steps.map((step) => (
                <div key={step.num} className="p-5 flex flex-col justify-between gap-3">
                  <span className="font-mono text-[11px] text-signal tabular-nums">
                    {step.num}
                  </span>
                  <div className="space-y-1">
                    <h3 className="font-display font-medium text-sm sm:text-[15px] text-ink">
                      {step.title}
                    </h3>
                    <p className="text-xs text-muted leading-relaxed">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Clickable Test Prompts */}
            <div className="space-y-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                Test in {client.name}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {client.testPrompts.map((promptText, idx) => {
                  const key = `test-${client.id}-${idx}`;
                  const isCopied = copiedId === key;
                  return (
                    <button
                      key={promptText}
                      type="button"
                      onClick={() => copyText(key, promptText)}
                      className="text-left p-3.5 rounded-xl border border-hairline bg-elevated hover:border-ink/25 transition-standard flex flex-col justify-between gap-2.5"
                    >
                      <span className="text-xs text-ink/90 leading-relaxed">
                        &ldquo;{promptText}&rdquo;
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[10px] text-muted">
                        {isCopied ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-500" />
                            <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy prompt</span>
                          </>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
