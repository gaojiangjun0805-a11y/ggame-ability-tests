(function () {
  'use strict';

  const CONTROL_ID = 'hubReturnBtn';
  const OVERLAY_ID = 'ggameExitOverlay';

  function playerHref() {
    const source = new URL(window.location.href);
    const parts = source.pathname.split('/');
    const decoded = parts.map(part => {
      try {
        return decodeURIComponent(part);
      } catch (_) {
        return part;
      }
    });
    let pivot = -1;

    ['写程序', 'coding', 'g-workspace', 'workspace'].forEach(marker => {
      const index = decoded.lastIndexOf(marker);
      if (index > pivot) pivot = index;
    });

    const target = pivot >= 0
      ? new URL(source.href)
      : new URL('../../../GGame二维游戏大厅/play.html', source.href);
    if (pivot >= 0) {
      target.pathname = `${parts.slice(0, pivot + 1).join('/')}/项目/GGame/GGame二维游戏大厅/play.html`;
    }
    target.search = '';
    target.hash = '';
    target.searchParams.set('src', source.href);
    const gameId = source.searchParams.get('gameId');
    if (gameId) target.searchParams.set('gameId', gameId);
    return target.href;
  }

  if (window.top === window.self && window.innerWidth > 430) {
    window.location.replace(playerHref());
    return;
  }

  function lobbyHref() {
    const url = new URL(window.location.href);
    const parts = url.pathname.split('/');
    const decoded = parts.map(part => {
      try {
        return decodeURIComponent(part);
      } catch (_) {
        return part;
      }
    });
    let pivot = -1;

    ['写程序', 'coding', 'g-workspace', 'workspace'].forEach(marker => {
      const index = decoded.lastIndexOf(marker);
      if (index > pivot) pivot = index;
    });

    const target = pivot >= 0
      ? new URL(url.href)
      : new URL('../../../GGame二维游戏大厅/index.html', url.href);

    if (pivot >= 0) {
      target.pathname = `${parts.slice(0, pivot + 1).join('/')}/项目/GGame/GGame二维游戏大厅/index.html`;
    }

    target.search = '';
    target.hash = '';
    target.searchParams.set('v', 'return-hub');

    const gameId = url.searchParams.get('gameId');
    if (gameId) target.searchParams.set('fromGame', gameId);
    return target.href;
  }

  function mount() {
    if (!document.body || document.getElementById(OVERLAY_ID)) return;

    document.getElementById('hubReturnStyle')?.remove();
    document.getElementById(CONTROL_ID)?.remove();

    const style = document.createElement('style');
    style.id = 'ggameExitStyle';
    style.textContent = `
      #${CONTROL_ID}{
        position:fixed;left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));
        z-index:2147483645;width:42px;height:42px;padding:0;border:1px solid rgba(255,255,255,.26);
        border-radius:50%;display:grid;place-items:center;background:rgba(7,15,31,.76);color:#fff;
        font:500 25px/1 system-ui,-apple-system,"PingFang SC",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.32);
        backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);cursor:pointer;-webkit-tap-highlight-color:transparent;
      }
      #${CONTROL_ID}:active{transform:scale(.94)}
      #${CONTROL_ID}:focus-visible,.ggame-exit-action:focus-visible{outline:2px solid #62e8dc;outline-offset:3px}
      #${OVERLAY_ID}[hidden]{display:none!important}
      #${OVERLAY_ID}{
        position:fixed;inset:0;z-index:2147483646;display:grid;place-items:center;padding:24px;
        background:rgba(0,5,16,.68);backdrop-filter:blur(9px);-webkit-backdrop-filter:blur(9px);
        font-family:system-ui,-apple-system,"PingFang SC",sans-serif;
      }
      .ggame-exit-dialog{
        width:min(100%,310px);box-sizing:border-box;padding:24px 20px 18px;border:1px solid rgba(112,226,255,.28);
        border-radius:22px;background:linear-gradient(155deg,rgba(20,34,59,.98),rgba(7,14,29,.98));
        color:#f7fbff;text-align:center;box-shadow:0 26px 80px rgba(0,0,0,.5),inset 0 1px rgba(255,255,255,.06);
      }
      .ggame-exit-dialog h2{margin:0;font-size:20px;line-height:1.3;letter-spacing:.02em}
      .ggame-exit-dialog p{margin:10px 0 22px;color:#aebbd0;font-size:14px;line-height:1.55}
      .ggame-exit-actions{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      #${OVERLAY_ID} .ggame-exit-action{
        box-sizing:border-box!important;display:flex!important;width:100%!important;min-width:0!important;max-width:none!important;
        height:44px!important;min-height:44px!important;max-height:44px!important;padding:0 12px!important;
        align-items:center!important;justify-content:center!important;border:1px solid rgba(255,255,255,.18);border-radius:13px;
        background:rgba(255,255,255,.07);color:#eaf2ff;font:600 14px/1 system-ui,-apple-system,"PingFang SC",sans-serif;
        white-space:nowrap!important;writing-mode:horizontal-tb!important;text-orientation:mixed!important;
        word-break:keep-all!important;overflow-wrap:normal!important;cursor:pointer;
      }
      #${OVERLAY_ID} .ggame-exit-action--confirm{border-color:rgba(87,225,211,.42);background:linear-gradient(135deg,#36cabb,#1da7c4);color:#03131d}
    `;
    document.head.appendChild(style);

    const exitButton = document.createElement('button');
    exitButton.id = CONTROL_ID;
    exitButton.type = 'button';
    exitButton.textContent = '←';
    exitButton.setAttribute('aria-label', '退出当前游戏');
    exitButton.title = '退出当前游戏';

    const overlay = document.createElement('div');
    overlay.id = OVERLAY_ID;
    overlay.hidden = true;
    overlay.innerHTML = `
      <section class="ggame-exit-dialog" role="dialog" aria-modal="true" aria-labelledby="ggameExitTitle" aria-describedby="ggameExitDescription">
        <h2 id="ggameExitTitle">退出当前游戏？</h2>
        <p id="ggameExitDescription">当前游戏进度可能不会保存，确定要返回首页吗？</p>
        <div class="ggame-exit-actions">
          <button class="ggame-exit-action" id="ggameExitCancel" type="button">继续游戏</button>
          <button class="ggame-exit-action ggame-exit-action--confirm" id="ggameExitConfirm" type="button">退出</button>
        </div>
      </section>
    `;

    const cancelButton = overlay.querySelector('#ggameExitCancel');
    const confirmButton = overlay.querySelector('#ggameExitConfirm');

    function closeDialog() {
      overlay.hidden = true;
      document.documentElement.style.removeProperty('overflow');
      exitButton.focus({ preventScroll: true });
    }

    function openDialog() {
      overlay.hidden = false;
      document.documentElement.style.setProperty('overflow', 'hidden');
      cancelButton.focus({ preventScroll: true });
    }

    exitButton.addEventListener('click', openDialog);
    cancelButton.addEventListener('click', closeDialog);
    confirmButton.addEventListener('click', () => {
      if (window.top === window.self) {
        window.location.assign(lobbyHref());
        return;
      }

      window.parent.postMessage({
        type: 'ggame:exit-confirmed',
        gameId: new URL(window.location.href).searchParams.get('gameId') || ''
      }, '*');
    });
    overlay.addEventListener('click', event => {
      if (event.target === overlay) closeDialog();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !overlay.hidden) closeDialog();
    });

    document.body.append(exitButton, overlay);
  }

  if (document.readyState !== 'complete') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 0), { once: true });
  } else {
    mount();
  }
})();
