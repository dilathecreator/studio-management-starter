// Finans raporu: aylık ve haftalık tahsilat, bekleyen aidat, giderler ve net.
// Bütün toplamlar API'de (ReportService) gerçek kayıtlardan hesaplanır; panel sadece gösterir.
import { request } from '../api.js';

export const getFinanceReport = (period, weekStart, options) => {
  const query = new URLSearchParams({ period });
  if (weekStart) query.set('weekStart', weekStart);
  return request(`/api/reports/getFinanceReport?${query}`, options);
};
