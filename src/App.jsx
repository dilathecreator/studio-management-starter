// Adresteki # işaretinden sonraki kısma bakarak hangi sayfanın gösterileceğine karar verir (#members gibi).
import { useEffect, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import SettingsProvider from './components/SettingsProvider.jsx';
import ToastProvider from './components/ToastProvider.jsx';
import HomePage from './pages/HomePage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import AppointmentsPage from './pages/AppointmentsPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import TrainersPage from './pages/TrainersPage.jsx';
import RoomsPage from './pages/RoomsPage.jsx';
import FinancePage from './pages/FinancePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { allPages } from './data/navigation.js';

const pages = {
  home: HomePage,
  calendar: CalendarPage,
  appointments: AppointmentsPage,
  members: MembersPage,
  trainers: TrainersPage,
  rooms: RoomsPage,
  finance: FinancePage,
  settings: SettingsPage,
};

// Bilinmeyen bir adres yazılırsa Genel Bakış açılır.
const currentPage = () => {
  const id = window.location.hash.slice(1);
  return pages[id] ? id : 'home';
};

export default function App() {
  const [page, setPage] = useState(currentPage);

  useEffect(() => {
    const onHashChange = () => {
      setPage(currentPage());
      window.scrollTo({ top: 0 });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const item = allPages.find((entry) => entry.id === page);
    document.title = `${item.label} · Aura Yoga Studio`;
  }, [page]);

  const Page = pages[page];

  return (
    <SettingsProvider>
      <ToastProvider>
        <DashboardLayout page={page}>
          <Page key={page} />
        </DashboardLayout>
      </ToastProvider>
    </SettingsProvider>
  );
}
