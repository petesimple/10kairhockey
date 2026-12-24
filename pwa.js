// Register relative to the game directory (including GitHub Pages project subpaths).
(() => {
  if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
  // The RetroPie bridge already serves the game locally; keep its files uncached.
  if (location.port === '8765' && ['127.0.0.1','localhost'].includes(location.hostname)) return;
  if (window.top !== window) return;
  const worker = new URL('sw.js', location.href);
  const scope = new URL('./', worker);
  const start = () => navigator.serviceWorker.register(worker.href, {
    scope: scope.href, updateViaCache: 'none'
  }).catch(error => console.warn('10K HOURS offline setup unavailable:', error));
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start, {once:true});
})();
