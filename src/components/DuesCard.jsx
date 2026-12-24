// Genel Bakış'taki aidat kartı: bu ayın raporu (API'de hesaplanır). Halka: kayıtlı aidatların yüzde kaçı ödendi.
import Icon from './Icon.jsx';
import { money } from '../utils/date.js';
import { href } from '../utils/route.js';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function DuesCard({ report }) {
  const total = report.monthPaidCount + report.monthPendingCount;
  const percent = total ? Math.round((report.monthPaidCount / total) * 100) : 0;

  if (total === 0) {
    return (
      <div className="next-empty">
        <Icon name="coin" size={26} />
        <p>Bu ay için aidat kaydı yok.</p>
        <a className="pill-button small" href={href('finance')}>Finans’ta oluştur</a>
      </div>
    );
  }

  return (
    <div className="dues">
      <div className="ring" role="img" aria-label={`Bu ayın aidatlarının yüzde ${percent} kadarı ödendi`}>
        <svg viewBox="0 0 120 120">
          <circle className="ring-track" cx="60" cy="60" r={RADIUS} />
          <circle className="ring-value" cx="60" cy="60" r={RADIUS}
            strokeDasharray={CIRCUMFERENCE} strokeDashoffset={CIRCUMFERENCE * (1 - percent / 100)} />
        </svg>
        <div className="ring-label">
          <strong>%{percent}</strong>
          <span>ödendi</span>
        </div>
      </div>

      <dl className="figures">
        <div><dt>Tahsil edilen</dt><dd>{money(report.monthCollected)}</dd></div>
        <div><dt>Bekleyen</dt><dd>{money(report.monthPending)}</dd></div>
        <div><dt>Bu hafta tahsil</dt><dd>{money(report.weekCollected)}</dd></div>
      </dl>

      {report.monthPendingCount > 0 && (
        <a className="alert-note" href={href('finance')}>
          <Icon name="alert" size={18} />
          {report.monthPendingCount} aidatın ödemesi bekleniyor.
        </a>
      )}
    </div>
  );
}
