import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { auditLogsApi } from '@/api/auditLogsApi';
import { AuditLogsTable } from '../components/AuditLogsTable';

export const AuditLogsPage = () => {
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ['audit-logs', page],
    queryFn: () => auditLogsApi.getAll({ page, per_page: 15 }),
    refetchInterval: 5000, // Poll every 5 seconds for real-time updates
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Audit Logs</h1>
        <p className="text-muted-foreground">Real-time system activity monitoring.</p>
      </div>

      <AuditLogsTable 
        data={data?.data || []} 
        isLoading={isLoading} 
        meta={data?.meta}
        onPageChange={setPage}
      />
    </div>
  );
};
