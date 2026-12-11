/* Avvio di DM Companion */
Player.onChange(Views.refreshPlayer);
App.start();
Player.restore();
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
