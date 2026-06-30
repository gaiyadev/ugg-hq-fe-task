import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import type { Permission } from '@/types/models';

interface PermissionsTableProps {
  data: Permission[];
  isLoading: boolean;
}

export const PermissionsTable = ({ data, isLoading }: PermissionsTableProps) => {
  const columns = useMemo<ColumnDef<Permission>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
      },
      {
        accessorKey: 'slug',
        header: 'Slug',
        cell: ({ row }) => (
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">{row.original.slug}</code>
        ),
      },
      {
        accessorKey: 'module',
        header: 'Module',
        cell: ({ row }) => (
          <Badge variant="secondary">{row.original.module}</Badge>
        ),
      },
      {
        accessorKey: 'description',
        header: 'Description',
      },
    ],
    []
  );

  return <DataTable columns={columns} data={data} isLoading={isLoading} />;
};
