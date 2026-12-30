import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { ThemeProvider } from './context/ThemeContext';
import { PromptsProvider } from './context/PromptsContext';
import { SubscriptionProvider } from './context/SubscriptionContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ScrollToTop } from './components/ScrollToTop';
import { SEO } from './components/SEO';
import { HomePage } from './pages/HomePage';
import { initOptionalGA4 } from './lib/analytics';

const BrowsePage = lazy(() =>
  import('./pages/BrowsePage').then((m) => ({ default: m.BrowsePage }))
);
const PromptDetailsPage = lazy(() =>
  import('./pages/PromptDetailsPage').then((m) => ({ default: m.PromptDetailsPage }))
);
const CheckoutPage = lazy(() =>
  import('./pages/CheckoutPage').then((m) => ({ default: m.CheckoutPage }))
);
const AccountPage = lazy(() =>
  import('./pages/AccountPage').then((m) => ({ default: m.AccountPage }))
);
const CreatorPage = lazy(() =>
  import('./pages/CreatorPage').then((m) => ({ default: m.CreatorPage }))
);
const LegalPage = lazy(() =>
  import('./pages/LegalPage').then((m) => ({ default: m.LegalPage }))
);
const AgentPromptsPage = lazy(() =>
  import('./pages/AgentPromptsPage').then((m) => ({ default: m.AgentPromptsPage }))
);
const McpPage = lazy(() =>
  import('./pages/McpPage').then((m) => ({ default: m.McpPage }))
);

function NotFoundPage() {
  return (
    <main className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center px-4 py-20">
      <SEO title="Page Not Found" noIndex />
      <div className="max-w-md text-center space-y-5">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted">
          Error 404
        </p>
        <h1 className="font-display font-medium text-3xl sm:text-4xl tracking-[-0.035em] text-ink">
          Page not found.
        </h1>
        <p className="text-sm text-muted leading-relaxed">
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/browse"
            className="h-10 px-5 rounded-full bg-ink text-canvas text-xs font-medium inline-flex items-center justify-center hover:opacity-90 transition-standard"
          >
            Browse Prompts
          </Link>
          <Link
            to="/"
            className="h-10 px-5 rounded-full bg-surface border border-hairline text-ink text-xs font-medium inline-flex items-center justify-center hover:border-ink/30 transition-standard"
          >
            Back Home
          </Link>
        </div>
      </div>
    </main>
  );
}

export function App() {
  useEffect(() => {
    initOptionalGA4();
  }, []);

  return (
    <ThemeProvider>
      <PromptsProvider>
        <SubscriptionProvider>
          <FavoritesProvider>
            <CartProvider>
              <Router>
                <ScrollToTop />
                <div className="min-h-screen flex flex-col bg-canvas text-ink transition-colors duration-300">
                  <Navbar />
                  <div className="flex-1">
                    <Suspense
                      fallback={
                        <div className="min-h-[60vh] flex items-center justify-center bg-canvas">
                          <div className="w-7 h-7 border-2 border-ink border-t-transparent rounded-full animate-spin" />
                        </div>
                      }
                    >
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/browse" element={<BrowsePage />} />
                        <Route path="/category/:slug" element={<BrowsePage />} />
                        <Route path="/claude-website-prompts" element={<AgentPromptsPage slug="claude-website-prompts" />} />
                        <Route path="/antigravity-prompts" element={<AgentPromptsPage slug="antigravity-prompts" />} />
                        <Route path="/codex-prompts" element={<AgentPromptsPage slug="codex-prompts" />} />
                        <Route path="/3d-motion-websites" element={<AgentPromptsPage slug="3d-motion-websites" />} />
                        <Route path="/mcp" element={<McpPage />} />
                        <Route path="/prompt/:id" element={<PromptDetailsPage />} />
                        <Route path="/cart" element={<Navigate to="/browse" replace />} />
                        <Route path="/checkout" element={<CheckoutPage />} />
                        <Route path="/confirmation" element={<Navigate to="/browse" replace />} />
                        <Route path="/account" element={<AccountPage />} />
                        <Route path="/creator" element={<CreatorPage />} />
                        <Route path="/privacy" element={<LegalPage doc="privacy" />} />
                        <Route path="/terms" element={<LegalPage doc="terms" />} />
                        <Route path="/refund" element={<LegalPage doc="refund" />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Routes>
                    </Suspense>
                  </div>
                  <Footer />
                </div>
              </Router>
              <Analytics />
              <SpeedInsights />
            </CartProvider>
          </FavoritesProvider>
        </SubscriptionProvider>
      </PromptsProvider>
    </ThemeProvider>
  );
}

export default App;
