import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setNoStoreHeaders } from '../_lib/auth.js';
import {
  authenticateClerkUser,
  getDodo,
  getDodoProductId,
  getSiteBaseUrl,
} from '../_lib/dodo.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

/**
 * POST /api/billing/checkout
 * - action: 'checkout' (default), plan: 'pro' | 'lifetime' -> Dodo Payments Checkout Session
 * - action: 'portal' -> opens Dodo Customer Portal so paying members can manage/cancel
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await authenticateClerkUser(req);
  if (auth.ok === false) {
    return res.status(auth.status).json({ error: auth.error });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const action = body.action === 'portal' ? 'portal' : 'checkout';
  const plan: 'pro' | 'lifetime' = body.plan === 'lifetime' ? 'lifetime' : 'pro';

  try {
    const dodo = getDodo();
    const supabaseAdmin = getSupabaseAdmin();
    const baseUrl = getSiteBaseUrl(req);

    const { data: existing } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', auth.userId)
      .maybeSingle();

    if (action === 'portal') {
      if (!existing?.stripe_customer_id) {
        return res.status(400).json({
          error: 'No Dodo Payments billing profile found yet. Start a Pro or Unlimited plan first.',
        });
      }

      const portalSession = await dodo.customers.customerPortal.create(
        existing.stripe_customer_id
      );

      return res.status(200).json({ url: portalSession.link });
    }

    const session = await dodo.checkoutSessions.create({
      product_cart: [
        {
          product_id: getDodoProductId(plan),
          quantity: 1,
        },
      ],
      ...(auth.email
        ? {
            customer: {
              email: auth.email,
              ...(auth.fullName ? { name: auth.fullName } : {}),
            },
          }
        : {}),
      metadata: {
        clerk_user_id: auth.userId,
        plan: plan === 'lifetime' ? 'lifetime' : 'pro_monthly',
      },
      return_url: `${baseUrl}/account?tab=profile&upgraded=1`,
    });

    if (!session.checkout_url) {
      return res.status(500).json({ error: 'Dodo Payments did not return a checkout URL.' });
    }

    return res.status(200).json({
      url: session.checkout_url,
      sessionId: session.session_id,
    });
  } catch (err: any) {
    console.error('[billing/checkout] Dodo error:', err?.message || err);
    return res.status(500).json({
      error: err?.message || 'Unable to start Dodo Payments checkout session.',
    });
  }
}
