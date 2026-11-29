self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['insulin-demo-videos', 'insulin-demo-videos-v2'].map(name => caches.delete(name))));
});
