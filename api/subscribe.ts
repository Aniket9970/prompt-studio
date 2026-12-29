import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setNoStoreHeaders } from './_lib/auth.js';
import { getSupabaseAdmin } from './_lib/supabaseAdmin.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body: Record<string, unknown> = {};
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  } catch {
    return res.status(400).json({ error: 'Invalid request body.' });
  }

  const rawEmail = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!rawEmail || rawEmail.length < 5 || rawEmail.length > 254 || !EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  const source =
    typeof body.source === 'string' && body.source.trim()
      ? body.source.trim().slice(0, 40)
      : 'footer';
  const referrer =
    typeof body.referrer === 'string' && body.referrer.trim()
      ? body.referrer.trim().slice(0, 300)
      : null;
  const userAgent = String(req.headers['user-agent'] || '').trim().slice(0, 300) || null;

  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { error } = await supabaseAdmin.from('newsletter_subscribers').upsert(
      {
        email: rawEmail,
        source,
        referrer,
        user_agent: userAgent,
      },
      { onConflict: 'email', ignoreDuplicates: true }
    );

    if (error) {
      return res.status(500).json({ error: 'Could not save your email right now. Please try again.' });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Could not save your email right now. Please try again.' });
  }
}
