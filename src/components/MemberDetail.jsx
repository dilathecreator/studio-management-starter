// Seçili üyenin detay paneli: ad ve aylık aidat (Düzenle), kayıtlı dersler, bu ayın ödeme durumu,
// aidat geçmişi (ekle/düzenle/sil) ve kayıtlı olduğu oturumlar.
// Her değişiklikten önce "onaylıyor musunuz?" penceresi çıkar.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { Load } from './Feedback.jsx';
import Icon from './Icon.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import EditDialog from './EditDialog.jsx';
import DuesHistory from './DuesHistory.jsx';
import MemberSessions from './MemberSessions.jsx';
import {
  deleteMember, getMemberDetail, updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../services/member.service.js';
import { money, monthTitle } from '../utils/date.js';
import { moneyRule, nameRule } from '../utils/rules.js';

function DetailBody({ member, detail, lessonTypes, period, onChanged }) {
  const notify = useToast();
  const [lessonIds, setLessonIds] = useState(detail.lessonIds);
  const [dialog, setDialog] = useState(null); // 'edit' | 'lessons' | 'due' | null

  const toggleLesson = (id) =>
    setLessonIds((current) => (current.includes(id) ? current.filter((value) => value !== id) : [...current, id]));

  const nameOf = (id) => lessonTypes.find((lesson) => lesson.id === id)?.name;
  const added = lessonIds.filter((id) => !detail.lessonIds.includes(id)).map(nameOf);
  const removed = detail.lessonIds.filter((id) => !lessonIds.includes(id)).map(nameOf);

  // Ad ve aidat aynı pencerede düzenlenir; sadece değişen alan için API çağrılır.
  async function saveProfile({ name, monthlyFee }) {
    if (name !== member.name) await updateMember(member.id, name);
    if (monthlyFee !== detail.monthlyFee) await updateMemberMonthlyFee(member.id, monthlyFee);
    notify('Üye bilgileri güncellendi.');
    onChanged();
  }

  async function saveLessons() {
    await updateMemberLessons(member.id, lessonIds);
    notify('Ders kayıtları güncellendi.');
    onChanged();
  }

  async function toggleDue() {
    await updateMemberDue(member.id, period, detail.due.amount, !detail.due.isPaid);
    notify(detail.due.isPaid ? 'Ödeme geri alındı.' : 'Ödeme alındı olarak işaretlendi.');
    onChanged();
  }

  const lessonMessage = [
    added.length ? `Eklenecek: ${added.join(', ')}` : '',
    removed.length ? `Çıkarılacak: ${removed.join(', ')}` : '',
  ].filter(Boolean).join(' · ');

  return (
    <div className="detail-sections">
      <div className="detail-block profile-block">
        <dl className="figures">
          <div><dt>Ad soyad</dt><dd>{member.name}</dd></div>
          <div><dt>Aylık aidat</dt><dd>{money(detail.monthlyFee)}</dd></div>
        </dl>
        <button type="button" className="pill-button small" onClick={() => setDialog('edit')}>
          <Icon name="edit" size={16} /> Düzenle
        </button>
      </div>

      <div className="detail-block">
        <span className="label">Kayıtlı dersler</span>
        <div className="chips">
          {lessonTypes.map((lesson) => (
            <button key={lesson.id} type="button" className="chip toggle" aria-pressed={lessonIds.includes(lesson.id)} onClick={() => toggleLesson(lesson.id)}>
              {lesson.name}
            </button>
          ))}
        </div>
        <button type="button" className="pill-button small" disabled={!lessonMessage} onClick={() => setDialog('lessons')}>
          Dersleri kaydet
        </button>
      </div>

      <div className="detail-block due-block">
        <div>
          <span className="label">{monthTitle(period)} ödemesi</span>
          <strong>{money(detail.due.amount)}</strong>
          <span className={`status ${detail.due.isPaid ? 'paid' : 'unpaid'}`}>{detail.due.isPaid ? 'Ödendi' : 'Bekleniyor'}</span>
        </div>
        <button type="button" className={`pill-button small${detail.due.isPaid ? '' : ' primary'}`} onClick={() => setDialog('due')}>
          {detail.due.isPaid ? 'Ödenmedi yap' : 'Ödendi işaretle'}
        </button>
      </div>

      <DuesHistory member={member} monthlyFee={detail.monthlyFee} onChanged={onChanged} />
      <MemberSessions memberId={member.id} />

      {dialog === 'edit' && (
        <EditDialog title="Üyeyi düzenle" initial={{ name: member.name, monthlyFee: detail.monthlyFee }} onSave={saveProfile} onClose={() => setDialog(null)}
          fields={[
            { name: 'name', label: 'Ad soyad', validate: nameRule('Ad soyad') },
            { name: 'monthlyFee', label: 'Aylık aidat (₺)', type: 'number', min: 0, step: 50, validate: moneyRule('Aylık aidat'), format: (value) => money(Number(value)) },
          ]} />
      )}
      {dialog === 'lessons' && (
        <ConfirmDialog title="Değişiklikleri onaylıyor musunuz?" message={`${member.name} için ders kayıtları: ${lessonMessage}`}
          tone="primary" confirmLabel="Onayla ve kaydet" busyLabel="Kaydediliyor…" onConfirm={saveLessons} onClose={() => setDialog(null)} />
      )}
      {dialog === 'due' && (
        <ConfirmDialog title="Değişiklikleri onaylıyor musunuz?"
          message={`${member.name} · ${monthTitle(period)} ödemesi (${money(detail.due.amount)}): ${detail.due.isPaid ? 'Ödendi → Bekleniyor' : 'Bekleniyor → Ödendi'}`}
          tone="primary" confirmLabel="Onayla ve kaydet" busyLabel="Kaydediliyor…" onConfirm={toggleDue} onClose={() => setDialog(null)} />
      )}
    </div>
  );
}

export default function MemberDetail({ member, lessonTypes, period, onChanged, onDeleted }) {
  const notify = useToast();
  const load = useCallback((options) => getMemberDetail(member.id, period, options), [member.id, period]);
  const detail = useResource(load);
  const [confirming, setConfirming] = useState(false);

  const changed = () => {
    detail.reload();
    onChanged();
  };

  async function remove() {
    await deleteMember(member.id);
    notify(`${member.name} silindi.`);
    onDeleted();
  }

  return (
    <section className="tile calm member-detail" aria-labelledby="member-title">
      <div className="member-head">
        <span className="avatar large" aria-hidden="true">{member.name.slice(0, 1)}</span>
        <div>
          <span className="eyebrow">Üye #{member.id}</span>
          <h2 id="member-title">{member.name}</h2>
        </div>
      </div>
      <Load resource={detail} lines={5}>
        {(data) => (
          // key: veri değişince içerik yeni değerlerle baştan kurulur
          <DetailBody key={JSON.stringify(data) + member.name} member={member} detail={data} lessonTypes={lessonTypes} period={period} onChanged={changed} />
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
