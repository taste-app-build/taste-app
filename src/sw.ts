import { precacheAndRoute, cleanupOutdatedCaches, createHandlerBoundToURL } from 'workbox-precaching';
import { registerRoute, NavigationRoute } from 'workbox-routing';

declare const self: any;

const base: string = (import.meta as any).env?.BASE_URL || '/taste-app/';

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);
registerRoute(new NavigationRoute(createHandlerBoundToURL(base + 'index.html')));

self.addEventListener('push', (event: any) => {
  let data: any = {};
  try { data = event.data ? event.data.json() : {}; } catch { data = {}; }
  event.waitUntil(
    self.registration.showNotification(data.title || 'taste.', {
      body: data.body || '',
      icon: base + 'icons/icon-192.png',
      badge: base + 'icons/icon-192.png',
      data: { url: data.url || base },
    })
  );
});

self.addEventListener('notificationclick', (event: any) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || base;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list: any[]) => {
      for (const c of list) {
        if ('focus' in c) { c.navigate(url); return c.focus(); }
      }
      return self.clients.openWindow(url);
    })
  );
});
