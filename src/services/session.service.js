// Ders oturumları: listeleme, ekleme, güncelleme ve çakışma kontrolü.
import { request } from '../api.js';

export const getTodaySessions = (options) => request('/api/sessions/getTodaySessions', options);
export const getSessions = (options) => request('/api/sessions/getSessions', options);
export const createSession = (session) => request('/api/sessions/createSession', { method: 'POST', body: session });
export const updateSession = (id, session) => request(`/api/sessions/updateSession/${id}`, { method: 'PUT', body: session });
export const deleteSession = (id) => request(`/api/sessions/deleteSession/${id}`, { method: 'DELETE' });

// API aynı salona veya aynı eğitmene aynı saatte iki ders yazılmasını engellemiyor; bu kontrolü panel yapar.
export function findConflict(sessions, draft, ignoreId) {
  return sessions.find((session) =>
    session.id !== ignoreId &&
    session.date === draft.date &&
    session.time === draft.time &&
    (session.roomId === draft.roomId || session.trainerId === draft.trainerId));
}
