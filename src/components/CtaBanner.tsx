import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const CtaBanner: React.FC = () => {
  return (
    <section className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 bg-canvas">
      <div className="max-w-[1320px] mx-auto rounded-[20px] bg-elevated border border-hairline relative overflow-hidden px-6 sm:px-12 py-16 sm:py-24 text-center card-shadow">
        <div className="relative z-10 flex flex-col items-center max-w-2xl mx-auto">
          <BrandLogo variant="symbol" size="lg" className="mb-7 opacity-90" />

          <h2 className="font-display text-3xl sm:text-5xl lg:text-[56px] font-medium tracking-[-0.035em] leading-[0.98] mb-5 text-ink">
            Ship sites that don&apos;t look{' '}
            <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
              AI-made
            </span>
            .
          </h2>

          <p className="text-muted text-sm sm:text-base max-w-lg leading-relaxed mb-9">
            Start with 1 month of Studio Pro free (no credit card required, then $9/month) to unlock every prompt — or test Solaire Atlas first.
          </p>

          <div className="flex items-center justify-center w-full sm:w-auto">
            <Link
              to="/checkout?plan=pro"
              className="h-11 px-7 rounded-full bg-ink text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 hover:opacity-90 transition-standard w-full sm:w-auto"
            >
              <span>Claim 1 Month Free</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
