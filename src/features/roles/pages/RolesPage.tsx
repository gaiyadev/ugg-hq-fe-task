import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { rolesApi } from '@/api/rolesApi';
import { RolesTable } from '../components/RolesTable';
import { RolePermissionsManager } from '../components/RolePermissionsManager';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

export const RolesPage = () => {
  const [selectedRoleId, setSelectedRoleId] = useState<number | null>(null);
  const [isManagerOpen, setIsManagerOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['roles'],
    queryFn: () => rolesApi.getAll(),
  });

  const handleManagePermissions = (id: string) => {
    setSelectedRoleId(id);
    setIsManagerOpen(true);
  };

  const handleCreate = () => {
    // We could add a simple role creation dialog, or just manage permissions for existing ones.
    // For now, let's open the manager with no role to create a new one (or add logic for it).
    setSelectedRoleId(null);
    setIsManagerOpen(true);
  };

  const roles = data?.data || [];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Roles</h1>
          <p className="text-muted-foreground">Manage roles and their permissions.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" /> Add Role
        </Button>
      </div>

      <RolesTable 
        data={roles} 
        isLoading={isLoading} 
        onManagePermissions={handleManagePermissions}
        onEdit={(id) => console.log('Edit role', id)}
      />

      {isManagerOpen && (
        <RolePermissionsManager
          isOpen={isManagerOpen}
          onClose={() => setIsManagerOpen(false)}
          roleId={selectedRoleId}
        />
      )}
    </div>
  );
};
