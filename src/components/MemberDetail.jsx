// Seçili üyenin detay paneli: ad, kayıtlı dersler, aylık aidat ve bu ayın ödeme durumu.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { Load } from './Feedback.jsx';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import {
  deleteMember, getMemberDetail, updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../services/member.service.js';
import { money, monthTitle } from '../utils/date.js';

function DetailForm({ member, detail, lessonTypes, period, onChanged }) {
  const notify = useToast();
  const [name, setName] = useState(member.name);
  const [fee, setFee] = useState(String(detail.monthlyFee));
  const [lessonIds, setLessonIds] = useState(detail.lessonIds);
  const [busy, setBusy] = useState('');

  // Her kaydetme işlemi aynı kalıbı izler: API'ye gönder, bildirim göster, listeyi tazele.
  async function run(key, action, message) {
    setBusy(key);
    try {
      await action();
      notify(message);
      onChanged();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusy('');
    }
  }

  const toggleLesson = (id) =>
    setLessonIds((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const feeNumber = Number(fee);
  const feeValid = fee !== '' && feeNumber >= 0 && feeNumber <= 1000000;
  const lessonsChanged = [...lessonIds].sort().join() !== [...detail.lessonIds].sort().join();

  return (
    <div className="detail-sections">
      <form className="detail-block" onSubmit={(event) => {
        event.preventDefault();
        run('name', () => updateMember(member.id, name.trim()), 'Üye adı güncellendi.');
      }}>
        <label>Ad soyad<input value={name} onChange={(event) => setName(event.target.value)} maxLength={100} /></label>
        <button type="submit" className="pill-button small" disabled={busy === 'name' || name.trim().length < 2 || name.trim() === member.name}>Kaydet</button>
      </form>

      <div className="detail-block">
        <span className="label">Kayıtlı dersler</span>
        <div className="chips">
          {lessonTypes.map((lesson) => (
            <button key={lesson.id} type="button" className="chip toggle" aria-pressed={lessonIds.includes(lesson.id)} onClick={() => toggleLesson(lesson.id)}>
              {lesson.name}
            </button>
          ))}
        </div>
        <button type="button" className="pill-button small" disabled={busy === 'lessons' || !lessonsChanged}
          onClick={() => run('lessons', () => updateMemberLessons(member.id, lessonIds), 'Ders kayıtları güncellendi.')}>
          Dersleri kaydet
        </button>
      </div>

      <form className="detail-block" onSubmit={(event) => {
        event.preventDefault();
        run('fee', () => updateMemberMonthlyFee(member.id, feeNumber), 'Aylık aidat güncellendi.');
      }}>
        <label>Aylık aidat (₺)<input type="number" min="0" max="1000000" step="50" value={fee} onChange={(event) => setFee(event.target.value)} /></label>
        <button type="submit" className="pill-button small" disabled={busy === 'fee' || !feeValid || feeNumber === detail.monthlyFee}>Kaydet</button>
      </form>

      <div className="detail-block due-block">
        <div>
          <span className="label">{monthTitle(period)} ödemesi</span>
          <strong>{money(detail.due.amount)}</strong>
          <span className={`status ${detail.due.isPaid ? 'paid' : 'unpaid'}`}>{detail.due.isPaid ? 'Ödendi' : 'Bekleniyor'}</span>
        </div>
        <button type="button" className={`pill-button small${detail.due.isPaid ? '' : ' primary'}`} disabled={busy === 'due'}
          onClick={() => run('due', () => updateMemberDue(member.id, period, detail.due.amount, !detail.due.isPaid),
            detail.due.isPaid ? 'Ödeme geri alındı.' : 'Ödeme alındı olarak işaretlendi.')}>
          {detail.due.isPaid ? 'Ödenmedi yap' : 'Ödendi işaretle'}
        </button>
      </div>
    </div>
  );
}

export default function MemberDetail({ member, lessonTypes, period, onChanged, onDeleted }) {
  const notify = useToast();
  const load = useCallback((options) => getMemberDetail(member.id, period, options), [member.id, period]);
  const detail = useResource(load);
  const [confirming, setConfirming] = useState(false);

  async function remove() {
    await deleteMember(member.id);
    notify(`${member.name} silindi.`);
    onDeleted();
  }

  const changed = () => {
    detail.reload();
    onChanged();
  };

  return (
    <section className="tile member-detail" aria-labelledby="member-title">
      <div className="member-head">
        <span className="avatar large" aria-hidden="true">{member.name.slice(0, 1)}</span>
        <div>
          <span className="eyebrow">Üye #{member.id}</span>
          <h2 id="member-title">{member.name}</h2>
        </div>
      </div>
      <Load resource={detail} lines={5}>
        {(data) => (
          // key: veri değişince form yeni değerlerle baştan kurulur
          <DetailForm key={JSON.stringify(data) + member.name} member={member} detail={data} lessonTypes={lessonTypes} period={period} onChanged={changed} />
        )}
      </Load>
      <button type="button" className="pill-button danger small delete-member" onClick={() => setConfirming(true)}>
        <Icon name="trash" size={16} /> Üyeyi sil
      </button>
      {confirming && (
        <ConfirmDialog
          title="Üyeyi sil"
          message={`${member.name} silinsin mi? Ders kayıtları ve ödeme geçmişi de silinir. Bu işlem geri alınamaz.`}
          onConfirm={remove}
          onClose={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
