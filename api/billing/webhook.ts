import type { VercelRequest, VercelResponse } from '@vercel/node';
import { Webhook } from 'standardwebhooks';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

export const config = {
  api: {
    bodyParser: false,
  },
};

async function readRawBody(req: VercelRequest): Promise<string> {
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8');
  if (typeof req.body === 'string') return req.body;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function mapDodoStatus(
  eventType: string,
  payloadStatus?: string
): 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired' {
  switch (eventType) {
    case 'subscription.active':
    case 'subscription.renewed':
    case 'subscription.reactivated':
    case 'subscription.unpaused':
      return 'active';
    case 'subscription.past_due':
    case 'subscription.on_hold':
    case 'subscription.failed':
      return 'past_due';
    case 'subscription.cancelled':
      return 'canceled';
    case 'subscription.expired':
      return 'expired';
    default: {
      const s = String(payloadStatus || '').toLowerCase();
      if (s === 'active') return 'active';
      if (s === 'cancelled' || s === 'canceled') return 'canceled';
      if (s === 'on_hold' || s === 'past_due' || s === 'failed') return 'past_due';
      if (s === 'expired') return 'expired';
      return 'active';
    }
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const webhookKey = (process.env.DODO_PAYMENTS_WEBHOOK_KEY || '').trim();
  const webhookId = String(req.headers['webhook-id'] || '');
  const webhookTimestamp = String(req.headers['webhook-timestamp'] || '');
  const webhookSignature = String(req.headers['webhook-signature'] || '');

  if (!webhookKey || !webhookId || !webhookTimestamp || !webhookSignature) {
    return res.status(400).json({ error: 'Missing Dodo Payments webhook signature headers or secret.' });
  }

  let event: any;
  try {
    const rawBody = await readRawBody(req);
    const verifier = new Webhook(webhookKey);
    event = verifier.verify(rawBody, {
      'webhook-id': webhookId,
      'webhook-timestamp': webhookTimestamp,
      'webhook-signature': webhookSignature,
    });
  } catch (err: any) {
    console.error('[billing/webhook] Dodo signature verification failed:', err?.message);
    return res.status(401).json({ error: 'Invalid webhook signature.' });
  }

  try {
    const eventType = String(event?.type || '');
    const data = event?.data || {};
    const supabaseAdmin = getSupabaseAdmin();

    if (eventType === 'payment.succeeded' && data.metadata?.plan === 'lifetime') {
      const userId = String(data.metadata?.clerk_user_id || '').trim();
      if (userId) {
        await supabaseAdmin.from('subscriptions').upsert(
          {
            user_id: userId,
            email: data.customer?.email || undefined,
            plan: 'lifetime',
            status: 'active',
            current_period_end: null,
            cancel_at_period_end: false,
            stripe_customer_id: data.customer?.customer_id || data.customer_id || null,
            stripe_subscription_id: data.payment_id || null,
            stripe_price_id: data.product_cart?.[0]?.product_id || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
      }
      return res.status(200).json({ received: true });
    }

    if (eventType.startsWith('subscription.')) {
      const customerId =
        data.customer?.customer_id || data.customer_id || null;
      const subscriptionId = data.subscription_id || null;
      const productId = data.product_id || null;
      const email = data.customer?.email || null;
      const nextBillingDate =
        data.next_billing_date || data.current_period_end || null;
      const cancelAtNext = Boolean(data.cancel_at_next_billing_date);

      let userId = String(data.metadata?.clerk_user_id || '').trim();

      // Fallback lookup by provider customer_id or subscription_id
      if (!userId && (subscriptionId || customerId)) {
        const query = supabaseAdmin.from('subscriptions').select('user_id');
        const { data: match } = subscriptionId
          ? await query.eq('stripe_subscription_id', subscriptionId).maybeSingle()
          : await query.eq('stripe_customer_id', customerId).maybeSingle();
        if (match?.user_id) userId = match.user_id;
      }

      if (!userId) {
        console.warn('[billing/webhook] Missing clerk_user_id on Dodo event:', eventType, subscriptionId);
        return res.status(200).json({ received: true, skipped: 'missing_user_id' });
      }

      const status = mapDodoStatus(eventType, data.status);
      await supabaseAdmin.from('subscriptions').upsert(
        {
          user_id: userId,
          email: email || undefined,
          plan: status === 'active' || status === 'trialing' ? 'pro_monthly' : 'free',
          status,
          current_period_end: nextBillingDate ? new Date(nextBillingDate).toISOString() : null,
          cancel_at_period_end: cancelAtNext,
          stripe_customer_id: customerId,
          stripe_subscription_id: subscriptionId,
          stripe_price_id: productId,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      );
    }

    return res.status(200).json({ received: true });
  } catch (err: any) {
    console.error('[billing/webhook] Dodo handler failed:', err?.message || err);
    return res.status(500).json({ error: err?.message || 'Webhook handler failed.' });
  }
}
