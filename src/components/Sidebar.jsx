// Sol taraftaki yüzen ikon menüsü. Aktif sayfa vurgulanır, Ayarlar en altta durur.
import Icon from './Icon.jsx';
import { navigation, settingsPage } from '../data/navigation.js';

function RailLink({ item, page }) {
  return (
    <a href={`#${item.id}`} className="rail-link" aria-current={page === item.id ? 'page' : undefined} data-label={item.label}>
      <Icon name={item.icon} />
      <span className="sr-only">{item.label}</span>
    </a>
  );
}

export default function Sidebar({ page }) {
  return (
    <nav className="rail glass" aria-label="Ana menü">
      <a className="rail-brand" href="#home" aria-label="Aura Yoga Studio ana sayfa">
        <Icon name="lotus" size={24} />
      </a>
      {navigation.map((item) => <RailLink key={item.id} item={item} page={page} />)}
      <span className="rail-divider" aria-hidden="true" />
      <RailLink item={settingsPage} page={page} />
    </nav>
  );
}
