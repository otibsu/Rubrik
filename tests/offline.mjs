import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const base = 'https://example.invalid/organisasi/rubikpro/';
const listeners = {},
  stored = new Map(),
  cache = {
    async addAll(requests) {
      for (const r of requests) {
        assert.ok(r.url.startsWith(base));
        stored.set(r.url, readFileSync(new URL('../' + r.url.slice(base.length), import.meta.url)));
      }
    },
    async match(url) {
      return stored.get(url);
    },
  };
const world = {
  URL,
  Request,
  caches: { open: async () => cache, keys: async () => [] },
  fetch() {
    throw Error('offline');
  },
  registration: { scope: base },
  clients: { claim() {} },
  skipWaiting() {},
  addEventListener: (k, f) => (listeners[k] = f),
};
world.self = world;
vm.runInNewContext(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'), vm.createContext(world));
for (const name of ['install', 'activate'])
  await new Promise((resolve, reject) => listeners[name]({ waitUntil: (p) => p.then(resolve, reject) }));
for (const url of [base, ...stored.keys()]) {
  const data = await new Promise((resolve, reject) =>
    listeners.fetch({ request: new Request(url), respondWith: (p) => p.then(resolve, reject) }),
  );
  assert.ok(data.length > 0);
  const deps = url.endsWith('.js')
    ? /(?:from\s*|import\s*\(\s*|importScripts\s*\(\s*|new URL\(\s*)['"](\.[^'"]+?)['"]/g
    : url.endsWith('.css')
      ? /url\((\.\.[^)]+)\)/g
      : /(?:src|href)="(\.[^"]+)"/g;
  for (const match of data.toString().matchAll(deps))
    assert.ok(
      stored.has(
        new URL(
          match[1],
          data
            .toString()
            .slice(match.index, match.index + 105)
            .match(/^new URL\([^)]*document\.baseURI/)
            ? base
            : url,
        ).href,
      ),
      url + ' -> ' + match[1],
    );
}
const manifest = JSON.parse(stored.get(base + 'manifest.json'));
assert.equal(new URL(manifest.start_url, base).href, base);
for (const icon of manifest.icons) assert.ok(stored.has(new URL(icon.src, base).href));
assert.ok(stored.has(base + 'vendor/solve.js'));
console.log(
  'PASS | ' +
    stored.size +
    ' static resources and scope root from an offline cache model under /organisasi/rubikpro/',
);
