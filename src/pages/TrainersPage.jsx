// Eğitmenler: saatlik ücret düzenleme, bu haftaki ders yükü ve sıradaki dersi.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { useToast } from '../context/toast.js';
import { getTrainersWithFees, updateTrainerFee } from '../services/trainer.service.js';
import { getSessions } from '../services/session.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { money, shortDate } from '../utils/date.js';
import { nextSession, thisWeek } from '../utils/stats.js';

function FeeForm({ trainer, onSaved }) {
  const notify = useToast();
  const [fee, setFee] = useState(String(trainer.hourlyFee));
  const [saving, setSaving] = useState(false);
  const value = Number(fee);
  const valid = fee !== '' && value >= 0 && value <= 1000000;

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateTrainerFee(trainer.id, value);
      notify(`${trainer.name} için saatlik ücret ${money(value)} oldu.`);
      onSaved();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="inline-form" onSubmit={save}>
      <label className="grow">Saatlik ücret (₺)
        <input type="number" min="0" max="1000000" step="50" value={fee} onChange={(event) => setFee(event.target.value)} />
      </label>
      <button type="submit" className="pill-button small" disabled={saving || !valid || value === trainer.hourlyFee}>Kaydet</button>
    </form>
  );
}

export default function TrainersPage() {
  const now = useNow();
  const trainers = useResource(getTrainersWithFees);
  const sessions = useResource(getSessions);

  return (
    <div className="page">
      <PageHeader eyebrow="Kadro" title="Eğitmenler" description="Saatlik ücretleri güncelleyin ve haftalık ders yükünü izleyin." />
      <Load resource={trainers} lines={4}>
        {(list) => {
          const week = sessions.data ? thisWeek(sessions.data, now) : [];
          const loads = list.map((trainer) => week.filter((session) => session.trainerId === trainer.id).length);
          const maxLoad = Math.max(1, ...loads);
          return (
            <div className="card-grid">
              {list.map((trainer, index) => {
                const next = sessions.data && nextSession(sessions.data, now, (session) => session.trainerId === trainer.id);
                return (
                  <article key={trainer.id} className="tile person-card">
                    <div className="member-head">
                      <span className="avatar large" aria-hidden="true">{trainer.name.slice(0, 1)}</span>
                      <div>
                        <span className="eyebrow">Eğitmen</span>
                        <h2>{trainer.name}</h2>
                      </div>
                    </div>
                    <div className="meter" role="img" aria-label={`Bu hafta ${loads[index]} ders`}>
                      <div className="meter-head"><span>Bu hafta</span><strong>{loads[index]} ders</strong></div>
                      <div className="meter-track"><span style={{ width: `${(loads[index] / maxLoad) * 100}%` }} /></div>
                    </div>
                    <p className="muted small">
                      {next ? `Sıradaki: ${shortDate(next.date)} ${next.time} · ${next.lesson}` : 'Planlanmış dersi yok.'}
                    </p>
                    <FeeForm key={trainer.hourlyFee} trainer={trainer} onSaved={trainers.reload} />
                  </article>
                );
              })}
            </div>
          );
        }}
      </Load>
    </div>
  );
}
