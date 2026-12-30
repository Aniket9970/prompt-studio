import crypto from 'node:crypto';
import type { SupabaseClient } from '@supabase/supabase-js';
import { timingSafeEqualStr } from './auth.js';

export const FREE_SAMPLE_PROMPT_ID = '20088503-6a3f-41a5-9f07-1d459237780a';
export const MCP_API_KEY_PREFIX = 'pps_live_';

export function isOpenSamplePrompt(
  prompt?: { id?: string | null; title?: string | null } | null
): boolean {
  if (!prompt) return false;
  if (prompt.id === FREE_SAMPLE_PROMPT_ID) return true;
  return String(prompt.title || '').toLowerCase().includes('solaire atlas');
}

export function isMissingTableError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code || '');
  const message = String(error.message || '').toLowerCase();
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    message.includes('could not find the table') ||
    (message.includes('mcp_api_keys') && message.includes('does not exist'))
  );
}

export function hashMcpApiKey(rawKey: string): string {
  return crypto.createHash('sha256').update(rawKey.trim(), 'utf8').digest('hex');
}

export function generateMcpApiKey(): {
  rawKey: string;
  keyPrefix: string;
  keyHash: string;
} {
  const randomPart = crypto.randomBytes(32).toString('base64url');
  const rawKey = `${MCP_API_KEY_PREFIX}${randomPart}`;
  const keyPrefix = rawKey.slice(0, 17);
  const keyHash = hashMcpApiKey(rawKey);
  return { rawKey, keyPrefix, keyHash };
}

export interface SubscriptionAccess {
  plan: 'free' | 'pro_monthly' | 'lifetime';
  status: string;
  hasProAccess: boolean;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
}

export async function resolveSubscriptionAccess(
  supabaseAdmin: SupabaseClient,
  userId: string
): Promise<SubscriptionAccess> {
  const { data: row, error } = await supabaseAdmin
    .from('subscriptions')
    .select('plan, status, trial_ends_at, current_period_end, stripe_subscription_id')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !row) {
    return {
      plan: 'free',
      status: 'free',
      hasProAccess: false,
      trialEndsAt: null,
      currentPeriodEnd: null,
    };
  }

  let status = String(row.status || 'free');
  const nowMs = Date.now();
  const trialEndsMs = row.trial_ends_at ? new Date(row.trial_ends_at).getTime() : 0;
  const periodEndsMs = row.current_period_end ? new Date(row.current_period_end).getTime() : 0;

  // Auto-expire local no-card trials once 30 days elapse without an active subscription
  if (
    status === 'trialing' &&
    !row.stripe_subscription_id &&
    trialEndsMs > 0 &&
    trialEndsMs <= nowMs
  ) {
    status = 'expired';
    try {
      await supabaseAdmin
        .from('subscriptions')
        .update({ status: 'expired', updated_at: new Date().toISOString() })
        .eq('user_id', userId);
    } catch {
      // Non-fatal: still treat as expired for this request
    }
  }

  const hasProAccess =
    status === 'active' ||
    (status === 'trialing' && (trialEndsMs === 0 || trialEndsMs > nowMs)) ||
    (status === 'canceled' && periodEndsMs > nowMs);

  const plan: 'free' | 'pro_monthly' | 'lifetime' = hasProAccess
    ? row.plan === 'lifetime'
      ? 'lifetime'
      : 'pro_monthly'
    : 'free';

  return {
    plan,
    status,
    hasProAccess,
    trialEndsAt: row.trial_ends_at || null,
    currentPeriodEnd: row.current_period_end || null,
  };
}

export interface McpCallerContext {
  authenticated: boolean;
  invalidKey: boolean;
  userId: string | null;
  keyId: string | null;
  plan: 'free' | 'pro_monthly' | 'lifetime';
  status: string;
  hasProAccess: boolean;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  authError: string | null;
}

export function extractApiKeyFromRequest(request: Request): string | null {
  const authHeader = request.headers.get('authorization') || '';
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  if (bearerMatch && bearerMatch[1].trim()) {
    return bearerMatch[1].trim();
  }
  const apiKeyHeader = (request.headers.get('x-api-key') || '').trim();
  return apiKeyHeader || null;
}

export async function resolveMcpCaller(
  supabaseAdmin: SupabaseClient,
  request: Request
): Promise<McpCallerContext> {
  const token = extractApiKeyFromRequest(request);

  if (!token) {
    return {
      authenticated: false,
      invalidKey: false,
      userId: null,
      keyId: null,
      plan: 'free',
      status: 'anonymous',
      hasProAccess: false,
      trialEndsAt: null,
      currentPeriodEnd: null,
      authError: null,
    };
  }

  // Scoped server-side publisher / admin CLI key
  const publisherKey = (process.env.PUBLISHER_API_KEY || '').trim();
  if (publisherKey.length >= 24 && timingSafeEqualStr(token, publisherKey)) {
    return {
      authenticated: true,
      invalidKey: false,
      userId: 'publisher-cli',
      keyId: null,
      plan: 'lifetime',
      status: 'active',
      hasProAccess: true,
      trialEndsAt: null,
      currentPeriodEnd: null,
      authError: null,
    };
  }

  const keyHash = hashMcpApiKey(token);
  const { data: keyRow, error } = await supabaseAdmin
    .from('mcp_api_keys')
    .select('id, user_id, request_count')
    .eq('key_hash', keyHash)
    .is('revoked_at', null)
    .maybeSingle();

  if (isMissingTableError(error)) {
    return {
      authenticated: false,
      invalidKey: true,
      userId: null,
      keyId: null,
      plan: 'free',
      status: 'error',
      hasProAccess: false,
      trialEndsAt: null,
      currentPeriodEnd: null,
      authError:
        'MCP API keys are not enabled yet on the database. Run Section 11 of supabase/schema.sql in Supabase.',
    };
  }

  if (error || !keyRow) {
    return {
      authenticated: false,
      invalidKey: true,
      userId: null,
      keyId: null,
      plan: 'free',
      status: 'unauthorized',
      hasProAccess: false,
      trialEndsAt: null,
      currentPeriodEnd: null,
      authError:
        'Invalid or revoked ProPrompt Studio API key. Generate a new key at https://www.propromptstudio.in/account?tab=mcp',
    };
  }

  // Run non-fatal usage telemetry and live subscription check concurrently
  const updateUsage = async () => {
    try {
      await supabaseAdmin
        .from('mcp_api_keys')
        .update({
          last_used_at: new Date().toISOString(),
          request_count: Number(keyRow.request_count || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq('id', keyRow.id);
    } catch {
      // Non-fatal: do not block MCP tool execution on telemetry write failure
    }
  };

  const [, access] = await Promise.all([
    updateUsage(),
    resolveSubscriptionAccess(supabaseAdmin, String(keyRow.user_id)),
  ]);

  return {
    authenticated: true,
    invalidKey: false,
    userId: String(keyRow.user_id),
    keyId: String(keyRow.id),
    plan: access.plan,
    status: access.status,
    hasProAccess: access.hasProAccess,
    trialEndsAt: access.trialEndsAt,
    currentPeriodEnd: access.currentPeriodEnd,
    authError: null,
  };
}
