// Genel Bakış: özet kartları, sıradaki ders, bugünkü program ve aidat durumu.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import { getSessions, getTodaySessions } from '../services/session.service.js';
import { getFinanceReport } from '../services/report.service.js';
import { Load } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import StatCard from '../components/StatCard.jsx';
import ScheduleTable from '../components/ScheduleTable.jsx';
import NextSessionCard from '../components/NextSessionCard.jsx';
import DuesCard from '../components/DuesCard.jsx';
import SessionForm from '../components/SessionForm.jsx';
import { studioDate } from '../utils/date.js';

// Bileşen dışında tanımlanır ki her çizimde yeni fonksiyon oluşup isteği tekrarlatmasın.
const loadReport = (options) => getFinanceReport(studioDate().slice(0, 7), null, options);

export default function HomePage() {
  const now = useNow();
  const summary = useResource(getDashboardSummary);
  const today = useResource(getTodaySessions);
  const sessions = useResource(getSessions);
  const report = useResource(loadReport);
  const [room, setRoom] = useState('');
  const [creating, setCreating] = useState(false);

  const refreshSessions = () => {
    today.reload();
    sessions.reload();
  };

  return (
    <div className="home-grid">
      <section className="tile hero" aria-labelledby="home-title">
        <span className="eyebrow">Stüdyo yönetimi</span>
        <h1 id="home-title">Genel Bakış</h1>
        <p>Bugünün derslerini görün, ödemeleri takip edin ve stüdyonuzu tek ekrandan yönetin.</p>
        <div className="hero-actions">
          <button type="button" className="pill-button primary" onClick={() => setCreating(true)} disabled={!sessions.data}>
            <Icon name="plus" size={18} /> Yeni oturum
          </button>
          <a className="pill-button" href="#members"><Icon name="members" size={18} /> Üyeler</a>
        </div>
      </section>

      <section className="tile next-card" aria-label="Sıradaki ders">
        <Load resource={sessions} lines={3}>
          {(data) => <NextSessionCard sessions={data} now={now} />}
        </Load>
      </section>

      <section className="stats" aria-label="Stüdyo özeti">
        <Load resource={summary} lines={1}>
          {(data) => (
            <>
              <StatCard label="Salon" value={data.rooms} icon="rooms" href="#rooms" />
              <StatCard label="Üye" value={data.members} icon="members" href="#members" />
              <StatCard label="Eğitmen" value={data.trainers} icon="trainer" href="#trainers" />
            </>
          )}
        </Load>
      </section>

      <section className="tile schedule-card" aria-labelledby="today-title">
        <div className="card-head">
          <div>
            <span className="eyebrow">Ders programı</span>
            <h2 id="today-title">Bugünkü oturumlar</h2>
          </div>
          <a className="pill-button small" href="#calendar">Takvim <Icon name="arrow" size={16} /></a>
        </div>
        <Load resource={today} lines={3}>
          {(data) => {
            if (data.length === 0) return <p className="muted">Bugün için planlanmış ders yok.</p>;
            const rooms = [...new Set(data.map((session) => session.room))];
            const visible = room ? data.filter((session) => session.room === room) : data;
            return (
              <>
                <div className="segmented" role="group" aria-label="Salona göre filtrele">
                  {['', ...rooms].map((name) => (
                    <button key={name || 'all'} type="button" aria-pressed={room === name} onClick={() => setRoom(name)}>
                      {name || 'Tümü'}
                    </button>
                  ))}
                </div>
                <ScheduleTable sessions={visible} />
              </>
            );
          }}
        </Load>
      </section>

      <section className="tile dues-card" aria-labelledby="dues-title">
        <div className="card-head">
          <div>
            <span className="eyebrow">Bu ay</span>
            <h2 id="dues-title">Aidat durumu</h2>
          </div>
        </div>
        <Load resource={report} lines={4}>
          {(data) => <DuesCard report={data} />}
        </Load>
      </section>

      {creating && (
        <SessionForm sessions={sessions.data} onClose={() => setCreating(false)} onSaved={refreshSessions} />
      )}
    </div>
  );
}
