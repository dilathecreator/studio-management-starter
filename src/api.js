// API ile konuşan tek yer: adresi birleştirir, isteği gönderir, JSON'u döndürür, hataları Türkçe mesaja çevirir.
export const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5050').replace(/\/+$/, '');

// API'nin hata yanıtındaki (ProblemDetails) en anlamlı mesajı seçer.
function problemMessage(problem, status) {
  const fieldErrors = problem?.errors ? Object.values(problem.errors).flat() : [];
  if (fieldErrors.length) return fieldErrors[0];
  if (problem?.detail) return problem.detail;
  if (problem?.title) return problem.title;
  return `İstek tamamlanamadı (${status}).`;
}

export async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      signal,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch (error) {
    if (signal?.aborted) throw error;
    throw new Error('API’ye ulaşılamadı. API açık mı, adres ve CORS doğru mu?', { cause: error });
  }

  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new Error(problemMessage(problem, response.status));
  }
  if (response.status === 204) return null; // silme başarılı: API gövde göndermez (204 No Content)
  return response.json();
}
