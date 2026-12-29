export interface AgentPageHighlight {
  step: string;
  title: string;
  body: string;
}

export interface AgentPageFaq {
  q: string;
  a: string;
}

export interface AgentLandingPageConfig {
  slug: string;
  navLabel: string;
  seoTitle: string;
  description: string;
  eyebrow: string;
  heading: string;
  subheading: string;
  workflowHeading: string;
  highlights: AgentPageHighlight[];
  faqs: AgentPageFaq[];
  priorityCategories: string[];
}

export const AGENT_PAGES: AgentLandingPageConfig[] = [
  {
    slug: 'claude-website-prompts',
    navLabel: 'Claude Prompts',
    seoTitle: 'Claude Design & Website Prompts for 3D & Motion',
    description:
      'Curated Claude website design prompts and Claude Code frontend specs for 3D WebGL, scroll animations, and production landing pages.',
    eyebrow: 'Claude & Claude Code',
    heading: 'Claude Website & Design Prompts',
    subheading:
      'Single-file engineering specs written specifically for Claude and Claude Code — combining typography tokens, shader lighting, scroll motion, and verification checks.',
    workflowHeading: 'How to build websites with Claude prompts',
    highlights: [
      {
        step: '01',
        title: 'Structured for long-context precision',
        body: 'Each Master Prompt separates palette variables, layout bounds, animation engines, and responsive rules so Claude avoids generic boilerplate.',
      },
      {
        step: '02',
        title: 'Built for Claude Code & Artifacts',
        body: 'Paste into a fresh Claude Code session to scaffold multi-component React/Vite apps or preview single-file HTML builds directly in Claude.',
      },
      {
        step: '03',
        title: 'Acceptance checklists included',
        body: 'Every spec ends with concrete motion, viewport, and contrast checks so Claude can self-verify its own rendered output before handing off.',
      },
    ],
    faqs: [
      {
        q: 'Do these website prompts work with Claude Code and Claude desktop?',
        a: 'Yes. Every prompt is formatted as a clean Markdown specification you can paste into Claude Code, Claude desktop, or Claude web chats to generate working 3D and motion pages.',
      },
      {
        q: 'What makes a Claude design prompt different from a generic UI prompt?',
        a: 'Instead of vague style adjectives, each spec defines exact hex tokens, fluid clamp() type scales, GPU-friendly transform rules, and explicit mobile breakpoints so Claude ships studio-grade layout and motion on the first pass.',
      },
      {
        q: 'Can I test a Claude website prompt before paying?',
        a: 'Yes. You can inspect interactive previews, copy the open sample prompt immediately, or claim a 30-day Studio Pro free trial with no credit card required.',
      },
    ],
    priorityCategories: ['Landing Page', 'Hero', 'Creative'],
  },
  {
    slug: 'antigravity-prompts',
    navLabel: 'Antigravity Prompts',
    seoTitle: 'Google Antigravity Prompts for 3D & Motion Websites',
    description:
      'Production-ready Google Antigravity website prompts for 3D WebGL scenes, scroll animations, and responsive editorial interfaces.',
    eyebrow: 'Google Antigravity',
    heading: 'Antigravity Website & 3D Prompts',
    subheading:
      'Structured single-file frontend blueprints engineered for Google Antigravity agent sessions — giving your workspace exact tokens, shader specs, and visual QA goals.',
    workflowHeading: 'How to ship faster in Antigravity',
    highlights: [
      {
        step: '01',
        title: 'One prompt, complete build brief',
        body: 'Hand Antigravity a complete architecture spec covering design tokens, component hierarchy, animation timing, and hosted asset references in a single turn.',
      },
      {
        step: '02',
        title: 'Agent-verifiable acceptance rules',
        body: 'Specs include mobile, tablet, and desktop framing targets plus reduced-motion rules so Antigravity can run browser checks and fix visual drift automatically.',
      },
      {
        step: '03',
        title: 'Easy brand remixing',
        body: 'Use the built-in remix bar to swap palettes, brand names, and copy before pasting into a fresh Antigravity project.',
      },
    ],
    faqs: [
      {
        q: 'Are these prompts tested for Google Antigravity workflows?',
        a: 'Yes. Each specification is structured cleanly for autonomous multi-step coding agents like Google Antigravity, with clear section order, dependencies, and acceptance checks.',
      },
      {
        q: 'Can Antigravity adapt these 3D prompts to an existing React repo?',
        a: 'Yes. Paste the Master Prompt into your workspace session and ask Antigravity to match your existing Tailwind tokens and route structure.',
      },
      {
        q: 'Do Antigravity prompts include responsive mobile layouts?',
        a: 'Yes. Every spec covers desktop, tablet, and mobile framing rules along with reduced-motion accessibility fallbacks.',
      },
    ],
    priorityCategories: ['3d', 'Hero', 'Portfolio'],
  },
  {
    slug: 'codex-prompts',
    navLabel: 'Codex Prompts',
    seoTitle: 'OpenAI Codex Prompts for 3D & Frontend Websites',
    description:
      'Deterministic OpenAI Codex website prompts for interactive 3D WebGL, animated landing pages, and clean React/TypeScript UI engineering.',
    eyebrow: 'OpenAI Codex',
    heading: 'Codex Website & Frontend Prompts',
    subheading:
      'Explicit, unambiguous frontend specifications tuned for OpenAI Codex — minimizing guesswork with deterministic layout ratios, animation loops, and asset contracts.',
    workflowHeading: 'How to run website builds in Codex',
    highlights: [
      {
        step: '01',
        title: 'Deterministic engineering constraints',
        body: 'Codex performs best when colors, spacing, easing curves, and shader math are specified explicitly rather than described casually.',
      },
      {
        step: '02',
        title: 'Zero-confusion DOM & state rules',
        body: 'Each prompt spells out scroll phases, pointer behavior, fallback behavior, and cleanup rules so Codex outputs clean, bug-free TypeScript and CSS.',
      },
      {
        step: '03',
        title: 'Commercial client licensing',
        body: 'Use the generated React, Vite, or single-file HTML output across unlimited personal and client repositories with Studio Pro or Lifetime access.',
      },
    ],
    faqs: [
      {
        q: 'Why use dedicated OpenAI Codex prompts for frontend design?',
        a: 'Codex executes explicit technical specs reliably. Providing exact typography scales, contrast ratios, motion math, and acceptance checks produces far more cohesive websites than one-line prompts.',
      },
      {
        q: 'What stacks do these Codex website prompts output?',
        a: 'Most specs target clean single-file HTML/CSS/JS or modern React + TypeScript + Tailwind CSS setups with lightweight animation engines like GSAP, Lenis, or Three.js.',
      },
      {
        q: 'Do you include a free sample to test with Codex?',
        a: 'Yes. Open our free sample prompt with no sign-up required, or claim the 30-day Studio Pro trial to unlock the full library.',
      },
    ],
    priorityCategories: ['Landing Page', '3d', 'Creative'],
  },
  {
    slug: '3d-motion-websites',
    navLabel: '3D & Motion Sites',
    seoTitle: '3D Animation & Scroll Motion Website Prompts',
    description:
      'Interactive 3D animation website samples, scroll-linked WebGL specs, and motion site prompts built for Claude, Antigravity, and Codex.',
    eyebrow: '3D WebGL & Scroll Motion',
    heading: '3D Animation & Motion Website Prompts',
    subheading:
      'Explore live 3D website samples and scroll-choreographed motion blueprints — ready to paste into Claude, Antigravity, or Codex and ship in minutes.',
    workflowHeading: 'What powers every 3D & motion prompt',
    highlights: [
      {
        step: '01',
        title: 'True 16:9 video & responsive previews',
        body: 'Inspect desktop, tablet, and mobile motion before copying the spec so you know exactly how the scroll rhythm and lighting behave.',
      },
      {
        step: '02',
        title: 'GPU-friendly animation architecture',
        body: 'Prompts specify transform/opacity compositing, single requestAnimationFrame loops, and prefers-reduced-motion guards for smooth 60fps playback.',
      },
      {
        step: '03',
        title: 'Three.js, GLSL & scroll-linked rigs',
        body: 'From spatial 3D galleries to scroll-scrubbed product showcases, each spec documents camera bounds, materials, and graceful mobile fallbacks.',
      },
    ],
    faqs: [
      {
        q: 'Can I preview 3D animation website samples before unlocking?',
        a: 'Yes. Every listing includes a 16:9 interactive preview stage so you can inspect the motion, composition, and responsive framing before choosing a build.',
      },
      {
        q: 'Will these 3D motion websites stay smooth on mobile?',
        a: 'Every prompt defines explicit responsive breakpoints, mobile-safe touch behavior, and reduced-motion fallbacks to keep load and interaction fast across phones and laptops.',
      },
      {
        q: 'Which AI agents work best with these motion website prompts?',
        a: 'They are engineered specifically for Claude (including Claude Code), Google Antigravity, and OpenAI Codex.',
      },
    ],
    priorityCategories: ['3d', 'Hero', 'Portfolio'],
  },
];

export const AGENT_PAGE_MAP: Record<string, AgentLandingPageConfig> = Object.fromEntries(
  AGENT_PAGES.map((p) => [p.slug, p])
);

export function getAgentPageBySlug(slug?: string | null): AgentLandingPageConfig | undefined {
  if (!slug) return undefined;
  return AGENT_PAGE_MAP[slug];
}
