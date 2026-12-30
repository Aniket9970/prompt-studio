import React from 'react';
import { Link } from 'react-router-dom';
import { Terminal, ArrowUpRight } from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Preview in 16:9',
    detail:
      'Inspect the recorded preview before copying — see layout proportions, typography, and motion up front.',
  },
  {
    step: '02',
    title: 'Copy the specification',
    detail:
      'Each listing organizes color tokens, type scales, layout geometry, shader/JS logic, and media URLs into one file.',
  },
  {
    step: '03',
    title: 'Paste or pull via MCP',
    detail:
      'Copy into Claude, Antigravity, or Codex — or connect our Remote MCP server to pull Master Prompts directly inside your AI agent.',
  },
];

const SPEC_LEDGER = [
  {
    index: '01',
    layer: 'Tokens & Type Scale',
    spec: 'Explicit color variables, display tracking, line-heights, and light/dark surface values.',
  },
  {
    index: '02',
    layer: 'Layout & Stage Bounds',
    spec: 'Viewport sizing, z-index stacking, aspect ratios, and mobile breakpoint notes.',
  },
  {
    index: '03',
    layer: 'Verbatim Shaders & Scripts',
    spec: 'Literal GLSL/Three.js engines and DOM transforms included inline instead of vague summaries.',
  },
  {
    index: '04',
    layer: 'Motion & Scroll Timing',
    spec: 'Single-rAF animation loops, easing curves, GPU transforms, and reduced-motion fallbacks.',
  },
  {
    index: '05',
    layer: 'Media & Asset References',
    spec: 'Hosted URLs for models, loops, and textures included directly in the spec.',
  },
  {
    index: '06',
    layer: 'Completion Checklist',
    spec: 'Built-in layout constraints covering overflow checks, contrast scrims, and interactive states.',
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
            <h2 className="font-display font-medium text-3xl sm:text-5xl lg:text-[56px] tracking-[-0.035em] leading-[0.98] text-ink">
              Built for predictable{' '}
              <span className="font-editorial italic font-normal text-[1.14em] text-muted tracking-normal">
                output
              </span>
              .
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-[15px] text-muted leading-relaxed">
              Short descriptive prompts force models to invent layout math, palettes, and animation timing on the fly. Each propromptstudio release replaces ambiguity with a structured 6-layer specification.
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
              6 structured sections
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

          <div className="mt-8 rounded-[16px] border border-hairline bg-elevated px-5 py-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-surface border border-hairline flex items-center justify-center text-signal shrink-0">
                <Terminal className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-ink">
                  Native Remote MCP
                </p>
                <p className="font-mono text-xs text-muted truncate">
                  https://www.propromptstudio.in/api/mcp
                </p>
              </div>
            </div>
            <Link
              to="/mcp"
              className="shrink-0 self-start sm:self-auto inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-ink hover:text-signal transition-colors"
            >
              <span>Connect in 10 seconds</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
