// Genel Bakış sayaçları.
import { request } from '../api.js';

export const getDashboardSummary = (options) => request('/api/dashboard/getDashboardSummary', options);
