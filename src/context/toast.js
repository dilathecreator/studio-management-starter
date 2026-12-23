// Ekranın altında beliren kısa bildirimler için bağlam.
import { createContext, useContext } from 'react';

export const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);
