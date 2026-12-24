// Eğitmenler: ekleme, düzenleme (ad ve saatlik ücret), silme; bu haftaki ders yükü ve sıradaki dersi.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { useToast } from '../context/toast.js';
import { createTrainer, deleteTrainer, getTrainersWithFees, updateTrainer } from '../services/trainer.service.js';
import { getSessions } from '../services/session.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import NameForm from '../components/NameForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditDialog from '../components/EditDialog.jsx';
import { moneyRule, nameRule } from '../utils/rules.js';
import { money, shortDate } from '../utils/date.js';
import { href } from '../utils/route.js';
import useFocusCard from '../hooks/useFocusCard.js';
import { nextSession, thisWeek } from '../utils/stats.js';

// param: adresteki eğitmen numarası (#trainers/2) → o eğitmenin kartı vurgulanır.
export default function TrainersPage({ param }) {
  const now = useNow();
  const notify = useToast();
  const trainers = useResource(getTrainersWithFees);
  const sessions = useResource(getSessions);
  useFocusCard(param, Boolean(trainers.data));
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null); // silinmek üzere seçilen eğitmen
  const [editing, setEditing] = useState(null);   // düzenlenen eğitmen

  async function add(name, hourlyFee) {
    await createTrainer(name, hourlyFee);
    notify(`${name} eğitmen olarak eklendi.`);
    trainers.reload();
  }

  async function save({ name, hourlyFee }) {
    await updateTrainer(editing.id, name, hourlyFee);
    notify(`${name} güncellendi.`);
    trainers.reload();
    sessions.reload();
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
                  <article key={trainer.id} className={`tile person-card${String(trainer.id) === param ? ' focus' : ''}`}>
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
                      {next
                        ? <>Sıradaki: <a className="text-link" href={href('calendar', next.date)}>{shortDate(next.date)} {next.time}</a> · {next.lesson}</>
                        : 'Planlanmış dersi yok.'}
                    </p>
                    <dl className="figures">
                      <div><dt>Saatlik ücret</dt><dd>{money(trainer.hourlyFee)}</dd></div>
                    </dl>
                    <div className="card-actions">
                      <button type="button" className="pill-button small" onClick={() => setEditing(trainer)}>
                        <Icon name="edit" size={16} /> Düzenle
                      </button>
                      <button type="button" className="pill-button danger small" onClick={() => setRemoving(trainer)}>
                        <Icon name="trash" size={16} /> Eğitmeni sil
                      </button>
                    </div>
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
      {editing && (
        <EditDialog title="Eğitmeni düzenle" initial={editing} onSave={save} onClose={() => setEditing(null)}
          fields={[
            { name: 'name', label: 'Ad soyad', validate: nameRule('Ad soyad') },
            { name: 'hourlyFee', label: 'Saatlik ücret (₺)', type: 'number', min: 0, step: 50, validate: moneyRule('Saatlik ücret'), format: (value) => money(Number(value)) },
          ]} />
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
