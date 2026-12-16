/**
 * Xác thực. Trạng thái phiên nằm ở `@app/lib/auth-context` (useAuth: user, can, login, logout, refresh).
 * Hook ở đây chỉ bọc các lời gọi còn lại.
 */
import { useMutation } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type { ChangePasswordBody } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';

export { useAuth };

/** POST /auth/change-password (204). Thành công: gọi `refresh()` của useAuth để nạp lại cờ mustChangePassword. */
export function useChangePassword() {
  const { refresh } = useAuth();
  return useMutation({
    mutationFn: (body: ChangePasswordBody) => api.post<void>('/auth/change-password', body),
    onSuccess: async () => {
      await refresh();
    },
  });
}
