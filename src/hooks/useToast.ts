/**
 * Thông báo nổi (toast).
 *
 *   const toast = useToast();
 *   toast.success('Đã lưu nháp.');
 *   toast.error(getErrorMessage(error));       // lỗi tồn tại lâu hơn, có nút đóng
 *   toast.info('...'); toast.warning('...');
 *
 * <ToastProvider> đã bọc sẵn ở App.
 */
import { createContext, useContext } from 'react';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export type ToastApi = {
  show: (tone: ToastTone, message: string, options?: { title?: string; durationMs?: number }) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  dismiss: (id: number) => void;
};

export const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast phải được dùng bên trong <ToastProvider>.');
  return context;
}
