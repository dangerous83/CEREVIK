/* Pop-ups for the owner of the website. Only the private panel (/admin) registers this file; it never touches the public pages. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('push', event => {
  let note = {};
  try { note = event.data.json(); } catch { /* an empty message still has to show something */ }
  event.waitUntil(self.registration.showNotification(note.title || 'CEREVIK', { body: note.body || '', icon: '/assets/img/icon-192.png', badge: '/assets/img/icon-192.png', tag: note.tag || 'cerevik', data: { url: note.url || '/admin' } }));
});
self.addEventListener('notificationclick', event => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || '/admin', self.location.origin);
  if (target.origin !== self.location.origin) return;
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const open = list.find(client => new URL(client.url).pathname.startsWith('/admin'));
    if (!open) return self.clients.openWindow(target.href);
    return open.focus().then(client => client.postMessage({ go: target.hash }));
  }));
});
