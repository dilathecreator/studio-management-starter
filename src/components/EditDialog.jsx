// Ortak düzenleme penceresi. İki aşamalıdır:
//   1) Form: alanlar değiştirilir.
//   2) Onay: "Değişiklikleri onaylıyor musunuz?" — neyin neye değiştiği listelenir; onaylanınca kaydedilir.
// fields: [{ name, label, type: 'text' | 'number' | 'date' | 'select', options, min, max, step, validate, format }]
import { useState } from 'react';
import Modal from './Modal.jsx';
import Icon from './Icon.jsx';

const show = (field, value) => {
  if (field.format) return field.format(value);
  if (field.type === 'select') return field.options.find((option) => String(option.value) === String(value))?.label ?? value;
  return value === '' ? '—' : String(value);
};

export default function EditDialog({ title, fields, initial, onSave, onClose }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map((field) => [field.name, String(initial[field.name] ?? '')])));
  const [step, setStep] = useState('form');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const changes = fields.filter((field) => values[field.name].trim() !== String(initial[field.name] ?? '').trim());
  const problems = fields.map((field) => field.validate?.(values[field.name].trim()) || '').filter(Boolean);

  const change = (event) => setValues((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function save() {
    setSaving(true);
    setError('');
    try {
      // Sayı alanları sayıya çevrilir, metinlerin baştaki/sondaki boşlukları atılır.
      const result = Object.fromEntries(fields.map((field) => {
        const value = values[field.name].trim();
        return [field.name, field.type === 'number' || (field.type === 'select' && field.numeric) ? Number(value) : value];
      }));
      await onSave(result);
      onClose();
    } catch (requestError) {
      setError(requestError.message);
      setSaving(false);
    }
  }

  if (step === 'confirm') {
    return (
      <Modal title="Değişiklikleri onaylıyor musunuz?" onClose={onClose}>
        <div className="confirm">
          <span className="confirm-icon primary"><Icon name="edit" size={24} /></span>
          <ul className="change-list">
            {changes.map((field) => (
              <li key={field.name}>
                <span className="label">{field.label}</span>
                <span className="old">{show(field, String(initial[field.name] ?? ''))}</span>
                <Icon name="arrow" size={16} />
                <strong>{show(field, values[field.name].trim())}</strong>
              </li>
            ))}
          </ul>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="form-actions">
            <button type="button" className="pill-button" onClick={() => setStep('form')} disabled={saving}>Geri dön</button>
            <button type="button" className="pill-button primary" onClick={save} disabled={saving}>
              {saving ? 'Kaydediliyor…' : 'Onayla ve kaydet'}
            </button>
          </div>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" noValidate onSubmit={(event) => { event.preventDefault(); setStep('confirm'); }}>
        {fields.map((field) => (
          <label key={field.name}>{field.label}
            {field.type === 'select' ? (
              <select name={field.name} value={values[field.name]} onChange={change}>
                {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : (
              <input name={field.name} type={field.type || 'text'} value={values[field.name]} onChange={change}
                min={field.min} max={field.max} step={field.step} maxLength={field.type ? undefined : 100} />
            )}
          </label>
        ))}
        {problems.length > 0 && <p className="form-error" role="alert">{problems[0]}</p>}
        <div className="form-actions">
          <button type="button" className="pill-button" onClick={onClose}>Vazgeç</button>
          <button type="submit" className="pill-button primary" disabled={changes.length === 0 || problems.length > 0}>
            {changes.length === 0 ? 'Değişiklik yok' : 'Devam'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
