// Tema ve arka plan seçimini tutar, tarayıcıda saklar ve <html data-theme="..."> özelliğine yazar.
import { useEffect, useMemo, useState } from 'react';
import { SettingsContext } from '../context/settings.js';
import { DEFAULT_THEME, isTheme } from '../data/themes.js';
import { backgrounds, isBackground } from '../data/backgrounds.js';

// Saklanan değer geçersizse (ör. silinmiş bir tema) varsayılana dön.
function stored(key, isValid, fallback) {
  const value = localStorage.getItem(key);
  return isValid(value) ? value : fallback;
}

export default function SettingsProvider({ children }) {
  const [theme, setTheme] = useState(() => stored('aura-theme', isTheme, DEFAULT_THEME));
  // Giriş ekranı (Genel Bakış) ve diğer sayfalar için ayrı arka plan seçilebilir.
  const [homeBackground, setHomeBackground] = useState(() => stored('aura-bg-home', isBackground, 'lavender'));
  const [pageBackground, setPageBackground] = useState(() => stored('aura-bg-pages', isBackground, backgrounds[1].id));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('aura-theme', theme);
  }, [theme]);

  useEffect(() => localStorage.setItem('aura-bg-home', homeBackground), [homeBackground]);
  useEffect(() => localStorage.setItem('aura-bg-pages', pageBackground), [pageBackground]);

  const value = useMemo(
    () => ({ theme, setTheme, homeBackground, setHomeBackground, pageBackground, setPageBackground }),
    [theme, homeBackground, pageBackground],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}
