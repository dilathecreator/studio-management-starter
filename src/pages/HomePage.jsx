import useResource from '../hooks/useResource.js';
import StatCard from '../components/StatCard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';

export default function HomePage() {
  const summary = useResource('/api/dashboard/getDashboardSummary');
  const sessions = useResource('/api/sessions/getTodaySessions');

  return (
    <>
      <section className="stats" aria-label="Stüdyo özeti">
        {summary.loading && <p>Yükleniyor…</p>}
        {summary.error && <p role="alert">{summary.error.message}</p>}
        {summary.data && (
          <>
            <StatCard label="Salon" value={summary.data.rooms} />
            <StatCard label="Üye" value={summary.data.members} />
            <StatCard label="Eğitmen" value={summary.data.trainers} />
          </>
        )}
      </section>

      <section className="schedule" aria-label="Bugünün ders programı">
        <h2>Bugünün Ders Programı</h2>
        {sessions.loading && <p>Yükleniyor…</p>}
        {sessions.error && <p role="alert">{sessions.error.message}</p>}
        {sessions.data && (sessions.data.length > 0
          ? <ScheduleTable sessions={sessions.data} />
          : <p>Bugün için planlanmış ders yok.</p>)}
      </section>
    </>
  );
}