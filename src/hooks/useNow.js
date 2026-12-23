// Şu anki zamanı tutar ve her 30 saniyede bir günceller (geri sayım ve selamlama için).
import { useEffect, useState } from 'react';

export default function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(timer);
  }, [intervalMs]);

  return now;
}
