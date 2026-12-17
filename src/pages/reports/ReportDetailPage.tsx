import { useParams } from 'react-router';
import { QueryState } from '@/components/feedback/QueryState';
import { ReportEditor } from '@/components/reports/ReportEditor';
import { ReportHistory, ReportInfo } from '@/components/reports/ReportInfo';
import { useReport } from '@/hooks/api/useReports';
import { usePageTitle } from '@/hooks/usePageTitle';
import { PageHeader } from '@/components/ui';

export default function ReportDetailPage() {
  const { id } = useParams();
  const query = useReport(id);
  const report = query.data;
  usePageTitle(report ? `Báo cáo ${report.period.name} — ${report.unit.name}` : 'Chi tiết báo cáo');

  return (
    <QueryState query={query} isEmpty={() => false}>
      {(data) => (
        <>
          <PageHeader
            title={`Báo cáo ${data.period.name}`}
            description={data.unit.name}
            breadcrumbs={[{ label: 'Báo cáo', to: '/bao-cao' }, { label: data.period.name }]}
          />
          <div className="flex flex-col gap-6">
            <ReportInfo report={data} />
            <ReportEditor key={data.id} report={data} onReload={async () => (await query.refetch()).data} />
            <ReportHistory history={data.history} />
          </div>
        </>
      )}
    </QueryState>
  );
}
