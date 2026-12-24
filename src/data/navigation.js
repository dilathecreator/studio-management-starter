// Sol menüdeki sayfalar.
export const navigation = [
  { id: 'home', label: 'Genel Bakış', icon: 'home' },
  { id: 'calendar', label: 'Takvim', icon: 'calendar' },
  { id: 'appointments', label: 'Randevular', icon: 'clock' },
  { id: 'lessons', label: 'Dersler', icon: 'lesson' },
  { id: 'members', label: 'Üyeler', icon: 'members' },
  { id: 'trainers', label: 'Eğitmenler', icon: 'trainer' },
  { id: 'rooms', label: 'Salonlar', icon: 'rooms' },
  { id: 'finance', label: 'Finans', icon: 'finance' },
];

export const settingsPage = { id: 'settings', label: 'Ayarlar', icon: 'settings' };
export const allPages = [...navigation, settingsPage];
