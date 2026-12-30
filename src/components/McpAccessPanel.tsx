import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Terminal,
  KeyRound,
  Copy,
  Check,
  Trash2,
  Plus,
  ShieldCheck,
  Lock,
  AlertTriangle,
  X,
  User,
} from 'lucide-react';
import { useAuth, useClerk } from '@clerk/react';
import { useSubscription } from '../context/SubscriptionContext';

interface McpKeyRow {
  id: string;
  name: string;
  key_prefix: string;
  created_at: string;
  last_used_at: string | null;
  request_count: number;
}

type ClientTab = 'cursor' | 'claude-code' | 'antigravity' | 'public';

const EXPOSED_PRIMITIVES = [
  { name: 'search_prompts', desc: 'Search catalog by keyword, category, model, or popularity.' },
  { name: 'list_categories', desc: 'List categories with live prompt counts.' },
  { name: 'get_prompt', desc: 'Pull full Master Prompt (free sample or Pro/Trial/Lifetime).' },
  { name: 'list_favorites', desc: 'Read your bookmarked prompts from ProPrompt Studio.' },
  { name: 'whoami', desc: 'Check connected MCP plan and unlock status.' },
  { name: 'use_master_prompt', desc: 'Load a Master Prompt natively with a project goal.' },
];

export const McpAccessPanel: React.FC = () => {
  const { isSignedIn, getToken } = useAuth();
  const { openSignIn } = useClerk();
  const { subscription } = useSubscription();

  const [keys, setKeys] = useState<McpKeyRow[]>([]);
  const [maxKeys, setMaxKeys] = useState(5);
  const [loadingKeys, setLoadingKeys] = useState(false);
  const [creating, setCreating] = useState(false);
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const [newKeyName, setNewKeyName] = useState('');
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [devFallbackNotice, setDevFallbackNotice] = useState(false);
  const [clientTab, setClientTab] = useState<ClientTab>('cursor');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const mcpUrl = useMemo(() => {
    if (typeof window === 'undefined') return 'https://www.propromptstudio.in/api/mcp';
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return 'https://www.propromptstudio.in/api/mcp';
    }
    return `${window.location.origin}/api/mcp`;
  }, []);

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

  const fetchKeys = useCallback(async () => {
    if (!isSignedIn) {
      setKeys([]);
      setDevFallbackNotice(false);
      return;
    }

    setLoadingKeys(true);
    setErrorMsg(null);
    setDevFallbackNotice(false);
    try {
      const token = await getToken();
      const resp = await fetch('/api/mcp-keys', {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setDevFallbackNotice(true);
        setKeys([]);
        return;
      }

      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data?.error || 'Could not load MCP API keys.');
        return;
      }
      setKeys(Array.isArray(data.keys) ? data.keys : []);
      if (typeof data.maxKeys === 'number') setMaxKeys(data.maxKeys);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to reach /api/mcp-keys right now.');
    } finally {
      setLoadingKeys(false);
    }
  }, [isSignedIn, getToken]);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  const handleCreateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSignedIn || creating) return;
    setCreating(true);
    setErrorMsg(null);
    try {
      const token = await getToken();
      const resp = await fetch('/api/mcp-keys', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: newKeyName.trim() || 'Cursor / Claude / Antigravity',
        }),
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setDevFallbackNotice(true);
        return;
      }

      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data?.error || 'Failed to generate API key.');
        return;
      }

      if (data.rawKey) {
        setRevealedKey(data.rawKey);
      }
      if (data.key) {
        setKeys((prev) => [data.key, ...prev]);
      } else {
        await fetchKeys();
      }
      setNewKeyName('');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to generate API key.');
    } finally {
      setCreating(false);
    }
  };

  const handleRevokeKey = async (id: string) => {
    if (revokingId) return;
    setRevokingId(id);
    setErrorMsg(null);
    try {
      const token = await getToken();
      const resp = await fetch(`/api/mcp-keys?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        setDevFallbackNotice(true);
        return;
      }

      const data = await resp.json();
      if (!resp.ok) {
        setErrorMsg(data?.error || 'Failed to revoke API key.');
        return;
      }
      setKeys((prev) => prev.filter((k) => k.id !== id));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to revoke API key.');
    } finally {
      setRevokingId(null);
    }
  };

  const keyPlaceholder = revealedKey || 'pps_live_YOUR_API_KEY';

  const configSnippets: Record<ClientTab, { label: string; hint: string; code: string }> = {
    cursor: {
      label: 'Cursor',
      hint: 'Add to ~/.cursor/mcp.json (or project .cursor/mcp.json).',
      code: JSON.stringify(
        {
          mcpServers: {
            propromptstudio: {
              url: mcpUrl,
              headers: {
                Authorization: `Bearer ${keyPlaceholder}`,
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
      hint: 'Run this once in your terminal to connect ProPrompt Studio.',
      code: `claude mcp add --transport http propromptstudio ${mcpUrl} \\\n  --header "Authorization: Bearer ${keyPlaceholder}"`,
    },
    antigravity: {
      label: 'Antigravity',
      hint: 'Add to your Antigravity MCP server configuration JSON.',
      code: JSON.stringify(
        {
          mcpServers: {
            propromptstudio: {
              serverUrl: mcpUrl,
              headers: {
                Authorization: `Bearer ${keyPlaceholder}`,
              },
            },
          },
        },
        null,
        2
      ),
    },
    public: {
      label: 'Public (No Key)',
      hint: 'Browse catalog, paid previews, and the free Solaire Atlas sample with zero setup.',
      code: JSON.stringify(
        {
          mcpServers: {
            propromptstudio: {
              url: mcpUrl,
            },
          },
        },
        null,
        2
      ),
    },
  };

  const activeSnippet = configSnippets[clientTab];

  const formatDate = (iso: string | null) => {
    if (!iso) return 'Never';
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display font-medium text-2xl text-ink">MCP Access</h2>
        <p className="text-xs sm:text-sm text-muted mt-1">
          Connect ProPrompt Studio directly to Cursor, Claude Code, and Google Antigravity using our Remote Streamable HTTP MCP server.
        </p>
      </div>

      {/* Card 1: Endpoint & Access Status */}
      <div className="bg-elevated border border-hairline rounded-[28px] p-6 sm:p-8 card-shadow space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-surface border border-hairline flex items-center justify-center text-signal">
              <Terminal className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-medium text-base text-ink">
                Remote MCP Endpoint
              </h3>
              <p className="text-xs text-muted">Streamable HTTP · Stateless · \$0 extra cost</p>
            </div>
          </div>

          {subscription.hasProAccess ? (
            <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 font-mono text-[10px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              {subscription.plan === 'lifetime'
                ? 'Lifetime Unlocked'
                : subscription.status === 'trialing'
                ? 'Pro Trial Unlocked'
                : 'Pro Unlocked'}
            </span>
          ) : (
            <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-surface text-muted border border-hairline font-mono text-[10px] uppercase tracking-[0.12em] inline-flex items-center gap-1.5">
              <Lock className="w-3 h-3" />
              Free Preview Mode
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 p-2 pl-4 rounded-2xl bg-surface border border-hairline">
          <code className="flex-1 min-w-0 font-mono text-xs text-ink truncate">
            {mcpUrl}
          </code>
          <button
            type="button"
            onClick={() => copyText('endpoint', mcpUrl)}
            className="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-elevated border border-hairline text-xs font-medium text-ink hover:border-ink/30 transition-standard"
          >
            {copiedId === 'endpoint' ? (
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

        {subscription.hasProAccess ? (
          <p className="text-xs text-muted leading-relaxed">
            Your API keys unlock <strong className="text-ink font-medium">every full Master Prompt template</strong> across{' '}
            <code className="font-mono text-[11px] text-ink">get_prompt</code>,{' '}
            <code className="font-mono text-[11px] text-ink">prompt://&#123;id&#125;</code>, and{' '}
            <code className="font-mono text-[11px] text-ink">use_master_prompt</code>.
          </p>
        ) : (
          <div className="rounded-2xl border border-signal/25 bg-signal/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-ink/85 leading-relaxed">
              Without an active Pro plan, MCP returns catalog search, paid previews, and the open{' '}
              <strong className="text-ink font-medium">Solaire Atlas</strong> free sample. Claim your 30-day free trial or upgrade to pull all full Master Prompts inside your agent.
            </p>
            <Link
              to="/checkout?plan=pro"
              className="shrink-0 self-start sm:self-auto px-4 py-2 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
            >
              Claim 1 Month Free
            </Link>
          </div>
        )}
      </div>

      {/* Card 2: Personal API Keys */}
      <div className="bg-elevated border border-hairline rounded-[28px] p-6 sm:p-8 card-shadow space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-surface border border-hairline flex items-center justify-center text-ink">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-display font-medium text-base text-ink">
                Personal API Keys
              </h3>
              <p className="text-xs text-muted">
                SHA-256 hashed at rest · Revoke anytime ({keys.length}/{maxKeys} active)
              </p>
            </div>
          </div>
        </div>

        {!isSignedIn ? (
          <div className="rounded-2xl border border-hairline bg-surface p-6 text-center space-y-3">
            <p className="text-xs sm:text-sm text-muted max-w-md mx-auto">
              Sign in to generate a personal API key to read your saved favorites and unlock full Pro / Trial / Lifetime Master Prompts via MCP.
            </p>
            <button
              type="button"
              onClick={() => openSignIn()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
            >
              <User className="w-3.5 h-3.5" />
              <span>Sign In to Create Key</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {devFallbackNotice && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-700 dark:text-amber-300 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  API key management runs on the deployed Vercel backend (or <code className="font-mono">vercel dev</code>). You can still copy the MCP endpoint and client configs below.
                </span>
              </div>
            )}

            {errorMsg && (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-600 dark:text-rose-400">
                {errorMsg}
              </div>
            )}

            {revealedKey && (
              <div className="rounded-2xl border border-emerald-500/35 bg-emerald-500/10 p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-emerald-700 dark:text-emerald-300 mb-0.5">
                      New API Key Created — Copy Now
                    </p>
                    <p className="text-xs text-ink/80">
                      This key is shown once and pre-filled into the config snippets below.
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-label="Dismiss revealed key"
                    onClick={() => setRevealedKey(null)}
                    className="p-1 rounded-lg text-muted hover:text-ink transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 p-2 pl-3 rounded-xl bg-elevated border border-emerald-500/30">
                  <code className="flex-1 min-w-0 font-mono text-xs text-ink break-all">
                    {revealedKey}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyText('revealed', revealedKey)}
                    className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-ink text-canvas text-xs font-medium hover:opacity-90 transition-standard"
                  >
                    {copiedId === 'revealed' ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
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
              </div>
            )}

            <form
              onSubmit={handleCreateKey}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <input
                type="text"
                maxLength={60}
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                placeholder="Key label (e.g. Cursor MacBook)"
                className="flex-1 min-w-0 h-10 px-4 rounded-xl bg-surface border border-hairline text-xs sm:text-sm text-ink placeholder:text-muted/70 focus:outline-none focus:border-signal transition-colors"
              />
              <button
                type="submit"
                disabled={creating || keys.length >= maxKeys}
                className="h-10 px-5 rounded-xl bg-ink text-canvas text-xs font-medium inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-standard disabled:opacity-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{creating ? 'Generating...' : 'Generate API Key'}</span>
              </button>
            </form>

            {loadingKeys ? (
              <div className="h-16 rounded-2xl bg-surface border border-hairline animate-pulse" />
            ) : keys.length === 0 ? (
              <div className="rounded-2xl border border-hairline bg-surface px-4 py-6 text-center text-xs text-muted">
                No active API keys yet. Generate one above to connect Cursor, Claude Code, or Antigravity.
              </div>
            ) : (
              <div className="divide-y divide-hairline rounded-2xl border border-hairline bg-surface overflow-hidden">
                {keys.map((k) => (
                  <div
                    key={k.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-xs sm:text-sm text-ink truncate">
                          {k.name}
                        </span>
                        <code className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-elevated border border-hairline text-muted">
                          {k.key_prefix}...
                        </code>
                      </div>
                      <p className="text-[11px] text-muted tabular-nums">
                        Created {formatDate(k.created_at)} · Last used {formatDate(k.last_used_at)} ·{' '}
                        {k.request_count || 0} calls
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={revokingId === k.id}
                      onClick={() => handleRevokeKey(k.id)}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-rose-500/25 bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/15 text-xs font-medium transition-standard disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{revokingId === k.id ? 'Revoking...' : 'Revoke'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Card 3: Connect Your AI Client */}
      <div className="bg-elevated border border-hairline rounded-[28px] p-6 sm:p-8 card-shadow space-y-5">
        <div>
          <h3 className="font-display font-medium text-base text-ink">
            Connect Your AI Client
          </h3>
          <p className="text-xs text-muted mt-1">
            Pick your client and paste the snippet below.
          </p>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-full bg-surface border border-hairline w-fit max-w-full overflow-x-auto no-scrollbar">
          {(Object.keys(configSnippets) as ClientTab[]).map((tabKey) => (
            <button
              key={tabKey}
              type="button"
              onClick={() => setClientTab(tabKey)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-standard ${
                clientTab === tabKey
                  ? 'bg-elevated text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {configSnippets[tabKey].label}
            </button>
          ))}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted">{activeSnippet.hint}</p>
            <button
              type="button"
              onClick={() => copyText(`snippet-${clientTab}`, activeSnippet.code)}
              className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface border border-hairline text-xs font-medium text-ink hover:border-ink/30 transition-standard"
            >
              {copiedId === `snippet-${clientTab}` ? (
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

          <pre className="p-4 rounded-2xl bg-surface border border-hairline overflow-x-auto text-[11px] sm:text-xs font-mono text-ink leading-relaxed">
            <code>{activeSnippet.code}</code>
          </pre>
        </div>

        <div className="pt-4 border-t border-hairline">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted mb-3">
            Available Tools &amp; Prompts
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {EXPOSED_PRIMITIVES.map((item) => (
              <div
                key={item.name}
                className="rounded-xl bg-surface border border-hairline px-3.5 py-2.5"
              >
                <code className="font-mono text-[11px] text-signal block mb-0.5">
                  {item.name}
                </code>
                <p className="text-[11px] text-muted leading-snug">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
