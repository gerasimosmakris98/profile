/**
 * Upgradeable Guided Navigator -> Grounded AI Concierge Adapter Contract (GM-074).
 * Demonstrates the clean Strategy/Adapter separation allowing Option A (€0 local
 * deterministic routing) to upgrade seamlessly to Option B (grounded server RAG)
 * without rewriting UI surfaces or breaking verified internal route contracts.
 */

export type ConciergeIntent =
  | 'recruitment-cv'
  | 'fintech-architecture'
  | 'ai-workflows'
  | 'interactive-blueprints';

export interface ConciergeActionLink {
  label: string;
  href: string;
  kind: 'work' | 'service' | 'blueprint' | 'resume' | 'contact';
}

export interface ConciergeQueryRequest {
  intent?: ConciergeIntent;
  prompt: string;
  locale: 'en' | 'el' | 'es';
}

export interface ConciergeResponse {
  mode: 'local-rules' | 'ai-rag';
  summary: string;
  actions: readonly ConciergeActionLink[];
}

export interface ConciergeAdapter {
  readonly mode: 'local-rules' | 'ai-rag';
  query(request: ConciergeQueryRequest): Promise<ConciergeResponse>;
}

const ALLOWED_ROUTE_PREFIXES = ['/work', '/services', '/resume', '/bio', '/contact'] as const;

export function isVerifiedInternalRoute(href: string): boolean {
  if (!href.startsWith('/') || href.startsWith('//')) return false;
  return ALLOWED_ROUTE_PREFIXES.some((prefix) => href === prefix || href.startsWith(`${prefix}/`) || href.startsWith(`${prefix}?`));
}

/**
 * Phase 1 (Option A): Zero-cost deterministic router over verified portfolio routes.
 */
export class LocalRuleConciergeAdapter implements ConciergeAdapter {
  readonly mode = 'local-rules' as const;

  async query(request: ConciergeQueryRequest): Promise<ConciergeResponse> {
    const q = request.prompt.toLowerCase();
    const resolvedIntent: ConciergeIntent =
      request.intent ??
      (/cv|resume|hire|recruit|fenergo|kyc/.test(q)
        ? 'recruitment-cv'
        : /template|blueprint|cafe|hotel|clinic/.test(q)
          ? 'interactive-blueprints'
          : /ai|agent|ocr|automation|workflow/.test(q)
            ? 'ai-workflows'
            : 'fintech-architecture');

    const map: Record<ConciergeIntent, { summary: string; actions: ConciergeActionLink[] }> = {
      'recruitment-cv': {
        summary: 'Verified career timeline (10+ years FinTech & KYC/AML + Full-Stack Web Engineering) and selected flagship architectures.',
        actions: [
          { label: 'About & Resume', href: '/resume', kind: 'resume' },
          { label: 'g-makris.com Architecture', href: '/work/g-makris-com', kind: 'work' },
          { label: 'Protected Direct Contact', href: '/contact', kind: 'contact' },
        ],
      },
      'fintech-architecture': {
        summary: 'End-to-end financial operations workflows, audit-ready schemas, and compliance-conscious systems.',
        actions: [
          { label: 'Compliance Executive Portfolio', href: '/work/compliance-executive-portfolio', kind: 'work' },
          { label: 'Explore Work & Articles', href: '/work', kind: 'work' },
        ],
      },
      'ai-workflows': {
        summary: 'Bounded multimodal and operational AI workflows grounded in real repository prototypes.',
        actions: [
          { label: 'CartyAI Local-First AI PWA', href: '/work/cartyai', kind: 'work' },
          { label: 'Stone House Genkit AI Platform', href: '/work/stone-house-in-olive-grove', kind: 'work' },
        ],
      },
      'interactive-blueprints': {
        summary: 'Explore 13 bespoke interactive 5-page starter websites across 8 navigation architectures.',
        actions: [
          { label: 'Services & Blueprints Hub', href: '/services?type=blueprints', kind: 'blueprint' },
          { label: 'Modern Cafe & Bakery Pilot', href: '/services/cafe-greek', kind: 'blueprint' },
        ],
      },
    };

    const chosen = map[resolvedIntent];
    return {
      mode: this.mode,
      summary: chosen.summary,
      actions: chosen.actions.filter((action) => isVerifiedInternalRoute(action.href)),
    };
  }
}
