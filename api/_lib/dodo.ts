import DodoPayments from 'dodopayments';
import type { VercelRequest } from '@vercel/node';
import { createClerkClient, verifyToken } from '@clerk/backend';
import { checkSameOrigin } from './auth.js';

let cachedDodo: DodoPayments | null = null;

export function getDodo(): DodoPayments {
  if (cachedDodo) return cachedDodo;
  const apiKey = (process.env.DODO_PAYMENTS_API_KEY || '').trim();
  if (!apiKey) {
    throw new Error(
      'Dodo Payments is not configured yet (missing DODO_PAYMENTS_API_KEY environment variable).'
    );
  }
  const envRaw = (process.env.DODO_PAYMENTS_ENVIRONMENT || 'live_mode').trim();
  const environment = envRaw === 'test_mode' ? 'test_mode' : 'live_mode';
  cachedDodo = new DodoPayments({
    bearerToken: apiKey,
    environment,
  });
  return cachedDodo;
}

export function getDodoProProductId(): string {
  const id = (process.env.DODO_PRO_PRODUCT_ID || '').trim();
  if (!id) {
    throw new Error(
      'Dodo Payments is not configured yet (missing DODO_PRO_PRODUCT_ID environment variable).'
    );
  }
  return id;
}

export function getSiteBaseUrl(req: VercelRequest): string {
  const configured = (process.env.SITE_URL || process.env.VITE_SITE_URL || '').trim();
  if (configured) return configured.replace(/\/+$/, '');
  const origin = req.headers.origin;
  if (origin && /^https?:\/\//i.test(origin)) {
    return origin.replace(/\/+$/, '');
  }
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || 'https';
  if (host) {
    const h = Array.isArray(host) ? host[0] : host;
    const p = Array.isArray(proto) ? proto[0] : proto;
    return `${p}://${h}`.replace(/\/+$/, '');
  }
  return 'https://www.propromptstudio.in';
}

export interface ClerkUserAuth {
  ok: true;
  userId: string;
  email: string;
  fullName: string;
}

export interface ClerkUserAuthFailure {
  ok: false;
  status: number;
  error: string;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

/**
 * Verifies any signed-in Clerk member (for billing, trial activation, and portal access).
 */
export async function authenticateClerkUser(
  req: VercelRequest
): Promise<ClerkUserAuth | ClerkUserAuthFailure> {
  if (req.method && !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) {
    if (!checkSameOrigin(req)) {
      return { ok: false, status: 403, error: 'Cross-origin request rejected.' };
    }
  }

  const clerkSecretKey = (process.env.CLERK_SECRET_KEY || '').trim();
  if (!clerkSecretKey) {
    return {
      ok: false,
      status: 503,
      error: 'Server authentication not configured (missing CLERK_SECRET_KEY).',
    };
  }

  const authHeader = req.headers.authorization || '';
  const bearerMatch = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = bearerMatch
    ? bearerMatch[1].trim()
    : parseCookies(req.headers.cookie)['__session'] || '';

  if (!token) {
    return { ok: false, status: 401, error: 'Please sign in to continue.' };
  }

  let userId = '';
  try {
    const verified = await verifyToken(token, {
      secretKey: clerkSecretKey,
      clockSkewInMs: 15_000,
    });
    userId = verified.sub;
  } catch {
    return { ok: false, status: 401, error: 'Invalid or expired session. Please sign in again.' };
  }

  if (!userId) {
    return { ok: false, status: 401, error: 'Unauthenticated user.' };
  }

  try {
    const clerk = createClerkClient({ secretKey: clerkSecretKey });
    const user = await clerk.users.getUser(userId);
    const primaryObj =
      user.emailAddresses.find((e) => e.id === user.primaryEmailAddressId) ||
      user.emailAddresses[0];
    const email = primaryObj?.emailAddress?.toLowerCase().trim() || '';
    const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ').trim();

    return { ok: true, userId, email, fullName };
  } catch {
    return { ok: false, status: 401, error: 'Could not verify user account.' };
  }
}
