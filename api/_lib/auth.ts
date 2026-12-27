import crypto from 'node:crypto';
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { createClerkClient, verifyToken } from '@clerk/backend';

export const CREATOR_COOKIE_NAME = 'ps_creator_session';
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

export interface AuthResult {
  ok: true;
  mode: 'clerk' | 'api-key';
  userId: string;
  email: string;
  passkeyVerified: boolean;
}

export interface AuthFailure {
  ok: false;
  status: number;
  error: string;
}

function sha256Hex(value: string): string {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against self to keep constant timing shape before returning false
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getAuthorizedEmails(): string[] {
  const raw = (
    process.env.AUTHORIZED_CREATOR_EMAIL ||
    'aniketkhatkhede123@gmail.com'
  ).trim();
  return raw
    .split(',')
    .map((e) => e.trim().replace(/^['"]+|['"]+$/g, '').trim().toLowerCase())
    .filter(Boolean);
}

function getSessionSecret(): string {
  const explicit = (process.env.CREATOR_SESSION_SECRET || '').trim();
  if (explicit.length >= 16) return explicit;
  const fallbackSeed = (
    process.env.CLERK_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ''
  ).trim();
  if (!fallbackSeed) {
    throw new Error('Server misconfiguration: set CREATOR_SESSION_SECRET or CLERK_SECRET_KEY');
  }
  return sha256Hex(`ps-creator-cookie-v1:${fallbackSeed}`);
}

export function isPasskeyConfigured(): boolean {
  return Boolean(
    (process.env.CREATOR_PASSKEY || '').trim() ||
    (process.env.CREATOR_PASSKEY_HASH || '').trim()
  );
}

export function verifyCreatorPasskey(candidate: string): boolean {
  const trimmed = candidate.trim();
  if (!trimmed) return false;

  const plainPasskey = (process.env.CREATOR_PASSKEY || '').trim();
  if (plainPasskey) {
    return timingSafeEqualStr(sha256Hex(trimmed), sha256Hex(plainPasskey));
  }

  const hashPasskey = (process.env.CREATOR_PASSKEY_HASH || '').trim().toLowerCase();
  if (hashPasskey) {
    return timingSafeEqualStr(sha256Hex(trimmed), hashPasskey);
  }

  // Fail closed when no server passkey is configured
  return false;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

export function createSignedSessionCookie(
  userId: string,
  email: string,
  req: VercelRequest
): string {
  const payload = {
    sub: userId,
    email: email.toLowerCase(),
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  const token = `${encoded}.${sig}`;

  const isSecure =
    process.env.NODE_ENV === 'production' ||
    req.headers['x-forwarded-proto'] === 'https';

  const attrs = [
    `${CREATOR_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

export function createClearedSessionCookie(req: VercelRequest): string {
  const isSecure =
    process.env.NODE_ENV === 'production' ||
    req.headers['x-forwarded-proto'] === 'https';
  const attrs = [
    `${CREATOR_COOKIE_NAME}=`,
    'Path=/',
    'HttpOnly',
    'SameSite=Strict',
    'Max-Age=0',
  ];
  if (isSecure) attrs.push('Secure');
  return attrs.join('; ');
}

export function verifySignedSessionCookie(
  req: VercelRequest,
  expectedUserId: string
): boolean {
  try {
    const cookies = parseCookies(req.headers.cookie);
    const raw = cookies[CREATOR_COOKIE_NAME];
    if (!raw) return false;
    const dotIdx = raw.indexOf('.');
    if (dotIdx <= 0) return false;

    const encoded = raw.slice(0, dotIdx);
    const providedSig = raw.slice(dotIdx + 1);
    const expectedSig = crypto
      .createHmac('sha256', getSessionSecret())
      .update(encoded)
      .digest('base64url');

    if (!timingSafeEqualStr(providedSig, expectedSig)) return false;

    const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!payload || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      return false;
    }
    return payload.sub === expectedUserId;
  } catch {
    return false;
  }
}

export function checkSameOrigin(req: VercelRequest): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // Non-browser / server-to-server CLI requests
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (!host) return false;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHost = String(Array.isArray(host) ? host[0] : host).toLowerCase();
    return originHost === expectedHost;
  } catch {
    return false;
  }
}

function extractBearer(req: VercelRequest): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

export async function authenticateCreator(
  req: VercelRequest,
  opts: { requirePasskeyCookie?: boolean } = {}
): Promise<AuthResult | AuthFailure> {
  const requirePasskeyCookie = opts.requirePasskeyCookie ?? true;
  const bearer = extractBearer(req);

  // Mode 1: Scoped server-side CLI / automation publisher key (Bearer PUBLISHER_API_KEY)
  const publisherKey = (process.env.PUBLISHER_API_KEY || '').trim();
  if (bearer && publisherKey.length >= 24 && timingSafeEqualStr(bearer, publisherKey)) {
    return {
      ok: true,
      mode: 'api-key',
      userId: 'publisher-cli',
      email: getAuthorizedEmails()[0] || 'creator@propromptstudio.in',
      passkeyVerified: true,
    };
  }

  // CSRF defense-in-depth for browser state changes
  if (req.method && !['GET', 'HEAD', 'OPTIONS'].includes(req.method.toUpperCase())) {
    if (!checkSameOrigin(req)) {
      return { ok: false, status: 403, error: 'Cross-origin request rejected.' };
    }
  }

  // Mode 2: Cryptographically verified Clerk JWT + Authorized Email + Signed HttpOnly Passkey Cookie
  const clerkSecretKey = (process.env.CLERK_SECRET_KEY || '').trim();
  if (!clerkSecretKey) {
    return {
      ok: false,
      status: 503,
      error: 'Server authentication not configured (missing CLERK_SECRET_KEY).',
    };
  }

  if (!bearer) {
    const cookies = parseCookies(req.headers.cookie);
    const sessionCookie = cookies['__session'];
    if (!sessionCookie) {
      return { ok: false, status: 401, error: 'Missing authentication token.' };
    }
    return verifyClerkBearerToken(req, sessionCookie, clerkSecretKey, requirePasskeyCookie);
  }

  return verifyClerkBearerToken(req, bearer, clerkSecretKey, requirePasskeyCookie);
}

function decodeJwtIssuerUnsafe(token: string): string | null {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const payload = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));
    return typeof payload?.iss === 'string' ? payload.iss : null;
  } catch {
    return null;
  }
}

async function verifyClerkBearerToken(
  req: VercelRequest,
  token: string,
  clerkSecretKey: string,
  requirePasskeyCookie: boolean
): Promise<AuthResult | AuthFailure> {
  let userId = '';
  try {
    const verified = await verifyToken(token, {
      secretKey: clerkSecretKey,
      clockSkewInMs: 15_000,
    });
    userId = verified.sub;
  } catch (err: any) {
    const reason = String(err?.reason || err?.code || 'verification_failed');
    console.error('[creator-auth] verifyToken failed:', reason, err?.message || '');

    const iss = decodeJwtIssuerUnsafe(token) || '';
    const isLiveIssuer = iss.startsWith('https://') && !iss.includes('.clerk.accounts.dev');
    const isTestSecret = clerkSecretKey.startsWith('sk_test_');
    const isLiveSecret = clerkSecretKey.startsWith('sk_live_');

    if (isTestSecret && isLiveIssuer) {
      return {
        ok: false,
        status: 401,
        error:
          'Clerk key mismatch: CLERK_SECRET_KEY on Vercel is a test key (sk_test_...) while the site uses Production Clerk (pk_live_...). Paste your Production sk_live_... secret key in Vercel.',
      };
    }
    if (isLiveSecret && !isLiveIssuer && iss.includes('.clerk.accounts.dev')) {
      return {
        ok: false,
        status: 401,
        error:
          'Clerk key mismatch: CLERK_SECRET_KEY on Vercel is a live key (sk_live_...) while the frontend issued a Development token.',
      };
    }

    return {
      ok: false,
      status: 401,
      error: `Invalid or expired Clerk session token (${reason}). Try refreshing or signing out and back in.`,
    };
  }

  if (!userId) {
    return { ok: false, status: 401, error: 'Unauthenticated user.' };
  }

  // Look up authoritative primary/verified emails directly from Clerk Backend API
  let matchedEmail = '';
  let primaryEmail = '';
  let emailCount = 0;
  const allowed = new Set(getAuthorizedEmails());
  try {
    const clerk = createClerkClient({ secretKey: clerkSecretKey });
    const user = await clerk.users.getUser(userId);
    const addrs = user.emailAddresses || [];
    emailCount = addrs.length;
    const primaryObj = addrs.find((a) => a.id === user.primaryEmailAddressId) || addrs[0];
    primaryEmail = primaryObj?.emailAddress?.toLowerCase().trim() || '';

    for (const addr of addrs) {
      const normalized = addr.emailAddress.toLowerCase().trim();
      const isPrimaryOrVerified =
        addr.id === user.primaryEmailAddressId ||
        addr.verification?.status === 'verified';
      if (isPrimaryOrVerified && allowed.has(normalized)) {
        matchedEmail = normalized;
        break;
      }
    }
  } catch {
    return { ok: false, status: 401, error: 'Could not verify creator account with Clerk.' };
  }

  if (!matchedEmail) {
    console.warn('[creator-auth] unauthorized email:', {
      userId,
      primaryEmail,
      emailCount,
      allowedCount: allowed.size,
    });
    return {
      ok: false,
      status: 403,
      error: `Account (${primaryEmail || 'unknown'}) is not authorized for Creator Studio. Verify AUTHORIZED_CREATOR_EMAIL in Vercel matches this exact email with no typos or extra characters.`,
    };
  }

  const passkeyVerified = verifySignedSessionCookie(req, userId);
  if (requirePasskeyCookie && !passkeyVerified) {
    return {
      ok: false,
      status: 403,
      error: 'Creator passkey session expired or missing. Please unlock Creator Mode.',
    };
  }

  return {
    ok: true,
    mode: 'clerk',
    userId,
    email: matchedEmail,
    passkeyVerified,
  };
}

export function setNoStoreHeaders(res: VercelResponse): void {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
}
