import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { applyToManifest } = require('../plugin/withSharedCompraContract.js');

const emptyManifest = () => ({ manifest: { $: {}, application: [{ $: { 'android:name': '.MainApplication' } }] } });

test('adds the provider at <package>.sharedcompra and queries for the other app', () => {
  const m = applyToManifest(emptyManifest(), 'com.albertocb.buenrollo');
  const [provider] = m.manifest.application[0].provider;
  assert.equal(provider.$['android:authorities'], 'com.albertocb.buenrollo.sharedcompra');
  assert.equal(provider.$['android:exported'], 'true');
  assert.equal(provider.$['android:name'], 'expo.modules.sharedcompracontract.SharedCompraProvider');
  const [queries] = m.manifest.queries;
  assert.deepEqual(queries.package.map((p) => p.$['android:name']), ['com.albertocb.polloyarroz']);
  assert.deepEqual(queries.provider.map((p) => p.$['android:authorities']), ['com.albertocb.polloyarroz.sharedcompra']);
});

test('is idempotent', () => {
  let m = applyToManifest(emptyManifest(), 'com.albertocb.polloyarroz');
  m = applyToManifest(m, 'com.albertocb.polloyarroz');
  assert.equal(m.manifest.application[0].provider.length, 1);
  assert.equal(m.manifest.queries.length, 1);
});

test('writes extra trusted certificates, normalized', () => {
  const digest = 'AB:'.repeat(31) + 'AB';
  const m = applyToManifest(emptyManifest(), 'com.albertocb.buenrollo', { trustedCertsSha256: [digest] });
  const meta = m.manifest.application[0]['meta-data'].find((x) => x.$['android:name'].endsWith('TRUSTED_CERTS'));
  assert.equal(meta.$['android:value'], 'ab'.repeat(32));
});

test('rejects an app outside the contract and a malformed digest', () => {
  assert.throws(() => applyToManifest(emptyManifest(), 'com.example.other'), /not one of the apps/);
  assert.throws(() => applyToManifest(emptyManifest(), 'com.albertocb.buenrollo', { trustedCertsSha256: ['nope'] }), /SHA-256/);
});

test('keeps what shared-health-contract added to the manifest', () => {
  const m = emptyManifest();
  m.manifest.application[0].provider = [{ $: { 'android:name': 'expo.modules.sharedhealthcontract.SharedHealthProvider' } }];
  m.manifest.queries = [{ package: [{ $: { 'android:name': 'com.albertocb.earnburn' } }] }];
  applyToManifest(m, 'com.albertocb.polloyarroz');
  assert.equal(m.manifest.application[0].provider.length, 2);
  assert.equal(m.manifest.queries.length, 2);
});
