import assert from 'node:assert/strict';
import { healthSchema } from '../shared/src/index.js';
const origin = process.env.SMOKE_ORIGIN ?? 'http://127.0.0.1:4300';
const home = await fetch(origin);
assert.equal(home.status, 200);
const html = await home.text();
assert.match(html, /Your Cargo Has a Destination/);
assert.match(html, /<title>Air Freight &amp; Logistics/);
assert.match(html, /rel="canonical"/);
assert.match(html, /text-xl md:text-2xl lg:text-3xl/);
assert.doesNotMatch(html, /Demo role|Admin demo|RESEND_API_KEY|MONGODB_URI/);
const stylesheet = html.match(/href="([^"]+\.css)"/);
assert.ok(stylesheet?.[1]);
const css = await (await fetch(new URL(stylesheet[1], origin))).text();
assert.ok(css.includes('.text-xl'));
assert.ok(css.includes('text-2xl'));
assert.ok(css.includes('text-3xl'));
const freight = await fetch(origin + '/air-freight');
assert.equal(freight.status, 200);
assert.match(await freight.text(), /Air Freight Solutions Built Around Your Cargo Requirements/);
const legacyFreight = await fetch(origin + '/airfreight.html', { redirect: 'manual' });
assert.equal(legacyFreight.status, 301);
assert.equal(legacyFreight.headers.get('location'), '/air-freight');
const missing = await fetch(origin + '/does-not-exist');
assert.equal(missing.status, 404);
assert.match(await missing.text(), /noindex/);
const admin = await fetch(origin + '/admin');
assert.ok([200, 401].includes(admin.status));
assert.equal(admin.headers.get('cache-control'), 'no-store');
const adminMarkup = await admin.text();
assert.match(adminMarkup, admin.status === 200 ? /Checking your session/ : /Access restricted/);
assert.match(admin.headers.get('x-robots-tag') ?? '', /noindex/);
const ready = await fetch(origin + '/api/v1/health/ready');
assert.ok([200, 503].includes(ready.status));
assert.equal(healthSchema.parse(await ready.json()).scope, 'application-readiness');
const live = await fetch(origin + '/api/v1/health/live');
assert.equal(live.status, 200);
assert.equal(healthSchema.parse(await live.json()).scope, 'application-runtime');
console.info(
  'SSR, source content, metadata, admin restriction and runtime/readiness checks passed.',
);

const legacy = await fetch(origin + '/index.html?utm_source=smoke', { redirect: 'manual' });
assert.equal(legacy.status, 301);
assert.equal(legacy.headers.get('location'), '/?utm_source=smoke');
const logo = await fetch(origin + '/assets/long-wing-logo.jpg');
assert.equal(logo.status, 200);
assert.equal((logo.headers.get('cache-control') ?? '').includes('immutable'), false);

for (const module of ['team', 'case-studies', 'reports']) {
  const admin = await fetch(`${origin}/admin/${module}`);
  assert.ok([200, 401].includes(admin.status));
  assert.match(
    await admin.text(),
    admin.status === 200 ? /Checking your session/ : /Access restricted/,
  );
  assert.equal(admin.headers.get('cache-control'), 'no-store');
  const library = await fetch(`${origin}/${module}`);
  assert.ok([200, 503].includes(library.status));
  const markup = await library.text();
  assert.match(markup, /rel="canonical"/);
  assert.doesNotMatch(markup, /readerIds|approvalEvidence|consentEvidence|permissionEvidence/);
  const unknown = await fetch(`${origin}/${module}/missing-smoke-entry`);
  assert.ok([404, 503].includes(unknown.status));
  assert.match(await unknown.text(), /noindex/);
}
console.info(
  'All new library/admin SSR routes, private-field isolation and missing-entry status passed.',
);
