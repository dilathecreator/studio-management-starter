// Tek bir sayı kartı: ikon, büyük sayı ve etiket. Tıklanınca ilgili sayfaya gider.
import Icon from './Icon.jsx';

export default function StatCard({ label, value, icon, href }) {
  return (
    <a className="tile stat-card" href={href}>
      <span className="stat-icon"><Icon name={icon} size={22} /></span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-label">{label}</span>
    </a>
  );
}
