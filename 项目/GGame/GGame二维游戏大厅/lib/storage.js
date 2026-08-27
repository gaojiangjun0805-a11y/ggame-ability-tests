export const STORAGE_KEY = 'ggame-2d-hub-v1';
export const LEGACY_KEY = 'ggame-hub-v1';
export const LEGACY_PLAYER_KEY = 'ggame-hub-player-id';
export const LEGACY_ACCOUNT_PREFIX = 'ggame-hub-v1:player:';

const ABILITY_KEYS = ['space', 'logic', 'memory', 'observe', 'create', 'calc'];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function clamp(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number)
    ? Math.max(min, Math.min(max, number))
    : fallback;
}

function objectOrEmpty(value) {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? clone(value)
    : {};
}

function parseObject(value) {
  if (!value) return null;
  const parsed = JSON.parse(value);
  return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
    ? parsed
    : null;
}

export function createDefaultState() {
  return {
    version: 1,
    profile: { mode: 'local-guest' },
    abilities: Object.fromEntries(ABILITY_KEYS.map(key => [key, 20])),
    progress: {
      xp: 0,
      games: {},
      events: []
    },
    navigation: {
      selectedAbility: null,
      lastGameId: null
    },
    deferred: {
      unlocks: {}
    }
  };
}

export function normalizeState(raw = {}) {
  const base = createDefaultState();
  return {
    ...base,
    abilities: Object.fromEntries(
      ABILITY_KEYS.map(key => [
        key,
        clamp(raw.abilities?.[key], 0, 100, 20)
      ])
    ),
    progress: {
      xp: Math.max(0, Math.round(Number(raw.progress?.xp) || 0)),
      games: objectOrEmpty(raw.progress?.games),
      events: Array.isArray(raw.progress?.events)
        ? clone(raw.progress.events.slice(0, 80))
        : []
    },
    navigation: {
      selectedAbility: ABILITY_KEYS.includes(raw.navigation?.selectedAbility)
        ? raw.navigation.selectedAbility
        : null,
      lastGameId: typeof raw.navigation?.lastGameId === 'string'
        ? raw.navigation.lastGameId
        : null
    },
    deferred: {
      unlocks: objectOrEmpty(raw.deferred?.unlocks)
    }
  };
}

export function migrateLegacyState(raw = {}) {
  return normalizeState({
    abilities: raw.abilities,
    progress: raw.progress,
    deferred: {
      unlocks: raw.progress?.unlocks || {}
    }
  });
}

export function loadState(storage) {
  const fallback = {
    state: createDefaultState(),
    persistent: true,
    migrated: false,
    warning: ''
  };

  try {
    const current = parseObject(storage.getItem(STORAGE_KEY));
    if (current) {
      return {
        state: normalizeState(current),
        persistent: true,
        migrated: false,
        warning: ''
      };
    }

    const playerId = String(storage.getItem(LEGACY_PLAYER_KEY) || '').trim();
    const legacyKeys = playerId
      ? [`${LEGACY_ACCOUNT_PREFIX}${playerId}`, LEGACY_KEY]
      : [LEGACY_KEY];

    for (const key of legacyKeys) {
      const legacy = parseObject(storage.getItem(key));
      if (legacy) {
        return {
          state: migrateLegacyState(legacy),
          persistent: true,
          migrated: true,
          warning: ''
        };
      }
    }

    return fallback;
  } catch (error) {
    return {
      ...fallback,
      persistent: false,
      warning: '本次进度无法保存。',
      error
    };
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(normalizeState(state)));
    return { ok: true };
  } catch (error) {
    return { ok: false, error };
  }
}
