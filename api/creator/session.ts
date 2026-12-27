import type { VercelRequest, VercelResponse } from '@vercel/node';
import {
  authenticateCreator,
  createClearedSessionCookie,
  createSignedSessionCookie,
  isPasskeyConfigured,
  setNoStoreHeaders,
  verifyCreatorPasskey,
} from '../_lib/auth.js';
import { getR2Config } from '../_lib/r2.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', createClearedSessionCookie(req));
    return res.status(200).json({ ok: true, passkeyVerified: false });
  }

  if (req.method === 'GET') {
    const auth = await authenticateCreator(req, { requirePasskeyCookie: false });
    if (!auth.ok) {
      return res.status(auth.status).json({
        authorized: false,
        passkeyVerified: false,
        r2Configured: getR2Config().isConfigured,
        error: auth.error,
      });
    }
    return res.status(200).json({
      authorized: true,
      email: auth.email,
      passkeyVerified: auth.passkeyVerified,
      r2Configured: getR2Config().isConfigured,
    });
  }

  if (req.method === 'POST') {
    const auth = await authenticateCreator(req, { requirePasskeyCookie: false });
    if (!auth.ok) {
      return res.status(auth.status).json({ ok: false, error: auth.error });
    }

    if (!isPasskeyConfigured()) {
      return res.status(503).json({
        ok: false,
        error: 'Creator passkey is not configured on the server (set CREATOR_PASSKEY in Vercel env).',
      });
    }

    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const passkey = typeof body.passkey === 'string' ? body.passkey : '';

    if (!verifyCreatorPasskey(passkey)) {
      return res.status(401).json({ ok: false, error: 'Incorrect creator passkey.' });
    }

    res.setHeader('Set-Cookie', createSignedSessionCookie(auth.userId, auth.email, req));
    return res.status(200).json({
      ok: true,
      authorized: true,
      passkeyVerified: true,
      r2Configured: getR2Config().isConfigured,
    });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
