import { Category } from '../types';

export interface CategoryMeta extends Category {
  slug: string;
  seoTitle: string;
  heading: string;
  description: string;
  intro: string;
}

export const categories: CategoryMeta[] = [
  {
    id: 'all',
    slug: 'all',
    name: 'All',
    count: 'Templates',
    iconName: 'Sparkles',
    seoTitle: '3D, WebGL & Interactive AI Prompts',
    heading: '3D, WebGL & Interactive AI Prompts',
    description:
      'Browse curated single-file 3D, WebGL, motion, and landing page Master Prompts formatted for Claude, Antigravity, and Codex.',
    intro:
      'Every verified Master Prompt includes design tokens, viewport framing, motion timing, and structured specs ready for AI builders.',
  },
  {
    id: 'popular',
    slug: 'popular',
    name: 'Popular',
    count: 'Curated',
    iconName: 'Flame',
    seoTitle: 'Popular 3D, WebGL & Motion AI Prompts',
    heading: 'Popular AI Prompts',
    description:
      'Most copied and viewed 3D, WebGL, hero, and landing page AI prompts from the propromptstudio library.',
    intro:
      'Explore the highest-performing interactive prompt specifications chosen by builders shipping production sites.',
  },
  {
    id: 'sections',
    slug: 'sections',
    name: 'Sections',
    count: 'Components',
    iconName: 'Layers',
    seoTitle: 'Interactive UI Section AI Prompts',
    heading: 'Interactive Section Prompts',
    description:
      'Structured AI prompts for high-craft website sections, scroll reveals, cards, and footers formatted for Claude, Cursor, and Codex.',
    intro:
      'Drop-in section specifications with responsive layout rules, typography scales, and GPU-friendly transitions.',
  },
  {
    id: 'hero',
    slug: 'hero',
    name: 'Hero',
    count: 'Sections',
    iconName: 'LayoutTemplate',
    seoTitle: 'Animated Hero & 3D Scroll Motion Website Prompts',
    heading: 'Animated Hero & Scroll Motion Prompts',
    description:
      'Curated above-the-fold hero section prompts with cinematic motion, WebGL visuals, and responsive grids for Claude, Antigravity, and Codex.',
    intro:
      'Launch high-impact hero sections built with precise spacing, motion choreography, and responsive breakpoints.',
  },
  {
    id: 'landing-page',
    slug: 'landing-page',
    name: 'Landing Page',
    count: 'Pages',
    iconName: 'Monitor',
    seoTitle: '3D Landing Page & Scroll Animation Website Prompts',
    heading: '3D Landing Page & Scroll Animation Prompts',
    description:
      'End-to-end landing page Master Prompts with design tokens, section flow, scroll motion, and conversion-focused layouts.',
    intro:
      'Build complete, multi-section product and startup landing pages from one structured specification.',
  },
  {
    id: 'saas',
    slug: 'saas',
    name: 'SaaS',
    count: 'Platforms',
    iconName: 'Cloud',
    seoTitle: 'SaaS Website & Product AI Prompts',
    heading: 'SaaS Website AI Prompts',
    description:
      'Structured AI prompts for SaaS marketing pages, pricing grids, product showcases, and interactive dashboards.',
    intro:
      'Ship polished SaaS websites tailored for developer tools, AI platforms, and modern B2B software teams.',
  },
  {
    id: 'agency',
    slug: 'agency',
    name: 'Agency',
    count: 'Agencies',
    iconName: 'Briefcase',
    seoTitle: 'Creative Agency Website AI Prompts',
    heading: 'Agency Website AI Prompts',
    description:
      'Editorial and motion-driven AI prompts designed for digital agencies, design studios, and client showcases.',
    intro:
      'Present studio work, case studies, and services with gallery-grade typography and smooth scroll pacing.',
  },
  {
    id: 'creative',
    slug: 'creative',
    name: 'Creative',
    count: 'Projects',
    iconName: 'Palette',
    seoTitle: 'Creative Coding & Editorial Web AI Prompts',
    heading: 'Creative Web AI Prompts',
    description:
      'Art-directed, interactive creative web prompts combining expressive typography, shaders, and micro-interactions.',
    intro:
      'Distinctive visual concepts and experimental layouts built for studios, brands, and creative technologists.',
  },
  {
    id: 'portfolio',
    slug: 'portfolio',
    name: 'Portfolio',
    count: 'Portfolios',
    iconName: 'UserCheck',
    seoTitle: '3D Portfolio Website Prompts & Interactive Templates',
    heading: '3D Portfolio Website Prompts',
    description:
      'Curated portfolio prompts for designers, developers, and 3D creators with smooth motion and responsive project grids.',
    intro:
      'Stand out with editorial and 3D portfolio specifications that highlight craft across desktop and mobile.',
  },
  {
    id: '3d',
    slug: '3d',
    name: '3D',
    count: 'Experiences',
    iconName: 'Box',
    seoTitle: 'Interactive 3D Website Prompts & Templates (WebGL)',
    heading: 'Interactive 3D Website Prompts & Templates',
    description:
      'Interactive 3D, Three.js, and WebGL Master Prompts with lighting, shaders, camera movement, and fallback specs.',
    intro:
      'Create smooth 3D web experiences using structured shader, scene, and scroll-choreography specifications.',
  },
  {
    id: 'ai',
    slug: 'ai',
    name: 'AI',
    count: 'Systems',
    iconName: 'Bot',
    seoTitle: 'AI Product & Startup Website AI Prompts',
    heading: 'AI Product Website Prompts',
    description:
      'Modern AI startup and agent product prompts with dark/light surfaces, interactive demos, and clean visual hierarchy.',
    intro:
      'Prompt blueprints built specifically for AI tools, LLM platforms, agents, and technical product launches.',
  },
  {
    id: 'fintech',
    slug: 'fintech',
    name: 'Fintech',
    count: 'Dashboards',
    iconName: 'DollarSign',
    seoTitle: 'Fintech Website & UI AI Prompts',
    heading: 'Fintech Website AI Prompts',
    description:
      'Precision-crafted AI prompts for fintech landing pages, trust-focused layouts, and crisp data interfaces.',
    intro:
      'Clean, high-contrast financial interface specs designed for clarity, credibility, and responsive speed.',
  },
  {
    id: 'technology',
    slug: 'technology',
    name: 'Technology',
    count: 'Platforms',
    iconName: 'Cpu',
    seoTitle: 'Technology & Hardware Website AI Prompts',
    heading: 'Technology Website AI Prompts',
    description:
      'Structured AI prompts for hardware, deep-tech, and engineering platforms with interactive product storytelling.',
    intro:
      'Technical product pages featuring crisp spec tables, visual depth, and smooth interactive reveals.',
  },
  {
    id: 'travel',
    slug: 'travel',
    name: 'Travel',
    count: 'Explorers',
    iconName: 'Compass',
    seoTitle: 'Travel & Hospitality Website AI Prompts',
    heading: 'Travel Website AI Prompts',
    description:
      'Immersive travel, destination, and hospitality web prompts with cinematic framing and editorial pacing.',
    intro:
      'Story-driven layouts built for travel films, boutique stays, expeditions, and interactive destination guides.',
  },
  {
    id: 'wellness',
    slug: 'wellness',
    name: 'Wellness',
    count: 'Experiences',
    iconName: 'Heart',
    seoTitle: 'Wellness & Botanical Brand AI Prompts',
    heading: 'Wellness Website AI Prompts',
    description:
      'Calm, tactile AI prompts for wellness, skincare, and botanical brand websites with refined typography and motion.',
    intro:
      'Atmospheric editorial experiences tuned for hospitality, mindfulness, and sensory consumer brands.',
  },
  {
    id: '3d-website',
    slug: '3d-website',
    name: '3D Website',
    count: 'WebGL Sites',
    iconName: 'Globe',
    seoTitle: 'Full 3D Website AI Prompts for WebGL Builders',
    heading: '3D Website AI Prompts',
    description:
      'Full-site 3D WebGL website Master Prompts with scroll-linked cameras, spatial galleries, and responsive mobile fallbacks.',
    intro:
      'Complete architectural 3D website specs ready to paste into Claude, Antigravity, or Codex.',
  },
  {
    id: 'ecommerce',
    slug: 'ecommerce',
    name: 'Ecommerce',
    count: 'Stores',
    iconName: 'ShoppingBag',
    seoTitle: 'Ecommerce Storefront & Product AI Prompts',
    heading: 'Ecommerce AI Prompts',
    description:
      'High-converting ecommerce storefront, product showcase, and interactive offer card AI prompts.',
    intro:
      'Merchandising-ready product pages and launch storefronts with crisp visual polish and smooth transitions.',
  },
  {
    id: 'carousel',
    slug: 'carousel',
    name: 'Carousel',
    count: 'Carousels',
    iconName: 'Sliders',
    seoTitle: 'Interactive Carousel & Slider AI Prompts',
    heading: 'Carousel & Slider AI Prompts',
    description:
      'Smooth touch-friendly carousel, marquee, and horizontal gallery AI prompts built for modern web apps.',
    intro:
      'Physics-tuned horizontal sliders and showcase rails with keyboard navigation and mobile swipe support.',
  },
];

export const INDEXABLE_CATEGORIES: CategoryMeta[] = categories.filter(
  (c) => c.slug !== 'all' && c.slug !== 'popular'
);

export function slugifyCategory(value?: string | null): string {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getCategoryBySlug(slug?: string | null): CategoryMeta | undefined {
  if (!slug) return undefined;
  const norm = slugifyCategory(slug);
  if (!norm || norm === 'all' || norm === 'popular') return undefined;
  return INDEXABLE_CATEGORIES.find(
    (c) => c.slug === norm || slugifyCategory(c.name) === norm
  );
}

export function getCategorySlug(categoryName?: string | null): string | null {
  const match = getCategoryBySlug(categoryName);
  return match ? match.slug : null;
}
