/**
 * Five-Domain Metadata Governance Contract & Priority Sorting Sample.
 * Extracted from the production g-makris.com content governance layer:
 * enforces factual version/date provenance and deterministic pin-first sorting.
 */

export type ContentDomain = 'blog' | 'project' | 'service' | 'template' | 'legal';

export interface DomainGovernanceSpec {
  domain: ContentDomain;
  primaryIdField: string;
  firestoreCollectionPath: string | null;
  tracksRealVersion: boolean;
  tracksPublishDate: boolean;
  tracksEffectiveDate: boolean;
}

export const FIVE_DOMAIN_GOVERNANCE: Record<ContentDomain, DomainGovernanceSpec> = {
  blog: {
    domain: 'blog',
    primaryIdField: 'blogId',
    firestoreCollectionPath: 'Content/main/blog',
    tracksRealVersion: true,
    tracksPublishDate: true,
    tracksEffectiveDate: false,
  },
  project: {
    domain: 'project',
    primaryIdField: 'projectId',
    firestoreCollectionPath: 'Content/main/portfolio',
    tracksRealVersion: true,
    tracksPublishDate: true,
    tracksEffectiveDate: false,
  },
  service: {
    domain: 'service',
    primaryIdField: 'serviceId',
    firestoreCollectionPath: 'Content/main/services',
    tracksRealVersion: false,
    tracksPublishDate: false,
    tracksEffectiveDate: false,
  },
  template: {
    domain: 'template',
    primaryIdField: 'templateId',
    firestoreCollectionPath: null,
    tracksRealVersion: false,
    tracksPublishDate: false,
    tracksEffectiveDate: false,
  },
  legal: {
    domain: 'legal',
    primaryIdField: 'id',
    firestoreCollectionPath: 'Content/main/legal_{privacy,terms,cookies,accessibility}',
    tracksRealVersion: true,
    tracksEffectiveDate: true,
    tracksPublishDate: false,
  },
};

const PERMANENT_IDENTIFIER_RE = /^(?:serv|tpl|proj|blog)-\d+$/i;

/**
 * Guarantees semantic version badges are never fabricated from static IDs
 * (e.g., prevents displaying `tpl-010` or `SERV-001` as software versions).
 */
export function pickTruthfulVersion(
  domain: ContentDomain,
  version: string | null | undefined,
  identifier?: string | null,
): string | null {
  if (!FIVE_DOMAIN_GOVERNANCE[domain].tracksRealVersion) return null;
  const trimmed = (version ?? '').trim();
  if (!trimmed) return null;
  if (identifier && trimmed.toLowerCase() === identifier.trim().toLowerCase()) return null;
  if (PERMANENT_IDENTIFIER_RE.test(trimmed)) return null;
  return trimmed;
}

export interface PinnableRecord {
  pinned?: boolean;
  pinOrder?: number;
  publishDate?: string;
  updatedDate?: string;
}

/**
 * Sorts pinned showcases first by explicit `pinOrder`, followed by most recent
 * verified activity (`max(updatedDate, publishDate)`).
 */
export function comparePinAndRecency<T extends PinnableRecord>(a: T, b: T): number {
  const aPinned = Boolean(a.pinned);
  const bPinned = Boolean(b.pinned);
  if (aPinned !== bPinned) return aPinned ? -1 : 1;
  if (aPinned && bPinned) {
    const orderDiff = (a.pinOrder ?? 999) - (b.pinOrder ?? 999);
    if (orderDiff !== 0) return orderDiff;
  }
  const aMs = Math.max(Date.parse(a.updatedDate || '') || 0, Date.parse(a.publishDate || '') || 0);
  const bMs = Math.max(Date.parse(b.updatedDate || '') || 0, Date.parse(b.publishDate || '') || 0);
  return bMs - aMs;
}
