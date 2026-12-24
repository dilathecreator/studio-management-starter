// Giriş yapan kullanıcının adı ve çıkış fonksiyonu bu bağlamla paylaşılır.
import { createContext, useContext } from 'react';

export const AuthContext = createContext({ user: null, logout: () => {} });
export const useAuth = () => useContext(AuthContext);
