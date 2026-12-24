// Giriş ekranı: Om sembolü, kullanıcı adı ve şifre. Bilgiler API'de (/api/auth/login) kontrol edilir.
import { useState } from 'react';
import Backdrop from '../components/Backdrop.jsx';
import OmMark from '../components/OmMark.jsx';
import useGlassPointer from '../hooks/useGlassPointer.js';
import { useSettings } from '../context/settings.js';
import { login } from '../services/auth.service.js';
import { studio } from '../data/studioData.js';

export default function LoginPage({ onLogin }) {
  useGlassPointer();
  const { loginBackground } = useSettings();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const result = await login(username.trim(), password);
      onLogin(result.username);
    } catch (requestError) {
      setError(requestError.message);
      setPassword('');
      setBusy(false);
    }
  }

  return (
    <div className="login">
      <Backdrop backgroundId={loginBackground} />
      <main className="tile calm login-card">
        <span className="login-mark"><OmMark size={64} /></span>
        <h1>{studio.name}</h1>
        <p className="muted">Yönetim paneline giriş yapın</p>

        <form className="form" onSubmit={submit} noValidate>
          <label>Kullanıcı adı
            <input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" autoFocus />
          </label>
          <label>Şifre
            <span className="password-field">
              <input type={showPassword ? 'text' : 'password'} value={password}
                onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
              <button type="button" className="link-button" onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Şifreyi gizle' : 'Şifreyi göster'}>
                {showPassword ? 'Gizle' : 'Göster'}
              </button>
            </span>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button type="submit" className="pill-button primary wide" disabled={busy || !username.trim() || !password}>
            {busy ? 'Kontrol ediliyor…' : 'Giriş yap'}
          </button>
        </form>
      </main>
    </div>
  );
}
