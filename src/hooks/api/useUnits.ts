import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type {
  ID,
  Unit,
  UnitBody,
  UnitListQuery,
  UnitType,
  UnitTypeBody,
  UnitTypeListQuery,
  UnitTypeUpdateBody,
  UnitUpdateBody,
} from '@app/lib/api-types';
import { queryKeys } from './keys';

// ----- Loại đơn vị (đọc: unit.read; ghi: unit.manage) -----

/** GET /unit-types (không phân trang). */
export function useUnitTypes(params: UnitTypeListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.unitTypes.list(params),
    queryFn: ({ signal }) => api.get<UnitType[]>('/unit-types', params, { signal }),
  });
}

function useInvalidateUnitTypes() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.unitTypes.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all }), // tên loại hiển thị trong đơn vị
    ]);
}

export function useCreateUnitType() {
  const invalidate = useInvalidateUnitTypes();
  return useMutation({
    mutationFn: (body: UnitTypeBody) => api.post<UnitType>('/unit-types', body),
    onSuccess: invalidate,
  });
}

export function useUpdateUnitType() {
  const invalidate = useInvalidateUnitTypes();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: UnitTypeUpdateBody }) => api.patch<UnitType>(`/unit-types/${id}`, body),
    onSuccess: invalidate,
  });
}

// ----- Đơn vị -----

/** GET /units (phân trang). */
export function useUnits(params: UnitListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.units.list(params),
    queryFn: ({ signal }) => api.getPage<Unit>('/units', params, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useUnit(id: ID | undefined) {
  return useQuery({
    queryKey: queryKeys.units.detail(id ?? ''),
    queryFn: ({ signal }) => api.get<Unit>(`/units/${id}`, undefined, { signal }),
    enabled: !!id,
  });
}

function useInvalidateUnits() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.units.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.unitTypes.all }), // unitCount
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all }), // tên đơn vị trong tài khoản
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.all }), // unitCount của biểu mẫu
    ]);
}

export function useCreateUnit() {
  const invalidate = useInvalidateUnits();
  return useMutation({
    mutationFn: (body: UnitBody) => api.post<Unit>('/units', body),
    onSuccess: invalidate,
  });
}

export function useUpdateUnit() {
  const invalidate = useInvalidateUnits();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: UnitUpdateBody }) => api.patch<Unit>(`/units/${id}`, body),
    onSuccess: invalidate,
  });
}
