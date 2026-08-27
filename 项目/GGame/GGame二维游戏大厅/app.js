import {
  ABILITIES,
  GAMES,
  abilityByKey,
  gamesForAbility
} from './data/games.js';
import { loadState, saveState } from './lib/storage.js';
import { completeGame } from './lib/progression.js';

const startScreen = document.getElementById('start-screen');
const abilityScreen = document.getElementById('ability-screen');
const projectList = document.getElementById('project-list');
const progressSummary = document.getElementById('progress-summary');
const radarPolygon = document.getElementById('ability-radar-polygon');
const radarScoreList = document.getElementById('radar-score-list');
const abilityTotalScore = document.getElementById('ability-total-score');
const toastElement = document.getElementById('toast');

const loaded = loadState(window.localStorage);
let state = loaded.state;
let toastTimer = null;

function showToast(message) {
  toastElement.textContent = message;
  toastElement.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastElement.classList.remove('is-visible');
  }, 2200);
}

function persist() {
  const saved = saveState(window.localStorage, state);
  if (!saved.ok) showToast('本次进度无法保存。');
  return saved.ok;
}

function formatScore(value) {
  const rounded = Math.round((Number(value) || 0) * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function radarPoint(index, value) {
  const centerX = 140;
  const centerY = 130;
  const radius = 106 * Math.max(0, Math.min(100, Number(value) || 0)) / 100;
  const angle = (-90 + index * 60) * Math.PI / 180;
  return {
    x: centerX + Math.cos(angle) * radius,
    y: centerY + Math.sin(angle) * radius
  };
}

function renderRadar() {
  const values = ABILITIES.map(ability => (
    Math.max(0, Math.min(100, Number(state.abilities[ability.key]) || 0))
  ));
  const points = values.map((value, index) => {
    const point = radarPoint(index, value);
    return `${point.x.toFixed(2)},${point.y.toFixed(2)}`;
  });

  radarPolygon.setAttribute('points', points.join(' '));
  radarPolygon.dataset.values = values.map(formatScore).join(',');
  radarPolygon.setAttribute(
    'aria-label',
    ABILITIES.map((ability, index) => `${ability.name}${formatScore(values[index])}`).join('，')
  );

  const scoreItems = ABILITIES.map((ability, index) => {
    const item = document.createElement('div');
    const label = document.createElement('span');
    const value = document.createElement('strong');
    item.className = 'radar-score-item';
    item.dataset.radarScore = ability.key;
    item.style.setProperty('--ability-color', ability.color);
    label.className = 'radar-score-label';
    label.textContent = ability.name;
    value.className = 'radar-score-value';
    value.textContent = formatScore(values[index]);
    item.append(label, value);
    return item;
  });
  radarScoreList.replaceChildren(...scoreItems);

  const total = values.reduce((sum, value) => sum + value, 0);
  abilityTotalScore.textContent = formatScore(total);
}

function renderProgress() {
  progressSummary.dataset.xp = String(state.progress.xp);
  progressSummary.textContent = '';
  renderRadar();
}

function renderProject(game) {
  const button = document.createElement('button');
  const iconSlot = document.createElement('span');
  const icon = document.createElement('img');
  const name = document.createElement('span');
  const ability = abilityByKey(game.zone);

  button.type = 'button';
  button.className = 'project-button';
  button.dataset.gameId = game.id;
  button.dataset.primaryAbility = game.zone;
  button.style.setProperty('--ability-color', ability?.color || '#67d9ff');
  button.setAttribute('aria-label', `进入${game.name}`);
  iconSlot.className = 'project-icon-slot';
  icon.className = 'project-icon';
  icon.src = game.icon;
  icon.loading = 'eager';
  icon.decoding = 'async';
  icon.alt = '';
  icon.setAttribute('aria-hidden', 'true');
  iconSlot.append(icon);
  name.className = 'project-name';
  name.textContent = game.name;
  button.append(iconSlot, name);
  button.addEventListener('click', () => openGame(game));
  return button;
}

function renderAbilityLane(ability) {
  const lane = document.createElement('section');
  const title = document.createElement('h2');
  const games = document.createElement('div');

  lane.className = 'ability-lane';
  lane.dataset.abilityLane = ability.key;
  lane.style.setProperty('--ability-color', ability.color);
  title.className = 'ability-lane-title';
  title.textContent = ability.name;
  games.className = 'ability-lane-projects';
  games.replaceChildren(...gamesForAbility(ability.key).map(renderProject));
  lane.append(title, games);
  return lane;
}

function renderAllProjects() {
  projectList.replaceChildren(...ABILITIES.map(renderAbilityLane));
}

function gameUrl(game) {
  const url = new URL(game.path, window.location.href);
  url.searchParams.set('from', 'ggame-2d-hub');
  url.searchParams.set('gameId', game.id);
  return url;
}

function playerUrl(game) {
  const url = new URL('./play.html', window.location.href);
  url.searchParams.set('src', gameUrl(game).href);
  url.searchParams.set('gameId', game.id);
  return url;
}

function openGame(game) {
  state.navigation.selectedAbility = game.zone;
  state.navigation.lastGameId = game.id;
  persist();
  window.location.assign(playerUrl(game).href);
}

function isReturnVisit() {
  const params = new URLSearchParams(window.location.search);
  return params.get('v') === 'return-hub'
    || params.get('return') === 'hub'
    || params.has('fromGame');
}

function returnedGameFromLocation() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('fromGame')
    || params.get('gameId')
    || state.navigation.lastGameId;
  return GAMES.find(game => game.id === id) ?? null;
}

function restoreReturnContext() {
  if (!isReturnVisit() && !state.navigation.lastGameId) return null;
  const game = returnedGameFromLocation();
  if (!game) return null;

  const result = completeGame(state, game, { now: Date.now() });
  state = result.state;
  state.navigation.selectedAbility = game.zone;
  state.navigation.lastGameId = null;
  persist();
  renderProgress();

  const gains = Object.entries(result.summary.gains)
    .map(([key, value]) => `${abilityByKey(key)?.name || key}+${formatScore(value)}`)
    .join(' ');
  if (result.summary.xp > 0 || gains) {
    showToast(
      `${game.name} 成长已记录 +${result.summary.xp}XP${gains ? ` ${gains}` : ''}`
    );
  }
  window.history.replaceState({}, '', window.location.pathname);
  return game;
}

function requestPortraitOrientation() {
  const orientation = window.screen && window.screen.orientation;
  if (!orientation || typeof orientation.lock !== 'function') return;
  orientation.lock('portrait').catch(() => {});
}

function showProjectHome() {
  startScreen.hidden = true;
  abilityScreen.hidden = false;
  renderProgress();
  renderAllProjects();
  persist();
  restoreReturnContext();
  if (!loaded.persistent) showToast(loaded.warning || '本次进度无法保存。');
}

document.getElementById('enter-lobby').addEventListener('click', () => {
  requestPortraitOrientation();
  showProjectHome();
});

if (isReturnVisit()) showProjectHome();
