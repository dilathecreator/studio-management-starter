// Bütün sayfaların ortak çerçevesi: arka plan görseli, sol menü, üst bar ve içerik alanı.
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import Backdrop from '../components/Backdrop.jsx';
import useGlassPointer from '../hooks/useGlassPointer.js';
import { useSettings } from '../context/settings.js';

export default function DashboardLayout({ page, children }) {
  useGlassPointer();
  const { homeBackground, pageBackground } = useSettings();

  return (
    <div className="app">
      {/* Genel Bakış ve diğer sayfalar için Ayarlar'dan ayrı fotoğraf seçilebilir. */}
      <Backdrop backgroundId={page === 'home' ? homeBackground : pageBackground} />
      <Sidebar page={page} />
      <div className="workspace">
        <Topbar />
        <main className="window">{children}</main>
      </div>
    </div>
  );
}
