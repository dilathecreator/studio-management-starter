// Temalar. Renk değerlerinin kendisi styles/themes.css içinde; burada ad ve önizleme renkleri var.
export const themes = [
  { id: 'light', name: 'Light', swatch: ['#ffffff', '#e9e9ee', '#0a84ff'] },
  { id: 'dark', name: 'Dark', swatch: ['#1c1c1e', '#2c2c2e', '#64d2ff'] },
  { id: 'monokai', name: 'Monokai', swatch: ['#272822', '#f92672', '#a6e22e'] },
  { id: 'tokyo-night', name: 'Tokyo Night', swatch: ['#1a1b26', '#7aa2f7', '#bb9af7'] },
  { id: 'sakura', name: 'Sakura', swatch: ['#fff0f5', '#f6b6c8', '#e0628d'] },
  { id: 'lavender', name: 'Lavender', swatch: ['#f4efff', '#cdbcf5', '#8b6fd6'] },
  { id: 'samurai-red', name: 'Samurai Red', swatch: ['#1c1010', '#d7263d', '#e8b04b'] },
  { id: 'ajna-blue', name: 'Ajna Blue', swatch: ['#121634', '#5b6cff', '#9fb0ff'] },
  { id: 'earth-green', name: 'Earth Green', swatch: ['#eef1e6', '#7d9a5f', '#b08a4f'] },
];

export const DEFAULT_THEME = 'light';
export const isTheme = (id) => themes.some((theme) => theme.id === id);
