/**
 * Trạng thái đăng nhập toàn ứng dụng.
 *
 *   const { user, can, logout } = useAuth();
 *   if (can('report.review')) ...
 *
 * - Khởi động: GET /auth/me. 401 => 'anonymous'. Lỗi khác => 'error' (có nút thử lại ở RequireAuth).
 * - Mọi 401 UNAUTHENTICATED về sau => xóa trạng thái; RequireAuth tự chuyển về /dang-nhap?redirect=...
 * - PASSWORD_CHANGE_REQUIRED => user.mustChangePassword = true; RequireAuth chuyển về /doi-mat-khau.
 * - CSRF token chỉ nằm trong bộ nhớ (api-client).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api, ApiError, getErrorMessage, setApiEventHandlers, setCsrfToken } from './api-client';
import type { AuthPayload, LoginBody, SessionUser } from './api-types';

export type AuthStatus = 'loading' | 'authenticated' | 'anonymous' | 'error';

export type AuthContextValue = {
  status: AuthStatus;
  user: SessionUser | null;
  /** Thông báo khi status = 'error' (không tải được phiên). */
  error: string | null;
  /** true nếu người dùng chủ động đăng xuất (để không gắn ?redirect). */
  signedOutByUser: boolean;
  login: (body: LoginBody) => Promise<SessionUser>;
  logout: () => Promise<void>;
  /** Nạp lại /auth/me (vd sau khi đổi mật khẩu). */
  refresh: () => Promise<SessionUser | null>;
  /** Kiểm tra quyền để ẩn/hiện menu, nút. Server vẫn là nơi quyết định. */
  can: (permission: string) => boolean;
  canAny: (permissions: readonly string[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | null>(null);

type State = { status: AuthStatus; user: SessionUser | null; error: string | null; signedOutByUser: boolean };

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState<State>({ status: 'loading', user: null, error: null, signedOutByUser: false });
  const mounted = useRef(true);

  const applyPayload = useCallback((payload: AuthPayload) => {
    setCsrfToken(payload.csrfToken);
    setState({ status: 'authenticated', user: payload.user, error: null, signedOutByUser: false });
  }, []);

  const clearSession = useCallback(
    (signedOutByUser: boolean) => {
      setCsrfToken(null);
      queryClient.clear();
      setState({ status: 'anonymous', user: null, error: null, signedOutByUser });
    },
    [queryClient],
  );

  const load = useCallback(async (): Promise<SessionUser | null> => {
    try {
      const payload = await api.get<AuthPayload>('/auth/me', undefined, { skipGlobalHandlers: true });
      if (!mounted.current) return null;
      applyPayload(payload);
      return payload.user;
    } catch (error) {
      if (!mounted.current) return null;
      if (error instanceof ApiError && error.status === 401) {
        setCsrfToken(null);
        setState((prev) => ({ status: 'anonymous', user: null, error: null, signedOutByUser: prev.signedOutByUser }));
      } else {
        setState({ status: 'error', user: null, error: getErrorMessage(error), signedOutByUser: false });
      }
      return null;
    }
  }, [applyPayload]);

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);

  useEffect(() => {
    setApiEventHandlers({
      onUnauthenticated: () => clearSession(false),
      onPasswordChangeRequired: () =>
        setState((prev) => (prev.user ? { ...prev, user: { ...prev.user, mustChangePassword: true } } : prev)),
    });
    return () => setApiEventHandlers({});
  }, [clearSession]);

  const login = useCallback(
    async (body: LoginBody) => {
      const payload = await api.post<AuthPayload>('/auth/login', body, { skipGlobalHandlers: true });
      queryClient.clear();
      applyPayload(payload);
      return payload.user;
    },
    [applyPayload, queryClient],
  );

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout', undefined, { skipGlobalHandlers: true });
    } catch {
      /* dù server lỗi vẫn xóa phiên phía client */
    }
    clearSession(true);
  }, [clearSession]);

  const permissions = state.user?.permissions;
  const can = useCallback((permission: string) => permissions?.includes(permission) ?? false, [permissions]);
  const canAny = useCallback(
    (list: readonly string[]) => list.some((permission) => permissions?.includes(permission)),
    [permissions],
  );

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, login, logout, refresh: load, can, canAny }),
    [state, login, logout, load, can, canAny],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được dùng bên trong <AuthProvider>.');
  return context;
}
