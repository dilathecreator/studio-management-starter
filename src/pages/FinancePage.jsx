// Finans: seçilen ayın aidat geliri, eğitmen ücreti gideri ve üyelerin ödeme durumu.
import { useCallback, useState } from 'react';
import useResource from '../hooks/useResource.js';
import { useToast } from '../context/toast.js';
import { getMembersWithDues, summarizeDues, updateMemberDue } from '../services/member.service.js';
import { getTrainersWithFees } from '../services/trainer.service.js';
import { getSessions } from '../services/session.service.js';
import { Load } from '../components/Feedback.jsx';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';
import { addDays, money, monthTitle, studioDate } from '../utils/date.js';
import { inMonth } from '../utils/stats.js';

// "2026-12" ayına ay ekler/çıkarır.
const shiftMonth = (period, step) => addDays(`${period}-15`, step * 30).slice(0, 7);

// Gider: o aydaki her oturum için eğitmenin saatlik ücreti (her oturum 1 saat kabul edilir).
function expenses(trainers, sessions, period) {
  const monthSessions = inMonth(sessions, period);
  return trainers
    .map((trainer) => {
      const count = monthSessions.filter((session) => session.trainerId === trainer.id).length;
      return { ...trainer, count, total: count * trainer.hourlyFee };
    })
    .sort((a, b) => b.total - a.total);
}

export default function FinancePage() {
  const notify = useToast();
  const [period, setPeriod] = useState(() => studioDate().slice(0, 7));
  const loadDues = useCallback((options) => getMembersWithDues(period, options), [period]);
  const dues = useResource(loadDues);
  const trainers = useResource(getTrainersWithFees);
  const sessions = useResource(getSessions);
  const [busyId, setBusyId] = useState(0);

  async function togglePaid(member) {
    setBusyId(member.id);
    try {
      await updateMemberDue(member.id, period, member.due.amount, !member.due.isPaid);
      notify(`${member.name}: ${member.due.isPaid ? 'ödeme geri alındı' : 'ödeme alındı'}.`);
      dues.reload();
    } catch (error) {
      notify(error.message, 'error');
    } finally {
      setBusyId(0);
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Gelir – gider" title="Finans" description={monthTitle(period)}>
        <div className="week-nav" role="group" aria-label="Ay seçimi">
          <button type="button" className="icon-button" aria-label="Önceki ay" onClick={() => setPeriod(shiftMonth(period, -1))}><Icon name="left" size={18} /></button>
          <button type="button" className="pill-button small" onClick={() => setPeriod(studioDate().slice(0, 7))}>Bu ay</button>
          <button type="button" className="icon-button" aria-label="Sonraki ay" onClick={() => setPeriod(shiftMonth(period, 1))}><Icon name="right" size={18} /></button>
        </div>
      </PageHeader>

      <Load resource={dues} lines={3}>
        {(members) => (
          <Load resource={trainers} lines={3}>
            {(trainerList) => (
              <Load resource={sessions} lines={3}>
                {(sessionList) => {
                  const income = summarizeDues(members);
                  const costs = expenses(trainerList, sessionList, period);
                  const expense = costs.reduce((sum, item) => sum + item.total, 0);
                  const maxCost = Math.max(1, ...costs.map((item) => item.total));
                  return (
                    <div className="finance-grid">
                      <div className="kpis">
                        <article className="tile kpi"><span className="label">Gelir (tahsil edilen)</span><strong>{money(income.collected)}</strong></article>
                        <article className="tile kpi"><span className="label">Bekleyen aidat</span><strong>{money(income.expected - income.collected)}</strong></article>
                        <article className="tile kpi"><span className="label">Gider (eğitmen ücreti)</span><strong>{money(expense)}</strong></article>
                        <article className="tile kpi"><span className="label">Net</span><strong className={income.collected - expense < 0 ? 'negative' : 'positive'}>{money(income.collected - expense)}</strong></article>
                      </div>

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
                              <button type="button" className={`status-button ${member.due.isPaid ? 'paid' : 'unpaid'}`} disabled={busyId === member.id}
                                onClick={() => togglePaid(member)} aria-label={`${member.name}: ${member.due.isPaid ? 'ödendi, geri al' : 'bekleniyor, ödendi işaretle'}`}>
                                {member.due.isPaid ? 'Ödendi' : 'Bekleniyor'}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </section>
                    </div>
                  );
                }}
              </Load>
            )}
          </Load>
        )}
      </Load>
    </div>
  );
}
