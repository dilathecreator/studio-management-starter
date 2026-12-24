// Üst bar: selamlama, bugünün tarihi, hızlı tema değiştirici ve çıkış butonu.
import Icon from './Icon.jsx';
import useNow from '../hooks/useNow.js';
import { longToday, studioMinutes } from '../utils/date.js';
import { studio } from '../data/studioData.js';
import { themes } from '../data/themes.js';
import { useSettings } from '../context/settings.js';
import { useAuth } from '../context/auth.js';

function greeting(minutes) {
  if (minutes < 5 * 60) return 'İyi geceler';
  if (minutes < 12 * 60) return 'Günaydın';
  if (minutes < 18 * 60) return 'İyi günler';
  return 'İyi akşamlar';
}

export default function Topbar() {
  const now = useNow();
  const { theme, setTheme } = useSettings();
  const { logout } = useAuth();

  return (
    <header className="topbar glass">
      <div className="topbar-user">
        <span className="avatar" aria-hidden="true">{studio.manager.slice(0, 1)}</span>
        <div>
          <strong>{greeting(studioMinutes(now))}, {studio.manager}</strong>
          <span>{studio.name}</span>
        </div>
      </div>

      <span className="date-chip">{longToday(now)}</span>

      <div className="topbar-tools">
        <label className="theme-select">
          <span className="sr-only">Tema</span>
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            {themes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <a className="icon-button" href="#settings" aria-label="Ayarlar"><Icon name="settings" /></a>
        <button type="button" className="icon-button" aria-label="Çıkış yap" title="Çıkış yap" onClick={logout}>
          <Icon name="logout" />
        </button>
      </div>
    </header>
  );
}
