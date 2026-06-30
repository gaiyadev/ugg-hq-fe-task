import { useMemo } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DataTable } from '@/components/ui/data-table';
import type { Resource, PaginationMeta } from '@/types/models';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal, Edit, Trash, Eye } from 'lucide-react';
import { PermissionGate } from '@/components/auth/PermissionGate';

interface ResourcesTableProps {
  data: Resource[];
  isLoading: boolean;
  onView: (id: number) => void;
  onEdit: (resource: Resource) => void;
  onDelete: (id: number) => void;
  meta?: PaginationMeta;
  onPageChange: (page: number) => void;
}

export const ResourcesTable = ({ data, isLoading, onView, onEdit, onDelete, meta, onPageChange }: ResourcesTableProps) => {
  const getStatusBadgeVariant = (status: string) => {
    switch(status) {
      case 'approved': return 'default';
      case 'rejected': return 'destructive';
      case 'pending':
      default:
        return 'secondary';
    }
  };

  const columns = useMemo<ColumnDef<Resource>[]>(
    () => [
      {
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => <span className="font-medium">{row.original.title}</span>,
      },
      {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ row }) => (
          <Badge variant={getStatusBadgeVariant(row.original.status)}>
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: 'creator',
        header: 'Created By',
        cell: ({ row }) => (
          <span>
            {row.original.creator?.name || 
             (typeof row.original.created_by === 'object' 
                ? (row.original.created_by as any).name 
                : row.original.created_by)}
          </span>
        ),
      },
      {
        accessorKey: 'created_at',
        header: 'Created At',
        cell: ({ row }) => (
          <span>{new Date(row.original.created_at).toLocaleDateString()}</span>
        ),
      },
      {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const resource = row.original;
          return (
            <div className="text-right">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onView(resource.id)}>
                    <Eye className="mr-2 h-4 w-4" /> View Details
                  </DropdownMenuItem>
                  <PermissionGate permissions="resources.update">
                    <DropdownMenuItem onClick={() => onEdit(resource)}>
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </DropdownMenuItem>
                  </PermissionGate>
                  <PermissionGate permissions="resources.delete">
                    <DropdownMenuItem 
                      onClick={() => onDelete(resource.id)}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash className="mr-2 h-4 w-4" /> Delete
                    </DropdownMenuItem>
                  </PermissionGate>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          );
        },
      },
    ],
    [onView, onEdit, onDelete]
  );

  // Build the page number list (max 7 visible, with ellipsis)
  const buildPageNumbers = (current: number, last: number): (number | '...')[] => {
    if (last <= 7) return Array.from({ length: last }, (_, i) => i + 1);
    const pages: (number | '...')[] = [];
    if (current <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', last);
    } else if (current >= last - 3) {
      pages.push(1, '...', last - 4, last - 3, last - 2, last - 1, last);
    } else {
      pages.push(1, '...', current - 1, current, current + 1, '...', last);
    }
    return pages;
  };

  return (
    <div className="space-y-4">
      <DataTable columns={columns} data={data} isLoading={isLoading} />

      {meta && meta.last_page > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border rounded-md bg-card">
          <div className="text-sm text-muted-foreground">
            {meta.total > 0
              ? `Showing ${meta.from}–${meta.to} of ${meta.total} result${meta.total !== 1 ? 's' : ''}`
              : 'No results'}
          </div>

          <div className="flex items-center gap-1">
            {/* Previous */}
            <Button
              variant="outline"
              size="sm"
              disabled={meta.current_page === 1}
              onClick={() => onPageChange(meta.current_page - 1)}
              className="h-8 px-3"
            >
              ‹ Prev
            </Button>

            {/* Page numbers */}
            {buildPageNumbers(meta.current_page, meta.last_page).map((page, idx) =>
              page === '...' ? (
                <span
                  key={`ellipsis-${idx}`}
                  className="flex h-8 w-8 items-center justify-center text-sm text-muted-foreground"
                >
                  …
                </span>
              ) : (
                <Button
                  key={page}
                  variant={page === meta.current_page ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onPageChange(page as number)}
                  className="h-8 w-8 p-0 text-sm"
                >
                  {page}
                </Button>
              )
            )}

            {/* Next */}
            <Button
              variant="outline"
              size="sm"
              disabled={meta.current_page === meta.last_page}
              onClick={() => onPageChange(meta.current_page + 1)}
              className="h-8 px-3"
            >
              Next ›
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
