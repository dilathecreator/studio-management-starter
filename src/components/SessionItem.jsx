// Takvimde ve randevu listesinde kullanılan tek oturum satırı. Tıklanınca düzenleme açılır.
export default function SessionItem({ session, onEdit, past = false }) {
  return (
    <button type="button" className={`session-item${past ? ' past' : ''}`} onClick={() => onEdit(session)}
      aria-label={`${session.time} ${session.lesson}, ${session.room}, ${session.trainer}. Düzenle`}>
      <span className="time-pill">{session.time}</span>
      <span className="session-text">
        <strong>{session.lesson}</strong>
        <span>{session.room} · {session.trainer}</span>
      </span>
    </button>
  );
}
