import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, Printer, Download, ExternalLink, Copy, CheckCheck, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { PromptCard } from '../components/PromptCard';
import { PromptMediaThumbnail } from '../components/PromptMediaThumbnail';
import { usePrompts } from '../context/PromptsContext';
import { useAuth, useClerk } from '@clerk/react';
import { getPromptUrl } from '../lib/utils';

export const ConfirmationPage: React.FC = () => {
  const { lastOrderItems, orderId } = useCart();
  const { prompts } = usePrompts();
  const { isSignedIn } = useAuth();
  const { openSignIn } = useClerk();
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const items = lastOrderItems.filter((item) => Boolean(item && item.prompt));
  const subtotal = items.reduce((acc, item) => {
    const price = typeof item.prompt.price === 'number' ? item.prompt.price : 0;
    return acc + price * item.quantity;
  }, 0);

  const handleCopyPrompt = (id: string, text: string) => {
    if (!isSignedIn) {
      openSignIn();
      return;
    }
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadFile = (title: string, promptText: string) => {
    const element = document.createElement('a');
    const file = new Blob(
      [`Prompt: ${title}\n\n${promptText}\n\nGenerated via ProPrompt Studio`],
      { type: 'text/plain' }
    );
    element.href = URL.createObjectURL(file);
    element.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-prompt.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const recommendedItems = prompts.slice(0, 3);

  return (
    <main className="min-h-screen bg-canvas text-ink pb-24">
      {/* Header */}
      <section className="hero-studio-light pt-14 sm:pt-20 pb-12 border-b border-hairline text-center px-4">
        <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-500 flex items-center justify-center mx-auto mb-6">
          <Check className="w-7 h-7" />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-2.5">
          {orderId ? `Order #${orderId}` : 'Access Confirmed'}
        </p>
        <h1 className="font-display font-medium text-4xl sm:text-6xl tracking-[-0.04em] text-ink mb-3">
          You&apos;re all set.
        </h1>
        <p className="text-sm sm:text-base text-muted max-w-md mx-auto">
          Your digital prompts are ready to copy, download, and paste straight into your favorite AI builder.
        </p>
      </section>

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Summary */}
          <div className="lg:col-span-4">
            <div className="rounded-[28px] bg-elevated border border-hairline p-6 sm:p-8 sticky top-28 card-shadow">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display font-medium text-xl text-ink">Receipt</h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 font-mono text-[10px] uppercase tracking-[0.12em]">
                  Completed
                </span>
              </div>

              <div className="space-y-4 mb-6">
                {items.map((item) => (
                  <div key={item.prompt.id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink truncate">{item.prompt.title}</p>
                      <p className="font-mono text-[10px] text-muted">
                        @{item.prompt.creator?.handle || 'promptstudio'}
                      </p>
                    </div>
                    <span className="font-mono text-xs text-ink tabular-nums shrink-0">
                      {typeof item.prompt.price === 'number' && item.prompt.price > 0
                        ? `$${item.prompt.price.toFixed(2)}`
                        : 'Free'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-4 border-t border-hairline flex justify-between items-baseline mb-6">
                <span className="text-sm text-muted">Total</span>
                <span className="font-display text-2xl font-medium text-ink tabular-nums">
                  ${subtotal.toFixed(2)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full h-11 rounded-full bg-surface border border-hairline text-xs font-medium text-ink inline-flex items-center justify-center gap-2 hover:bg-hairline/70 transition-colors"
              >
                <Printer className="w-4 h-4" />
                Print Receipt
              </button>
            </div>
          </div>

          {/* Downloads */}
          <div className="lg:col-span-8 space-y-8">
            <h2 className="font-display font-medium text-2xl sm:text-3xl text-ink">
              Your prompts
            </h2>

            {items.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {items.map((item) => (
                  <div
                    key={item.prompt.id}
                    className="rounded-[24px] bg-elevated border border-hairline p-5 flex flex-col card-shadow"
                  >
                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-20 aspect-[16/10] rounded-xl overflow-hidden bg-surface shrink-0">
                        <PromptMediaThumbnail prompt={item.prompt} mode="thumb" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-medium text-base text-ink truncate">
                          {item.prompt.title}
                        </p>
                        <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                          {item.prompt.category}
                        </p>
                      </div>
                    </div>

                    <div className="bg-surface border border-hairline rounded-xl p-3 mb-4 font-mono text-[11px] text-muted line-clamp-3">
                      {item.prompt.promptTemplate || item.prompt.description}
                    </div>

                    <div className="flex items-center gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadFile(
                            item.prompt.title,
                            item.prompt.promptTemplate || item.prompt.description
                          )
                        }
                        className="flex-1 h-10 rounded-full bg-ink text-canvas text-xs font-medium inline-flex items-center justify-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Download TXT
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyPrompt(
                            item.prompt.id,
                            item.prompt.promptTemplate || item.prompt.description
                          )
                        }
                        aria-label="Copy prompt"
                        className="w-10 h-10 rounded-full bg-surface border border-hairline flex items-center justify-center text-ink"
                      >
                        {copiedId === item.prompt.id ? (
                          <CheckCheck className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <Link
                        to={getPromptUrl(item.prompt)}
                        aria-label="Open prompt page"
                        className="w-10 h-10 rounded-full bg-surface border border-hairline flex items-center justify-center text-ink"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-[24px] bg-surface/60 border border-hairline p-8 text-center">
                <p className="text-sm text-muted mb-4">
                  Explore the full library to build your prompt collection.
                </p>
                <Link
                  to="/browse"
                  className="inline-flex h-11 px-6 rounded-full bg-ink text-canvas text-xs font-medium items-center gap-2"
                >
                  Browse Library <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}

            <div className="rounded-[28px] bg-[#121211] text-[#F7F6F2] border border-[#2A2A27] p-8 sm:p-10 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-2xl font-medium mb-1">
                  Access your library anytime
                </h3>
                <p className="text-sm text-[#9FA6B5]">
                  Every claimed build lives in your Account collection.
                </p>
              </div>
              <Link
                to="/account?tab=collection"
                className="h-11 px-6 rounded-full bg-[#F7F6F2] text-[#141413] text-xs font-medium inline-flex items-center justify-center gap-2 shrink-0"
              >
                Open Collection <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {recommendedItems.length > 0 && (
          <section className="mt-20 pt-14 border-t border-hairline">
            <h2 className="font-display font-medium text-2xl sm:text-3xl text-ink mb-8">
              Explore next
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendedItems.map((p) => (
                <PromptCard key={p.id} prompt={p} />
              ))}
            </div>
          </section>
        )}
      </section>
    </main>
  );
};
