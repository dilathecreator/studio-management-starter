// "Sıradaki ders" kartı: başlama zamanı henüz gelmemiş ilk oturumu bulur ve geri sayım gösterir.
import Icon from './Icon.jsx';
import { daysBetween, minutesUntil, studioDate } from '../utils/date.js';
import { href } from '../utils/route.js';

function countdown(minutes) {
  if (minutes >= 1440) return `${Math.floor(minutes / 1440)} gün`;
  if (minutes < 60) return `${minutes} dk`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} sa ${rest} dk` : `${hours} sa`;
}

function dayLabel(days) {
  if (days === 0) return 'Bugün';
  if (days === 1) return 'Yarın';
  return `${days} gün sonra`;
}

export default function NextSessionCard({ sessions, now }) {
  const next = sessions
    .map((session) => ({ session, wait: minutesUntil(session, now) }))
    .filter((item) => item.wait > 0)
    .sort((a, b) => a.wait - b.wait)[0];

  if (!next) {
    return (
      <div className="next-empty">
        <Icon name="check" size={26} />
        <p>Planlanmış yeni ders yok.</p>
      </div>
    );
  }

  const { session, wait } = next;
  return (
    <div className="next-session">
      <span className="eyebrow">Sıradaki ders</span>
      <strong className="next-countdown">{countdown(wait)}</strong>
      <span className="next-sub">sonra başlıyor · saat {session.time}</span>
      <span className="chip">{dayLabel(daysBetween(studioDate(now), session.date))}</span>
      <div className="next-meta">
        <span className="next-lesson">{session.lesson}</span>
        <span>
          <a className="text-link" href={href('rooms', session.roomId)}>{session.room}</a> ·{' '}
          <a className="text-link" href={href('trainers', session.trainerId)}>{session.trainer}</a> ·{' '}
          <a className="text-link" href={href('calendar', session.date)}>Takvimde gör</a>
        </span>
      </div>
    </div>
  );
}
