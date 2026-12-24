// Finans: seçilen ayın raporu ve aidat tahsilatı.
// Bütün toplamlar API'deki rapordan gelir (GET /api/reports/getFinanceReport); panel hesap yapmaz, sadece gösterir.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { createMonthlyDues, getMembersWithDues, updateMemberDue } from '../services/member.service.js';
import { getFinanceReport } from '../services/report.service.js';
import { getFinanceEntries } from '../services/finance.service.js';
import { ErrorNote, Skeleton } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import FinanceEntries from '../components/FinanceEntries.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { addDays, money, monthTitle, shortDate, startOfWeek, studioDate } from '../utils/date.js';
import { href } from '../utils/route.js';

// "2026-12" ayına ay ekler/çıkarır.
const shiftMonth = (period, step) => addDays(`${period}-15`, step * 30).slice(0, 7);

export default function FinancePage() {
  const notify = useToast();
  const [period, setPeriod] = useState(() => studioDate().slice(0, 7));
  const [weekStart, setWeekStart] = useState(() => startOfWeek(studioDate()));
  const [paying, setPaying] = useState(null);       // ödeme durumu değiştirilecek üye
  const [creating, setCreating] = useState(false);  // toplu aidat oluşturma onayı

  // Üç kaynak: rapor (toplamlar), aidat listesi (dönemin bütün üyeleri, tek istek) ve diğer gelir-gider kayıtları.
  const loadReport = useCallback((options) => getFinanceReport(period, weekStart, options), [period, weekStart]);
  const loadDues = useCallback((options) => getMembersWithDues(period, options), [period]);
  const loadEntries = useCallback((options) => getFinanceEntries(period, options), [period]);
  const report = useResource(loadReport);
  const dues = useResource(loadDues);
  const entries = useResource(loadEntries);

  const refresh = () => {
    report.reload();
    dues.reload();
  };

  async function togglePaid() {
    const member = paying;
    await updateMemberDue(member.id, period, member.due.amount, !member.due.isPaid);
    notify(`${member.name}: ${member.due.isPaid ? 'ödeme geri alındı' : 'ödeme alındı'}.`);
    refresh();
  }

  async function createDues() {
    const result = await createMonthlyDues(period);
    notify(result.created ? `${result.created} üye için ${monthTitle(period)} aidatı oluşturuldu.` : 'Eksik aidat kaydı yoktu.');
    refresh();
  }

  const resources = [report, dues, entries];
  const failed = resources.find((resource) => resource.error);
  const ready = resources.every((resource) => resource.data);
  const missingCount = dues.data?.filter((member) => !member.due.isRecorded).length ?? 0;

  return (
    <div className="page">
      <PageHeader eyebrow="Gelir – gider" title="Finans" description={monthTitle(period)}>
        <div className="week-nav" role="group" aria-label="Ay seçimi">
          <button type="button" className="icon-button" aria-label="Önceki ay" onClick={() => setPeriod(shiftMonth(period, -1))}><Icon name="left" size={18} /></button>
          <button type="button" className="pill-button small" onClick={() => setPeriod(studioDate().slice(0, 7))}>Bu ay</button>
          <button type="button" className="icon-button" aria-label="Sonraki ay" onClick={() => setPeriod(shiftMonth(period, 1))}><Icon name="right" size={18} /></button>
        </div>
      </PageHeader>

      {failed && <ErrorNote error={failed.error} onRetry={() => resources.forEach((resource) => resource.reload())} />}
      {!failed && !ready && <Skeleton lines={5} />}
      {!failed && ready && (() => {
        const r = report.data;
        const maxCost = Math.max(1, ...r.trainerCosts.map((item) => item.total));
        return (
          <div className="finance-grid">
            <div className="kpis">
              <article className="tile kpi">
                <span className="label">Aylık tahsilat</span><strong className="positive">{money(r.monthCollected)}</strong>
                <small>{r.monthPaidCount} ödeme · {monthTitle(r.period)}</small>
              </article>
              <article className="tile kpi">
                <span className="label">Bekleyen aidat</span><strong className="negative">{money(r.monthPending)}</strong>
                <small>{r.monthPendingCount} kayıt ödenmedi</small>
              </article>
              <article className="tile kpi week-kpi">
                <span className="label">Haftalık tahsilat</span><strong>{money(r.weekCollected)}</strong>
                <small>{shortDate(r.weekStart)} – {shortDate(r.weekEnd)} · {r.weekPaymentCount} ödeme</small>
                <span className="week-switch" role="group" aria-label="Hafta seçimi">
                  <button type="button" className="icon-button tiny" aria-label="Önceki hafta" onClick={() => setWeekStart(addDays(weekStart, -7))}><Icon name="left" size={14} /></button>
                  <button type="button" className="icon-button tiny" aria-label="Sonraki hafta" onClick={() => setWeekStart(addDays(weekStart, 7))}><Icon name="right" size={14} /></button>
                </span>
              </article>
              <article className="tile kpi">
                <span className="label">Net</span><strong className={r.net < 0 ? 'negative' : 'positive'}>{money(r.net)}</strong>
                <small>Gelir {money(r.totalIncome)} − Gider {money(r.totalExpense)}</small>
              </article>
            </div>

            <FinanceEntries key={period} period={period} entries={entries.data} onChanged={() => { entries.reload(); report.reload(); }} />

            <section className="tile" aria-labelledby="cost-title">
              <span className="eyebrow">Gider dağılımı</span>
              <h2 id="cost-title">Eğitmen ücretleri</h2>
              <p className="muted small">Her oturum 1 saat sayılır: oturum sayısı × saatlik ücret. Toplam: {money(r.trainerCost)}</p>
              <div className="bars">
                {r.trainerCosts.map((item) => (
                  <div key={item.trainerId} className="meter">
                    <div className="meter-head">
                      <span><a className="text-link" href={href('trainers', item.trainerId)}>{item.name}</a> · {item.sessionCount} oturum</span>
                      <strong>{money(item.total)}</strong>
                    </div>
                    <div className="meter-track"><span style={{ width: `${(item.total / maxCost) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </section>

            <section className="tile" aria-labelledby="dues-title">
              <span className="eyebrow">{r.monthPaidCount} ödendi · {r.monthPendingCount} bekliyor</span>
              <h2 id="dues-title">Aidat tahsilatı</h2>
              {missingCount > 0 && (
                <div className="alert-note">
                  <Icon name="alert" size={18} />
                  <span className="grow">{missingCount} üyenin bu ay için aidat kaydı yok. Rapor yalnızca kayıtlı aidatları sayar.</span>
                  <button type="button" className="pill-button small" onClick={() => setCreating(true)}>Aidatları oluştur</button>
                </div>
              )}
              <ul className="list">
                {dues.data.map((member) => (
                  <li key={member.id} className="list-row static">
                    <span className="initial" aria-hidden="true">{member.name.slice(0, 1)}</span>
                    <span className="list-name">
                      <a className="text-link" href={href('members', member.id)}>{member.name}</a>
                      <small>{money(member.due.amount)}{member.due.isRecorded ? '' : ' · kayıt yok'}{member.due.paidAt ? ` · ${shortDate(member.due.paidAt)}` : ''}</small>
                    </span>
                    <button type="button" className={`status-button ${member.due.isPaid ? 'paid' : 'unpaid'}`}
                      onClick={() => setPaying(member)} aria-label={`${member.name}: ${member.due.isPaid ? 'ödendi, geri al' : 'bekleniyor, ödendi işaretle'}`}>
                      {member.due.isPaid ? 'Ödendi' : 'Bekleniyor'}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        );
      })()}

      {paying && (
        <ConfirmDialog title="Değişiklikleri onaylıyor musunuz?"
          message={`${paying.name} · ${monthTitle(period)} ödemesi (${money(paying.due.amount)}): ${paying.due.isPaid ? 'Ödendi → Bekleniyor' : 'Bekleniyor → Ödendi'}`}
          tone="primary" confirmLabel="Onayla ve kaydet" busyLabel="Kaydediliyor…" onConfirm={togglePaid} onClose={() => setPaying(null)} />
      )}
      {creating && (
        <ConfirmDialog title="Aidatları oluştur"
          message={`${missingCount} üye için ${monthTitle(period)} aidatı, kendi aylık aidat tutarıyla “bekliyor” durumunda oluşturulsun mu? Var olan kayıtlar değişmez.`}
          tone="primary" confirmLabel="Oluştur" busyLabel="Oluşturuluyor…" onConfirm={createDues} onClose={() => setCreating(false)} />
      )}
    </div>
  );
}
