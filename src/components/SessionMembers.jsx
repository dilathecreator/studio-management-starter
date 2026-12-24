// Oturumun katılımcıları (üye–oturum kayıtları): listele, üye ekle, yanlış kaydı kaldır.
// Kaydı kaldırmak sadece bu bağlantıyı siler; üye ve oturum yerinde kalır.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { Load } from './Feedback.jsx';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import { addSessionMember, getSessionMembers, removeSessionMember } from '../services/session.service.js';
import { getMembers } from '../services/member.service.js';
import { href } from '../utils/route.js';

export default function SessionMembers({ session }) {
  const notify = useToast();
  const load = useCallback((options) => getSessionMembers(session.id, options), [session.id]);
  const booked = useResource(load);
  const members = useResource(getMembers);
  const [memberId, setMemberId] = useState('');
  const [removing, setRemoving] = useState(null);

  const bookedIds = new Set((booked.data || []).map((member) => member.id));
  const available = (members.data || []).filter((member) => !bookedIds.has(member.id));

  async function add() {
    try {
      await addSessionMember(session.id, Number(memberId));
      notify('Üye oturuma kaydedildi.');
      setMemberId('');
      booked.reload();
    } catch (error) {
      notify(error.message, 'error');
    }
  }

  async function remove() {
    await removeSessionMember(session.id, removing.id);
    notify(`${removing.name} bu oturumdan çıkarıldı.`);
    booked.reload();
  }

  return (
    <div className="session-members">
      <span className="label">Katılımcılar {booked.data ? `(${booked.data.length})` : ''}</span>
      <Load resource={booked} lines={2}>
        {(list) => (list.length === 0 ? <p className="muted small">Bu oturuma kayıtlı üye yok.</p> : (
          <ul className="chips">
            {list.map((member) => (
              <li key={member.id} className="chip member-chip">
                <a className="text-link" href={href('members', member.id)}>{member.name}</a>
                <button type="button" className="chip-remove" aria-label={`${member.name} kaydını kaldır`} onClick={() => setRemoving(member)}>
                  <Icon name="close" size={12} />
                </button>
              </li>
            ))}
          </ul>
        ))}
      </Load>
      <div className="inline-form">
        <label className="grow sr-only" htmlFor={`session-member-${session.id}`}>Eklenecek üye</label>
        <select id={`session-member-${session.id}`} value={memberId} onChange={(event) => setMemberId(event.target.value)}>
          <option value="">Üye seçin…</option>
          {available.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}
        </select>
        <button type="button" className="pill-button small" disabled={!memberId} onClick={add}>
          <Icon name="plus" size={16} /> Üyeyi ekle
        </button>
      </div>
      {removing && (
        <ConfirmDialog title="Oturum kaydını kaldır" confirmLabel="Kaydı kaldır" busyLabel="Kaldırılıyor…"
          message={`${removing.name} bu oturumdan (${session.time} ${session.lesson}) çıkarılsın mı? Üye ve oturum silinmez, sadece kayıt kalkar.`}
          onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
    </div>
  );
}
