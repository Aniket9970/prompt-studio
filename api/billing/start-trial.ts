import type { VercelRequest, VercelResponse } from '@vercel/node';
import { setNoStoreHeaders } from '../_lib/auth.js';
import { authenticateClerkUser } from '../_lib/dodo.js';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * POST /api/billing/start-trial
 * Activates a one-time 30-day Studio Pro free trial for signed-in Clerk users (no credit card required).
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

  try {
    const supabaseAdmin = getSupabaseAdmin();
    const { data: existing, error: fetchErr } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', auth.userId)
      .maybeSingle();

    if (fetchErr) {
      return res.status(500).json({ error: fetchErr.message });
    }

    const now = new Date();

    // If user already has active paid or live trial, return current access cleanly
    if (existing) {
      const trialEndsMs = existing.trial_ends_at ? new Date(existing.trial_ends_at).getTime() : 0;
      if (existing.status === 'active') {
        return res.status(200).json({
          plan: 'pro_monthly',
          status: 'active',
          hasProAccess: true,
          trialEligible: false,
          trialEndsAt: existing.trial_ends_at,
          currentPeriodEnd: existing.current_period_end,
          cancelAtPeriodEnd: Boolean(existing.cancel_at_period_end),
          hasStripeCustomer: Boolean(existing.stripe_customer_id),
        });
      }
      if (existing.status === 'trialing' && trialEndsMs > now.getTime()) {
        return res.status(200).json({
          plan: 'pro_monthly',
          status: 'trialing',
          hasProAccess: true,
          trialEligible: false,
          trialEndsAt: existing.trial_ends_at,
          currentPeriodEnd: existing.current_period_end,
          cancelAtPeriodEnd: false,
          hasStripeCustomer: Boolean(existing.stripe_customer_id),
        });
      }
      if (existing.trial_started_at) {
        return res.status(409).json({
          error: 'Your 1-month free trial has already been used. Subscribe for $9/month to continue.',
        });
      }
    }

    const trialEnds = new Date(now.getTime() + THIRTY_DAYS_MS);
    const { data: saved, error: upsertErr } = await supabaseAdmin
      .from('subscriptions')
      .upsert(
        {
          user_id: auth.userId,
          email: auth.email || null,
          plan: 'pro_monthly',
          status: 'trialing',
          trial_started_at: now.toISOString(),
          trial_ends_at: trialEnds.toISOString(),
          cancel_at_period_end: false,
          updated_at: now.toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()
      .single();

    if (upsertErr) {
      return res.status(500).json({ error: upsertErr.message });
    }

    return res.status(200).json({
      plan: 'pro_monthly',
      status: saved.status,
      hasProAccess: true,
      trialEligible: false,
      trialEndsAt: saved.trial_ends_at,
      currentPeriodEnd: saved.current_period_end || null,
      cancelAtPeriodEnd: false,
      hasStripeCustomer: Boolean(saved.stripe_customer_id),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to activate free month.' });
  }
}
