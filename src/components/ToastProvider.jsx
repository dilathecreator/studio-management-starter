// Kısa bildirimler: notify('Kaydedildi') veya notify('Hata', 'error'). 3,5 saniye sonra kaybolur.
import { useCallback, useRef, useState } from 'react';
import { ToastContext } from '../context/toast.js';
import Icon from './Icon.jsx';

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const notify = useCallback((message, tone = 'success') => {
    const id = nextId.current++;
    setToasts((list) => [...list, { id, message, tone }]);
    setTimeout(() => setToasts((list) => list.filter((toast) => toast.id !== id)), 3500);
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="toasts" aria-live="polite">
        {toasts.map((toast) => (
          <p key={toast.id} className={`toast glass ${toast.tone}`} role={toast.tone === 'error' ? 'alert' : 'status'}>
            <Icon name={toast.tone === 'error' ? 'alert' : 'check'} size={18} />
            {toast.message}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
