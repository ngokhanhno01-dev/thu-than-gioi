// Service worker TỐI THIỂU (14/12/2026): chỉ để Chrome Android coi game là ứng dụng cài được. KHÔNG lưu cache, mọi yêu cầu đi thẳng ra mạng như cũ.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
