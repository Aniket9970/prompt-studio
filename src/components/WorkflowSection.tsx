import React from 'react';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Preview real motion',
    detail:
      'Inspect the actual 60fps capture before you copy a single line — no static Dribbble mockups or guesswork.',
  },
  {
    step: '02',
    title: 'Copy the full specification',
    detail:
      'Every listing includes exact color tokens, type scales, layout geometry, verbatim shaders, and verified asset URLs.',
  },
  {
    step: '03',
    title: 'Compile one-shot',
    detail:
      'Paste directly into Claude, Cursor, ChatGPT Canvas, Gemini, Bolt, Lovable, or v0 and ship without debugging loops.',
  },
];

const SPEC_LEDGER = [
  {
    index: '01',
    layer: 'Tokens & Type Scale',
    spec: 'Explicit RGB variables, optical display tracking, line-heights, and contrast-verified surface pairs.',
  },
  {
    index: '02',
    layer: 'Layout & Stage Bounds',
    spec: 'Exact viewport sizing, z-index isolation, aspect ratios, and mobile breakpoint behavior.',
  },
  {
    index: '03',
    layer: 'Verbatim Shaders & Scripts',
    spec: 'Literal GLSL/Three.js engines and DOM transforms written in full — never summarized into prose.',
  },
  {
    index: '04',
    layer: 'Frame-Rate Physics Loop',
    spec: 'Single-rAF dt-clamped inertia, GPU compositor transforms, and reduced-motion fallbacks.',
  },
  {
    index: '05',
    layer: 'CORS-Verified Media',
    spec: 'Public CDN links for models, loops, and textures so browser sandboxes never break on missing local paths.',
  },
  {
    index: '06',
    layer: 'Self-Check Verification',
    spec: 'Built-in completion constraints enforcing overflow checks, scrim legibility, and interactive states.',
  },
];

export const WorkflowSection: React.FC = () => {
  return (
    <section
      id="workflow"
      className="py-20 sm:py-28 bg-surface/50 border-y border-hairline scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Swiss Typographic Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 mb-14 sm:mb-16 items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted mb-3">
              Prompt Architecture
            </p>
            <h2 className="font-display font-medium text-3xl sm:text-5xl lg:text-[56px] tracking-[-0.035em] leading-[0.98] text-ink">
              Engineered to run on the first pass.
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
              Short descriptive prompts force models to invent layout math, color palettes, and animation timing on the fly. Every ProPrompt Studio release replaces ambiguity with an exact 6-layer build specification.
            </p>
          </div>
        </div>

        {/* Hairline 3-Column Process Strip (Zero icon boxes / zero puffy cards) */}
        <div className="grid grid-cols-1 md:grid-cols-3 border border-hairline rounded-[16px] bg-elevated divide-y md:divide-y-0 md:divide-x divide-hairline mb-12 sm:mb-16 overflow-hidden">
          {WORKFLOW_STEPS.map((item) => (
            <div key={item.step} className="p-6 sm:p-8 flex flex-col justify-between min-h-[188px]">
              <span className="font-mono text-xs text-muted tabular-nums mb-8 block">
                {item.step}
              </span>
              <div>
                <h3 className="font-display font-medium text-xl text-ink mb-2">
                  {item.title}
                </h3>
                <p className="text-sm text-muted leading-relaxed">{item.detail}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Architectural Specification Ledger (Replaces generic SaaS Red-X comparison boxes) */}
        <div className="border-t border-hairline pt-10 sm:pt-12">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <h3 className="font-display font-medium text-lg sm:text-xl text-ink">
              Inside every Master Prompt
            </h3>
            <span className="font-mono text-[11px] text-muted">
              6 deterministic sections · Zero placeholder paths
            </span>
          </div>

          <div className="divide-y divide-hairline border-y border-hairline">
            {SPEC_LEDGER.map((row) => (
              <div
                key={row.index}
                className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-baseline"
              >
                <span className="sm:col-span-1 font-mono text-xs text-muted tabular-nums">
                  {row.index}
                </span>
                <span className="sm:col-span-4 font-display font-medium text-base text-ink">
                  {row.layer}
                </span>
                <p className="sm:col-span-7 text-sm text-muted leading-relaxed">
                  {row.spec}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
