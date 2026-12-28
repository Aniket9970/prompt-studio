import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const CtaBanner: React.FC = () => {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-canvas">
      <div className="max-w-[1320px] mx-auto rounded-[20px] bg-elevated border border-hairline relative overflow-hidden px-6 sm:px-12 py-16 sm:py-24 text-center card-shadow">
        <div className="relative z-10 flex flex-col items-center max-w-2xl mx-auto">
          <BrandLogo variant="symbol" size="lg" className="mb-7 opacity-90" />

          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-4">
            1 Month Free · <span className="line-through">$9</span> $0 Today · No Credit Card Required
          </p>

          <h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-medium tracking-[-0.035em] leading-[0.98] mb-5 text-ink">
            Ship sites that don&apos;t look AI-made.
          </h2>

          <p className="text-muted text-sm sm:text-base max-w-lg leading-relaxed mb-9">
            Sign in to claim your first month of Studio Pro free (then $9/month) and copy verified 3D, WebGL, and motion prompts immediately.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <Link
              to="/#pricing"
              className="h-11 px-7 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard"
            >
              <span>Claim 1 Month Free</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              to="/browse"
              className="h-11 px-7 rounded-full border border-hairline text-ink text-sm font-medium inline-flex items-center justify-center gap-2 hover:bg-surface transition-standard"
            >
              <span>Browse Library</span>
              <ArrowRight className="w-4 h-4 text-muted" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
