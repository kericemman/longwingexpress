import assert from 'node:assert/strict';
import test from 'node:test';
import { render } from '../src/entry-server.js';

test('contact and quote SSR render policy availability without an indefinite privacy loader', () => {
  const enquiryOptions = {
    privacyVersion: 'development-v1',
    retentionDays: 30,
    available: false,
  };
  for (const url of ['/contact', '/request-quote']) {
    const result = render(url, 'https://longwingexpress.example', { enquiryOptions });
    assert.equal(result.initialData.enquiryOptions?.available, false);
    assert.match(result.html, /Online enquiries are not available yet/);
    assert.doesNotMatch(result.html, /Loading privacy information/);
    assert.match(result.html, /disabled=""/);
  }
});

test('homepage statistics render their real values before JavaScript runs', () => {
  const statistic = {
    label: 'Cargo volume documented',
    slug: 'test-cargo-volume',
    value: '589.39',
    unit: 'Tonnes',
    periodStart: '2023-01-01',
    periodEnd: '2025-12-31',
    sourceLabel: 'Isolated SSR test',
    decimalPlaces: 2,
    qualifier: 'Test data only.',
    placement: 'home',
    displayOrder: 1,
    publishedAt: '2026-01-01T00:00:00.000Z',
  } as const;
  const result = render('https://longwingexpress.example/', 'https://longwingexpress.example', {
    statistics: [statistic],
    partners: [],
    testimonials: [],
    items: [],
  });
  assert.match(result.html, /589\.39/);
  assert.doesNotMatch(result.html, /0\.00/);
});

test('team profile SSR renders the mobile-ready intro, biography and team return link', () => {
  const entry = {
    name: 'Test Executive',
    slug: 'test-executive',
    jobTitle: 'Cargo Operations Lead',
    biography: {
      type: 'doc',
      content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Test biography.' }] }],
    },
    profileLink: '',
    displayOrder: 1,
    seoTitle: 'Test Executive | Long Wing Express',
    seoDescription: 'A test profile for isolated SSR validation.',
    publishedAt: '2026-01-01T00:00:00.000Z',
  } as const;
  const result = render(
    'https://longwingexpress.example/team/test-executive',
    'https://longwingexpress.example',
    {
      entry,
      entries: [entry],
      entryTotal: 1,
      entryPage: 1,
    },
  );
  assert.match(result.html, /Back to the team/);
  assert.match(result.html, /Professional background/);
  assert.match(result.html, /Cargo Operations Lead/);
  assert.doesNotMatch(result.html, /Published 2026-01-01/);
});
