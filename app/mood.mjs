// Internal weather-mood keys only. Never surface mood IDs or labels in the UI.
export const MOODS = Object.freeze([
  'calm', 'storm', 'rain', 'high-uv', 'harsh-sun', 'overcast', 'sunny', 'hot', 'cold', 'night'
]);

export const THEME_COLORS = Object.freeze({
  calm: { light: '#e7eef2', dark: '#10141a' },
  storm: { light: '#d0dbe6', dark: '#090e14' },
  rain: { light: '#dce8ef', dark: '#0c1218' },
  'high-uv': { light: '#f3e8df', dark: '#17120e' },
  'harsh-sun': { light: '#f5f0dc', dark: '#16140e' },
  overcast: { light: '#e6e9e7', dark: '#121416' },
  sunny: { light: '#f0eee6', dark: '#141210' },
  hot: { light: '#f2ebe4', dark: '#16110e' },
  cold: { light: '#e4eef6', dark: '#0d1218' },
  night: { light: '#e4e8ee', dark: '#0a0e14' }
});

const finite = value => typeof value === 'number' && Number.isFinite(value);

// Resolve from the current hour row only. Priority matches the proposal.
export function resolveMood(row) {
  if (!row || typeof row !== 'object') return 'calm';
  const amount = row.amount, prob = row.prob, uv = row.uv, sun = row.sun, temp = row.temp, day = row.day;
  if (finite(amount) && (amount >= 2 || (amount >= 1 && finite(prob) && prob >= 70))) return 'storm';
  if ((finite(amount) && amount >= 0.2) || (finite(prob) && prob >= 60)) return 'rain';
  if (finite(uv) && uv >= 8) return 'high-uv';
  if (day === 1 && finite(sun) && sun >= 50) return 'harsh-sun';
  if (day === 1 && sun !== null && finite(sun) && sun < 15) return 'overcast';
  if (day === 1 && finite(sun) && sun >= 30) return 'sunny';
  if (finite(temp) && temp >= 30) return 'hot';
  if (finite(temp) && temp <= 5) return 'cold';
  if (day === 0) return 'night';
  return 'calm';
}

export function applyWeatherMood(mood, { document: doc = typeof document !== 'undefined' ? document : null } = {}) {
  if (!doc?.documentElement) return 'calm';
  const id = MOODS.includes(mood) ? mood : 'calm';
  doc.documentElement.dataset.weatherMood = id;
  const colors = THEME_COLORS[id];
  const light = doc.querySelector('meta[name="theme-color"][media="(prefers-color-scheme: light)"]');
  const dark = doc.querySelector('meta[name="theme-color"][media="(prefers-color-scheme: dark)"]');
  if (light) light.setAttribute('content', colors.light);
  if (dark) dark.setAttribute('content', colors.dark);
  return id;
}
