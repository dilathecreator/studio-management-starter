// Aidat ve eğitmen ücreti dışındaki gelir-gider kayıtları (kira, fatura, ürün satışı).
import { request } from '../api.js';

export const getFinanceEntries = (period, options) => request(`/api/finance/getEntries?period=${period}`, options);
export const createFinanceEntry = (entry) => request('/api/finance/createEntry', { method: 'POST', body: entry });
export const updateFinanceEntry = (id, entry) => request(`/api/finance/updateEntry/${id}`, { method: 'PUT', body: entry });
export const deleteFinanceEntry = (id) => request(`/api/finance/deleteEntry/${id}`, { method: 'DELETE' });
