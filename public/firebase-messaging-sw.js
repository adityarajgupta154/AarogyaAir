/* AarogyaAir — Background Firebase Cloud Messaging Service Worker */
self.addEventListener('push', function (event) {
  if (!event.data) return;
  try {
    const payload = event.data.json();
    const notification = payload.notification || {};
    const title = notification.title || 'AarogyaAir Air Quality Alert';
    const options = {
      body: notification.body || 'Check your Daily Protection Plan for updated air quality guidance.',
      tag: (payload.data && payload.data.dedupeKey) || 'aarogyaair-alert',
      data: payload.data || {},
    };
    event.waitUntil(self.registration.showNotification(title, options));
  } catch {
    // Ignore malformed push payloads cleanly
  }
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/app/alerts'));
});
