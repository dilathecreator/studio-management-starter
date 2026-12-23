// Bu ayın aidat durumu: halka grafik, tahsil edilen tutar ve ödeme bekleyen üye sayısı.
import Icon from './Icon.jsx';
import { money } from '../utils/date.js';
import { summarizeDues } from '../services/member.service.js';

const RADIUS = 52;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function DuesCard({ members }) {
  const summary = summarizeDues(members);
  const percent = summary.total ? Math.round((summary.paidCount / summary.total) * 100) : 0;
  const waiting = summary.total - summary.paidCount;

  return (
    <div className="dues">
      <div className="ring" role="img" aria-label={`Üyelerin yüzde ${percent} kadarı bu ay ödedi`}>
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
        <div><dt>Tahsil edilen</dt><dd>{money(summary.collected)}</dd></div>
        <div><dt>Beklenen toplam</dt><dd>{money(summary.expected)}</dd></div>
        <div><dt>Ödeyen üye</dt><dd>{summary.paidCount} / {summary.total}</dd></div>
      </dl>

      {waiting > 0 && (
        <a className="alert-note" href="#finance">
          <Icon name="alert" size={18} />
          {waiting} üyenin bu ayki ödemesi bekleniyor.
        </a>
      )}
    </div>
  );
}
