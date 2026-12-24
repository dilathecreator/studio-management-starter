// Cam görünümlü açılır pencere. Esc tuşu veya dışarı tıklama kapatır.
// Pencere createPortal ile doğrudan <body> içine çizilir. Neden? Cam kartlardaki backdrop-filter,
// içindeki position: fixed öğeleri ekrana değil karta göre konumlandırır; kartın içinden açılan pencere
// karta sıkışıp kesilirdi. Portal sayesinde pencere hangi kartta açılırsa açılsın ekranın ortasında durur.
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Icon from './Icon.jsx';

export default function Modal({ title, onClose, children }) {
  const panel = useRef(null);
  const closeRef = useRef(onClose);

  // En güncel kapatma fonksiyonunu sakla; böylece aşağıdaki efekt yalnızca bir kez çalışır.
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const onKey = (event) => {
      // İç içe pencere varsa (ör. silme onayı) Esc yalnızca en üstteki pencereyi kapatır.
      const modals = document.querySelectorAll('.modal');
      if (event.key === 'Escape' && modals[modals.length - 1] === panel.current) closeRef.current();
    };
    window.addEventListener('keydown', onKey);
    panel.current?.querySelector('input, select')?.focus(); // ilk alana odaklan
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return createPortal(
    <div className="modal-scrim" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section ref={panel} className="modal glass" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <header className="modal-head">
          <h2 id="modal-title">{title}</h2>
          <button type="button" className="icon-button" aria-label="Kapat" onClick={onClose}>
            <Icon name="close" size={18} />
          </button>
        </header>
        {children}
      </section>
    </div>,
    document.body,
  );
}
