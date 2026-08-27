import { normalizeState } from './storage.js';

const RULES = {
  abilityCap: 100,
  difficultyBase: { '入门': 4, '进阶': 6, '高阶': 8 },
  xpBase: { '入门': 80, '进阶': 120, '高阶': 180 },
  performance: {
    complete: { multiplier: 1 },
    excellent: { multiplier: 1.15 },
    perfect: { multiplier: 1.25 }
  },
  repeat: { first: 1, newBest: 0.35, daily: 0.15, normal: 0 },
  xpRepeat: { first: 1, newBest: 0.55, daily: 0.35, normal: 0 }
};

const MODE_LABELS = {
  first: '首通',
  newBest: '新纪录',
  daily: '每日复练',
  normal: '本日已记录'
};

function round(value, precision = 3) {
  const factor = 10 ** precision;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

function dayKey(time) {
  return new Date(time).toISOString().slice(0, 10);
}

function currentRecord(state, game) {
  return state.progress.games?.[game.id] || {
    completed: false,
    completions: 0,
    firstAt: null,
    lastAt: null,
    lastDailyAt: null,
    bestScore: 0,
    bestRank: ''
  };
}

function completionMode(state, game, result, now) {
  const record = currentRecord(state, game);
  const first = !record.completed;
  const score = Number(result.score) || 0;
  const newBest = !first && score > 0 && score > (Number(record.bestScore) || 0);
  const daily = !first && !newBest && record.lastDailyAt !== dayKey(now);

  if (first) return 'first';
  if (newBest) return 'newBest';
  if (daily) return 'daily';
  return 'normal';
}

export function getPlayerLevel(xp = 0) {
  const safeXp = Math.max(0, Number(xp) || 0);
  return Math.max(1, Math.floor(Math.sqrt(safeXp / 180)) + 1);
}

export function previewCompletion(state, game, result = {}) {
  const now = Number.isFinite(Number(result.now))
    ? Number(result.now)
    : Date.now();
  const mode = completionMode(state, game, result, now);
  const performance = RULES.performance[result.performance]
    || RULES.performance.complete;
  const difficultyGain = RULES.difficultyBase[game.difficulty] || 4;
  const xpBase = RULES.xpBase[game.difficulty] || 80;
  const gains = {};

  for (const [key, weight] of Object.entries(game.abilities || {})) {
    const value = difficultyGain
      * weight
      * performance.multiplier
      * (RULES.repeat[mode] ?? 0);
    if (value > 0) gains[key] = round(value);
  }

  return {
    mode,
    label: MODE_LABELS[mode],
    xp: Math.max(0, Math.round(
      xpBase * performance.multiplier * (RULES.xpRepeat[mode] ?? 0)
    )),
    gains,
    now
  };
}

export function completeGame(inputState, game, result = {}) {
  const state = normalizeState(inputState);
  const summary = previewCompletion(state, game, result);
  const previous = currentRecord(state, game);
  const score = Number(result.score) || 0;
  const record = {
    completed: true,
    completions: Math.max(0, Math.round(Number(previous.completions) || 0)) + 1,
    firstAt: previous.firstAt || summary.now,
    lastAt: summary.now,
    lastDailyAt: previous.lastDailyAt || null,
    bestScore: Number(previous.bestScore) || 0,
    bestRank: String(previous.bestRank || '')
  };

  if (summary.mode === 'first' || summary.mode === 'daily') {
    record.lastDailyAt = dayKey(summary.now);
  }
  if (score > record.bestScore) {
    record.bestScore = score;
    record.bestRank = String(result.rank || record.bestRank || '');
  }

  state.progress.xp += summary.xp;
  state.progress.games[game.id] = record;

  for (const [key, value] of Object.entries(summary.gains)) {
    state.abilities[key] = Math.min(
      RULES.abilityCap,
      round((state.abilities[key] || 20) + value)
    );
  }

  state.progress.events.unshift({
    id: `${game.id}-${summary.now}`,
    type: 'project',
    gameId: game.id,
    gameName: game.name,
    mode: summary.mode,
    xp: summary.xp,
    gains: { ...summary.gains },
    at: summary.now
  });
  state.progress.events = state.progress.events.slice(0, 80);

  return {
    state,
    summary: {
      ...summary,
      level: getPlayerLevel(state.progress.xp)
    }
  };
}
