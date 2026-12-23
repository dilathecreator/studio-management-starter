// Açılır pencerede kısa ekleme formu: ad ve isteğe bağlı bir sayı alanı (ör. eğitmen ücreti).
import { useState } from 'react';
import Modal from './Modal.jsx';

export default function NameForm({ title, nameLabel, numberLabel, numberDefault = '', onSubmit, onClose }) {
  const [name, setName] = useState('');
  const [number, setNumber] = useState(String(numberDefault));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const nameValid = name.trim().length >= 2;
  const numberValid = !numberLabel || (number !== '' && Number(number) >= 0 && Number(number) <= 1000000);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      await onSubmit(name.trim(), Number(number));
      onClose();
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <label>{nameLabel}<input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} /></label>
        {numberLabel && (
          <label>{numberLabel}
            <input type="number" min="0" max="1000000" step="50" value={number} onChange={(event) => setNumber(event.target.value)} />
          </label>
        )}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" className="pill-button" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="pill-button primary" disabled={saving || !nameValid || !numberValid}>
            {saving ? 'Kaydediliyor…' : 'Ekle'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
