(function () {
  'use strict';

  const params = new URLSearchParams(window.location.search);
  const source = params.get('src');
  const frame = document.getElementById('game-frame');
  const error = document.getElementById('player-error');

  function showError() {
    frame.hidden = true;
    error.hidden = false;
  }

  function returnToLobby() {
    const lobbyURL = new URL('./index.html', window.location.href);
    lobbyURL.search = '';
    lobbyURL.hash = '';
    lobbyURL.searchParams.set('v', 'return-hub');

    const gameId = params.get('gameId');
    if (gameId) lobbyURL.searchParams.set('fromGame', gameId);
    window.location.assign(lobbyURL.href);
  }

  window.addEventListener('message', event => {
    if (event.source !== frame.contentWindow) return;
    if (!event.data || event.data.type !== 'ggame:exit-confirmed') return;
    returnToLobby();
  });

  if (!source) {
    showError();
    return;
  }

  try {
    const gameURL = new URL(source, window.location.href);
    const sameProtocol = gameURL.protocol === window.location.protocol;
    const isGamePath = decodeURIComponent(gameURL.pathname).includes(
      '/项目/GGame/GGame游戏研发/游戏项目分支/'
    );
    if (!sameProtocol || !isGamePath) throw new Error('Invalid game source');
    frame.src = gameURL.href;
  } catch (_) {
    showError();
  }
})();
