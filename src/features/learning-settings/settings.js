export const avatars = { bear: '🐻', cat: '🐱', rabbit: '🐰', fox: '🦊' }
export const inkColors = { green: '#315d49', blue: '#28617d', rose: '#a04855', charcoal: '#282d36' }

export const defaultSettings = {
  name: '', avatar: 'bear', goal: 3, topik: 'TOPIK I', grid: 'cross', ink: 'green',
  hints: true, companion: true, sound: false, vibration: false,
  theme: 'paper', fontSize: 'normal', reducedMotion: false, ambient: false,
  practice: { date: '', letters: [] },
}

export function normalizeSettings(value) {
  const saved = value ?? {}
  const settings = { ...defaultSettings }
  for (const key of ['hints', 'companion', 'sound', 'vibration', 'reducedMotion', 'ambient']) {
    if (typeof saved[key] === 'boolean') settings[key] = saved[key]
  }
  if (typeof saved.name === 'string') settings.name = saved.name.trim().slice(0, 40)
  if (Object.hasOwn(avatars, saved.avatar)) settings.avatar = saved.avatar
  if (Object.hasOwn(inkColors, saved.ink)) settings.ink = saved.ink
  if (Number.isInteger(saved.goal) && saved.goal >= 1 && saved.goal <= 10) settings.goal = saved.goal
  if (['TOPIK I', 'TOPIK II'].includes(saved.topik)) settings.topik = saved.topik
  if (['cross', 'diagonal'].includes(saved.grid)) settings.grid = saved.grid
  if (['auto', 'paper', 'mint', 'lavender'].includes(saved.theme)) settings.theme = saved.theme
  if (['small', 'normal', 'large'].includes(saved.fontSize)) settings.fontSize = saved.fontSize
  if (typeof saved.practice?.date === 'string' && Array.isArray(saved.practice.letters)) {
    settings.practice = { date: saved.practice.date, letters: [...new Set(saved.practice.letters.filter(letter => typeof letter === 'string'))] }
  }
  return settings
}

export function practiceToday(practice, date = new Date()) {
  const today = date.toDateString()
  return practice.date === today ? practice : { date: today, letters: [] }
}

export function recordLetter(practice, letter, date) {
  const today = practiceToday(practice, date)
  return today.letters.includes(letter) ? today : { ...today, letters: [...today.letters, letter] }
}
