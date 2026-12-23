// Tarih ve para yardımcıları. Stüdyo İstanbul'da olduğu için hesaplar İstanbul saatine göre yapılır.
const TIME_ZONE = 'Europe/Istanbul';
const DAY_MS = 86400000;

// Bugünün tarihi "2026-12-23" biçiminde (API ile aynı biçim).
export const studioDate = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(date);

// Gece yarısından bu yana geçen dakika.
export function studioMinutes(date = new Date()) {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .format(date).split(':').map(Number);
  return hour * 60 + minute;
}

// API saati "17.00" biçiminde gönderir; dakikaya çeviririz.
export const timeToMinutes = (time) => {
  const [hour, minute] = time.split('.').map(Number);
  return hour * 60 + minute;
};

// "2026-12-23" tarihine gün ekler (saat dilimi kaymasın diye UTC ile hesaplanır).
export const addDays = (iso, days) => new Date(Date.parse(`${iso}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

export const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

// Haftanın pazartesi gününü bulur.
export function startOfWeek(iso) {
  const weekday = new Date(`${iso}T00:00:00Z`).getUTCDay(); // 0 = pazar
  return addDays(iso, weekday === 0 ? -6 : 1 - weekday);
}

const format = (iso, options) =>
  new Intl.DateTimeFormat('tr-TR', { timeZone: 'UTC', ...options }).format(new Date(`${iso}T00:00:00Z`));

export const dayName = (iso) => format(iso, { weekday: 'short' });
export const dayNumber = (iso) => format(iso, { day: 'numeric' });
export const shortDate = (iso) => format(iso, { day: 'numeric', month: 'short', weekday: 'short' });
export const monthTitle = (period) => format(`${period}-01`, { month: 'long', year: 'numeric' });

export const longToday = (date = new Date()) =>
  new Intl.DateTimeFormat('tr-TR', { timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long' }).format(date);

// Bir oturumun şu andan kaç dakika sonra başladığını verir (geçmişse eksi değer).
export const minutesUntil = (session, now) =>
  daysBetween(studioDate(now), session.date) * 1440 + timeToMinutes(session.time) - studioMinutes(now);

// Oturumları tarih ve saate göre sıralar.
export const bySchedule = (a, b) => a.date.localeCompare(b.date) || timeToMinutes(a.time) - timeToMinutes(b.time);

export const money = (value) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(value);
