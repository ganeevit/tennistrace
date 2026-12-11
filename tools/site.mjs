import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

function portableExample() {
  // A fixed fictional practice, encoded in the same journal format as a USB import.
  const events = [
    [10, 2, 6, 0, 0, 40, 100], [18, 2, 9, 1, 25, 45, 93], [21, 3, 6, 1, 50, 36, 0],
    [24, 4, 4, 2, 31, 30, 0], [27, 8, 6, 0, 0, 24, 0], [50, 10, 0, 0, 0, 0, 0],
    [84, 3, 6, 0, 0, 38, 0], [88, 4, 7, 1, 44, 35, 0], [92, 3, 6, 1, 51, 42, 0]
  ];
  const bytes = Buffer.alloc(63 + events.length * 13);
  bytes.set([0x55, 2, 0], 0);
  bytes.set([10, 15, 0, 8, 3, 25], 51);
  bytes.writeUInt16LE(120, 57);
  bytes.writeUInt16LE(events.length, 59);
  events.forEach(([at, kind, zone, spin, intensity, power, speed], i) => {
    const start = 61 + 13 * i;
    bytes.writeUInt16LE(at, start);
    bytes.set([kind, zone, spin, intensity, power], start + 2);
    bytes.writeUInt16LE(speed, start + 7);
  });
  let crc = 0x1d0f;
  for (const byte of bytes.subarray(0, -2)) {
    crc ^= byte << 8;
    for (let bit = 0; bit < 8; bit++) crc = ((crc << 1) ^ ((crc & 0x8000) ? 0x1021 : 0)) & 0xffff;
  }
  bytes.writeUInt16LE(crc, bytes.length - 2);
  return JSON.stringify({format:'racket-journal', version:1, logs:[bytes.toString('base64')]});
}

function workerScript(revision, names, filename) {
  return `'use strict';
const scope = self.registration.scope;
const prefix = 'tennis-trace-site:' + scope + ':';
const current = prefix + '${revision}';
const paths = ${JSON.stringify(names)}.map(name => new URL(name, scope).href);
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(current);
    await cache.addAll(paths.map(url => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== current).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  url.hash = '';
  const root = new URL(scope);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  const relative = url.pathname.slice(root.pathname.length);
  const oldDownload = relative === 'racket-journal.html' || /^TennisTrace-[0-9]+(?:[.][0-9]+){2}[.]html$/.test(relative) && relative !== '${filename}';
  if (oldDownload) {
    const target = new URL('${filename}', scope);
    target.search = new URL(event.request.url).search;
    event.respondWith(Response.redirect(target.href, 302));
    return;
  }
  const key = relative === 'index.html' ? scope : url.href;
  if (!paths.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(current);
    const stored = await cache.match(key);
    return stored || fetch(event.request);
  })());
});
`;
}

export async function hostedFiles(html, standalone, filename) {
  const icons = [192, 512].map(size => ({ src: `./icon-${size}.png`, sizes: `${size}x${size}`, type: 'image/png', purpose: 'any maskable' }));
  const manifest = {
    id: './', name: 'Tennis Trace', short_name: 'Tennis Trace', start_url: './', scope: './',
    display: 'standalone', theme_color: '#163d37', background_color: '#163d37', icons
  };
  const icon = size => readFile(new URL(`../web/assets/app/icon-${size}.png`, import.meta.url));
  const [smallIcon, largeIcon] = await Promise.all([icon(192), icon(512)]);
  const files = new Map([
    ['index.html', html], [filename, standalone], ['manifest.webmanifest', JSON.stringify(manifest) + '\n'],
    ['icon-192.png', smallIcon], ['icon-512.png', largeIcon], ['api/example', portableExample()]
  ]);
  for (const [file, language] of [['journal.webmanifest','ru'],['journal.en.webmanifest','en'],['journal.es.webmanifest','es']]) {
    files.set(file, JSON.stringify({...manifest, lang:language, start_url:'./?lang='+language}) + '\n');
  }
  files.set('manifest.json', files.get('manifest.webmanifest'));
  const hash = createHash('sha256');
  for (const [name, content] of files) hash.update(name).update('\0').update(content).update('\0');
  // A worker-only release must take effect even if all application assets are unchanged.
  hash.update(workerScript.toString());
  const paths = [...files.keys()].map(name => name === 'index.html' ? './' : './' + name);
  const worker = workerScript(hash.digest('hex'), paths, filename);
  files.set('sw.js', worker);
  files.set('service-worker.js', worker);
  const alias = '<!doctype html><meta charset="utf-8"><title>Tennis Trace</title><script>location.replace("./'+filename+'"+location.search+location.hash)</script><meta http-equiv="refresh" content="0;url=./'+filename+'"><a href="./'+filename+'">Tennis Trace</a>';
  files.set('racket-journal.html', alias);
  return files;
}
