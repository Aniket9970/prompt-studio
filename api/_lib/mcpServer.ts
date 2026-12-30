import type { SupabaseClient } from '@supabase/supabase-js';
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  SITE_URL,
  CATEGORY_SEO_META,
  slugify,
  extractPromptId,
  isExcludedPrompt,
  getCategorySeoMeta,
  isSafeHttpUrl,
} from './seoHtml.js';
import { isOpenSamplePrompt, type McpCallerContext } from './mcpAuth.js';

/**
 * Explicit public catalog projection — strictly omits `prompt_template` so paid
 * Master Prompts can never leak from search, favorites, or catalog resources.
 */
const PUBLIC_PROMPT_COLUMNS =
  'id, title, description, model, category, price, is_free, image_url, preview_video, rating, reviews_count, uses, likes, prompt_snippet, type_label, creator_name, creator_handle, is_popular, key_features, created_at';

const DETAIL_PROMPT_COLUMNS = `${PUBLIC_PROMPT_COLUMNS}, prompt_template`;

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function parseNumericUses(value: unknown): number {
  const digits = String(value ?? '').replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

function buildPromptUrl(row: { id: string; title: string }): string {
  const slug = slugify(row.title);
  return slug ? `${SITE_URL}/prompt/${slug}--${row.id}` : `${SITE_URL}/prompt/${row.id}`;
}

function buildPromptSlug(row: { id: string; title: string }): string {
  const slug = slugify(row.title);
  return slug ? `${slug}--${row.id}` : row.id;
}

function buildLockedMessage(caller: McpCallerContext): string {
  if (!caller.authenticated) {
    return (
      `This is a Studio Pro Master Prompt. Connect a ProPrompt Studio API key from a ` +
      `Studio Pro, active 30-day Trial, or Unlimited Lifetime account to unlock full prompt templates ` +
      `in MCP. Get your key at ${SITE_URL}/account?tab=mcp (or inspect the open free sample "Solaire Atlas").`
    );
  }
  return (
    `Your account status is "${caller.status}" (${caller.plan}), which does not include full access to ` +
    `paid Master Prompts via MCP. Claim your 30-day free trial or upgrade to Studio Pro / Unlimited Lifetime ` +
    `at ${SITE_URL}/checkout?plan=pro.`
  );
}

function formatPromptSummary(row: Record<string, any>, caller: McpCallerContext) {
  const isFreeSample = isOpenSamplePrompt(row);
  const unlocked = Boolean(caller.hasProAccess || isFreeSample);
  const previewImageUrl = isSafeHttpUrl(row.image_url) ? String(row.image_url) : null;
  const previewVideoUrl = isSafeHttpUrl(row.preview_video) ? String(row.preview_video) : null;

  return {
    id: String(row.id),
    slug: buildPromptSlug({ id: String(row.id), title: String(row.title || '') }),
    title: String(row.title || ''),
    description: String(row.description || ''),
    category: String(row.category || ''),
    model: String(row.model || ''),
    typeLabel: row.type_label ? String(row.type_label) : null,
    rating: Number(row.rating ?? 5),
    reviewsCount: Number(row.reviews_count ?? 0),
    uses: parseNumericUses(row.uses),
    likes: Number(row.likes ?? 0),
    isPopular: Boolean(row.is_popular),
    isFreeSample,
    unlocked,
    snippet: row.prompt_snippet ? String(row.prompt_snippet) : '',
    keyFeatures: Array.isArray(row.key_features) ? row.key_features : [],
    previewImageUrl,
    previewVideoUrl,
    url: buildPromptUrl({ id: String(row.id), title: String(row.title || '') }),
  };
}

async function findPromptByIdOrSlug(
  supabaseAdmin: SupabaseClient,
  rawIdOrSlug: string
): Promise<Record<string, any> | null> {
  const input = rawIdOrSlug.trim();
  if (!input) return null;

  const extractedId = extractPromptId(input);
  if (extractedId && UUID_REGEX.test(extractedId)) {
    const { data } = await supabaseAdmin
      .from('prompts')
      .select(DETAIL_PROMPT_COLUMNS)
      .eq('id', extractedId)
      .maybeSingle();
    if (data && !isExcludedPrompt(data)) return data;
  }

  // Exact case-insensitive title match
  const { data: byTitle } = await supabaseAdmin
    .from('prompts')
    .select(DETAIL_PROMPT_COLUMNS)
    .ilike('title', input)
    .limit(1)
    .maybeSingle();
  if (byTitle && !isExcludedPrompt(byTitle)) return byTitle;

  // Fallback: slugified title match across catalog
  const targetSlug = slugify(input);
  if (!targetSlug) return null;

  const { data: allRows } = await supabaseAdmin
    .from('prompts')
    .select(PUBLIC_PROMPT_COLUMNS);
  const match = (allRows || []).find(
    (row: any) => !isExcludedPrompt(row) && slugify(row.title) === targetSlug
  );
  if (!match?.id) return null;

  const { data: fullRow } = await supabaseAdmin
    .from('prompts')
    .select(DETAIL_PROMPT_COLUMNS)
    .eq('id', match.id)
    .maybeSingle();
  return fullRow && !isExcludedPrompt(fullRow) ? fullRow : null;
}

function buildMarkdownResource(row: Record<string, any>, caller: McpCallerContext): string {
  const summary = formatPromptSummary(row, caller);
  const lines: string[] = [
    `# ${summary.title}`,
    '',
    `- **ID:** ${summary.id}`,
    `- **Category:** ${summary.category}`,
    `- **Model:** ${summary.model}`,
    `- **Access:** ${
      summary.unlocked
        ? summary.isFreeSample
          ? 'Unlocked (Free Sample)'
          : `Unlocked (${caller.plan})`
        : 'Locked (Preview Only)'
    }`,
    `- **URL:** ${summary.url}`,
    '',
    summary.description,
    '',
  ];

  if (summary.unlocked && row.prompt_template) {
    lines.push('## Master Prompt Template', '', String(row.prompt_template));
  } else {
    lines.push(
      '## Preview Snippet',
      '',
      summary.snippet || '_Preview unavailable._',
      '',
      '---',
      '',
      buildLockedMessage(caller)
    );
  }

  return lines.join('\n');
}

function jsonTextResult(payload: unknown, isError = false) {
  return {
    content: [{ type: 'text' as const, text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

export function createProPromptMcpServer(
  supabaseAdmin: SupabaseClient,
  caller: McpCallerContext
): McpServer {
  const server = new McpServer({
    name: 'propromptstudio',
    version: '1.0.0',
  });

  // ---------------------------------------------------------------------------
  // Tool 1: whoami
  // ---------------------------------------------------------------------------
  server.registerTool(
    'whoami',
    {
      title: 'Check MCP Account & Plan',
      description:
        'Returns your ProPrompt Studio authentication status, active plan (free, pro_monthly, or lifetime), and whether paid Master Prompt templates are unlocked.',
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      return jsonTextResult({
        authenticated: caller.authenticated,
        plan: caller.plan,
        status: caller.status,
        canAccessPaidPrompts: caller.hasProAccess,
        trialEndsAt: caller.trialEndsAt,
        currentPeriodEnd: caller.currentPeriodEnd,
        accountUrl: `${SITE_URL}/account?tab=mcp`,
        upgradeUrl: `${SITE_URL}/checkout?plan=pro`,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // Tool 2: list_categories
  // ---------------------------------------------------------------------------
  server.registerTool(
    'list_categories',
    {
      title: 'List Prompt Categories',
      description:
        'Lists ProPrompt Studio prompt categories with live prompt counts and category page URLs.',
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      const { data: rows, error } = await supabaseAdmin
        .from('prompts')
        .select('id, title, category');

      if (error) {
        return jsonTextResult({ error: error.message }, true);
      }

      const counts = new Map<string, number>();
      for (const row of rows || []) {
        if (isExcludedPrompt(row)) continue;
        const meta = getCategorySeoMeta(row.category);
        const key = meta ? meta.slug : slugify(row.category) || 'uncategorized';
        counts.set(key, (counts.get(key) || 0) + 1);
      }

      const knownSlugs = new Set<string>();
      const categories = CATEGORY_SEO_META.map((meta) => {
        knownSlugs.add(meta.slug);
        return {
          slug: meta.slug,
          name: meta.name,
          count: counts.get(meta.slug) || 0,
          description: meta.description,
          url: `${SITE_URL}/category/${meta.slug}`,
        };
      });

      for (const [slug, count] of counts.entries()) {
        if (!knownSlugs.has(slug) && count > 0) {
          categories.push({
            slug,
            name: slug
              .split('-')
              .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
              .join(' '),
            count,
            description: `${slug} AI website prompts on ProPrompt Studio.`,
            url: `${SITE_URL}/category/${slug}`,
          });
        }
      }

      return jsonTextResult({
        totalCategories: categories.length,
        categories,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // Tool 3: search_prompts (NEVER selects or returns prompt_template)
  // ---------------------------------------------------------------------------
  server.registerTool(
    'search_prompts',
    {
      title: 'Search Master Prompts',
      description:
        'Searches and filters the ProPrompt Studio prompt catalog by keyword, category, model, popularity, or free sample status. Returns metadata and preview snippets only — call get_prompt to retrieve a full unlocked Master Prompt template.',
      inputSchema: {
        query: z.string().max(120).optional().describe('Keyword to match in title, description, category, or model.'),
        category: z.string().max(60).optional().describe('Category name or slug (e.g. "3d", "hero", "landing-page").'),
        model: z.string().max(60).optional().describe('Model or format filter (e.g. "Claude", "WebGL", "AI APP").'),
        popularOnly: z.boolean().optional().describe('When true, only return featured popular prompts.'),
        freeSampleOnly: z.boolean().optional().describe('When true, only return open free sample prompts.'),
        limit: z.number().int().min(1).max(30).default(12).describe('Maximum results to return (1-30).'),
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async ({ query, category, model, popularOnly, freeSampleOnly, limit }) => {
      const { data: rows, error } = await supabaseAdmin
        .from('prompts')
        .select(PUBLIC_PROMPT_COLUMNS);

      if (error) {
        return jsonTextResult({ error: error.message }, true);
      }

      const qNorm = (query || '').trim().toLowerCase();
      const catSlug = category ? slugify(category) : '';
      const modelNorm = (model || '').trim().toLowerCase();

      const filtered = (rows || [])
        .filter((row: any) => !isExcludedPrompt(row))
        .filter((row: any) => {
          if (popularOnly && !row.is_popular) return false;
          if (freeSampleOnly && !isOpenSamplePrompt(row)) return false;
          if (catSlug && catSlug !== 'all') {
            if (catSlug === 'popular') {
              if (!row.is_popular) return false;
            } else {
              const rowCatSlug = slugify(row.category);
              const meta = getCategorySeoMeta(row.category);
              if (rowCatSlug !== catSlug && meta?.slug !== catSlug) return false;
            }
          }
          if (modelNorm && !String(row.model || '').toLowerCase().includes(modelNorm)) {
            return false;
          }
          if (qNorm) {
            const haystack = [
              row.title,
              row.description,
              row.category,
              row.model,
              row.type_label,
              row.prompt_snippet,
            ]
              .map((v) => String(v || '').toLowerCase())
              .join(' ');
            if (!haystack.includes(qNorm)) return false;
          }
          return true;
        })
        .sort((a: any, b: any) => {
          const popDiff = Number(Boolean(b.is_popular)) - Number(Boolean(a.is_popular));
          if (popDiff !== 0) return popDiff;
          const usesDiff = parseNumericUses(b.uses) - parseNumericUses(a.uses);
          if (usesDiff !== 0) return usesDiff;
          const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
          const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
          return dateB - dateA;
        });

      const sliced = filtered.slice(0, limit).map((row: any) => formatPromptSummary(row, caller));

      return jsonTextResult({
        totalMatches: filtered.length,
        returned: sliced.length,
        access: {
          authenticated: caller.authenticated,
          plan: caller.plan,
          canAccessPaidPrompts: caller.hasProAccess,
        },
        prompts: sliced,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // Tool 4: get_prompt (strict paid-template gate)
  // ---------------------------------------------------------------------------
  server.registerTool(
    'get_prompt',
    {
      title: 'Get Master Prompt',
      description:
        'Fetches a single ProPrompt Studio Master Prompt by UUID, slug (e.g. "solaire-atlas--<uuid>"), or exact title. Returns the full prompt_template for open free samples and for Studio Pro, active 30-day Trial, or Unlimited Lifetime API keys; otherwise returns metadata, preview snippet, and upgrade link.',
      inputSchema: {
        idOrSlug: z
          .string()
          .trim()
          .min(1)
          .max(200)
          .describe('Prompt UUID, slugified ID (slug--uuid), or exact title.'),
      },
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async ({ idOrSlug }) => {
      const row = await findPromptByIdOrSlug(supabaseAdmin, idOrSlug);
      if (!row) {
        return jsonTextResult(
          {
            error: `Prompt "${idOrSlug}" was not found. Call search_prompts to browse available prompts.`,
          },
          true
        );
      }

      const summary = formatPromptSummary(row, caller);
      const isSample = isOpenSamplePrompt(row);
      const canUnlock = Boolean(caller.hasProAccess || isSample);

      if (canUnlock) {
        try {
          await supabaseAdmin.rpc('increment_prompt_uses', { prompt_id: row.id });
        } catch {
          // Non-fatal usage increment
        }

        return jsonTextResult({
          ...summary,
          unlocked: true,
          accessReason: isSample ? 'free_sample' : caller.plan,
          promptTemplate: String(row.prompt_template || ''),
        });
      }

      return jsonTextResult({
        ...summary,
        unlocked: false,
        message: buildLockedMessage(caller),
        accountUrl: `${SITE_URL}/account?tab=mcp`,
        upgradeUrl: `${SITE_URL}/checkout?plan=pro`,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // Tool 5: list_favorites (NEVER selects or returns prompt_template)
  // ---------------------------------------------------------------------------
  server.registerTool(
    'list_favorites',
    {
      title: 'List Saved Favorites',
      description:
        'Lists the authenticated user’s favorited prompts from ProPrompt Studio (metadata and preview snippets only). Requires a personal API key.',
      annotations: {
        readOnlyHint: true,
        openWorldHint: false,
      },
    },
    async () => {
      if (!caller.authenticated || !caller.userId || caller.userId === 'publisher-cli') {
        return jsonTextResult({
          authenticated: false,
          favorites: [],
          message: `Connect a personal ProPrompt Studio API key to read your saved favorites. Generate one at ${SITE_URL}/account?tab=mcp`,
          accountUrl: `${SITE_URL}/account?tab=mcp`,
        });
      }

      const { data: favRows, error: favErr } = await supabaseAdmin
        .from('favorites')
        .select('prompt_id, created_at')
        .eq('user_id', caller.userId)
        .order('created_at', { ascending: false });

      if (favErr) {
        return jsonTextResult({ error: favErr.message }, true);
      }

      const promptIds = (favRows || [])
        .map((r: any) => String(r.prompt_id || '').trim())
        .filter(Boolean);

      if (promptIds.length === 0) {
        return jsonTextResult({
          authenticated: true,
          totalFavorites: 0,
          favorites: [],
        });
      }

      const { data: promptRows, error: promptErr } = await supabaseAdmin
        .from('prompts')
        .select(PUBLIC_PROMPT_COLUMNS)
        .in('id', promptIds);

      if (promptErr) {
        return jsonTextResult({ error: promptErr.message }, true);
      }

      const byId = new Map<string, Record<string, any>>();
      for (const row of promptRows || []) {
        if (!isExcludedPrompt(row)) {
          byId.set(String(row.id), row);
        }
      }

      const favorites = promptIds
        .map((id) => byId.get(id))
        .filter((row): row is Record<string, any> => Boolean(row))
        .map((row) => formatPromptSummary(row, caller));

      return jsonTextResult({
        authenticated: true,
        totalFavorites: favorites.length,
        favorites,
      });
    }
  );

  // ---------------------------------------------------------------------------
  // Resource 1: prompts://catalog (static public index, no prompt_template)
  // ---------------------------------------------------------------------------
  server.registerResource(
    'catalog',
    'prompts://catalog',
    {
      title: 'ProPrompt Studio Catalog',
      description: 'JSON index of all published ProPrompt Studio Master Prompts (metadata and previews only).',
      mimeType: 'application/json',
    },
    async (uri) => {
      const { data: rows, error } = await supabaseAdmin
        .from('prompts')
        .select(PUBLIC_PROMPT_COLUMNS);

      if (error) {
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: 'application/json',
              text: JSON.stringify({ error: error.message }),
            },
          ],
        };
      }

      const prompts = (rows || [])
        .filter((row: any) => !isExcludedPrompt(row))
        .map((row: any) => formatPromptSummary(row, caller));

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'application/json',
            text: JSON.stringify(
              {
                total: prompts.length,
                access: {
                  authenticated: caller.authenticated,
                  plan: caller.plan,
                  canAccessPaidPrompts: caller.hasProAccess,
                },
                prompts,
              },
              null,
              2
            ),
          },
        ],
      };
    }
  );

  // ---------------------------------------------------------------------------
  // Resource 2: prompt://{id} (dynamic resource with strict paid-template gate)
  // ---------------------------------------------------------------------------
  server.registerResource(
    'prompt',
    new ResourceTemplate('prompt://{id}', { list: undefined }),
    {
      title: 'Master Prompt Specification',
      description: 'Reads a single ProPrompt Studio Master Prompt as Markdown (unlocked for free samples and Pro/Trial/Lifetime keys).',
      mimeType: 'text/markdown',
    },
    async (uri, variables) => {
      const rawId = Array.isArray(variables.id) ? variables.id[0] : String(variables.id || '');
      const decodedId = decodeURIComponent(rawId);
      const row = await findPromptByIdOrSlug(supabaseAdmin, decodedId);

      if (!row) {
        return {
          contents: [
            {
              uri: uri.href,
              mimeType: 'text/markdown',
              text: `# Prompt Not Found\n\nCould not find "${decodedId}". Use \`search_prompts\` to list valid prompts.`,
            },
          ],
        };
      }

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: 'text/markdown',
            text: buildMarkdownResource(row, caller),
          },
        ],
      };
    }
  );

  // ---------------------------------------------------------------------------
  // MCP Prompt: use_master_prompt (strict paid-template gate)
  // ---------------------------------------------------------------------------
  server.registerPrompt(
    'use_master_prompt',
    {
      title: 'Use Master Prompt',
      description:
        'Loads a ProPrompt Studio Master Prompt into your agent context with an optional project goal (full spec unlocked for free samples and Pro/Trial/Lifetime keys).',
      argsSchema: {
        promptIdOrSlug: z.string().describe('Prompt UUID, slug--uuid, or exact title.'),
        projectGoal: z.string().optional().describe('Optional description of what you are building with this prompt.'),
      },
    },
    async ({ promptIdOrSlug, projectGoal }) => {
      const row = await findPromptByIdOrSlug(supabaseAdmin, promptIdOrSlug);
      if (!row) {
        return {
          messages: [
            {
              role: 'user',
              content: {
                type: 'text',
                text: `The ProPrompt Studio prompt "${promptIdOrSlug}" could not be found. Call search_prompts to pick an available prompt.`,
              },
            },
          ],
        };
      }

      const isSample = isOpenSamplePrompt(row);
      const canUnlock = Boolean(caller.hasProAccess || isSample);

      if (canUnlock && row.prompt_template) {
        try {
          await supabaseAdmin.rpc('increment_prompt_uses', { prompt_id: row.id });
        } catch {
          // Non-fatal
        }

        const goalBlock = projectGoal?.trim()
          ? `\n\n## Project Goal\n${projectGoal.trim()}`
          : '';

        return {
          messages: [
            {
              role: 'user',
              content: {
                type: 'text',
                text: `Follow this ProPrompt Studio Master Prompt ("${row.title}") strictly:\n\n${String(
                  row.prompt_template
                )}${goalBlock}`,
              },
            },
          ],
        };
      }

      const preview = row.prompt_snippet ? String(row.prompt_snippet) : String(row.description || '');
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text:
                `The ProPrompt Studio prompt "${row.title}" is locked for your current access level.\n\n` +
                `Preview:\n${preview}\n\n${buildLockedMessage(caller)}`,
            },
          },
        ],
      };
    }
  );

  return server;
}
