// Adresten gelen numaraya ait kartı (ör. #trainers/2) görünür alana kaydırır.
// Kart, sayfada "focus" sınıfıyla vurgulanır; bu kanca sadece kaydırma işini yapar.
import { useEffect } from 'react';

export default function useFocusCard(param, ready) {
  useEffect(() => {
    if (!param || !ready) return;
    document.querySelector('.tile.focus')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [param, ready]);
}
