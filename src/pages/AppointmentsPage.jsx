// Randevular: yaklaşan (7 gün), gelecek (7 günden sonra) ve geçmiş oturumlar ayrı sekmelerde.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { getSessions } from '../services/session.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SessionForm from '../components/SessionForm.jsx';
import SessionItem from '../components/SessionItem.jsx';
import { bySchedule, minutesUntil, shortDate } from '../utils/date.js';

const WEEK = 7 * 1440; // dakika

const tabs = [
  { id: 'upcoming', label: 'Yaklaşan', hint: 'Önümüzdeki 7 gün', test: (wait) => wait >= 0 && wait < WEEK },
  { id: 'future', label: 'Gelecek', hint: '7 günden sonrası', test: (wait) => wait >= WEEK },
  { id: 'past', label: 'Geçmiş', hint: 'Tamamlanan oturumlar', test: (wait) => wait < 0 },
];

// Oturumları tarihe göre gruplar: [["2026-12-23", [...]], ...]
function groupByDate(list) {
  const groups = new Map();
  list.forEach((session) => groups.set(session.date, [...(groups.get(session.date) || []), session]));
  return [...groups];
}

export default function AppointmentsPage() {
  const now = useNow();
  const sessions = useResource(getSessions);
  const [tab, setTab] = useState('upcoming');
  const [editing, setEditing] = useState(null);

  return (
    <div className="page">
      <PageHeader eyebrow="Oturumlar" title="Randevular" description="Bir oturuma tıklayarak tarihini, salonunu veya eğitmenini değiştirebilirsiniz." />

      <Load resource={sessions} lines={5}>
        {(data) => {
          const counted = tabs.map((item) => ({ ...item, list: data.filter((session) => item.test(minutesUntil(session, now))) }));
          const active = counted.find((item) => item.id === tab);
          const sorted = [...active.list].sort(bySchedule);
          if (tab === 'past') sorted.reverse(); // geçmişte en yakın tarih en üstte

          return (
            <>
              <div className="segmented" role="tablist" aria-label="Randevu türü">
                {counted.map((item) => (
                  <button key={item.id} type="button" role="tab" aria-selected={tab === item.id} aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>
                    {item.label} <span className="count">{item.list.length}</span>
                  </button>
                ))}
              </div>

              <section className="tile" role="tabpanel" aria-label={active.label}>
                <p className="eyebrow">{active.hint}</p>
                {sorted.length === 0 && <p className="muted">Bu sekmede oturum yok.</p>}
                <div className="timeline">
                  {groupByDate(sorted).map(([date, list]) => (
                    <div key={date} className="timeline-day">
                      <h3>{shortDate(date)}</h3>
                      <div className="timeline-list">
                        {list.map((session) => (
                          <SessionItem key={session.id} session={session} onEdit={setEditing} past={tab === 'past'} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </>
          );
        }}
      </Load>

      {editing && (
        <SessionForm session={editing} sessions={sessions.data} onClose={() => setEditing(null)} onSaved={sessions.reload} />
      )}
    </div>
  );
}
