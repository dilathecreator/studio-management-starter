// Salonlar: salon ekleme/düzenleme/silme, her salonun cihazları, bugünkü dersleri ve haftalık doluluğu.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import useNow from '../hooks/useNow.js';
import { useToast } from '../context/toast.js';
import { createRoom, deleteRoom, getRooms, updateRoom } from '../services/lookup.service.js';
import { getSessions } from '../services/session.service.js';
import { getDevices } from '../services/device.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import NameForm from '../components/NameForm.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import DeviceList from '../components/DeviceList.jsx';
import EditDialog from '../components/EditDialog.jsx';
import { nameRule } from '../utils/rules.js';
import { bySchedule, shortDate, studioDate } from '../utils/date.js';
import { nextSession, thisWeek } from '../utils/stats.js';
import { href } from '../utils/route.js';
import useFocusCard from '../hooks/useFocusCard.js';

// param: adresteki salon numarası (#rooms/1) → o salonun kartı vurgulanır.
export default function RoomsPage({ param }) {
  const now = useNow();
  const notify = useToast();
  const rooms = useResource(getRooms);
  const sessions = useResource(getSessions);
  const devices = useResource(getDevices);
  useFocusCard(param, Boolean(rooms.data && sessions.data && devices.data));
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [editing, setEditing] = useState(null);

  async function add(name) {
    await createRoom(name);
    notify(`${name} eklendi.`);
    rooms.reload();
  }

  async function save({ name }) {
    await updateRoom(editing.id, name);
    notify(`Salon adı “${name}” olarak güncellendi.`);
    rooms.reload();
    sessions.reload();
    devices.reload();
  }

  async function remove() {
    await deleteRoom(removing.room.id);
    notify(`${removing.room.name} silindi.`);
    rooms.reload();
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Mekân" title="Salonlar" description="Salonları, içlerindeki cihazları ve haftalık yoğunluğu yönetin.">
        <button type="button" className="pill-button primary" onClick={() => setAdding(true)}>
          <Icon name="plus" size={18} /> Yeni salon
        </button>
      </PageHeader>
      <Load resource={rooms} lines={4}>
        {(list) => (
          <Load resource={sessions} lines={4}>
            {(all) => (
              <Load resource={devices} lines={4}>
                {(deviceList) => {
                  const week = thisWeek(all, now);
                  const today = studioDate(now);
                  const loads = list.map((room) => week.filter((session) => session.roomId === room.id).length);
                  const maxLoad = Math.max(1, ...loads);
                  return (
                    <div className="card-grid">
                      {list.map((room, index) => {
                        const todays = all.filter((session) => session.roomId === room.id && session.date === today).sort(bySchedule);
                        const next = nextSession(all, now, (session) => session.roomId === room.id);
                        const roomDevices = deviceList.filter((device) => device.roomId === room.id);
                        const lessonCount = all.filter((session) => session.roomId === room.id).length;
                        return (
                          <article key={room.id} className={`tile calm room-card${String(room.id) === param ? ' focus' : ''}`}>
                            <div className="member-head">
                              <span className="stat-icon"><Icon name="rooms" size={22} /></span>
                              <div>
                                <span className="eyebrow">Salon</span>
                                <h2>{room.name}</h2>
                              </div>
                            </div>
                            <div className="meter" role="img" aria-label={`Bu hafta ${loads[index]} oturum`}>
                              <div className="meter-head"><span>Haftalık yoğunluk</span><strong>{loads[index]} oturum</strong></div>
                              <div className="meter-track"><span style={{ width: `${(loads[index] / maxLoad) * 100}%` }} /></div>
                            </div>
                            <div>
                              <span className="label">Bugün</span>
                              {todays.length === 0
                                ? <p className="muted small">Bugün ders yok.</p>
                                : <ul className="mini-list">{todays.map((session) => <li key={session.id}><span className="time-pill">{session.time}</span>{session.lesson} · {session.trainer}</li>)}</ul>}
                            </div>
                            <p className="muted small">
                              {next
                                ? <>Sıradaki: <a className="text-link" href={href('calendar', next.date)}>{shortDate(next.date)} {next.time}</a> · {next.lesson}</>
                                : 'Planlanmış ders yok.'}
                            </p>
                            <DeviceList room={room} rooms={list} devices={roomDevices} onChanged={devices.reload} />
                            <div className="card-actions">
                              <button type="button" className="pill-button small" onClick={() => setEditing(room)}>
                                <Icon name="edit" size={16} /> Düzenle
                              </button>
                              <button type="button" className="pill-button danger small"
                                onClick={() => setRemoving({ room, lessonCount, deviceCount: roomDevices.length })}>
                                <Icon name="trash" size={16} /> Salonu sil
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
        )}
      </Load>

      {adding && <NameForm title="Yeni salon" nameLabel="Salon adı" onSubmit={add} onClose={() => setAdding(false)} />}
      {editing && (
        <EditDialog title="Salonu düzenle" initial={editing} onSave={save} onClose={() => setEditing(null)}
          fields={[{ name: 'name', label: 'Salon adı', validate: nameRule('Salon adı') }]} />
      )}
      {removing && (
        <ConfirmDialog
          title="Salonu sil"
          message={removing.lessonCount > 0 || removing.deviceCount > 0
            ? `${removing.room.name} içinde ${removing.lessonCount} ders ve ${removing.deviceCount} cihaz kaydı var. Salonu silmeden önce bunları silin veya taşıyın.`
            : `${removing.room.name} silinsin mi? Bu işlem geri alınamaz.`}
          onConfirm={remove}
          onClose={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
