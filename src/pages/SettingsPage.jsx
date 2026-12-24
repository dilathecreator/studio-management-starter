// Ayarlar: tema seçimi; giriş ekranı, Genel Bakış ve diğer sayfalar için arka plan seçimi; API bağlantı testi.
import { useState } from 'react';
import { useSettings } from '../context/settings.js';
import { themes } from '../data/themes.js';
import { backgrounds } from '../data/backgrounds.js';
import { API_URL } from '../api.js';
import { getDashboardSummary } from '../services/dashboard.service.js';
import PageHeader from '../components/PageHeader.jsx';
import Icon from '../components/Icon.jsx';

function BackgroundPicker({ label, value, onChange }) {
  return (
    <section className="tile" aria-label={label}>
      <span className="eyebrow">Arka plan</span>
      <h2>{label}</h2>
      <div className="bg-grid">
        {backgrounds.map((bg) => (
          <button key={bg.id} type="button" className="bg-option" aria-pressed={value === bg.id} onClick={() => onChange(bg.id)}>
            <img src={bg.thumb} alt="" />
            <span>{bg.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const {
    theme, setTheme, homeBackground, setHomeBackground, pageBackground, setPageBackground, loginBackground, setLoginBackground,
  } = useSettings();
  const [status, setStatus] = useState({ state: 'idle', text: '' });

  async function testConnection() {
    setStatus({ state: 'busy', text: 'Bağlanılıyor…' });
    const started = performance.now();
    try {
      await getDashboardSummary();
      setStatus({ state: 'ok', text: `Bağlantı başarılı (${Math.round(performance.now() - started)} ms).` });
    } catch (error) {
      setStatus({ state: 'error', text: error.message });
    }
  }

  return (
    <div className="page">
      <PageHeader eyebrow="Kişiselleştirme" title="Ayarlar" description="Seçimleriniz bu tarayıcıda saklanır." />

      <section className="tile" aria-labelledby="theme-title">
        <span className="eyebrow">Görünüm</span>
        <h2 id="theme-title">Tema</h2>
        <div className="theme-grid">
          {themes.map((item) => (
            <button key={item.id} type="button" className="theme-option" aria-pressed={theme === item.id} onClick={() => setTheme(item.id)}>
              <span className="swatch" aria-hidden="true">
                {item.swatch.map((color) => <span key={color} style={{ background: color }} />)}
              </span>
              <span>{item.name}</span>
              {theme === item.id && <Icon name="check" size={16} />}
            </button>
          ))}
        </div>
      </section>

      <div className="bg-pickers">
        <BackgroundPicker label="Giriş ekranı" value={loginBackground} onChange={setLoginBackground} />
        <BackgroundPicker label="Genel Bakış" value={homeBackground} onChange={setHomeBackground} />
        <BackgroundPicker label="Diğer sayfalar" value={pageBackground} onChange={setPageBackground} />
      </div>

      <section className="tile" aria-labelledby="api-title">
        <span className="eyebrow">Sistem</span>
        <h2 id="api-title">API bağlantısı</h2>
        <p className="muted small">Adres: <code>{API_URL}</code></p>
        <div className="inline-form">
          <button type="button" className="pill-button small" onClick={testConnection} disabled={status.state === 'busy'}>Bağlantıyı test et</button>
          {status.text && <span className={`status ${status.state === 'ok' ? 'paid' : status.state === 'error' ? 'unpaid' : ''}`} role="status">{status.text}</span>}
        </div>
      </section>
    </div>
  );
}
