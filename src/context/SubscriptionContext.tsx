import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth, useUser } from '@clerk/react';

export interface SubscriptionState {
  plan: 'free' | 'pro_monthly' | 'lifetime';
  status: 'free' | 'trialing' | 'active' | 'past_due' | 'canceled' | 'expired';
  hasProAccess: boolean;
  trialEligible: boolean;
  trialEndsAt: string | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  hasStripeCustomer: boolean;
}

const DEFAULT_SUB: SubscriptionState = {
  plan: 'free',
  status: 'free',
  hasProAccess: false,
  trialEligible: true,
  trialEndsAt: null,
  currentPeriodEnd: null,
  cancelAtPeriodEnd: false,
  hasStripeCustomer: false,
};

interface SubscriptionContextType {
  subscription: SubscriptionState;
  isLoading: boolean;
  actionError: string | null;
  refreshSubscription: () => Promise<void>;
  startFreeTrial: () => Promise<{ ok: boolean; error?: string }>;
  startStripeCheckout: (plan?: 'pro' | 'lifetime') => Promise<{ ok: boolean; error?: string }>;
  openBillingPortal: () => Promise<{ ok: boolean; error?: string }>;
}

const SubscriptionContext = createContext<SubscriptionContextType | undefined>(undefined);

function readLocalTrialFallback(userId: string): SubscriptionState | null {
  try {
    const raw = localStorage.getItem(`pps_trial_${userId}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.endsAt) return null;
    const endsMs = new Date(parsed.endsAt).getTime();
    const active = endsMs > Date.now();
    return {
      plan: active ? 'pro_monthly' : 'free',
      status: active ? 'trialing' : 'expired',
      hasProAccess: active,
      trialEligible: false,
      trialEndsAt: parsed.endsAt,
      currentPeriodEnd: null,
      cancelAtPeriodEnd: false,
      hasStripeCustomer: false,
    };
  } catch {
    return null;
  }
}

export const SubscriptionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const [subscription, setSubscription] = useState<SubscriptionState>(DEFAULT_SUB);
  const [isLoading, setIsLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const refreshSubscription = useCallback(async () => {
    if (!isSignedIn || !user?.id) {
      setSubscription(DEFAULT_SUB);
      return;
    }

    setIsLoading(true);
    try {
      const token = await getToken();
      const resp = await fetch('/api/billing/status', {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (resp.ok) {
        const contentType = resp.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await resp.json()) as SubscriptionState;
          setSubscription(data);
          return;
        }
      }

      // Local Vite dev fallback when Vercel /api functions aren't running locally
      const fallback = readLocalTrialFallback(user.id);
      setSubscription(fallback || DEFAULT_SUB);
    } catch {
      const fallback = readLocalTrialFallback(user.id);
      setSubscription(fallback || DEFAULT_SUB);
    } finally {
      setIsLoading(false);
    }
  }, [isSignedIn, user?.id, getToken]);

  useEffect(() => {
    refreshSubscription();
  }, [refreshSubscription]);

  const startFreeTrial = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setActionError(null);
    if (!isSignedIn || !user?.id) {
      return { ok: false, error: 'Please sign in first to claim your free month.' };
    }

    try {
      const token = await getToken();
      const resp = await fetch('/api/billing/start-trial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const contentType = resp.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = await resp.json();
        if (!resp.ok) {
          const msg = data?.error || 'Could not activate free month.';
          setActionError(msg);
          return { ok: false, error: msg };
        }
        setSubscription(data as SubscriptionState);
        return { ok: true };
      }

      // Local Vite dev fallback (no Vercel serverless runtime mounted on localhost:5173)
      const endsAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();
      localStorage.setItem(
        `pps_trial_${user.id}`,
        JSON.stringify({
          plan: 'pro_monthly',
          monthlyPrice: 9,
          startedAt: new Date().toISOString(),
          endsAt,
          status: 'trialing',
        })
      );
      setSubscription({
        plan: 'pro_monthly',
        status: 'trialing',
        hasProAccess: true,
        trialEligible: false,
        trialEndsAt: endsAt,
        currentPeriodEnd: null,
        cancelAtPeriodEnd: false,
        hasStripeCustomer: false,
      });
      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Unable to activate free month right now.';
      setActionError(msg);
      return { ok: false, error: msg };
    }
  }, [isSignedIn, user?.id, getToken]);

  const startStripeCheckout = useCallback(
    async (plan: 'pro' | 'lifetime' = 'pro'): Promise<{ ok: boolean; error?: string }> => {
      setActionError(null);
      if (!isSignedIn) {
        return { ok: false, error: 'Please sign in first to continue.' };
      }

      try {
        const token = await getToken();
        const resp = await fetch('/api/billing/checkout', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ action: 'checkout', plan }),
        });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const msg =
          'Dodo Payments Checkout runs on your deployed Vercel backend (or `vercel dev`) once DODO_PAYMENTS_API_KEY and DODO_PRO_PRODUCT_ID are configured.';
        setActionError(msg);
        return { ok: false, error: msg };
      }

      const data = await resp.json();
      if (!resp.ok || !data?.url) {
        const msg = data?.error || 'Could not start Dodo Payments Checkout.';
        setActionError(msg);
        return { ok: false, error: msg };
      }

      window.location.href = data.url;
      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Unable to reach Dodo Payments Checkout.';
      setActionError(msg);
      return { ok: false, error: msg };
    }
  }, [isSignedIn, getToken]);

  const openBillingPortal = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setActionError(null);
    if (!isSignedIn) {
      return { ok: false, error: 'Please sign in to manage billing.' };
    }

    try {
      const token = await getToken();
      const resp = await fetch('/api/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ action: 'portal' }),
      });

      const contentType = resp.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        const msg = 'Billing portal is available on the deployed Vercel site.';
        setActionError(msg);
        return { ok: false, error: msg };
      }

      const data = await resp.json();
      if (!resp.ok || !data?.url) {
        const msg = data?.error || 'Could not open Customer Billing Portal.';
        setActionError(msg);
        return { ok: false, error: msg };
      }

      window.location.href = data.url;
      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Unable to open Customer Billing Portal.';
      setActionError(msg);
      return { ok: false, error: msg };
    }
  }, [isSignedIn, getToken]);

  return (
    <SubscriptionContext.Provider
      value={{
        subscription,
        isLoading,
        actionError,
        refreshSubscription,
        startFreeTrial,
        startStripeCheckout,
        openBillingPortal,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
};

export const useSubscription = (): SubscriptionContextType => {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return ctx;
};
