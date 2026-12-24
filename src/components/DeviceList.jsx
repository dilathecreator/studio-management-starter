// Bir salonun cihaz listesi: her cihazın yanında düzenleme ve silme butonu, altta yeni cihaz ekleme formu.
import { useState } from 'react';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import EditDialog from './EditDialog.jsx';
import { countRule, nameRule } from '../utils/rules.js';
import { useToast } from '../context/toast.js';
import { createDevice, deleteDevice, updateDevice } from '../services/device.service.js';

export default function DeviceList({ room, rooms, devices, onChanged }) {
  const notify = useToast();
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [editing, setEditing] = useState(null);

  const count = Number(quantity);
  const valid = name.trim().length >= 2 && Number.isInteger(count) && count >= 1 && count <= 1000;

  async function add(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await createDevice({ name: name.trim(), roomId: room.id, quantity: count });
      notify(`${room.name}: ${name.trim()} eklendi.`);
      setName('');
      setQuantity('1');
      onChanged();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  // Cihazın adı, adedi ve salonu değiştirilebilir; başka salon seçilirse cihaz o salona taşınır.
  async function save(values) {
    await updateDevice(editing.id, values);
    const target = rooms.find((item) => item.id === values.roomId);
    notify(values.roomId === room.id ? `${values.name} güncellendi.` : `${values.name}, ${target.name} salonuna taşındı.`);
    onChanged();
  }

  async function remove() {
    await deleteDevice(removing.id);
    notify(`${removing.name} silindi.`);
    onChanged();
  }

  return (
    <div className="devices">
      <span className="label">Cihazlar</span>
      {devices.length === 0 && <p className="muted small">Bu salonda kayıtlı cihaz yok.</p>}
      <ul className="mini-list">
        {devices.map((device) => (
          <li key={device.id} className="device-row">
            <Icon name="device" size={16} />
            <span className="grow">{device.name}</span>
            <span className="count">{device.quantity} adet</span>
            <button type="button" className="icon-button tiny edit" aria-label={`${device.name} cihazını düzenle`} onClick={() => setEditing(device)}>
              <Icon name="edit" size={14} />
            </button>
            <button type="button" className="icon-button tiny" aria-label={`${device.name} cihazını sil`} onClick={() => setRemoving(device)}>
              <Icon name="trash" size={14} />
            </button>
          </li>
        ))}
      </ul>
      <form className="device-form" onSubmit={add}>
        <label className="sr-only" htmlFor={`device-${room.id}`}>Cihaz adı</label>
        <input id={`device-${room.id}`} placeholder="Cihaz adı" value={name} onChange={(event) => setName(event.target.value)} maxLength={100} />
        <label className="sr-only" htmlFor={`qty-${room.id}`}>Adet</label>
        <input id={`qty-${room.id}`} type="number" min="1" max="1000" value={quantity} onChange={(event) => setQuantity(event.target.value)} />
        <button type="submit" className="icon-button" aria-label="Cihaz ekle" disabled={saving || !valid}><Icon name="plus" size={16} /></button>
      </form>
      {editing && (
        <EditDialog title="Cihazı düzenle" initial={editing} onSave={save} onClose={() => setEditing(null)}
          fields={[
            { name: 'name', label: 'Cihaz adı', validate: nameRule('Cihaz adı') },
            { name: 'quantity', label: 'Adet', type: 'number', min: 1, max: 1000, validate: countRule },
            { name: 'roomId', label: 'Salon', type: 'select', numeric: true, options: rooms.map((item) => ({ value: item.id, label: item.name })) },
          ]} />
      )}
      {removing && (
        <ConfirmDialog title="Cihazı sil" message={`${room.name} içindeki “${removing.name}” (${removing.quantity} adet) silinsin mi?`}
          onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
    </div>
  );
}
