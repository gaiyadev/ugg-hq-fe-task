import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import type { AuditLog } from '@/types/auditLog';
import type { PaginationMeta } from '@/types/models';

interface AuditLogsTableProps {
  data: AuditLog[];
  isLoading: boolean;
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
}

const getActionBadgeVariant = (action: string) => {
  if (action.includes('delete') || action.includes('reject')) return 'destructive';
  if (action.includes('create') || action.includes('approve')) return 'default';
  if (action.includes('update')) return 'secondary';
  return 'outline';
};

export const AuditLogsTable = ({ data, isLoading, meta, onPageChange }: AuditLogsTableProps) => {
  const columns = useMemo<ColumnDef<AuditLog>[]>(
    () => [
      {
        accessorKey: 'created_at',
        header: 'Timestamp',
        cell: ({ row }) => (
          <span className="text-sm">{new Date(row.original.created_at).toLocaleString()}</span>
        ),
      },
      {
        id: 'user',
        header: 'User',
        cell: ({ row }) => (
          <span className="font-medium">{row.original.user?.name || `User ID: ${row.original.user_id}`}</span>
        ),
      },
      {
        accessorKey: 'action',
        header: 'Action',
        cell: ({ row }) => (
          <Badge variant={getActionBadgeVariant(row.original.action)}>
            {row.original.action}
          </Badge>
        ),
      },
      {
        id: 'entity',
        header: 'Entity',
        cell: ({ row }) => (
          <span className="text-sm">
            {row.original.entity_type} {row.original.entity_id ? `(#${row.original.entity_id})` : ''}
          </span>
        ),
      },
      {
        accessorKey: 'description',
        header: 'Description',
        cell: ({ row }) => (
          <div className="max-w-[300px] truncate" title={row.original.description}>
            {row.original.description}
          </div>
        ),
      },
      {
        accessorKey: 'ip_address',
        header: 'IP Address',
        cell: ({ row }) => (
          <span className="text-sm font-mono">{row.original.ip_address}</span>
        ),
      },
    ],
    []
  );

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={data} isLoading={isLoading} />
      
      {meta && (
        <div className="flex items-center justify-between px-4 py-3 border rounded-md bg-card">
          <div className="text-sm text-muted-foreground">
            Showing {meta.from} to {meta.to} of {meta.total} logs
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              disabled={meta.current_page === 1}
              onClick={() => onPageChange(meta.current_page - 1)}
            >
              Previous
            </Button>
            <Button 
              variant="outline" 
              size="sm" 
              disabled={meta.current_page === meta.last_page}
              onClick={() => onPageChange(meta.current_page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
