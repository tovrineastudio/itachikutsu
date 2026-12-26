/* Itachikutsu PWA Manager
   Handles:
   - Subdirectory-safe Service Worker registration (GitHub Pages compatible)
   - Automatic update detection & safe non-interrupting activation on Title Screen
   - In-app installation prompt (Android/PC Chromium, iOS guide, fallback guide)
   - Offline status indicator & progressive media precache status
   - Save-data backup export/import (protects & transfers localStorage across browser/PWA) */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else api.mount(root);
})(typeof window !== 'undefined' ? window : this, () => {
  'use strict';

  const SAVE_KEYS = [
    'itachikutsu-story-v3',
    'itachikutsu-reading-v1',
    'itachikutsu-history-v1',
    'itachikutsu-endings-v1',
    'itachikutsu-audio-settings-v1',
    'itachikutsu-lang-v1',
    'itachikutsu-prototype-v1',
    'itachikutsu-story-v3-review-v1',
    'itachikutsu-reading-review-v1',
    'itachikutsu-history-review-v1',
    'itachikutsu-endings-review-v1',
  ];

  function detectIOS(win) {
    const nav = win.navigator || {};
    const ua = nav.userAgent || '';
    const platform = nav.platform || '';
    return /iPad|iPhone|iPod/.test(ua) || (platform === 'MacIntel' && (nav.maxTouchPoints || 0) > 1);
  }

  function isStandaloneMode(win) {
    const standaloneMql = win.matchMedia ? win.matchMedia('(display-mode: standalone)') : null;
    const fsMql = win.matchMedia ? win.matchMedia('(display-mode: fullscreen)') : null;
    return Boolean(
      (standaloneMql && standaloneMql.matches) ||
      (fsMql && fsMql.matches) ||
      (win.navigator && win.navigator.standalone === true)
    );
  }

  function exportSavePayload(storage) {
    const data = {};
    let count = 0;
    for (const key of SAVE_KEYS) {
      const val = storage.getItem(key);
      if (val !== null) {
        data[key] = val;
        count++;
      }
    }
    return {
      format: 'itachikutsu-save-backup-v1',
      exportedAt: new Date().toISOString(),
      keyCount: count,
      data,
    };
  }

  function importSavePayload(storage, rawText) {
    const parsed = JSON.parse(String(rawText || '').trim());
    if (!parsed || parsed.format !== 'itachikutsu-save-backup-v1' || !parsed.data || typeof parsed.data !== 'object') {
      throw new Error('INVALID_FORMAT');
    }
    const allowed = new Set(SAVE_KEYS);
    let restored = 0;
    for (const [key, value] of Object.entries(parsed.data)) {
      if (allowed.has(key) && typeof value === 'string') {
        storage.setItem(key, value);
        restored++;
      }
    }
    if (restored === 0) throw new Error('EMPTY_BACKUP');
    return restored;
  }

  function mount(win) {
    const doc = win.document;
    const I18N = win.ItachikutsuI18n;
    const T = (s) => (I18N ? I18N.t(s) : s);
    const TF = (k, v) => (I18N ? I18N.tf(k, v) : '');

    const installBtn = doc.getElementById('pwa-install-btn');
    const backupOpenBtn = doc.getElementById('save-backup-btn');
    const installBackdrop = doc.getElementById('pwa-install-backdrop');
    const installTitle = doc.getElementById('pwa-install-title');
    const installBody = doc.getElementById('pwa-install-body');
    const installClose = doc.getElementById('pwa-install-close');
    const installToBackupBtn = doc.getElementById('pwa-open-backup-from-install');

    const backupBackdrop = doc.getElementById('save-backup-backdrop');
    const backupClose = doc.getElementById('save-backup-close');
    const backupExportBtn = doc.getElementById('save-export-btn');
    const backupCopyBtn = doc.getElementById('save-copy-btn');
    const backupImportBtn = doc.getElementById('save-import-btn');
    const backupFileInput = doc.getElementById('save-import-file');
    const backupText = doc.getElementById('save-backup-text');
    const backupStatus = doc.getElementById('save-backup-status');

    const updateBanner = doc.getElementById('pwa-update-banner');
    const updateNowBtn = doc.getElementById('pwa-update-now');
    const updateLaterBtn = doc.getElementById('pwa-update-later');

    const offlineBadge = doc.getElementById('pwa-offline-badge');
    const cacheStatusEl = doc.getElementById('pwa-cache-status');

    let deferredPrompt = null;
    let swRegistration = null;
    let waitingWorker = null;
    let updateDismissed = false;
    let reloadingForUpdate = false;
    let lastUpdateCheck = 0;
    let lastInstallGuideMode = 'generic';
    let screenMode = doc.documentElement.getAttribute('data-screen-mode') || 'title';

    const showToast = (msg) => {
      if (typeof win.__itachikutsuShowToast === 'function') {
        win.__itachikutsuShowToast(msg);
      }
    };

    function syncShellUI() {
      const setText = (id, ja) => {
        const el = doc.getElementById(id);
        if (el) el.textContent = T(ja);
      };
      const viewport = doc.getElementById('canvas-viewport');
      const frame = doc.getElementById('game-frame');
      if (viewport) viewport.setAttribute('aria-label', T('鼬窟 ― 千夜のある一日 ―'));
      if (frame) frame.setAttribute('title', T('鼬窟 ― 千夜のある一日 ―'));

      setText('fullscreen-rec', '◆ 全画面でのプレイ推奨');
      if (installBtn) {
        installBtn.setAttribute('aria-label', T('アプリとしてインストール'));
        const sp = installBtn.querySelector('span');
        if (sp) sp.textContent = T('アプリとしてインストール');
      }
      if (backupOpenBtn) {
        backupOpenBtn.setAttribute('aria-label', T('セーブデータの引継ぎ・バックアップ'));
        const sp = backupOpenBtn.querySelector('span');
        if (sp) sp.textContent = T('セーブデータ引継ぎ');
      }
      setText('rotate-dismiss', 'このまま続ける');
      setText('canvas-reset', '全体');
      setText('pwa-offline-badge', 'オフライン動作中（キャッシュ使用）');
      setText('pwa-update-text', '◆ 新しいバージョンが利用可能です（セーブデータは維持されます）');
      if (updateNowBtn && !updateNowBtn.disabled) updateNowBtn.textContent = T('今すぐ更新');
      if (updateLaterBtn) updateLaterBtn.textContent = T('あとで');

      setText('fs-guide-title', '大画面（全画面）でプレイする方法');
      setText('fs-guide-intro', 'iPhone / iPad のブラウザーではボタンからの全画面切替に対応していないため、ホーム画面に追加して起動するとアドレスバーなしの大画面でプレイできます。');
      setText('fs-guide-step1', '画面下の共有ボタン（□↑）をタップ');
      setText('fs-guide-step2', '「ホーム画面に追加」を選択して追加');
      setText('fs-guide-step3', 'ホーム画面の「鼬窟」アイコンから起動');
      setText('fs-guide-foot', 'このまま通常表示でプレイを続けることもできます。');
      setText('fs-guide-close', '閉じてプレイを続ける');

      setText('pwa-open-backup-from-install', 'セーブデータ引継ぎ');
      setText('pwa-install-close', '閉じる');
      if (installBackdrop && !installBackdrop.hidden) {
        renderInstallGuide(lastInstallGuideMode);
      }

      setText('save-backup-title', 'セーブデータの引継ぎ・バックアップ');
      setText('save-backup-desc', '進行状況・エンディング解放・音量や文字設定をまとめて書き出し／復元できます。iPhone の Safari とホーム画面アプリ間のデータ移行にも使えます。');
      if (backupText) {
        backupText.setAttribute('placeholder', T('書き出したバックアップ内容がここに表示されます。復元時はバックアップ文字列を貼り付けてください。'));
      }
      setText('save-export-btn', 'JSON保存');
      setText('save-copy-btn', 'コピー');
      setText('save-import-file-label', 'ファイル読込');
      setText('save-import-btn', '貼り付けから復元');
      setText('save-backup-close', '閉じる');
    }

    function syncInstallVisibility() {
      const standalone = isStandaloneMode(win);
      doc.documentElement.setAttribute('data-pwa-installed', standalone ? 'true' : 'false');
      if (installBtn) {
        // Hide install button once running as an installed PWA; show on Title Screen in browser mode.
        installBtn.hidden = standalone || screenMode !== 'title';
      }
      if (backupOpenBtn) {
        backupOpenBtn.hidden = screenMode !== 'title';
      }
    }

    function syncOfflineIndicator() {
      const online = win.navigator ? win.navigator.onLine !== false : true;
      doc.documentElement.setAttribute('data-online', online ? 'true' : 'false');
      if (offlineBadge) {
        offlineBadge.hidden = online;
      }
    }

    function syncUpdateBanner() {
      if (!updateBanner) return;
      // Only show update prompt on the Title Screen (never interrupt active gameplay!)
      const shouldShow = Boolean(waitingWorker && !updateDismissed && screenMode === 'title');
      updateBanner.hidden = !shouldShow;
    }

    function renderInstallGuide(mode) {
      if (!installTitle || !installBody) return;
      lastInstallGuideMode = mode;
      installTitle.textContent = T(mode === 'ios' ? 'iPhone / iPad にアプリとして追加' : 'アプリとしてインストールする方法');
      if (I18N && typeof I18N.installGuideHtml === 'function') {
        installBody.innerHTML = I18N.installGuideHtml(mode);
      }
    }

    function openInstallGuide(mode) {
      if (!installBackdrop || !installTitle || !installBody) return;
      renderInstallGuide(mode);
      installBackdrop.hidden = false;
      installClose?.focus();
    }

    function closeInstallGuide() {
      if (!installBackdrop) return;
      installBackdrop.hidden = true;
      if (installBtn && !installBtn.hidden) installBtn.focus();
    }

    function openBackupModal() {
      if (!backupBackdrop) return;
      if (backupStatus) backupStatus.textContent = '';
      try {
        const payload = exportSavePayload(win.localStorage);
        if (backupText) {
          backupText.value = payload.keyCount > 0 ? JSON.stringify(payload) : '';
        }
        if (backupStatus) {
          backupStatus.textContent =
            payload.keyCount > 0
              ? (TF('backupCount', { count: payload.keyCount }) || `現在 ${payload.keyCount} 件の記録・設定が見つかりました。`)
              : T('保存されたセーブデータはまだありません。読み込み欄にバックアップを貼り付けて復元できます。');
        }
      } catch {
        if (backupStatus) backupStatus.textContent = T('保存領域の読み込みに失敗しました。');
      }
      backupBackdrop.hidden = false;
      backupClose?.focus();
    }

    function closeBackupModal() {
      if (!backupBackdrop) return;
      backupBackdrop.hidden = true;
    }

    async function handleInstallClick() {
      if (isStandaloneMode(win)) {
        syncInstallVisibility();
        return;
      }
      if (deferredPrompt) {
        try {
          await deferredPrompt.prompt();
          const choice = await deferredPrompt.userChoice;
          if (choice && choice.outcome === 'accepted') {
            deferredPrompt = null;
            showToast(T('アプリのインストールを開始しました。ホーム画面から起動できます。'));
            syncInstallVisibility();
          }
        } catch {
          openInstallGuide(detectIOS(win) ? 'ios' : 'generic');
        }
        return;
      }
      openInstallGuide(detectIOS(win) ? 'ios' : 'generic');
    }

    function applyWaitingUpdate() {
      if (!waitingWorker) return;
      reloadingForUpdate = true;
      if (updateNowBtn) {
        updateNowBtn.disabled = true;
        updateNowBtn.textContent = T('更新中...');
      }
      try {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      } catch {
        win.location.reload();
      }
    }

    async function checkForUpdates(force = false) {
      if (!swRegistration) return;
      if (win.navigator && win.navigator.onLine === false) return;
      const now = Date.now();
      if (!force && now - lastUpdateCheck < 60000) return;
      lastUpdateCheck = now;
      try {
        await swRegistration.update();
      } catch {
        // Offline or transient failure: continue safely with cached version.
      }
    }

    function watchRegistration(reg) {
      swRegistration = reg;

      const onWaitingFound = (worker) => {
        if (!worker) return;
        waitingWorker = worker;
        updateDismissed = false;
        syncUpdateBanner();
      };

      if (reg.waiting && win.navigator.serviceWorker.controller) {
        onWaitingFound(reg.waiting);
      }

      reg.addEventListener('updatefound', () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && win.navigator.serviceWorker.controller) {
            onWaitingFound(installing);
          }
        });
      });

      // Kick off gentle progressive background caching of media assets once SW controls the page
      const triggerMediaPrecache = () => {
        const activeWorker = reg.active || win.navigator.serviceWorker.controller;
        if (activeWorker && win.navigator.onLine !== false) {
          try {
            activeWorker.postMessage({ type: 'PRECACHE_MEDIA' });
          } catch {
            // Ignore messaging failures.
          }
        }
      };

      if (reg.active) {
        win.setTimeout(triggerMediaPrecache, 1800);
      }
      win.navigator.serviceWorker.ready.then(() => {
        win.setTimeout(triggerMediaPrecache, 1800);
      }).catch(() => {});
    }

    function registerServiceWorker() {
      if (!('serviceWorker' in win.navigator)) return;
      const protocol = win.location.protocol;
      if (protocol !== 'https:' && win.location.hostname !== 'localhost' && win.location.hostname !== '127.0.0.1') {
        return;
      }

      win.navigator.serviceWorker
        .register('./sw.js', { scope: './', updateViaCache: 'none' })
        .then(watchRegistration)
        .catch(() => {
          // Non-fatal: browser mode continues working normally without SW.
        });

      win.navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (reloadingForUpdate) {
          reloadingForUpdate = false;
          win.location.reload();
        }
      });

      win.navigator.serviceWorker.addEventListener('message', (event) => {
        const data = event.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'MEDIA_CACHE_PROGRESS' && cacheStatusEl) {
          if (data.done) {
            if (data.quotaLimited) {
              cacheStatusEl.textContent = T('オフライン準備：端末容量制限のため一部のみ保存');
            } else {
              cacheStatusEl.textContent = T('オフラインプレイ準備完了');
            }
            cacheStatusEl.hidden = false;
            win.setTimeout(() => {
              cacheStatusEl.hidden = true;
            }, 4500);
          } else if (data.total > 0 && screenMode === 'title') {
            const pct = Math.min(99, Math.round((data.cached / data.total) * 100));
            cacheStatusEl.textContent = TF('cacheProgress', { pct }) || `オフライン用データ取得中… ${pct}%`;
            cacheStatusEl.hidden = false;
          }
        }
      });
    }

    // Wire UI listeners
    if (installBtn) installBtn.addEventListener('click', handleInstallClick);
    if (installClose) installClose.addEventListener('click', closeInstallGuide);
    if (installBackdrop) {
      installBackdrop.addEventListener('click', (e) => {
        if (e.target === installBackdrop) closeInstallGuide();
      });
    }
    if (installToBackupBtn) {
      installToBackupBtn.addEventListener('click', () => {
        closeInstallGuide();
        openBackupModal();
      });
    }

    if (backupOpenBtn) backupOpenBtn.addEventListener('click', openBackupModal);
    if (backupClose) backupClose.addEventListener('click', closeBackupModal);
    if (backupBackdrop) {
      backupBackdrop.addEventListener('click', (e) => {
        if (e.target === backupBackdrop) closeBackupModal();
      });
    }

    if (backupExportBtn) {
      backupExportBtn.addEventListener('click', () => {
        try {
          const payload = exportSavePayload(win.localStorage);
          if (payload.keyCount === 0) {
            if (backupStatus) backupStatus.textContent = T('書き出せるセーブデータがありません。');
            return;
          }
          const json = JSON.stringify(payload, null, 2);
          if (backupText) backupText.value = json;
          const blob = new Blob([json], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = doc.createElement('a');
          a.href = url;
          a.download = 'itachikutsu-save-backup.json';
          doc.body.appendChild(a);
          a.click();
          a.remove();
          win.setTimeout(() => URL.revokeObjectURL(url), 1000);
          if (backupStatus) backupStatus.textContent = T('セーブデータをファイルに書き出しました。');
        } catch {
          if (backupStatus) backupStatus.textContent = T('書き出しに失敗しました。');
        }
      });
    }

    if (backupCopyBtn) {
      backupCopyBtn.addEventListener('click', async () => {
        try {
          const payload = exportSavePayload(win.localStorage);
          if (payload.keyCount === 0) {
            if (backupStatus) backupStatus.textContent = T('コピーできるセーブデータがありません。');
            return;
          }
          const str = JSON.stringify(payload);
          if (backupText) backupText.value = str;
          if (win.navigator.clipboard && win.navigator.clipboard.writeText) {
            await win.navigator.clipboard.writeText(str);
            if (backupStatus) backupStatus.textContent = T('バックアップ文字列をコピーしました。');
          } else if (backupText) {
            backupText.select();
            doc.execCommand('copy');
            if (backupStatus) backupStatus.textContent = T('バックアップ文字列をコピーしました。');
          }
        } catch {
          if (backupStatus) backupStatus.textContent = T('コピーできませんでした。テキスト欄から手動でコピーしてください。');
        }
      });
    }

    if (backupImportBtn) {
      backupImportBtn.addEventListener('click', () => {
        try {
          const raw = backupText ? backupText.value : '';
          const restored = importSavePayload(win.localStorage, raw);
          if (backupStatus) backupStatus.textContent = TF('backupRestored', { count: restored }) || `${restored} 件のデータを復元しました。再読み込みします...`;
          win.setTimeout(() => win.location.reload(), 650);
        } catch {
          if (backupStatus) backupStatus.textContent = T('形式が正しくないため読み込めませんでした。正しいバックアップ内容を確認してください。');
        }
      });
    }

    if (backupFileInput) {
      backupFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (backupText) backupText.value = String(reader.result || '');
          try {
            const restored = importSavePayload(win.localStorage, backupText.value);
            if (backupStatus) backupStatus.textContent = TF('backupRestored', { count: restored }) || `${restored} 件のデータを復元しました。再読み込みします...`;
            win.setTimeout(() => win.location.reload(), 650);
          } catch {
            if (backupStatus) backupStatus.textContent = T('選択したファイルを読み込めませんでした。');
          }
        };
        reader.readAsText(file);
        backupFileInput.value = '';
      });
    }

    if (updateNowBtn) updateNowBtn.addEventListener('click', applyWaitingUpdate);
    if (updateLaterBtn) {
      updateLaterBtn.addEventListener('click', () => {
        updateDismissed = true;
        syncUpdateBanner();
      });
    }

    doc.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (installBackdrop && !installBackdrop.hidden) closeInstallGuide();
      else if (backupBackdrop && !backupBackdrop.hidden) closeBackupModal();
    });

    win.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      syncInstallVisibility();
    });

    win.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      syncInstallVisibility();
      showToast(T('「鼬窟」をアプリとしてインストールしました。'));
    });

    win.addEventListener('online', () => {
      syncOfflineIndicator();
      checkForUpdates(true);
    });

    win.addEventListener('offline', () => {
      syncOfflineIndicator();
    });

    doc.addEventListener('visibilitychange', () => {
      if (!doc.hidden) {
        syncInstallVisibility();
        checkForUpdates(false);
      }
    });

    // Observe screen-mode changes from whole-canvas.js so update prompts & install button only appear safely on Title Screen
    if (typeof MutationObserver === 'function') {
      const attrObserver = new MutationObserver(() => {
        const nextMode = doc.documentElement.getAttribute('data-screen-mode') || 'title';
        if (nextMode !== screenMode) {
          screenMode = nextMode;
          if (screenMode === 'title') {
            updateDismissed = false;
            checkForUpdates(false);
          }
          syncInstallVisibility();
          syncUpdateBanner();
        }
      });
      attrObserver.observe(doc.documentElement, {
        attributes: true,
        attributeFilter: ['data-screen-mode'],
      });
    }

    if (I18N) {
      I18N.onChange(syncShellUI);
    }

    syncShellUI();
    syncInstallVisibility();
    syncOfflineIndicator();
    syncUpdateBanner();
    registerServiceWorker();
  }

  return { SAVE_KEYS, exportSavePayload, importSavePayload, mount };
});
