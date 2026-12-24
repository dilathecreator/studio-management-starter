// Haftalık takvim: 7 gün yan yana, haftalar arasında gezinme, salon filtresi, ekleme ve düzenleme.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { getSessions } from '../services/session.service.js';
import { getRooms } from '../services/lookup.service.js';
import { Load } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import SessionForm from '../components/SessionForm.jsx';
import SessionItem from '../components/SessionItem.jsx';
import { addDays, bySchedule, dayName, dayNumber, minutesUntil, shortDate, startOfWeek, studioDate } from '../utils/date.js';
import { go } from '../utils/route.js';

const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

// param: adresteki gün (#calendar/2026-12-24). O günün haftası açılır ve gün vurgulanır.
// Hafta değiştirmek de adresi değiştirir; böylece hangi haftaya bakıldığı adres çubuğunda görünür.
export default function CalendarPage({ param }) {
  const now = useNow();
  const today = studioDate(now);
  const sessions = useResource(getSessions);
  const rooms = useResource(getRooms);
  const focusDay = isDate(param) ? param : '';
  const weekStart = startOfWeek(focusDay || today);
  const setWeekStart = (day) => go('calendar', day);
  const [roomId, setRoomId] = useState(0);
  const [editing, setEditing] = useState(null); // null: kapalı, {}: yeni, {id..}: düzenleme

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="page">
      <PageHeader eyebrow="Ders programı" title="Takvim" description={`${shortDate(days[0])} – ${shortDate(days[6])}`}>
        <div className="week-nav" role="group" aria-label="Hafta seçimi">
          <button type="button" className="icon-button" aria-label="Önceki hafta" onClick={() => setWeekStart(addDays(weekStart, -7))}>
            <Icon name="left" size={18} />
          </button>
          <button type="button" className="pill-button small" onClick={() => go('calendar')}>Bu hafta</button>
          <button type="button" className="icon-button" aria-label="Sonraki hafta" onClick={() => setWeekStart(addDays(weekStart, 7))}>
            <Icon name="right" size={18} />
          </button>
        </div>
        <button type="button" className="pill-button primary" onClick={() => setEditing({ date: today })} disabled={!sessions.data}>
          <Icon name="plus" size={18} /> Yeni oturum
        </button>
      </PageHeader>

      {rooms.data && (
        <div className="segmented" role="group" aria-label="Salona göre filtrele">
          {[{ id: 0, name: 'Tüm salonlar' }, ...rooms.data].map((room) => (
            <button key={room.id} type="button" aria-pressed={roomId === room.id} onClick={() => setRoomId(room.id)}>{room.name}</button>
          ))}
        </div>
      )}

      <Load resource={sessions} lines={5}>
        {(data) => (
          <div className="week">
            {days.map((day) => {
              const list = data
                .filter((session) => session.date === day && (!roomId || session.roomId === roomId))
                .sort(bySchedule);
              return (
                <section key={day} className={`tile day${day === today ? ' today' : ''}${day === focusDay ? ' focus' : ''}`} aria-label={shortDate(day)}>
                  <header className="day-head">
                    <span>{dayName(day)}</span>
                    <strong>{dayNumber(day)}</strong>
                  </header>
                  <div className="day-list">
                    {list.map((session) => (
                      <SessionItem key={session.id} session={session} onEdit={setEditing} past={minutesUntil(session, now) < 0} />
                    ))}
                    {list.length === 0 && <p className="day-empty">Ders yok</p>}
                  </div>
                  <button type="button" className="day-add" aria-label={`${shortDate(day)} için oturum ekle`} onClick={() => setEditing({ date: day })}>
                    <Icon name="plus" size={16} />
                  </button>
                </section>
              );
            })}
          </div>
        )}
      </Load>

      {editing && (
        <SessionForm
          session={editing.id ? editing : null}
          defaultDate={editing.date}
          sessions={sessions.data}
          onClose={() => setEditing(null)}
          onSaved={sessions.reload}
        />
      )}
    </div>
  );
}
