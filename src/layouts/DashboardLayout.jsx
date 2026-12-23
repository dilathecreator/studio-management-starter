// Bütün sayfaların ortak çerçevesi: arka plan görseli, sol menü, üst bar ve içerik alanı.
import Sidebar from '../components/Sidebar.jsx';
import Topbar from '../components/Topbar.jsx';
import useGlassPointer from '../hooks/useGlassPointer.js';
import { useSettings } from '../context/settings.js';
import { backgrounds } from '../data/backgrounds.js';

export default function DashboardLayout({ page, children }) {
  useGlassPointer();
  const { homeBackground, pageBackground } = useSettings();
  const backgroundId = page === 'home' ? homeBackground : pageBackground;
  const background = backgrounds.find((bg) => bg.id === backgroundId) || backgrounds[0];

  return (
    <div className="app">
      {/* Arka plan katmanı: fotoğraf + temanın renk yansıması (CSS'teki ::before ve ::after) */}
      <div key={background.id} className="backdrop" style={{ backgroundImage: `url(${background.src})` }} aria-hidden="true" />
      <Sidebar page={page} />
      <div className="workspace">
        <Topbar />
        <main className="window">{children}</main>
      </div>
    </div>
  );
}
