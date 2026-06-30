import { useMemo } from 'react';
import type {
  ColumnDef,
} from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import type { UserDetail, PaginationMeta } from '@/types/models';
import { PermissionGate } from '@/components/auth/PermissionGate';

interface UsersTableProps {
  data: UserDetail[];
  isLoading: boolean;
  onEdit: (id: number) => void;
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
}

export const UsersTable = ({ data, isLoading, onEdit, meta, onPageChange }: UsersTableProps) => {
  const columns = useMemo<ColumnDef<UserDetail>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
      },
      {
        accessorKey: 'email',
        header: 'Email',
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <Badge variant={row.original.status === 'active' ? 'default' : 'secondary'}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: 'roles',
        header: 'Roles',
        cell: ({ row }) => (
          <div className="flex gap-1 flex-wrap">
            {row.original.roles?.map(role => (
              <Badge key={role.id} variant="outline">{role.name}</Badge>
            ))}
          </div>
        ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="text-right">
            <PermissionGate permissions="users.update">
              <Button variant="ghost" size="sm" onClick={() => onEdit(row.original.id)}>
                Edit
              </Button>
            </PermissionGate>
          </div>
        ),
      },
    ],
    [onEdit]
  );

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={data} isLoading={isLoading} />
      
      {meta && (
        <div className="flex items-center justify-between px-4 py-3 border rounded-md bg-card">
          <div className="text-sm text-muted-foreground">
            Showing {meta.from} to {meta.to} of {meta.total} results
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
