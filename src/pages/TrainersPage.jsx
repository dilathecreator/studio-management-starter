// Eğitmenler: saatlik ücret düzenleme, bu haftaki ders yükü ve sıradaki dersi.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { useToast } from '../context/toast.js';
import { createTrainer, deleteTrainer, getTrainersWithFees, updateTrainerFee } from '../services/trainer.service.js';
import { getSessions } from '../services/session.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import NameForm from '../components/NameForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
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
  const notify = useToast();
  const trainers = useResource(getTrainersWithFees);
  const sessions = useResource(getSessions);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null); // silinmek üzere seçilen eğitmen

  async function add(name, hourlyFee) {
    await createTrainer(name, hourlyFee);
    notify(`${name} eğitmen olarak eklendi.`);
    trainers.reload();
  }

  async function remove() {
    await deleteTrainer(removing.id);
    notify(`${removing.name} silindi.`);
    trainers.reload();
  }

  // Silme penceresinde gösterilecek uyarı: dersi olan eğitmeni API zaten silmez, kullanıcıya önceden söyleriz.
  const lessonCount = (trainer) => sessions.data?.filter((session) => session.trainerId === trainer.id).length ?? 0;

  return (
    <div className="page">
      <PageHeader eyebrow="Kadro" title="Eğitmenler" description="Eğitmen ekleyin, ücretleri güncelleyin ve haftalık ders yükünü izleyin.">
        <button type="button" className="pill-button primary" onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} /> Yeni eğitmen
        </button>
      </PageHeader>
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
                    <button type="button" className="pill-button danger small" onClick={() => setRemoving(trainer)}>
                      <Icon name="trash" size={16} /> Eğitmeni sil
                    </button>
                  </article>
                );
              })}
            </div>
          );
        }}
      </Load>

      {adding && (
        <NameForm title="Yeni eğitmen" nameLabel="Ad soyad" numberLabel="Saatlik ücret (₺)" numberDefault={500}
          onSubmit={add} onClose={() => setAdding(false)} />
      )}
      {removing && (
        <ConfirmDialog
          title="Eğitmeni sil"
          message={lessonCount(removing) > 0
            ? `${removing.name} adlı eğitmenin ${lessonCount(removing)} dersi var. Silmeden önce bu dersleri başka eğitmene verin veya silin.`
            : `${removing.name} silinsin mi? Bu işlem geri alınamaz.`}
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
