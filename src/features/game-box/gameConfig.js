export const gameBoxConfigKey = 'dami-game-box-config'
export const gameBoxDefaults = {
  word_match: { enabled: true, durationSeconds: 0, xp: 50, rounds: 6 },
  hangul_block: { enabled: true, durationSeconds: 0, xp: 50, rounds: 3 },
  audio_snap: { enabled: true, durationSeconds: 0, xp: 50, rounds: 3 },
  sentence_domino: { enabled: true, durationSeconds: 0, xp: 50, rounds: 3 },
}

export function readGameBoxConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(gameBoxConfigKey) || '{}')
    return Object.fromEntries(Object.entries(gameBoxDefaults).map(([id, defaults]) => [id, { ...defaults, ...(saved[id] ?? {}) }]))
  } catch { return structuredClone(gameBoxDefaults) }
}

export function saveGameBoxConfig(config) {
  localStorage.setItem(gameBoxConfigKey, JSON.stringify(config))
  window.dispatchEvent(new CustomEvent('dami-game-box-config-changed'))
}
