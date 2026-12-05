/* Noctiloom Studio – service worker du jeu.
   Réseau d'abord (le joueur a toujours la dernière version), cache en secours hors-ligne.
   Les jeux partagent le même domaine : chaque jeu a donc son propre nom de cache.
   À adapter par jeu : JEU (nom du dépôt). Changer VERSION force le nettoyage de l'ancien cache. */
const JEU = 'aetherium';
const VERSION = 'v3';
const PREFIXE = 'noctiloom-' + JEU + '-';
const CACHE = PREFIXE + VERSION;

// Installation : on active immédiatement la nouvelle version.
self.addEventListener('install', () => self.skipWaiting());

// Activation : on supprime uniquement les anciens caches de CE jeu.
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(
        ks.filter((k) => k.startsWith(PREFIXE) && k !== CACHE).map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

// Requêtes :
// - illustrations et images (dossier assets/) : cache d'abord, rafraîchi en arrière-plan. L'image s'affiche
//   instantanément et la copie est renouvelée pour la visite suivante ;
// - le reste (page, scripts, styles) : réseau d'abord, copie en cache, cache en secours hors-ligne.
const estImage = (url) => /\/assets\//.test(url.pathname) && /\.(webp|png|jpe?g|gif|svg|avif)$/i.test(url.pathname);

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  const url = new URL(e.request.url);
  if (estImage(url)) {
    e.respondWith(
      caches.open(CACHE).then((c) =>
        c.match(e.request).then((cachee) => {
          const reseau = fetch(e.request).then((r) => {
            if (r.ok && r.status === 200) c.put(e.request, r.clone());
            return r;
          });
          if (cachee) { e.waitUntil(reseau.catch(() => {})); return cachee; }
          return reseau;
        })
      )
    );
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return r;
      })
      .catch(() => caches.match(e.request).then((m) => m || caches.match('index.html')))
  );
});
