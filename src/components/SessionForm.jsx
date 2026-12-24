// Oturum ekleme / düzenleme formu. Kaydetmeden önce salon ve eğitmen çakışmasını kontrol eder.
import { useState } from 'react';
import Modal from './Modal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import SessionMembers from './SessionMembers.jsx';
import { Load } from './Feedback.jsx';
import Icon from './Icon.jsx';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { getLookups } from '../services/lookup.service.js';
import { createSession, deleteSession, findConflict, updateSession } from '../services/session.service.js';
import { shortDate, studioDate } from '../utils/date.js';

// Saat kutusu "17:00" verir, API "17.00" ister.
const toApiTime = (value) => value.replace(':', '.');
const toInputTime = (value) => value.replace('.', ':');

function Fields({ lookups, session, defaultDate, sessions, onClose, onSaved }) {
  const notify = useToast();
  const [form, setForm] = useState(() => ({
    date: session?.date ?? defaultDate ?? studioDate(),
    time: session ? toInputTime(session.time) : '10:00',
    lessonTypeId: String(session?.lessonTypeId ?? lookups.lessonTypes[0]?.id ?? ''),
    roomId: String(session?.roomId ?? lookups.rooms[0]?.id ?? ''),
    trainerId: String(session?.trainerId ?? lookups.trainers[0]?.id ?? ''),
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(null); // düzenlemede onay bekleyen yeni değerler

  // Silme onaylanınca: API'den sil, bildirim göster, listeyi tazele, formu kapat.
  async function remove() {
    await deleteSession(session.id);
    notify('Oturum silindi.');
    onSaved();
    onClose();
  }

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    const draft = {
      date: form.date,
      time: toApiTime(form.time),
      lessonTypeId: Number(form.lessonTypeId),
      roomId: Number(form.roomId),
      trainerId: Number(form.trainerId),
    };
    if (!draft.date || !form.time) return setError('Tarih ve saat zorunludur.');

    const conflict = findConflict(sessions, draft, session?.id);
    if (conflict) {
      const reason = conflict.roomId === draft.roomId ? `${conflict.room} dolu` : `${conflict.trainer} başka derste`;
      return setError(`Çakışma: ${shortDate(conflict.date)} ${conflict.time} saatinde ${reason} (${conflict.lesson}).`);
    }

    // Var olan oturum değiştiriliyorsa önce "onaylıyor musunuz?" ekranı gösterilir.
    if (session) return setPending(draft);
    await save(draft);
  }

  async function save(draft) {
    setSaving(true);
    setError('');
    try {
      if (session) await updateSession(session.id, draft);
      else await createSession(draft);
      notify(session ? 'Oturum güncellendi.' : 'Oturum eklendi.');
      onSaved();
      onClose();
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  if (pending) {
    const nameIn = (list, id) => list.find((item) => item.id === id)?.name;
    const rows = [
      ['Tarih', shortDate(session.date), shortDate(pending.date)],
      ['Saat', session.time, pending.time],
      ['Ders', session.lesson, nameIn(lookups.lessonTypes, pending.lessonTypeId)],
      ['Salon', session.room, nameIn(lookups.rooms, pending.roomId)],
      ['Eğitmen', session.trainer, nameIn(lookups.trainers, pending.trainerId)],
    ].filter(([, before, after]) => before !== after);
    return (
      <div className="confirm">
        <h3>Değişiklikleri onaylıyor musunuz?</h3>
        {rows.length === 0 ? <p className="muted">Hiçbir alan değişmedi.</p> : (
          <ul className="change-list">
            {rows.map(([label, before, after]) => (
              <li key={label}>
                <span className="label">{label}</span>
                <span className="old">{before}</span>
                <Icon name="arrow" size={16} />
                <strong>{after}</strong>
              </li>
            ))}
          </ul>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" className="pill-button" onClick={() => { setPending(null); setError(''); }} disabled={saving}>Geri dön</button>
          <button type="button" className="pill-button primary" onClick={() => save(pending)} disabled={saving || rows.length === 0}>
            {saving ? 'Kaydediliyor…' : 'Onayla ve kaydet'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
    <form className="form" onSubmit={submit} noValidate>
      <div className="form-row">
        <label>Tarih<input type="date" name="date" value={form.date} onChange={change} required /></label>
        <label>Saat<input type="time" name="time" value={form.time} onChange={change} step="900" required /></label>
      </div>
      <label>Ders
        <select name="lessonTypeId" value={form.lessonTypeId} onChange={change}>
          {lookups.lessonTypes.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <div className="form-row">
        <label>Salon
          <select name="roomId" value={form.roomId} onChange={change}>
            {lookups.rooms.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>Eğitmen
          <select name="trainerId" value={form.trainerId} onChange={change}>
            {lookups.trainers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="form-actions">
        {session && (
          <button type="button" className="pill-button danger push-left" onClick={() => setConfirming(true)}>
            <Icon name="trash" size={16} /> Sil
          </button>
        )}
        <button type="button" className="pill-button" onClick={onClose}>Vazgeç</button>
        <button type="submit" className="pill-button primary" disabled={saving}>{saving ? 'Kaydediliyor…' : 'Kaydet'}</button>
      </div>
      {confirming && (
        <ConfirmDialog
          title="Oturumu sil"
          message={`${shortDate(session.date)} ${session.time} · ${session.lesson} (${session.room}) silinsin mi?`}
          onConfirm={remove}
          onClose={() => setConfirming(false)}
        />
      )}
    </form>
    {/* Var olan bir oturum düzenleniyorsa katılımcıları (üye–oturum kayıtları) da gösterilir. */}
    {session && <SessionMembers session={session} />}
    </>
  );
}

export default function SessionForm({ session, defaultDate, sessions, onClose, onSaved }) {
  const lookups = useResource(getLookups);
  return (
    <Modal title={session ? 'Oturumu düzenle' : 'Yeni oturum'} onClose={onClose}>
      <Load resource={lookups} lines={4}>
        {(data) => <Fields lookups={data} session={session} defaultDate={defaultDate} sessions={sessions} onClose={onClose} onSaved={onSaved} />}
      </Load>
    </Modal>
  );
}
