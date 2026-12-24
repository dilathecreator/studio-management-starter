// Seçim listeleri: salonlar, ders türleri ve eğitmenler.
import { request } from '../api.js';

export const getRooms = (options) => request('/api/rooms/getRooms', options);
export const createRoom = (name) => request('/api/rooms/createRoom', { method: 'POST', body: { name } });
export const updateRoom = (id, name) => request(`/api/rooms/updateRoom/${id}`, { method: 'PUT', body: { name } });
export const deleteRoom = (id) => request(`/api/rooms/deleteRoom/${id}`, { method: 'DELETE' });
export const getLessonTypes = (options) => request('/api/lesson-types/getLessonTypes', options);
export const createLessonType = (name) => request('/api/lesson-types/createLessonType', { method: 'POST', body: { name } });
export const updateLessonType = (id, name) => request(`/api/lesson-types/updateLessonType/${id}`, { method: 'PUT', body: { name } });
export const deleteLessonType = (id) => request(`/api/lesson-types/deleteLessonType/${id}`, { method: 'DELETE' });

// Formlarda üç listeye birden ihtiyaç olduğu için tek istekte toplanır.
export async function getLookups(options) {
  const [rooms, lessonTypes, trainers] = await Promise.all([
    getRooms(options),
    getLessonTypes(options),
    request('/api/trainers/getTrainers', options),
  ]);
  return { rooms, lessonTypes, trainers };
}
