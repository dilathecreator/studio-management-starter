// Dersler: ders türlerini (Meditasyon, Mat Yoga…) ekleme ve silme; her dersin üye sayısı, bu haftaki oturumları ve eğitmenleri.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { useToast } from '../context/toast.js';
import { createLessonType, deleteLessonType, getLessonTypes, updateLessonType } from '../services/lookup.service.js';
import { getSessions } from '../services/session.service.js';
import { getEnrollmentCounts } from '../services/member.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import NameForm from '../components/NameForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import EditDialog from '../components/EditDialog.jsx';
import { nameRule } from '../utils/rules.js';
import { shortDate } from '../utils/date.js';
import { nextSession, thisWeek } from '../utils/stats.js';
import { href } from '../utils/route.js';
import useFocusCard from '../hooks/useFocusCard.js';

// param: adresteki ders numarası (#lessons/3) → o dersin kartı vurgulanır.
export default function LessonsPage({ param }) {
  const now = useNow();
  const notify = useToast();
  const lessonTypes = useResource(getLessonTypes);
  const sessions = useResource(getSessions);
  const enrollments = useResource(getEnrollmentCounts);
  useFocusCard(param, Boolean(lessonTypes.data && sessions.data));
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [editing, setEditing] = useState(null);

  async function add(name) {
    await createLessonType(name);
    notify(`${name} dersi eklendi.`);
    lessonTypes.reload();
  }

  // Ders adı değişince takvimdeki oturumlar ve üye kayıtları da yeni adı gösterir (hepsi dersin numarasına bağlı).
  async function save({ name }) {
    await updateLessonType(editing.id, name);
    notify(`Ders adı “${name}” olarak güncellendi.`);
    lessonTypes.reload();
    sessions.reload();
  }

  async function remove() {
    await deleteLessonType(removing.lesson.id);
    notify(`${removing.lesson.name} dersi silindi.`);
    lessonTypes.reload();
    enrollments.reload();
  }

  // Silme penceresinin mesajı: oturumu varsa silinemeyeceğini, üyesi varsa kayıtların da silineceğini söyler.
  function removeMessage({ lesson, sessionCount, memberCount }) {
    if (sessionCount > 0) return `${lesson.name} dersinin programda ${sessionCount} oturumu var. Silmeden önce bu oturumları silin veya başka derse çevirin.`;
    if (memberCount > 0) return `${lesson.name} silinsin mi? ${memberCount} üyenin bu derse kaydı da silinir. Bu işlem geri alınamaz.`;
    return `${lesson.name} silinsin mi? Bu işlem geri alınamaz.`;
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Program" title="Dersler" description="Stüdyoda verilen dersleri ekleyin; üye ve oturum bilgilerini görün.">
        <button type="button" className="pill-button primary" onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} /> Yeni ders
        </button>
      </PageHeader>

      <Load resource={lessonTypes} lines={4}>
        {(list) => (
          <Load resource={sessions} lines={4}>
            {(all) => {
              const week = thisWeek(all, now);
              const counts = enrollments.data || {};
              if (list.length === 0) return <p className="muted">Henüz ders yok. “Yeni ders” ile ekleyin.</p>;
              return (
                <div className="card-grid">
                  {list.map((lesson) => {
                    const lessonSessions = all.filter((session) => session.lessonTypeId === lesson.id);
                    const weekCount = week.filter((session) => session.lessonTypeId === lesson.id).length;
                    // Bu dersi veren eğitmenler (her biri bir kez): kendi sayfalarına bağlantı olarak gösterilir.
                    const trainers = [...new Map(lessonSessions.map((session) => [session.trainerId, session.trainer]))];
                    const next = nextSession(all, now, (session) => session.lessonTypeId === lesson.id);
                    const memberCount = counts[lesson.id] || 0;
                    return (
                      <article key={lesson.id} className={`tile calm lesson-card${String(lesson.id) === param ? ' focus' : ''}`}>
                        <div className="member-head">
                          <span className="stat-icon"><Icon name="lesson" size={22} /></span>
                          <div>
                            <span className="eyebrow">Ders</span>
                            <h2>{lesson.name}</h2>
                          </div>
                        </div>
                        <dl className="figures">
                          <div><dt>Kayıtlı üye</dt><dd>{enrollments.data ? memberCount : '…'}</dd></div>
                          <div><dt>Bu hafta</dt><dd>{weekCount} oturum</dd></div>
                          <div><dt>Toplam oturum</dt><dd>{lessonSessions.length}</dd></div>
                        </dl>
                        <p className="muted small">
                          {trainers.length ? <>Eğitmen: {trainers.map(([id, name], index) => (
                            <span key={id}>{index > 0 && ', '}<a className="text-link" href={href('trainers', id)}>{name}</a></span>
                          ))}</> : 'Henüz eğitmen atanmadı.'}
                        </p>
                        <p className="muted small">
                          {next
                            ? <>Sıradaki: <a className="text-link" href={href('calendar', next.date)}>{shortDate(next.date)} {next.time}</a> · <a className="text-link" href={href('rooms', next.roomId)}>{next.room}</a></>
                            : 'Planlanmış oturum yok.'}
                        </p>
                        <div className="card-actions">
                          <button type="button" className="pill-button small" onClick={() => setEditing(lesson)}>
                            <Icon name="edit" size={16} /> Düzenle
                          </button>
                          <button type="button" className="pill-button danger small"
                            onClick={() => setRemoving({ lesson, sessionCount: lessonSessions.length, memberCount })}>
                            <Icon name="trash" size={16} /> Dersi sil
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              );
            }}
          </Load>
        )}
      </Load>

      {adding && <NameForm title="Yeni ders" nameLabel="Ders adı (ör. Meditasyon)" onSubmit={add} onClose={() => setAdding(false)} />}
      {editing && (
        <EditDialog title="Dersi düzenle" initial={editing} onSave={save} onClose={() => setEditing(null)}
          fields={[{ name: 'name', label: 'Ders adı', validate: nameRule('Ders adı') }]} />
      )}
      {removing && (
        <ConfirmDialog title="Dersi sil" message={removeMessage(removing)} onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
    </div>
  );
}
