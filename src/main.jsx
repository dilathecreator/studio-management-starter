import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import './styles/themes.css';
import './styles/glass.css';
import './styles/pages.css';
import App from './App.jsx';

// Tema, sayfa çizilmeden önce uygulanır; böylece açılışta renk yanıp sönmez.
document.documentElement.dataset.theme = localStorage.getItem('aura-theme') || 'light';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
