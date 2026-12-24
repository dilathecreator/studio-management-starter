// Üyeler, ders kayıtları, aylık aidat ve dönem ödemeleri.
import { request } from '../api.js';

export const getMembers = (options) => request('/api/members/getMembers', options);
export const createMember = (name) => request('/api/members/createMember', { method: 'POST', body: { name } });
export const updateMember = (id, name) => request(`/api/members/updateMember/${id}`, { method: 'PUT', body: { name } });
export const deleteMember = (id) => request(`/api/members/deleteMember/${id}`, { method: 'DELETE' });

export const getMemberLessons = (id, options) => request(`/api/members/getMemberLessons/${id}`, options);
export const updateMemberLessons = (id, lessonTypeIds) =>
  request(`/api/members/updateMemberLessons/${id}`, { method: 'PUT', body: { lessonTypeIds } });

export const getMemberMonthlyFee = (id, options) => request(`/api/members/getMemberMonthlyFee/${id}`, options);
export const updateMemberMonthlyFee = (id, monthlyFee) =>
  request(`/api/members/updateMemberMonthlyFee/${id}`, { method: 'PUT', body: { monthlyFee } });

export const getMemberDue = (id, period, options) => request(`/api/members/getMemberDue/${id}/${period}`, options);
export const updateMemberDue = (id, period, amount, isPaid) =>
  request(`/api/members/updateMemberDue/${id}/${period}`, { method: 'PUT', body: { amount, isPaid } });

// Her ders türüne kaç üyenin kayıtlı olduğunu sayar: { 1: 4, 2: 3, ... }
export async function getEnrollmentCounts(options) {
  const members = await getMembers(options);
  const lists = await Promise.all(members.map((member) => getMemberLessons(member.id, options)));
  const counts = {};
  lists.forEach((list) => list.lessons.forEach((lesson) => { counts[lesson.id] = (counts[lesson.id] || 0) + 1; }));
  return counts;
}

// Bir dönemin bütün üyeleri için aidat durumu: [{ id, name, due }]
// API tek istekte döndürür (eskiden her üye için ayrı istek atılıyordu: 12 üye = 13 istek).
// Fonksiyonun adı ve döndürdüğü yapı aynı kaldı; bu yüzden onu kullanan sayfalar değişmedi.
export async function getMembersWithDues(period, options) {
  const rows = await request(`/api/members/getDues?period=${period}`, options);
  return rows.map((row) => ({
    id: row.memberId,
    name: row.name,
    due: { amount: row.amount, isPaid: row.isPaid, isRecorded: row.isRecorded, paidAt: row.paidAt },
  }));
}

// Aidat geçmişi, hatalı kaydı silme ve bir ay için eksik aidatları toplu oluşturma.
export const getMemberDues = (id, options) => request(`/api/members/getMemberDues/${id}`, options);
export const deleteMemberDue = (id, period) => request(`/api/members/deleteMemberDue/${id}/${period}`, { method: 'DELETE' });
export const createMonthlyDues = (period) => request(`/api/members/createMonthlyDues?period=${period}`, { method: 'POST' });

// Seçili üyenin detay paneli için üç bilgiyi birlikte getirir.
export async function getMemberDetail(id, period, options) {
  const [lessons, fee, due] = await Promise.all([
    getMemberLessons(id, options),
    getMemberMonthlyFee(id, options),
    getMemberDue(id, period, options),
  ]);
  return { lessonIds: lessons.lessons.map((lesson) => lesson.id), monthlyFee: fee.monthlyFee, due };
}
