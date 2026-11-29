// Programme de fonctionnement hors ligne, écrit automatiquement à la construction du site.
// Il garde une copie des fichiers du site dans le navigateur. Il ne contacte aucun autre serveur.
const VERSION = "cabinet-ecole-fb4e92ef911c";
const FICHIERS = ["./","./assets/atkinson-hyperlegible-next-latin-ext-wght-italic-Cigfgs4r.woff2","./assets/atkinson-hyperlegible-next-latin-ext-wght-normal-C6vrW8VD.woff2","./assets/atkinson-hyperlegible-next-latin-wght-italic-DC5MiAaX.woff2","./assets/atkinson-hyperlegible-next-latin-wght-normal-BcXVPD7q.woff2","./assets/index-D5NR9ZON.css","./assets/index-VaU8gmsg.js","./icones/icone-192.png","./icones/icone-512.png","./icones/icone-64.png","./icones/icone-apple-180.png","./icones/icone-masque-512.png","./index.html","./manifest.webmanifest"];

self.addEventListener('install', (evenement) => {
  evenement.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((nom) => nom !== VERSION).map((nom) => caches.delete(nom))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (evenement) => {
  const requete = evenement.request;
  if (requete.method !== 'GET' || new URL(requete.url).origin !== self.location.origin) return;
  evenement.respondWith((async () => {
    // La page elle-même : on demande d'abord la version en ligne, pour qu'une mise à jour du site
    // soit visible tout de suite. Sans connexion, on sert la copie gardée.
    if (requete.mode === 'navigate') {
      try {
        return await fetch(requete);
      } catch (erreur) {
        const accueil = (await caches.match(requete, { ignoreSearch: true, ignoreVary: true })) || (await caches.match('./index.html', { ignoreVary: true }));
        if (accueil) return accueil;
        throw erreur;
      }
    }
    // Les autres fichiers (programme, polices, images) portent une empreinte dans leur nom : la copie gardée est toujours la bonne.
    const copie = await caches.match(requete, { ignoreSearch: true, ignoreVary: true });
    return copie || fetch(requete);
  })());
});
