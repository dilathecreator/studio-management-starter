// Fare hangi cam kartın üzerindeyse, imlecin kart içindeki konumunu CSS değişkeni olarak yazar.
// CSS bu değişkenlerle (--mx, --my) imleci takip eden ışık parlamasını çizer.
import { useEffect } from 'react';

export default function useGlassPointer() {
  useEffect(() => {
    let frame = 0;
    const onMove = (event) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const card = event.target.closest?.('.tile');
        if (!card) return;
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - box.left}px`);
        card.style.setProperty('--my', `${event.clientY - box.top}px`);
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);
}
