import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setNoStoreHeaders } from '../_lib/auth.js';
import { authenticateClerkUser } from '../_lib/dodo.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setNoStoreHeaders(res);

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const auth = await authenticateClerkUser(req);
  if (auth.ok === false) {
    return res.status(auth.status).json({ error: auth.error });
  }

  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data: row, error } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', auth.userId)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    if (!row) {
      return res.status(200).json({
        plan: 'free',
        status: 'free',
        hasProAccess: false,
        trialEligible: true,
        trialEndsAt: null,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        hasStripeCustomer: false,
      });
    }

    let status = row.status as string;
    const nowMs = Date.now();
    const trialEndsMs = row.trial_ends_at ? new Date(row.trial_ends_at).getTime() : 0;
    const periodEndsMs = row.current_period_end ? new Date(row.current_period_end).getTime() : 0;

    // Auto-expire local no-card trials once 30 days elapse without an active Stripe sub
    if (status === 'trialing' && !row.stripe_subscription_id && trialEndsMs > 0 && trialEndsMs <= nowMs) {
      status = 'expired';
      await supabaseAdmin
        .from('subscriptions')
        .update({ status: 'expired', updated_at: new Date().toISOString() })
        .eq('user_id', auth.userId);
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

    return res.status(200).json({
      plan,
      status,
      hasProAccess,
      trialEligible: !row.trial_started_at && !row.stripe_subscription_id,
      trialEndsAt: row.trial_ends_at || null,
      currentPeriodEnd: row.current_period_end || null,
      cancelAtPeriodEnd: Boolean(row.cancel_at_period_end),
      hasStripeCustomer: Boolean(row.stripe_customer_id),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to read subscription status.' });
  }
}
