// Arka plan seçenekleri. Vite, import edilen görselleri derlemede optimize edip doğru adresi verir.
import hills from '../assets/backgrounds/bg-hills.jpg';
import hillsThumb from '../assets/backgrounds/thumb-hills.jpg';
import lavender from '../assets/backgrounds/bg-lavender.jpg';
import lavenderThumb from '../assets/backgrounds/thumb-lavender.jpg';
import blossom from '../assets/backgrounds/bg-blossom.jpg';
import blossomThumb from '../assets/backgrounds/thumb-blossom.jpg';
import lotus from '../assets/backgrounds/bg-lotus.jpg';
import lotusThumb from '../assets/backgrounds/thumb-lotus.jpg';
import peach from '../assets/backgrounds/bg-peach.jpg';
import peachThumb from '../assets/backgrounds/thumb-peach.jpg';
import painting from '../assets/backgrounds/bg-painting.jpg';
import paintingThumb from '../assets/backgrounds/thumb-painting.jpg';

export const backgrounds = [
  { id: 'lavender', name: 'Lavanta', src: lavender, thumb: lavenderThumb },
  { id: 'hills', name: 'Yeşil tepeler', src: hills, thumb: hillsThumb },
  { id: 'blossom', name: 'Pembe ağaçlar', src: blossom, thumb: blossomThumb },
  { id: 'lotus', name: 'Lotus gölü', src: lotus, thumb: lotusThumb },
  { id: 'peach', name: 'Şeftali', src: peach, thumb: peachThumb },
  { id: 'painting', name: 'Bambu ve lotus', src: painting, thumb: paintingThumb },
];

export const isBackground = (id) => backgrounds.some((bg) => bg.id === id);
