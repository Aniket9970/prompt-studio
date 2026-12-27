import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateCreator, setNoStoreHeaders } from '../_lib/auth.js';
import { deleteR2Object } from '../_lib/r2.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await authenticateCreator(req, { requirePasskeyCookie: true });
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const urlOrKey = typeof body.urlOrKey === 'string' ? body.urlOrKey : '';
    if (!urlOrKey) {
      return res.status(400).json({ error: 'urlOrKey is required.' });
    }

    const result = await deleteR2Object(urlOrKey);
    return res.status(200).json({ success: true, ...result });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to delete R2 object.' });
  }
}
