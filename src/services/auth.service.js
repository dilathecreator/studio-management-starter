// Giriş ekranı: kullanıcı adı ve şifreyi API'ye gönderir. Doğruysa { username } döner, yanlışsa hata fırlatır.
import { request } from '../api.js';

export const login = (username, password) =>
  request('/api/auth/login', { method: 'POST', body: { username, password } });
