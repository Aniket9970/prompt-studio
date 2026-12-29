import { track } from '@vercel/analytics';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaInitialized = false;

/**
 * Optionally initializes Google Analytics 4 only when VITE_GA_MEASUREMENT_ID
 * is configured with a valid G-... measurement ID.
 */
export function initOptionalGA4(): void {
  if (gaInitialized || typeof window === 'undefined') return;
  const measurementId = String(import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
  if (!/^G-[A-Z0-9]+$/i.test(measurementId)) return;

  gaInitialized = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', measurementId);

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
}

/**
 * Tracks a custom funnel event to Vercel Web Analytics and optional GA4.
 */
export function trackEvent(
  name: string,
  props?: Record<string, string | number | boolean>
): void {
  try {
    track(name, props);
  } catch {
    // Never break UX if analytics is blocked
  }

  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, props);
    }
  } catch {
    // Ignore GA errors
  }
}
