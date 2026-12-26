/* Service worker de la version iPhone (PWA) de « Jeux et activités ASG ».
   Met en cache uniquement les fichiers de la version iPhone, pour un
   usage hors ligne après la première visite. Ne touche ni à la page
   de téléchargement ni à la politique de confidentialité du dépôt.
   Pour publier une mise à jour de la PWA : changer le numéro de
   version du cache ci-dessous (asg-iphone-v1 -> v2, etc.). */
const CACHE = "asg-iphone-v1";
const FILES = [
  "iphone.html",
  "manifest.webmanifest",
  "apple-touch-icon.png",
  "icon-192.png",
  "icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(FILES)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  const name = url.pathname.split("/").pop();
  if (event.request.method !== "GET" || !FILES.includes(name)) return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      const network = fetch(event.request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
