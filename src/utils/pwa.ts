import { isInIframe } from './storage';

export function setupPWAManifestAndIcons(): void {
  try {
    const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#0d9488"/></linearGradient></defs><rect width="512" height="512" rx="112" fill="url(#g)"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="260">💰</text></svg>`;
    const iconUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(iconSvg);

    const manifestObj = {
      name: 'Meu Bolso — Controle Simples de Salário e Gastos',
      short_name: 'Meu Bolso',
      description:
        'Controle simples e privado de salário, cartão de crédito, investimentos e gastos do dia a dia.',
      start_url: window.location.href,
      display: 'standalone',
      background_color: '#f1f5f9',
      theme_color: '#10b981',
      orientation: 'portrait',
      icons: [
        { src: iconUrl, sizes: '192x192', type: 'image/svg+xml', purpose: 'any maskable' },
        { src: iconUrl, sizes: '512x512', type: 'image/svg+xml', purpose: 'any maskable' },
      ],
    };

    const manifestBlob = new Blob([JSON.stringify(manifestObj)], {
      type: 'application/manifest+json',
    });
    const manifestUrl = URL.createObjectURL(manifestBlob);
    const manifestLink = document.getElementById('pwa-manifest') as HTMLLinkElement | null;
    if (manifestLink) manifestLink.href = manifestUrl;

    if (
      !isInIframe &&
      'serviceWorker' in navigator &&
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost')
    ) {
      const swCode = `
        self.addEventListener('install', () => self.skipWaiting());
        self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
        self.addEventListener('fetch', () => {});
      `;
      const swBlob = new Blob([swCode], { type: 'application/javascript' });
      const swUrl = URL.createObjectURL(swBlob);
      navigator.serviceWorker.register(swUrl).catch(() => {});
    }
  } catch {
    // Silencioso em ambientes restritos
  }
}

export async function requestPersistentStorage(): Promise<void> {
  try {
    if (navigator.storage && navigator.storage.persist) {
      await navigator.storage.persist();
    }
  } catch {
    // Silencioso
  }
}
