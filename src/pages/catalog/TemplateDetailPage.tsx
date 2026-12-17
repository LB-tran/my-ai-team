import { useCallback, useEffect, useState } from 'react';
import { useBlocker, useParams } from 'react-router';
import { useAuth } from '@app/lib/auth-context';
import { TemplateAssignmentsTab } from '@/components/catalog/TemplateAssignmentsTab';
import { TemplateIndicatorsTab } from '@/components/catalog/TemplateIndicatorsTab';
import { TemplateInfoForm } from '@/components/catalog/TemplateInfoForm';
import { QueryState } from '@/components/feedback/QueryState';
import { Alert, ConfirmDialog, PageHeader, Tabs } from '@/components/ui';
import { useTemplate } from '@/hooks/api/useCatalog';
import { usePageTitle } from '@/hooks/usePageTitle';

type TabKey = 'indicators' | 'assignments';

export default function TemplateDetailPage() {
  const { id } = useParams();
  const { can } = useAuth();
  const readOnly = !can('catalog.manage');
  const query = useTemplate(id);
  usePageTitle(query.data ? `Biểu mẫu ${query.data.code}` : 'Biểu mẫu');
  const [tab, setTab] = useState<TabKey>('indicators');

  // Cờ "chưa lưu" của từng phần; cảnh báo khi rời trang nếu có phần nào còn thay đổi.
  const [dirtyInfo, setDirtyInfo] = useState(false);
  const [dirtyIndicators, setDirtyIndicators] = useState(false);
  const [dirtyAssignments, setDirtyAssignments] = useState(false);
  const dirty = dirtyInfo || dirtyIndicators || dirtyAssignments;
  const onInfoDirty = useCallback((value: boolean) => setDirtyInfo(value), []);
  const onIndicatorsDirty = useCallback((value: boolean) => setDirtyIndicators(value), []);
  const onAssignmentsDirty = useCallback((value: boolean) => setDirtyAssignments(value), []);

  const blocker = useBlocker(dirty);
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);

  return (
    <>
      <PageHeader
        title={query.data?.name ?? 'Chi tiết biểu mẫu'}
        breadcrumbs={[{ label: 'Biểu mẫu báo cáo', to: '/danh-muc/bieu-mau' }, { label: query.data?.code ?? 'Chi tiết' }]}
      />
      <QueryState query={query} errorTitle="Không tải được biểu mẫu">
        {(template) => (
          <div className="flex flex-col gap-4">
            <Alert tone="warning" title="Lưu ý khi thay đổi">
              Thay đổi chỉ tiêu và đơn vị báo cáo của biểu mẫu chỉ áp dụng cho các kỳ báo cáo được MỞ SAU này. Các kỳ đã mở giữ nguyên
              danh sách đã chốt.
            </Alert>
            <TemplateInfoForm template={template} readOnly={readOnly} onDirtyChange={onInfoDirty} />
            <Tabs<TabKey>
              ariaLabel="Cấu hình biểu mẫu"
              value={tab}
              onChange={setTab}
              tabs={[
                { key: 'indicators', label: 'Chỉ tiêu', count: template.indicatorCount },
                { key: 'assignments', label: 'Đơn vị báo cáo', count: template.unitCount },
              ]}
            />
            {/* Hai tab luôn được giữ trong DOM để không mất phần chỉnh sửa dở khi chuyển tab. */}
            <div role="tabpanel" hidden={tab !== 'indicators'}>
              <TemplateIndicatorsTab template={template} readOnly={readOnly} onDirtyChange={onIndicatorsDirty} />
            </div>
            <div role="tabpanel" hidden={tab !== 'assignments'}>
              <TemplateAssignmentsTab template={template} readOnly={readOnly} onDirtyChange={onAssignmentsDirty} />
            </div>
          </div>
        )}
      </QueryState>
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Rời trang khi chưa lưu?"
        message="Bạn có thay đổi chưa được lưu. Nếu rời trang, các thay đổi này sẽ bị mất."
        confirmLabel="Rời trang"
        cancelLabel="Ở lại"
        tone="danger"
        onConfirm={() => blocker.proceed?.()}
        onCancel={() => blocker.reset?.()}
      />
    </>
  );
}
