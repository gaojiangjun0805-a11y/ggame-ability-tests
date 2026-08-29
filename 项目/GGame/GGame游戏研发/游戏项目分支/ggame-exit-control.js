(function () {
  'use strict';

  const CONTROL_ID = 'hubReturnBtn';
  const GAME_ID = new URL(window.location.href).searchParams.get('gameId') || '';

  if (GAME_ID) {
    document.documentElement.dataset.ggameGameId = GAME_ID;
  }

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
    if (!document.body || document.getElementById('ggameExitStyle')) return;

    document.getElementById('hubReturnStyle')?.remove();
    document.getElementById(CONTROL_ID)?.remove();
    document.getElementById('ggameExitOverlay')?.remove();

    const style = document.createElement('style');
    style.id = 'ggameExitStyle';
    style.textContent = `
      #${CONTROL_ID}{
        position:fixed;left:max(10px,env(safe-area-inset-left));top:max(10px,env(safe-area-inset-top));
        z-index:2147483645;width:44px;min-width:44px;max-width:44px;height:44px;padding:0;
        box-sizing:border-box;border:1px solid rgba(255,255,255,.26);
        border-radius:50%;display:grid!important;place-items:center;background:rgba(7,15,31,.76);color:#fff;
        font:500 25px/1 system-ui,-apple-system,"PingFang SC",sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.32);
        backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);cursor:pointer;-webkit-tap-highlight-color:transparent;
      }
      #${CONTROL_ID}:active{transform:scale(.94)}
      #${CONTROL_ID}:focus-visible{outline:2px solid #62e8dc;outline-offset:3px}

      html[data-ggame-game-id="black-white"] body[data-ggame-active-level] #level-top{
        padding-left:42px;
      }
      html[data-ggame-game-id="number-puzzle"] body[data-ggame-active-level] header h1{
        box-sizing:border-box;padding-left:52px;
      }
      html[data-ggame-game-id="brush-world"] body[data-ggame-active-level] #brand h1,
      html[data-ggame-game-id="brush-world"] body[data-ggame-active-level] #subtitle{
        box-sizing:border-box;padding-left:40px;
      }
      html[data-ggame-game-id="sand-blocks"] body[data-ggame-active-level] .hud{
        padding-left:52px;
      }
      html[data-ggame-game-id="snake-weave"] body[data-ggame-active-level] #hud .brand{
        padding-left:50px;
      }
      html[data-ggame-game-id="snake-weave"] body[data-ggame-active-level] #hud .brand h1{
        white-space:nowrap;
      }
      html[data-ggame-game-id="tangshi"] body[data-ggame-active-level] #back{
        display:none!important;
      }
      html[data-ggame-game-id="tangshi"] body[data-ggame-active-level] .game-title{
        margin-left:52px!important;
      }
      html[data-ggame-game-id="calendar"] body[data-ggame-active-level] #top>div:first-child{
        box-sizing:border-box;padding-left:52px;
      }
    `;
    document.head.appendChild(style);

    const exitButton = document.createElement('button');
    exitButton.id = CONTROL_ID;
    exitButton.type = 'button';
    exitButton.textContent = '←';
    exitButton.setAttribute('aria-label', '退出当前游戏');
    exitButton.title = '退出当前游戏';

    exitButton.addEventListener('click', () => {
      if (document.body.dataset.ggameActiveLevel) {
        window.location.reload();
        return;
      }

      if (window.top === window.self) {
        window.location.assign(lobbyHref());
        return;
      }

      window.parent.postMessage({
        type: 'ggame:exit-confirmed',
        gameId: new URL(window.location.href).searchParams.get('gameId') || ''
      }, '*');
    });

    document.body.appendChild(exitButton);
  }

  if (document.readyState !== 'complete') {
    document.addEventListener('DOMContentLoaded', () => setTimeout(mount, 0), { once: true });
  } else {
    mount();
  }
})();
