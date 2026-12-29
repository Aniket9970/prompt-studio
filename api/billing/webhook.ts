import { Webhook } from 'standardwebhooks';
import { getSupabaseAdmin } from '../_lib/supabaseAdmin.js';

function stripQuotes(val: string): string {
  return val.trim().replace(/^['"]+|['"]+$/g, '').trim();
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

export async function POST(request: Request): Promise<Response> {
  const webhookKey = stripQuotes(process.env.DODO_PAYMENTS_WEBHOOK_KEY || '');
  const webhookId = request.headers.get('webhook-id') || '';
  const webhookTimestamp = request.headers.get('webhook-timestamp') || '';
  const webhookSignature = request.headers.get('webhook-signature') || '';

  if (!webhookKey || !webhookId || !webhookTimestamp || !webhookSignature) {
    return Response.json(
      { error: 'Missing Dodo Payments webhook signature headers or secret.' },
      { status: 400 }
    );
  }

  let event: any;
  try {
    const rawBody = await request.text();
    const verifier = new Webhook(webhookKey);
    event = verifier.verify(rawBody, {
      'webhook-id': webhookId,
      'webhook-timestamp': webhookTimestamp,
      'webhook-signature': webhookSignature,
    });
  } catch (err: any) {
    console.error('[billing/webhook] Dodo signature verification failed:', err?.message);
    return Response.json({ error: 'Invalid webhook signature.' }, { status: 401 });
  }

  try {
    const eventType = String(event?.type || '');
    const data = event?.data || {};
    const supabaseAdmin = getSupabaseAdmin();

    const lifetimeProductId = stripQuotes(process.env.DODO_LIFETIME_PRODUCT_ID || '');
    const isLifetimePayment =
      eventType === 'payment.succeeded' &&
      (data.metadata?.plan === 'lifetime' ||
        (Boolean(lifetimeProductId) &&
          Array.isArray(data.product_cart) &&
          data.product_cart.some((item: any) => item?.product_id === lifetimeProductId)));

    if (isLifetimePayment) {
      const userId = String(data.metadata?.clerk_user_id || '').trim();
      if (!userId) {
        console.warn('[billing/webhook] Missing clerk_user_id on Dodo lifetime payment:', data.payment_id);
        return Response.json({ received: true, skipped: 'missing_user_id' }, { status: 200 });
      }

      const { error: upsertError } = await supabaseAdmin.from('subscriptions').upsert(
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
      if (upsertError) throw upsertError;
      return Response.json({ received: true }, { status: 200 });
    }

    if (eventType.startsWith('subscription.')) {
      const customerId = data.customer?.customer_id || data.customer_id || null;
      const subscriptionId = data.subscription_id || null;
      const productId = data.product_id || null;
      const email = data.customer?.email || null;
      const nextBillingDate = data.next_billing_date || data.current_period_end || null;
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
        return Response.json({ received: true, skipped: 'missing_user_id' }, { status: 200 });
      }

      // Never downgrade an active Unlimited Lifetime owner from a stale subscription event
      const { data: existing } = await supabaseAdmin
        .from('subscriptions')
        .select('plan, status')
        .eq('user_id', userId)
        .maybeSingle();

      if (existing?.plan === 'lifetime' && existing?.status === 'active') {
        return Response.json({ received: true, skipped: 'lifetime_preserved' }, { status: 200 });
      }

      const status = mapDodoStatus(eventType, data.status);
      const { error: upsertError } = await supabaseAdmin.from('subscriptions').upsert(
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
      if (upsertError) throw upsertError;
    }

    return Response.json({ received: true }, { status: 200 });
  } catch (err: any) {
    console.error('[billing/webhook] Dodo handler failed:', err?.message || err);
    return Response.json(
      { error: err?.message || 'Webhook handler failed.' },
      { status: 500 }
    );
  }
}
