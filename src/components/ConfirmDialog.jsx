// "Emin misiniz?" penceresi. Silme gibi geri alınamayan işlemlerden önce gösterilir.
// onConfirm bir API isteği döndürür; istek hata verirse (ör. "Bu eğitmenin dersi var") mesaj pencerede görünür.
import { useState } from 'react';
import Modal from './Modal.jsx';
import Icon from './Icon.jsx';

export default function ConfirmDialog({ title, message, confirmLabel = 'Sil', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function confirm() {
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (requestError) {
      setError(requestError.message);
      setBusy(false);
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <div className="confirm">
        <span className="confirm-icon"><Icon name="alert" size={26} /></span>
        <p>{message}</p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-actions">
          <button type="button" className="pill-button" onClick={onClose}>Vazgeç</button>
          <button type="button" className="pill-button danger" onClick={confirm} disabled={busy}>
            {busy ? 'Siliniyor…' : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}
