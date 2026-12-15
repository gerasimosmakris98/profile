import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIVE_DOMAIN_GOVERNANCE,
  comparePinAndRecency,
  pickTruthfulVersion,
} from '../src/content-governance.ts';
import {
  LocalRuleConciergeAdapter,
  isVerifiedInternalRoute,
} from '../src/concierge-adapter.ts';

test('FIVE_DOMAIN_GOVERNANCE rejects synthetic versions on static templates and services', () => {
  assert.equal(pickTruthfulVersion('template', 'tpl-010', 'tpl-010'), null);
  assert.equal(pickTruthfulVersion('service', 'SERV-001', 'SERV-001'), null);
  assert.equal(pickTruthfulVersion('project', '2.2', 'proj-001'), '2.2');
  assert.equal(pickTruthfulVersion('blog', '1.1', 'blog-010'), '1.1');
  assert.equal(FIVE_DOMAIN_GOVERNANCE.template.firestoreCollectionPath, null);
});

test('comparePinAndRecency prioritizes pins deterministically, then sorts newest activity first', () => {
  const items = [
    { slug: 'older', publishDate: '2025-01-01T00:00:00Z' },
    { slug: 'pin-2', pinned: true, pinOrder: 2, publishDate: '2024-01-01T00:00:00Z' },
    { slug: 'pin-1', pinned: true, pinOrder: 1, publishDate: '2024-01-01T00:00:00Z' },
    { slug: 'newest-unpinned', publishDate: '2026-11-01T00:00:00Z', updatedDate: '2026-12-10T00:00:00Z' },
  ];
  const sorted = [...items].sort(comparePinAndRecency).map((i) => i.slug);
  assert.deepEqual(sorted, ['pin-1', 'pin-2', 'newest-unpinned', 'older']);
});

test('LocalRuleConciergeAdapter returns verified internal paths only', async () => {
  const adapter = new LocalRuleConciergeAdapter();
  const res = await adapter.query({ prompt: 'Show recruitment resume & Fenergo experience', locale: 'en' });
  assert.equal(res.mode, 'local-rules');
  assert.ok(res.actions.length >= 2);
  for (const act of res.actions) {
    assert.equal(isVerifiedInternalRoute(act.href), true);
  }
  assert.equal(isVerifiedInternalRoute('https://external.example.com'), false);
  assert.equal(isVerifiedInternalRoute('//evil.test'), false);
});
