// Aidat ve eğitmen ücreti dışındaki gelir-gider kayıtları: ekleme formu, düzenlenebilir ve silinebilir liste.
import { useState } from 'react';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import EditDialog from './EditDialog.jsx';
import { dateRule, moneyRule, nameRule } from '../utils/rules.js';
import { useToast } from '../context/toast.js';
import { createFinanceEntry, deleteFinanceEntry, updateFinanceEntry } from '../services/finance.service.js';
import { money, shortDate, studioDate } from '../utils/date.js';

export default function FinanceEntries({ period, entries, onChanged }) {
  const notify = useToast();
  // Seçili ay bu aysa bugünün tarihi, değilse o ayın 1'i varsayılan olur.
  const today = studioDate();
  const [form, setForm] = useState({ date: today.startsWith(period) ? today : `${period}-01`, title: '', kind: 'expense', amount: '' });
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(null);
  const [editing, setEditing] = useState(null);

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const amount = Number(form.amount);
  const valid = form.date && form.title.trim().length >= 2 && amount > 0 && amount <= 1000000;

  async function add(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await createFinanceEntry({ date: form.date, title: form.title.trim(), kind: form.kind, amount });
      notify(`${form.kind === 'income' ? 'Gelir' : 'Gider'} kaydı eklendi.`);
      setForm((current) => ({ ...current, title: '', amount: '' }));
      onChanged();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function save(values) {
    await updateFinanceEntry(editing.id, values);
    notify('Kayıt güncellendi.');
    onChanged();
  }

  async function remove() {
    await deleteFinanceEntry(removing.id);
    notify('Kayıt silindi.');
    onChanged();
  }

  return (
    <section className="tile calm entries" aria-labelledby="entries-title">
      <span className="eyebrow">Kira, fatura, ürün satışı…</span>
      <h2 id="entries-title">Diğer gelir ve giderler</h2>

      <form className="entry-form" onSubmit={add}>
        <label>Tarih<input type="date" name="date" value={form.date} onChange={change} /></label>
        <label className="wide">Açıklama<input name="title" value={form.title} onChange={change} maxLength={100} placeholder="ör. Elektrik faturası" /></label>
        <label>Tür
          <select name="kind" value={form.kind} onChange={change}>
            <option value="expense">Gider</option>
            <option value="income">Gelir</option>
          </select>
        </label>
        <label>Tutar (₺)<input type="number" name="amount" min="0.01" max="1000000" step="0.01" value={form.amount} onChange={change} /></label>
        <button type="submit" className="pill-button primary" disabled={saving || !valid}><Icon name="plus" size={16} /> Ekle</button>
      </form>

      {entries.length === 0 && <p className="muted small">Bu ay için kayıt yok.</p>}
      <ul className="list">
        {entries.map((entry) => (
          <li key={entry.id} className="list-row static">
            <span className={`kind-dot ${entry.kind}`} aria-hidden="true" />
            <span className="list-name">{entry.title}<small>{shortDate(entry.date)}</small></span>
            <strong className={entry.kind === 'income' ? 'positive' : 'negative'}>
              {entry.kind === 'income' ? '+' : '−'}{money(entry.amount)}
            </strong>
            <button type="button" className="icon-button tiny edit" aria-label={`${entry.title} kaydını düzenle`} onClick={() => setEditing(entry)}>
              <Icon name="edit" size={14} />
            </button>
            <button type="button" className="icon-button tiny" aria-label={`${entry.title} kaydını sil`} onClick={() => setRemoving(entry)}>
              <Icon name="trash" size={14} />
            </button>
          </li>
        ))}
      </ul>

      {editing && (
        <EditDialog title="Kaydı düzenle" initial={editing} onSave={save} onClose={() => setEditing(null)}
          fields={[
            { name: 'date', label: 'Tarih', type: 'date', validate: dateRule, format: (value) => shortDate(value) },
            { name: 'title', label: 'Açıklama', validate: nameRule('Açıklama') },
            { name: 'kind', label: 'Tür', type: 'select', options: [{ value: 'expense', label: 'Gider' }, { value: 'income', label: 'Gelir' }] },
            { name: 'amount', label: 'Tutar (₺)', type: 'number', min: 0.01, step: 0.01, validate: moneyRule('Tutar', { positive: true }), format: (value) => money(Number(value)) },
          ]} />
      )}
      {removing && (
        <ConfirmDialog title="Kaydı sil"
          message={`“${removing.title}” (${removing.kind === 'income' ? 'gelir' : 'gider'}, ${money(removing.amount)}) silinsin mi?`}
          onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
    </section>
  );
}
