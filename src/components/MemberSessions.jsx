// Üyenin kayıtlı olduğu oturumlar. Tarihe tıklayınca takvim o haftayla açılır (#calendar/2026-12-24).
import { useCallback } from 'react';
import useResource from '../hooks/useResource.js';
import { Load } from './Feedback.jsx';
import { getMemberSessions } from '../services/session.service.js';
import { shortDate } from '../utils/date.js';
import { href } from '../utils/route.js';

export default function MemberSessions({ memberId }) {
  const load = useCallback((options) => getMemberSessions(memberId, options), [memberId]);
  const sessions = useResource(load);

  return (
    <div className="detail-block">
      <span className="label">Kayıtlı olduğu oturumlar</span>
      <Load resource={sessions} lines={2}>
        {(list) => (list.length === 0 ? <p className="muted small">Bir oturuma kaydı yok. Oturuma kayıt, takvimde oturuma tıklayarak yapılır.</p> : (
          <ul className="mini-list">
            {list.map((session) => (
              <li key={session.id}>
                <span className="time-pill">{session.time}</span>
                <a className="text-link" href={href('calendar', session.date)}>{shortDate(session.date)}</a>
                · {session.lesson} · {session.room}
              </li>
            ))}
          </ul>
        ))}
      </Load>
    </div>
  );
}
