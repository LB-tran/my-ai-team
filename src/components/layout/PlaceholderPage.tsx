import { Construction } from 'lucide-react';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Card, EmptyState, PageHeader } from '@/components/ui';

/** Trang giữ chỗ cho chức năng chưa xây dựng. Gói sau ghi đè file trang tương ứng. */
export function PlaceholderPage({ title, description }: { title: string; description?: string }) {
  usePageTitle(title);
  return (
    <>
      <PageHeader title={title} description={description} />
      <Card>
        <EmptyState
          icon={<Construction className="size-6" aria-hidden="true" />}
          title="Chức năng đang được xây dựng"
          description="Trang này sẽ sớm được hoàn thiện."
        />
      </Card>
    </>
  );
}
