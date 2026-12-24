// Üyeler: arama, yeni üye ekleme, liste (bu ayın ödeme durumuyla) ve seçili üyenin detayı.
import { useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { createMember, getMembersWithDues } from '../services/member.service.js';
import { getLessonTypes } from '../services/lookup.service.js';
import { Load } from '../components/Feedback.jsx';
import Icon from '../components/Icon.jsx';
import PageHeader from '../components/PageHeader.jsx';
import MemberDetail from '../components/MemberDetail.jsx';
import { studioDate } from '../utils/date.js';
import { go } from '../utils/route.js';

const period = studioDate().slice(0, 7);
const loadMembers = (options) => getMembersWithDues(period, options);

// param: adresteki üye numarası (#members/5 → "5"). Seçili üye state'te değil adreste tutulur;
// böylece başka bir sayfadan (Finans, oturum katılımcıları) bu üyeye doğrudan bağlantı verilebilir.
export default function MembersPage({ param }) {
  const notify = useToast();
  const members = useResource(loadMembers);
  const lessonTypes = useResource(getLessonTypes);
  const [query, setQuery] = useState('');
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);
  const selectedId = Number(param) || null;
  const setSelectedId = (id) => go('members', id);

  async function addMember(event) {
    event.preventDefault();
    setAdding(true);
    try {
      const created = await createMember(newName.trim());
      notify(`${created.name} üye olarak eklendi.`);
      setNewName('');
      setSelectedId(created.id);
      members.reload();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setAdding(false);
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Topluluk" title="Üyeler" description="Üye ekleyin, ders kayıtlarını ve aidatlarını yönetin." />

      <div className="split">
        <section className="tile member-list" aria-label="Üye listesi">
          <form className="inline-form" onSubmit={addMember}>
            <label className="sr-only" htmlFor="new-member">Yeni üye adı</label>
            <input id="new-member" placeholder="Yeni üye adı soyadı" value={newName} onChange={(event) => setNewName(event.target.value)} maxLength={100} />
            <button type="submit" className="pill-button primary small" disabled={adding || newName.trim().length < 2}>
              <Icon name="plus" size={16} /> Ekle
            </button>
          </form>

          <label className="search">
            <Icon name="search" size={18} />
            <span className="sr-only">Üye ara</span>
            <input type="search" placeholder="Üye ara" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>

          <Load resource={members} lines={6}>
            {(data) => {
              const visible = data.filter((member) => member.name.toLocaleLowerCase('tr').includes(query.trim().toLocaleLowerCase('tr')));
              if (visible.length === 0) return <p className="muted">Aramaya uygun üye yok.</p>;
              return (
                <ul className="list">
                  {visible.map((member) => (
                    <li key={member.id}>
                      <button type="button" className="list-row" aria-pressed={selectedId === member.id} onClick={() => setSelectedId(member.id)}>
                        <span className="initial" aria-hidden="true">{member.name.slice(0, 1)}</span>
                        <span className="list-name">{member.name}</span>
                        <span className={`status ${member.due.isPaid ? 'paid' : 'unpaid'}`}>{member.due.isPaid ? 'Ödendi' : 'Bekleniyor'}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              );
            }}
          </Load>
        </section>

        {(() => {
          const member = members.data?.find((item) => item.id === selectedId);
          if (!member || !lessonTypes.data) {
            // Adreste olmayan bir üye numarası varsa (ör. silinmiş) bunu açıkça söyle.
            const missing = selectedId && members.data && lessonTypes.data;
            return (
              <section className="tile empty-panel">
                <Icon name="members" size={30} />
                <p className="muted">{missing ? `${selectedId} numaralı üye bulunamadı.` : 'Ayrıntıları görmek için listeden bir üye seçin.'}</p>
              </section>
            );
          }
          return (
            <MemberDetail key={member.id} member={member} lessonTypes={lessonTypes.data} period={period}
              onChanged={members.reload}
              onDeleted={() => { go('members'); members.reload(); }} />
          );
        })()}
      </div>
    </div>
  );
}
