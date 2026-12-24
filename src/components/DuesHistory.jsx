// Üyenin aidat geçmişi: her ayın tutarı ve durumu. Aidat ekleme, düzenleme ve hatalı kaydı silme.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { Load } from './Feedback.jsx';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import EditDialog from './EditDialog.jsx';
import { deleteMemberDue, getMemberDues, updateMemberDue } from '../services/member.service.js';
import { money, monthTitle, shortDate, studioDate } from '../utils/date.js';
import { moneyRule } from '../utils/rules.js';

const statusOptions = [{ value: 'false', label: 'Bekliyor' }, { value: 'true', label: 'Ödendi' }];

export default function DuesHistory({ member, monthlyFee, onChanged }) {
  const notify = useToast();
  const load = useCallback((options) => getMemberDues(member.id, options), [member.id]);
  const dues = useResource(load);
  const [form, setForm] = useState({ period: studioDate().slice(0, 7), amount: String(monthlyFee), isPaid: 'false' });
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);

  const changed = () => {
    dues.reload();
    onChanged();
  };

  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const exists = dues.data?.some((due) => due.period === form.period);
  const amountProblem = moneyRule('Tutar')(form.amount);

  // Yeni aidat: aynı ay için kayıt varsa eklemek yerine düzenlemek gerekir (üzerine yazılmasın diye).
  async function add(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await updateMemberDue(member.id, form.period, Number(form.amount), form.isPaid === 'true');
      notify(`${monthTitle(form.period)} aidatı eklendi.`);
      changed();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setSaving(false);
    }
  }

  async function save({ amount, isPaid }) {
    await updateMemberDue(member.id, editing.period, amount, isPaid === 'true');
    notify(`${monthTitle(editing.period)} aidatı güncellendi.`);
    changed();
  }

  async function remove() {
    await deleteMemberDue(member.id, removing.period);
    notify(`${monthTitle(removing.period)} aidat kaydı silindi.`);
    changed();
  }

  return (
    <div className="detail-block dues-history">
      <span className="label">Aidat geçmişi</span>
      <Load resource={dues} lines={3}>
        {(list) => (list.length === 0 ? <p className="muted small">Henüz aidat kaydı yok.</p> : (
          <ul className="list compact">
            {list.map((due) => (
              <li key={due.period} className="list-row static">
                <span className="list-name">{monthTitle(due.period)}<small>{due.paidAt ? `Ödeme: ${shortDate(due.paidAt)}` : 'Ödeme bekleniyor'}</small></span>
                <strong>{money(due.amount)}</strong>
                <span className={`status ${due.isPaid ? 'paid' : 'unpaid'}`}>{due.isPaid ? 'Ödendi' : 'Bekliyor'}</span>
                <button type="button" className="icon-button tiny edit" aria-label={`${monthTitle(due.period)} aidatını düzenle`} onClick={() => setEditing(due)}>
                  <Icon name="edit" size={14} />
                </button>
                <button type="button" className="icon-button tiny" aria-label={`${monthTitle(due.period)} aidatını sil`} onClick={() => setRemoving(due)}>
                  <Icon name="trash" size={14} />
                </button>
              </li>
            ))}
          </ul>
        ))}
      </Load>

      <form className="due-form" onSubmit={add} noValidate>
        <label>Ay<input type="month" name="period" value={form.period} onChange={change} /></label>
        <label>Tutar (₺)<input type="number" name="amount" min="0" step="50" value={form.amount} onChange={change} /></label>
        <label>Durum
          <select name="isPaid" value={form.isPaid} onChange={change}>
            {statusOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <button type="submit" className="pill-button primary small" disabled={saving || !form.period || Boolean(amountProblem) || exists}>
          <Icon name="plus" size={16} /> Aidat ekle
        </button>
      </form>
      {exists && <p className="muted small">Bu ay için kayıt zaten var; değiştirmek için listedeki ✏️ simgesini kullanın.</p>}
      {!exists && amountProblem && form.amount !== '' && <p className="form-error">{amountProblem}</p>}

      {editing && (
        <EditDialog title={`${monthTitle(editing.period)} aidatı`} onSave={save} onClose={() => setEditing(null)}
          initial={{ amount: editing.amount, isPaid: String(editing.isPaid) }}
          fields={[
            { name: 'amount', label: 'Tutar (₺)', type: 'number', min: 0, step: 50, validate: moneyRule('Tutar'), format: (value) => money(Number(value)) },
            { name: 'isPaid', label: 'Durum', type: 'select', options: statusOptions },
          ]} />
      )}
      {removing && (
        <ConfirmDialog title="Aidat kaydını sil"
          message={`${member.name} · ${monthTitle(removing.period)} aidatı (${money(removing.amount)}, ${removing.isPaid ? 'ödendi' : 'bekliyor'}) silinsin mi? Üye ve diğer aylar etkilenmez.`}
          onConfirm={remove} onClose={() => setRemoving(null)} />
      )}
    </div>
  );
}
