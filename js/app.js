window.HokmApp = (function () {
  let activeTab = 'home';
  let globalTimer = null;
  let deferredInstallPrompt = null;

  function renderActiveTab() {
    const main = document.getElementById('main-content');
    if (!main) return;

    if (activeTab === 'home') {
      window.HokmHome.render(main);
    } else if (activeTab === 'leaderboard') {
      window.HokmSocial.renderLeaderboard(main);
    } else if (activeTab === 'profile') {
      window.HokmSocial.renderProfile(main);
    } else if (activeTab === 'more') {
      window.HokmMore.render(main);
    }
  }

  function refreshAll() {
    window.HokmUI.renderHeader();
    window.HokmUI.renderBottomNav(activeTab);
    renderActiveTab();
  }

  function switchTab(tabId) {
    if (!['home', 'leaderboard', 'profile', 'more'].includes(tabId)) return;
    activeTab = tabId;
    const subLayer = document.getElementById('subpage-layer');
    if (subLayer && !subLayer.classList.contains('hidden')) {
      window.HokmUI.closeSubpage();
    }
    refreshAll();
    const main = document.getElementById('main-content');
    if (main) main.scrollTop = 0;
  }

  function startGlobalClock() {
    if (globalTimer) clearInterval(globalTimer);
    globalTimer = setInterval(() => {
      if (window.HokmHome) window.HokmHome.tickTimers();
      if (window.HokmMarket) window.HokmMarket.tickTimers();
      if (window.HokmWorld && window.HokmWorld.TOURNAMENTS) {
        window.HokmWorld.TOURNAMENTS.forEach((tr) => {
          if (tr.startsInSec > 0) tr.startsInSec -= 1;
        });
      }
    }, 1000);
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js')
          .catch((err) => console.warn('[PWA] Service Worker registration skipped:', err));
      });
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
    });
  }

  function promptInstallPWA() {
    if (!deferredInstallPrompt) return false;
    deferredInstallPrompt.prompt();
    deferredInstallPrompt = null;
    return true;
  }

  function hideSplash() {
    const splash = document.getElementById('splash-screen');
    if (!splash) return;
    setTimeout(() => {
      splash.classList.add('fade-out');
      setTimeout(() => splash.remove(), 480);
    }, 520);
  }

  function boot() {
    window.HokmState.init();

    window.HokmState.subscribe(() => {
      window.HokmUI.renderHeader();
      window.HokmUI.renderBottomNav(activeTab);
    });

    refreshAll();
    startGlobalClock();
    registerServiceWorker();
    hideSplash();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  return {
    switchTab,
    refreshAll,
    promptInstallPWA
  };
})();
