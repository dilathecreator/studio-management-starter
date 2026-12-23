// Oturum listesinden sayfalar için özet hesaplar.
import { addDays, minutesUntil, startOfWeek, studioDate } from './date.js';

// Bu haftanın (pazartesi–pazar) oturumları.
export function thisWeek(sessions, now = new Date()) {
  const start = startOfWeek(studioDate(now));
  const end = addDays(start, 6);
  return sessions.filter((session) => session.date >= start && session.date <= end);
}

// Belirli bir koşula uyan, henüz başlamamış ilk oturum.
export function nextSession(sessions, now, match) {
  return sessions
    .filter((session) => match(session) && minutesUntil(session, now) > 0)
    .sort((a, b) => minutesUntil(a, now) - minutesUntil(b, now))[0];
}

// Bir ayın ("2026-12") oturumları.
export const inMonth = (sessions, period) => sessions.filter((session) => session.date.startsWith(period));
