// Salonlar: her salonun bugünkü dersleri, haftalık doluluğu ve sıradaki dersi.
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { getRooms } from '../services/lookup.service.js';
import { getSessions } from '../services/session.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import { bySchedule, shortDate, studioDate } from '../utils/date.js';
import { nextSession, thisWeek } from '../utils/stats.js';

export default function RoomsPage() {
  const now = useNow();
  const rooms = useResource(getRooms);
  const sessions = useResource(getSessions);

  return (
    <div className="page">
      <PageHeader eyebrow="Mekân" title="Salonlar" description="Salonların bugünkü programını ve haftalık yoğunluğunu görün." />
      <Load resource={rooms} lines={4}>
        {(list) => (
          <Load resource={sessions} lines={4}>
            {(all) => {
              const week = thisWeek(all, now);
              const today = studioDate(now);
              const loads = list.map((room) => week.filter((session) => session.roomId === room.id).length);
              const maxLoad = Math.max(1, ...loads);
              return (
                <div className="card-grid">
                  {list.map((room, index) => {
                    const todays = all.filter((session) => session.roomId === room.id && session.date === today).sort(bySchedule);
                    const next = nextSession(all, now, (session) => session.roomId === room.id);
                    return (
                      <article key={room.id} className="tile room-card">
                        <div className="member-head">
                          <span className="stat-icon"><Icon name="rooms" size={22} /></span>
                          <div>
                            <span className="eyebrow">Salon</span>
                            <h2>{room.name}</h2>
                          </div>
                        </div>
                        <div className="meter" role="img" aria-label={`Bu hafta ${loads[index]} oturum`}>
                          <div className="meter-head"><span>Haftalık yoğunluk</span><strong>{loads[index]} oturum</strong></div>
                          <div className="meter-track"><span style={{ width: `${(loads[index] / maxLoad) * 100}%` }} /></div>
                        </div>
                        <div>
                          <span className="label">Bugün</span>
                          {todays.length === 0
                            ? <p className="muted small">Bugün ders yok.</p>
                            : <ul className="mini-list">{todays.map((session) => <li key={session.id}><span className="time-pill">{session.time}</span>{session.lesson} · {session.trainer}</li>)}</ul>}
                        </div>
                        <p className="muted small">{next ? `Sıradaki: ${shortDate(next.date)} ${next.time} · ${next.lesson}` : 'Planlanmış ders yok.'}</p>
                      </article>
                    );
                  })}
                </div>
              );
            }}
          </Load>
        )}
      </Load>
    </div>
  );
}
