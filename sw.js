const CACHE = 'qual-celular-pwa-v2';

const FILES = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './icon-512.png'
];

// Instalação do Service Worker
self.addEventListener('install', e => {
    e.waitUntil(
        caches.open(CACHE)
            .then(c => c.addAll(FILES))
            .then(() => self.skipWaiting())
    );
});

// Ativação e exclusão dos caches antigos
self.addEventListener('activate', e => {
    e.waitUntil(
        caches.keys()
            .then(keys => Promise.all(
                keys
                    .filter(k =>
                        k.startsWith('qual-celular-pwa-') &&
                        k !== CACHE
                    )
                    .map(k => caches.delete(k))
            ))
            .then(() => self.clients.claim())
    );
});

// Gerenciamento das requisições
self.addEventListener('fetch', e => {
    const r = e.request;

    if (
        r.method !== 'GET' ||
        new URL(r.url).origin !== self.location.origin
    ) return;

    if (r.mode === 'navigate') {
        e.respondWith(
            fetch(r)
                .catch(() => caches.match('./index.html'))
        );
        return;
    }

    if (
        FILES.some(f =>
            new URL(f, self.registration.scope).href === r.url
        )
    ) {
        e.respondWith(
            caches.match(r)
                .then(c => c || fetch(r))
        );
    }
});