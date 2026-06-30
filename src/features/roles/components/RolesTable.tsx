import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { DataTable } from '@/components/ui/data-table';
import type { Role } from '@/types/models';

interface RolesTableProps {
  data: Role[];
  isLoading: boolean;
  onEdit: (id: string) => void;
  onManagePermissions: (id: string) => void;
}

export const RolesTable = ({ data, isLoading, onEdit, onManagePermissions }: RolesTableProps) => {
  const columns = useMemo<ColumnDef<Role>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Role Name',
      },
      {
        accessorKey: 'slug',
        header: 'Slug',
      },
      {
        accessorKey: 'description',
        header: 'Description',
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <Button variant="outline" size="sm" onClick={() => onManagePermissions(row.original.id)}>
              Permissions
            </Button>
            <Button variant="ghost" size="sm" onClick={() => onEdit(row.original.id)}>
              Edit
            </Button>
          </div>
        ),
      },
    ],
    [onEdit, onManagePermissions]
  );

  return <DataTable columns={columns} data={data} isLoading={isLoading} />;
};
