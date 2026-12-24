// Ekranın arkasındaki fotoğraf ve temanın renk yansıması. Giriş ekranı ve panel aynı bileşeni kullanır.
import { backgrounds } from '../data/backgrounds.js';

export default function Backdrop({ backgroundId }) {
  const background = backgrounds.find((bg) => bg.id === backgroundId) || backgrounds[0];
  return <div key={background.id} className="backdrop" style={{ backgroundImage: `url(${background.src})` }} aria-hidden="true" />;
}
