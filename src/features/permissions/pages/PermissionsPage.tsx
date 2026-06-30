import { useQuery } from '@tanstack/react-query';
import { permissionsApi } from '@/api/permissionsApi';
import { PermissionsTable } from '../components/PermissionsTable';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export const PermissionsPage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['permissions'],
    queryFn: () => permissionsApi.getAll(),
  });

  const permissions = data?.data || [];

  const handleCreate = () => {
    // Add simple permission creation dialog later if needed
    console.log("Create permission clicked");
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Permissions</h1>
          <p className="text-muted-foreground">View and manage system permissions.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" /> Add Permission
        </Button>
      </div>

      <PermissionsTable data={permissions} isLoading={isLoading} />
    </div>
  );
};
