import type { VercelRequest, VercelResponse } from '@vercel/node';
import { authenticateCreator, setNoStoreHeaders } from '../_lib/auth.js';
import { createPresignedR2Upload } from '../_lib/r2.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await authenticateCreator(req, { requirePasskeyCookie: true });
  if (!auth.ok) {
    return res.status(auth.status).json({ error: auth.error });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const filename = typeof body.filename === 'string' ? body.filename : '';
    const contentType = typeof body.contentType === 'string' ? body.contentType : '';
    const folder = body.folder === 'images' ? 'images' : 'videos';
    const sizeBytes = typeof body.sizeBytes === 'number' ? body.sizeBytes : undefined;

    if (!filename || !contentType) {
      return res.status(400).json({ error: 'filename and contentType are required.' });
    }

    const signed = await createPresignedR2Upload({ filename, contentType, folder, sizeBytes });
    return res.status(200).json(signed);
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Failed to sign R2 upload URL.' });
  }
}
