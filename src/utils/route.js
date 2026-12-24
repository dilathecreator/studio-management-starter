// Sayfa adresleri: #sayfa veya #sayfa/parametre (ör. #members/5, #calendar/2026-12-24).
// Parametre adres çubuğunda görünür; sayfa onu App.jsx'ten "param" olarak alır.
export const href = (page, param) => (param === undefined || param === null || param === '' ? `#${page}` : `#${page}/${param}`);

// Kodla sayfa değiştirmek için (ör. üye seçilince): adres değişir, App "hashchange" ile yeni sayfayı çizer.
export const go = (page, param) => {
  window.location.hash = href(page, param);
};

// Adresi parçalara ayırır: "#members/5" → { page: 'members', param: '5' }
export function parseHash(hash = window.location.hash) {
  const [page, ...rest] = hash.replace(/^#/, '').split('/');
  return { page, param: decodeURIComponent(rest.join('/')) };
}
