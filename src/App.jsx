// Önce giriş yapılmış mı diye bakar: yapılmadıysa giriş ekranını, yapıldıysa paneli gösterir.
// Panelde adresteki # işaretinden sonraki kısma göre sayfa seçilir (#members gibi).
import { useCallback, useEffect, useMemo, useState } from 'react';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import SettingsProvider from './components/SettingsProvider.jsx';
import ToastProvider from './components/ToastProvider.jsx';
import LoginPage from './pages/LoginPage.jsx';
import HomePage from './pages/HomePage.jsx';
import CalendarPage from './pages/CalendarPage.jsx';
import AppointmentsPage from './pages/AppointmentsPage.jsx';
import LessonsPage from './pages/LessonsPage.jsx';
import MembersPage from './pages/MembersPage.jsx';
import TrainersPage from './pages/TrainersPage.jsx';
import RoomsPage from './pages/RoomsPage.jsx';
import FinancePage from './pages/FinancePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import { AuthContext } from './context/auth.js';
import { allPages } from './data/navigation.js';

const pages = {
  home: HomePage,
  calendar: CalendarPage,
  appointments: AppointmentsPage,
  lessons: LessonsPage,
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

// Giriş bilgisi sessionStorage'da tutulur: tarayıcı sekmesi kapanınca yeniden giriş istenir.
const SESSION_KEY = 'aura-user';

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [user, setUser] = useState(() => sessionStorage.getItem(SESSION_KEY));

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
    document.title = user ? `${item.label} · Aura Yoga Studio` : 'Giriş · Aura Yoga Studio';
  }, [page, user]);

  const login = useCallback((name) => {
    sessionStorage.setItem(SESSION_KEY, name);
    setUser(name);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  const auth = useMemo(() => ({ user, logout }), [user, logout]);
  const Page = pages[page];

  return (
    <SettingsProvider>
      <ToastProvider>
        <AuthContext.Provider value={auth}>
          {user ? (
            <DashboardLayout page={page}>
              <Page key={page} />
            </DashboardLayout>
          ) : (
            <LoginPage onLogin={login} />
          )}
        </AuthContext.Provider>
      </ToastProvider>
    </SettingsProvider>
  );
}
