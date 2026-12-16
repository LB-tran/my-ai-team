import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type {
  CreateUserBody,
  CreateUserResult,
  ID,
  ResetPasswordResult,
  UpdateUserBody,
  User,
  UserListQuery,
} from '@app/lib/api-types';
import { queryKeys } from './keys';

/** GET /users (phân trang) — cần `user.manage`. */
export function useUsers(params: UserListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(params),
    queryFn: ({ signal }) => api.getPage<User>('/users', params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useUser(id: ID | undefined) {
  return useQuery({
    queryKey: queryKeys.users.detail(id ?? ''),
    queryFn: ({ signal }) => api.get<User>(`/users/${id}`, undefined, { signal }),
    enabled: !!id,
  });
}

function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all }), // userCount của đơn vị
    ]);
}

/** POST /users — trả `{ user, temporaryPassword }` (mật khẩu tạm chỉ hiện MỘT lần). */
export function useCreateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (body: CreateUserBody) => api.post<CreateUserResult>('/users', body),
    onSuccess: invalidate,
  });
}

/** PATCH /users/:id */
export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: UpdateUserBody }) => api.patch<User>(`/users/${id}`, body),
    onSuccess: invalidate,
  });
}

/** POST /users/:id/reset-password — trả `{ temporaryPassword }`. */
export function useResetUserPassword() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: ID) => api.post<ResetPasswordResult>(`/users/${id}/reset-password`),
    onSuccess: invalidate,
  });
}

/** POST /users/:id/unlock */
export function useUnlockUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (id: ID) => api.post<User>(`/users/${id}/unlock`),
    onSuccess: invalidate,
  });
}
