// data-weather.js — 36 weather patterns: 6 skies x 6 winds, each with real
// effects on gusts, visibility and the island's pendulum sway.

export const SKIES = [
  { name: 'Golden Hour', gust: 0.2, vis: 1.0, sway: 0.4, tint: '#ffb26b' },
  { name: 'Trade-Wind Clear', gust: 0.5, vis: 1.0, sway: 0.8, tint: '#7fd4ff' },
  { name: 'Monsoon Wall', gust: 1.6, vis: 0.55, sway: 2.2, tint: '#5b7a99' },
  { name: 'Volcano Ash', gust: 0.9, vis: 0.4, sway: 1.1, tint: '#8a6d5a' },
  { name: 'Starlit Calm', gust: 0.1, vis: 0.85, sway: 0.3, tint: '#2b3a67' },
  { name: 'Cyclone Fringe', gust: 2.4, vis: 0.35, sway: 3.4, tint: '#3d5a73' },
];

export const WINDS = [
  { name: 'Tailwind', drift: -0.4 }, { name: 'Headwind', drift: 0.5 },
  { name: 'Crosswind L', drift: -1.2 }, { name: 'Crosswind R', drift: 1.2 },
  { name: 'Thermal Rise', drift: 0.0 }, { name: 'Downdraft', drift: 0.8 },
];

// 6 skies x 6 winds = 36 honest weather patterns.
export const WEATHER_PATTERNS = SKIES.flatMap((sky) =>
  WINDS.map((wind) => ({
    name: `${sky.name} · ${wind.name}`,
    gust: sky.gust, vis: sky.vis, sway: sky.sway, tint: sky.tint, drift: wind.drift,
  })));

export const weatherCount = () => WEATHER_PATTERNS.length;
export const patternAt = (i) => WEATHER_PATTERNS[i % WEATHER_PATTERNS.length];
