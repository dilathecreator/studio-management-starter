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

// Bir dönemin bütün üyeleri için aidat kaydını getirir: [{ id, name, due }]
export async function getMembersWithDues(period, options) {
  const members = await getMembers(options);
  const dues = await Promise.all(members.map((member) => getMemberDue(member.id, period, options)));
  return members.map((member, index) => ({ ...member, due: dues[index] }));
}

// Seçili üyenin detay paneli için üç bilgiyi birlikte getirir.
export async function getMemberDetail(id, period, options) {
  const [lessons, fee, due] = await Promise.all([
    getMemberLessons(id, options),
    getMemberMonthlyFee(id, options),
    getMemberDue(id, period, options),
  ]);
  return { lessonIds: lessons.lessons.map((lesson) => lesson.id), monthlyFee: fee.monthlyFee, due };
}

// Aidat listesinden toplamları hesaplar: kaç kişi ödedi, ne kadar tahsil edildi, ne kadar bekleniyor.
export function summarizeDues(members) {
  const paid = members.filter((member) => member.due.isPaid);
  return {
    total: members.length,
    paidCount: paid.length,
    collected: paid.reduce((sum, member) => sum + member.due.amount, 0),
    expected: members.reduce((sum, member) => sum + member.due.amount, 0),
  };
}
