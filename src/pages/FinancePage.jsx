// Finans: seçilen ayın gelirleri (aidat + diğer), giderleri (eğitmen ücreti + diğer) ve üyelerin ödeme durumu.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { getMembersWithDues, summarizeDues, updateMemberDue } from '../services/member.service.js';
import { getTrainersWithFees } from '../services/trainer.service.js';
import { getSessions } from '../services/session.service.js';
import { getFinanceEntries } from '../services/finance.service.js';
import { ErrorNote, Skeleton } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import FinanceEntries from '../components/FinanceEntries.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { addDays, money, monthTitle, studioDate } from '../utils/date.js';
import { inMonth } from '../utils/stats.js';

// "2026-12" ayına ay ekler/çıkarır.
const shiftMonth = (period, step) => addDays(`${period}-15`, step * 30).slice(0, 7);

// Eğitmen gideri: o aydaki her oturum için eğitmenin saatlik ücreti (her oturum 1 saat kabul edilir).
function trainerCosts(trainers, sessions, period) {
  const monthSessions = inMonth(sessions, period);
  return trainers
    .map((trainer) => {
      const count = monthSessions.filter((session) => session.trainerId === trainer.id).length;
      return { ...trainer, count, total: count * trainer.hourlyFee };
    })
    .sort((a, b) => b.total - a.total);
}

const sum = (list) => list.reduce((total, entry) => total + entry.amount, 0);

export default function FinancePage() {
  const notify = useToast();
  const [period, setPeriod] = useState(() => studioDate().slice(0, 7));
  const [paying, setPaying] = useState(null); // ödeme durumu değiştirilecek üye (onay penceresi için)

  // Dört kaynak: aidatlar, eğitmenler, oturumlar ve diğer gelir-gider kayıtları.
  const loadDues = useCallback((options) => getMembersWithDues(period, options), [period]);
  const loadEntries = useCallback((options) => getFinanceEntries(period, options), [period]);
  const dues = useResource(loadDues);
  const trainers = useResource(getTrainersWithFees);
  const sessions = useResource(getSessions);
  const entries = useResource(loadEntries);

  async function togglePaid() {
    const member = paying;
    await updateMemberDue(member.id, period, member.due.amount, !member.due.isPaid);
    notify(`${member.name}: ${member.due.isPaid ? 'ödeme geri alındı' : 'ödeme alındı'}.`);
    dues.reload();
  }

  const resources = [dues, trainers, sessions, entries];
  const failed = resources.find((resource) => resource.error);
  const ready = resources.every((resource) => resource.data);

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
        const members = dues.data;
        const income = summarizeDues(members);
        const costs = trainerCosts(trainers.data, sessions.data, period);
        const maxCost = Math.max(1, ...costs.map((item) => item.total));
        const trainerTotal = costs.reduce((total, item) => total + item.total, 0);
        const otherIncome = sum(entries.data.filter((entry) => entry.kind === 'income'));
        const otherExpense = sum(entries.data.filter((entry) => entry.kind === 'expense'));
        const totalIncome = income.collected + otherIncome;
        const totalExpense = trainerTotal + otherExpense;
        const net = totalIncome - totalExpense;

        return (
          <div className="finance-grid">
            <div className="kpis">
              <article className="tile kpi">
                <span className="label">Toplam gelir</span><strong>{money(totalIncome)}</strong>
                <small>Aidat {money(income.collected)} · Diğer {money(otherIncome)}</small>
              </article>
              <article className="tile kpi">
                <span className="label">Bekleyen aidat</span><strong>{money(income.expected - income.collected)}</strong>
                <small>{income.total - income.paidCount} üye ödemedi</small>
              </article>
              <article className="tile kpi">
                <span className="label">Toplam gider</span><strong>{money(totalExpense)}</strong>
                <small>Eğitmen {money(trainerTotal)} · Diğer {money(otherExpense)}</small>
              </article>
              <article className="tile kpi">
                <span className="label">Net</span><strong className={net < 0 ? 'negative' : 'positive'}>{money(net)}</strong>
                <small>Gelir − gider</small>
              </article>
            </div>

            <FinanceEntries key={period} period={period} entries={entries.data} onChanged={entries.reload} />

            <section className="tile" aria-labelledby="cost-title">
              <span className="eyebrow">Gider dağılımı</span>
              <h2 id="cost-title">Eğitmen ücretleri</h2>
              <p className="muted small">Her oturum 1 saat sayılır: oturum sayısı × saatlik ücret.</p>
              <div className="bars">
                {costs.map((item) => (
                  <div key={item.id} className="meter">
                    <div className="meter-head"><span>{item.name} · {item.count} oturum</span><strong>{money(item.total)}</strong></div>
                    <div className="meter-track"><span style={{ width: `${(item.total / maxCost) * 100}%` }} /></div>
                  </div>
                ))}
              </div>
            </section>

            <section className="tile" aria-labelledby="dues-title">
              <span className="eyebrow">{income.paidCount} / {income.total} üye ödedi</span>
              <h2 id="dues-title">Aidat tahsilatı</h2>
              <ul className="list">
                {members.map((member) => (
                  <li key={member.id} className="list-row static">
                    <span className="initial" aria-hidden="true">{member.name.slice(0, 1)}</span>
                    <span className="list-name">{member.name}<small>{money(member.due.amount)}</small></span>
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
    </div>
  );
}
