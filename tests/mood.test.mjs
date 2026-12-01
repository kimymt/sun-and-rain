import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveMood, applyWeatherMood, MOODS, THEME_COLORS } from '../app/mood.mjs';

const row = overrides => ({
  amount: 0, prob: 10, uv: 2, sun: 20, temp: 18, day: 1, ...overrides
});

test('mood priority: storm beats rain and high UV', () => {
  assert.equal(resolveMood(row({ amount: 2.5, prob: 90, uv: 10, sun: 55 })), 'storm');
  assert.equal(resolveMood(row({ amount: 1.2, prob: 70 })), 'storm');
});

test('mood priority: rain before high UV and harsh sun', () => {
  assert.equal(resolveMood(row({ amount: 0.3, uv: 9, sun: 55 })), 'rain');
  assert.equal(resolveMood(row({ amount: 0, prob: 60, uv: 9 })), 'rain');
});

test('high UV and harsh sun beat ordinary sunny', () => {
  assert.equal(resolveMood(row({ uv: 8, sun: 55 })), 'high-uv');
  assert.equal(resolveMood(row({ uv: 7.9, sun: 50 })), 'harsh-sun');
  assert.equal(resolveMood(row({ uv: 4, sun: 38 })), 'sunny');
});

test('daytime overcast and temperature modifiers', () => {
  assert.equal(resolveMood(row({ sun: 10, temp: 32 })), 'overcast');
  assert.equal(resolveMood(row({ sun: 20, temp: 32 })), 'hot');
  assert.equal(resolveMood(row({ sun: 20, temp: 5 })), 'cold');
  assert.equal(resolveMood(row({ sun: null, day: 1, temp: 18 })), 'calm');
});

test('night is current-hour is_day === 0 only', () => {
  assert.equal(resolveMood(row({ day: 0, sun: 0, uv: 0, temp: 12 })), 'night');
  assert.equal(resolveMood(row({ day: 1, sun: 20, temp: 12 })), 'calm');
});

test('missing or empty rows fall back to calm', () => {
  assert.equal(resolveMood(null), 'calm');
  assert.equal(resolveMood({}), 'calm');
  assert.equal(resolveMood(row({
    amount: null, prob: null, uv: null, sun: null, temp: null, day: null
  })), 'calm');
});

test('every mood has theme colors for light and dark', () => {
  for (const id of MOODS) {
    assert.match(THEME_COLORS[id].light, /^#[0-9a-f]{6}$/i);
    assert.match(THEME_COLORS[id].dark, /^#[0-9a-f]{6}$/i);
  }
});

test('applyWeatherMood sets data attribute and theme-color metas silently', () => {
  const doc = {
    documentElement: { dataset: {} },
    metas: {
      light: { content: '#e7eef2', setAttribute(name, value) { if (name === 'content') this.content = value; } },
      dark: { content: '#10141a', setAttribute(name, value) { if (name === 'content') this.content = value; } }
    },
    querySelector(selector) {
      if (selector.includes('light')) return this.metas.light;
      if (selector.includes('dark')) return this.metas.dark;
      return null;
    }
  };
  assert.equal(applyWeatherMood('high-uv', { document: doc }), 'high-uv');
  assert.equal(doc.documentElement.dataset.weatherMood, 'high-uv');
  assert.equal(doc.metas.light.content, THEME_COLORS['high-uv'].light);
  assert.equal(doc.metas.dark.content, THEME_COLORS['high-uv'].dark);
  assert.equal(applyWeatherMood('not-a-mood', { document: doc }), 'calm');
  assert.equal(doc.documentElement.dataset.weatherMood, 'calm');
});
