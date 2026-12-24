// Düzenleme formlarında kullanılan basit kurallar. Asıl kontrol yine API'dedir; bunlar kullanıcıyı önceden uyarır.
export const nameRule = (label) => (value) => (value.length >= 2 && value.length <= 100 ? '' : `${label} 2-100 karakter olmalıdır.`);

export const moneyRule = (label, { positive = false } = {}) => (value) => {
  const number = Number(value);
  if (value === '' || Number.isNaN(number)) return `${label} bir sayı olmalıdır.`;
  if (positive ? number <= 0 : number < 0) return `${label} ${positive ? 'sıfırdan büyük' : 'negatif olmayan bir sayı'} olmalıdır.`;
  if (number > 1000000) return `${label} en fazla 1.000.000 olabilir.`;
  return '';
};

export const countRule = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number >= 1 && number <= 1000 ? '' : 'Adet 1 ile 1000 arasında tam sayı olmalıdır.';
};

export const dateRule = (value) => (/^\d{4}-\d{2}-\d{2}$/.test(value) ? '' : 'Geçerli bir tarih seçin.');
