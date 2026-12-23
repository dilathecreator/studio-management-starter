export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5050').replace(/\/+$/, '');

export async function request(path, { signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, { signal, headers: { Accept: 'application/json' } });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('API’ye ulaşılamadı. API açık mı, adres ve CORS doğru mu?', { cause: error });
  }
  if (!response.ok) throw new Error(`İstek tamamlanamadı (${response.status}).`);
  return response.json();
}