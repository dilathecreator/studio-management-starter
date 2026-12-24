// Salonlardaki cihazlar: listeleme, ekleme ve silme.
import { request } from '../api.js';

export const getDevices = (options) => request('/api/devices/getDevices', options);
export const createDevice = (device) => request('/api/devices/createDevice', { method: 'POST', body: device });
export const updateDevice = (id, device) => request(`/api/devices/updateDevice/${id}`, { method: 'PUT', body: device });
export const deleteDevice = (id) => request(`/api/devices/deleteDevice/${id}`, { method: 'DELETE' });
