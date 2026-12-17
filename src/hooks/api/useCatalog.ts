/** Danh mục: lĩnh vực, chỉ tiêu, biểu mẫu (đọc: catalog.read; ghi: catalog.manage). */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@app/lib/api-client';
import type {
  Field,
  FieldBody,
  FieldListQuery,
  FieldUpdateBody,
  ID,
  Indicator,
  IndicatorBody,
  IndicatorListQuery,
  IndicatorUpdateBody,
  TemplateAssignmentsBody,
  TemplateCreateBody,
  TemplateDetail,
  TemplateIndicatorsBody,
  TemplateListQuery,
  TemplateSummary,
  TemplateUpdateBody,
} from '@app/lib/api-types';
import { queryKeys } from './keys';

// ----- Lĩnh vực -----
export function useFields(params: FieldListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.fields.list(params),
    queryFn: ({ signal }) => api.get<Field[]>('/fields', params, { signal }),
  });
}

function useInvalidateFields() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.fields.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.indicators.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.all }),
    ]);
}

export function useCreateField() {
  const invalidate = useInvalidateFields();
  return useMutation({ mutationFn: (body: FieldBody) => api.post<Field>('/fields', body), onSuccess: invalidate });
}

export function useUpdateField() {
  const invalidate = useInvalidateFields();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: FieldUpdateBody }) => api.patch<Field>(`/fields/${id}`, body),
    onSuccess: invalidate,
  });
}

// ----- Chỉ tiêu -----
/** GET /indicators (không phân trang, sắp theo lĩnh vực + sortOrder). */
export function useIndicators(params: IndicatorListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.indicators.list(params),
    queryFn: ({ signal }) => api.get<Indicator[]>('/indicators', params, { signal }),
  });
}

function useInvalidateIndicators() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.indicators.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.fields.all }), // indicatorCount
      queryClient.invalidateQueries({ queryKey: queryKeys.templates.all }), // chi tiết biểu mẫu chứa chỉ tiêu
    ]);
}

export function useCreateIndicator() {
  const invalidate = useInvalidateIndicators();
  return useMutation({
    mutationFn: (body: IndicatorBody) => api.post<Indicator>('/indicators', body),
    onSuccess: invalidate,
  });
}

export function useUpdateIndicator() {
  const invalidate = useInvalidateIndicators();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: IndicatorUpdateBody }) =>
      api.patch<Indicator>(`/indicators/${id}`, body),
    onSuccess: invalidate,
  });
}

// ----- Biểu mẫu -----
export function useTemplates(params: TemplateListQuery = {}) {
  return useQuery({
    queryKey: queryKeys.templates.list(params),
    queryFn: ({ signal }) => api.get<TemplateSummary[]>('/templates', params, { signal }),
  });
}

export function useTemplate(id: ID | undefined) {
  return useQuery({
    queryKey: queryKeys.templates.detail(id ?? ''),
    queryFn: ({ signal }) => api.get<TemplateDetail>(`/templates/${id}`, undefined, { signal }),
    enabled: !!id,
  });
}

/** Các mutation biểu mẫu trả TemplateDetail: ghi thẳng vào cache chi tiết rồi làm mới danh sách. */
function useTemplateMutationSuccess() {
  const queryClient = useQueryClient();
  return async (detail: TemplateDetail) => {
    queryClient.setQueryData(queryKeys.templates.detail(detail.id), detail);
    await queryClient.invalidateQueries({ queryKey: [...queryKeys.templates.all, 'list'] });
  };
}

export function useCreateTemplate() {
  const onSuccess = useTemplateMutationSuccess();
  return useMutation({
    mutationFn: (body: TemplateCreateBody) => api.post<TemplateDetail>('/templates', body),
    onSuccess,
  });
}

export function useUpdateTemplate() {
  const onSuccess = useTemplateMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: TemplateUpdateBody }) =>
      api.patch<TemplateDetail>(`/templates/${id}`, body),
    onSuccess,
  });
}

/** PUT /templates/:id/indicators — ghi đè toàn bộ danh sách chỉ tiêu của biểu mẫu. */
export function useSetTemplateIndicators() {
  const onSuccess = useTemplateMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: TemplateIndicatorsBody }) =>
      api.put<TemplateDetail>(`/templates/${id}/indicators`, body),
    onSuccess,
  });
}

/** PUT /templates/:id/assignments — ghi đè phạm vi áp dụng (loại đơn vị + đơn vị). */
export function useSetTemplateAssignments() {
  const onSuccess = useTemplateMutationSuccess();
  return useMutation({
    mutationFn: ({ id, body }: { id: ID; body: TemplateAssignmentsBody }) =>
      api.put<TemplateDetail>(`/templates/${id}/assignments`, body),
    onSuccess,
  });
}
