const installButton = document.getElementById('install');
const offlineBadge = document.getElementById('offline-status');
let pendingPrompt;
let offlineReady = false;

function updateConnectionStatus() {
  offlineBadge.hidden = navigator.onLine && !offlineReady;
  offlineBadge.textContent = navigator.onLine ? '可離線使用' : '離線模式';
}

if (import.meta.env.PROD && 'serviceWorker' in navigator && window.isSecureContext) {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pendingPrompt = event;
    installButton.hidden = false;
  });

  installButton.addEventListener('click', async () => {
    const prompt = pendingPrompt;
    if (!prompt) return;
    pendingPrompt = null;
    installButton.hidden = true;
    try {
      await prompt.prompt();
    } catch (error) {
      console.warn('無法開啟安裝提示', error);
    }
  });

  window.addEventListener('appinstalled', () => {
    pendingPrompt = null;
    installButton.hidden = true;
  });

  const worker = new URL('sw.js', document.baseURI);
  navigator.serviceWorker.register(worker, { updateViaCache: 'none' }).catch(error => {
    console.warn('離線快取無法啟用', error);
  });
  navigator.serviceWorker.ready.then(() => {
    offlineReady = true;
    updateConnectionStatus();
  });
}

window.addEventListener('online', updateConnectionStatus);
window.addEventListener('offline', updateConnectionStatus);
updateConnectionStatus();
