import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { resourcesApi } from '@/api/resourcesApi';
import { ResourcesTable } from '../components/ResourcesTable';
import { ResourceForm } from '../components/ResourceForm';
import { Button } from '@/components/ui/button';
import { Plus, Search, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import type { Resource } from '@/types/models';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { useAuthStore } from '@/store/authStore';

export const ResourcesPage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { user, hasPermission, hasRole } = useAuthStore();

  // Backend auto-scopes resources to own records for non-elevated roles
  const canViewAll = hasPermission('users.view') || hasPermission('audit.view');
  // ONLY the 'user' role should see the create resource button, per latest requirements
  const canCreate  = hasRole('user');
  const scopeLabel = canViewAll
    ? 'Manage all resources and their approvals.'
    : 'Your submitted resources and their approval status.';
  
  // Debounce search state
  const [debouncedSearch, setDebouncedSearch] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  
  const [deleteDialogData, setDeleteDialogData] = useState<{ isOpen: boolean; id: string | null }>({
    isOpen: false,
    id: null,
  });

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['resources', page, debouncedSearch, statusFilter],
    queryFn: () => resourcesApi.getAll({ 
      page, 
      per_page: 10,
      search: debouncedSearch || undefined,
      status: statusFilter !== 'all' ? statusFilter : undefined
    }),
  });

  const deleteMutation = useMutation({
    mutationFn: resourcesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      setDeleteDialogData({ isOpen: false, id: null });
    }
  });

  const handleCreate = () => {
    setEditingResource(null);
    setIsDialogOpen(true);
  };

  const handleEdit = (resource: Resource) => {
    setEditingResource(resource);
    setIsDialogOpen(true);
  };

  const handleDeleteRequest = (id: string) => {
    setDeleteDialogData({ isOpen: true, id });
  };

  const confirmDelete = () => {
    if (deleteDialogData.id) {
      deleteMutation.mutate(deleteDialogData.id);
    }
  };

  const handleView = (id: string) => {
    navigate(`/resources/${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {canViewAll ? 'Resources' : 'My Resources'}
          </h1>
          <p className="text-muted-foreground">{scopeLabel}</p>
        </div>
        {canCreate && (
          <Button onClick={handleCreate}>
            <Plus className="mr-2 h-4 w-4" /> Create Resource
          </Button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search resources..."
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-full sm:w-48">
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isError ? (
        <div className="p-8 text-center rounded-lg border border-red-200 bg-red-50 text-red-900 flex flex-col items-center">
          <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Failed to load resources</h3>
          <p className="mb-4 text-sm text-red-700">{(error as any)?.message || 'An unexpected error occurred.'}</p>
          <Button variant="outline" onClick={() => refetch()}>Try Again</Button>
        </div>
      ) : (
        <ResourcesTable 
          data={data?.data || []} 
          isLoading={isLoading} 
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
          meta={data?.meta}
          onPageChange={setPage}
        />
      )}

      {isDialogOpen && (
        <ResourceForm 
          isOpen={isDialogOpen} 
          onClose={() => {
            setIsDialogOpen(false);
            setEditingResource(null);
          }}
          initialData={editingResource}
        />
      )}

      <AlertDialog 
        open={deleteDialogData.isOpen} 
        onOpenChange={(open: boolean) => !open && setDeleteDialogData({ isOpen: false, id: null })}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the resource
              and remove its data from our servers.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteMutation.isPending}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmDelete}
              disabled={deleteMutation.isPending}
              className="bg-red-600 hover:bg-red-700"
            >
              {deleteMutation.isPending ? 'Deleting...' : 'Delete Resource'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
