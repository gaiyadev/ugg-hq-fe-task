import { useEffect, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { rolesApi } from '@/api/rolesApi';
import { permissionsApi } from '@/api/permissionsApi';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import type { Permission } from '@/types/models';

interface RolePermissionsManagerProps {
  isOpen: boolean;
  onClose: () => void;
  roleId: number | null;
}

export const RolePermissionsManager = ({ isOpen, onClose, roleId }: RolePermissionsManagerProps) => {
  const queryClient = useQueryClient();
  const [selectedPermissions, setSelectedPermissions] = useState<number[]>([]);

  // Fetch all permissions available in the system
  const { data: allPermissionsData, isLoading: isLoadingPermissions } = useQuery({
    queryKey: ['permissions'],
    queryFn: () => permissionsApi.getAll(),
  });

  // Fetch role details (which include its current permissions)
  const { data: roleData, isLoading: isLoadingRole } = useQuery({
    queryKey: ['role', roleId],
    queryFn: () => rolesApi.getById(roleId!),
    enabled: !!roleId,
  });

  useEffect(() => {
    if (roleData?.data?.permissions) {
      setSelectedPermissions(roleData.data.permissions.map((p: Permission) => p.id));
    }
  }, [roleData]);

  const syncMutation = useMutation({
    mutationFn: (permissionIds: number[]) => rolesApi.syncPermissions(roleId!, permissionIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['roles'] });
      queryClient.invalidateQueries({ queryKey: ['role', roleId] });
      onClose();
    },
  });

  const handleTogglePermission = (permissionId: number) => {
    setSelectedPermissions((prev) => 
      prev.includes(permissionId)
        ? prev.filter((id) => id !== permissionId)
        : [...prev, permissionId]
    );
  };

  const handleSave = () => {
    syncMutation.mutate(selectedPermissions);
  };

  const allPermissions = allPermissionsData?.data || [];

  const isLoading = isLoadingPermissions || isLoadingRole;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>Manage Permissions</SheetTitle>
          <SheetDescription>
            {roleData?.data ? `Assign or remove permissions for ${roleData.data.name}` : 'Assign permissions'}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-4">
          {isLoading ? (
            <p>Loading...</p>
          ) : (
            <div className="space-y-4">
              {allPermissions.map((permission: Permission) => (
                <div key={permission.id} className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                  <input
                    type="checkbox"
                    id={`perm-${permission.id}`}
                    checked={selectedPermissions.includes(permission.id)}
                    onChange={() => handleTogglePermission(permission.id)}
                    className="mt-1 h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                  />
                  <div className="space-y-1 leading-none">
                    <label
                      htmlFor={`perm-${permission.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      {permission.name}
                    </label>
                    <p className="text-sm text-muted-foreground">
                      {permission.description || `Allows ${permission.slug}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end space-x-2 pt-4">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={syncMutation.isPending || !roleId}>
              Save Changes
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};
