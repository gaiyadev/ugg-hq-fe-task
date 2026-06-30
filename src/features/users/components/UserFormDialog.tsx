import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { usersApi } from '@/api/usersApi';
import { rolesApi } from '@/api/rolesApi';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ─── Validation ───────────────────────────────────────────────────────────────

const createSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(/[a-z]/, 'Must contain a lowercase letter')
      .regex(/[A-Z]/, 'Must contain an uppercase letter')
      .regex(/[0-9]/, 'Must contain a number'),
    password_confirmation: z.string().min(1, 'Please confirm the password'),
    status: z.enum(['active', 'inactive', 'suspended']).default('active'),
    role_id: z.string().optional(),
  })
  .refine((d) => d.password === d.password_confirmation, {
    message: 'Passwords do not match',
    path: ['password_confirmation'],
  });

const editSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Enter a valid email'),
    password: z
      .string()
      .refine(
        (val) =>
          val === '' ||
          (/[a-z]/.test(val) && /[A-Z]/.test(val) && /[0-9]/.test(val) && val.length >= 8),
        {
          message: 'Must be 8+ chars with uppercase, lowercase and number',
        }
      )
      .optional()
      .or(z.literal('')),
    password_confirmation: z.string().optional().or(z.literal('')),
    status: z.enum(['active', 'inactive', 'suspended']),
    role_id: z.string().optional(),
  })
  .refine(
    (d) => !d.password || d.password === d.password_confirmation,
    {
      message: 'Passwords do not match',
      path: ['password_confirmation'],
    }
  );

type CreateFormValues = z.infer<typeof createSchema>;
type EditFormValues = z.infer<typeof editSchema>;
type FormValues = CreateFormValues | EditFormValues;

// ─── Props ────────────────────────────────────────────────────────────────────

interface UserFormDialogProps {
  isOpen: boolean;
  onClose: () => void;
  userId: string | null;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const UserFormDialog = ({ isOpen, onClose, userId }: UserFormDialogProps) => {
  const queryClient = useQueryClient();
  const isEditing = !!userId;

  const form = useForm<FormValues>({
    resolver: zodResolver(isEditing ? editSchema : createSchema) as any,
    defaultValues: {
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
      status: 'active',
      role_id: '',
    },
  });

  // Fetch existing user when editing
  const { data: userData, isLoading: isLoadingUser } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => usersApi.getById(userId!),
    enabled: isEditing,
  });

  // Fetch all roles for the selector
  const { data: rolesData } = useQuery({
    queryKey: ['roles', 'all'],
    queryFn: () => rolesApi.getAll({ per_page: 100 }),
  });

  const roles = (rolesData as any)?.data ?? [];

  // Populate form when editing
  useEffect(() => {
    if (userData?.data) {
      const u = userData.data;
      form.reset({
        name: u.name,
        email: u.email,
        password: '',
        password_confirmation: '',
        status: u.status,
        role_id: u.roles?.[0]?.id?.toString() ?? '',
      });
    }
  }, [userData, form]);

  const createMutation = useMutation({
    mutationFn: (payload: any) => usersApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onClose();
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload: any) => usersApi.update(userId!, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      onClose();
    },
  });

  const isPending = createMutation.isPending || updateMutation.isPending;
  const mutationError =
    (createMutation.error as any)?.response?.data?.message ||
    (updateMutation.error as any)?.response?.data?.message;

  const onSubmit = (data: FormValues) => {
    const { role_id, password_confirmation, ...rest } = data as any;

    if (isEditing) {
      // Strip empty password fields
      const payload: Record<string, any> = { ...rest };
      if (!payload.password) {
        delete payload.password;
      }
      // Build role_ids array for backend if a role is selected
      if (role_id) {
        payload.role_ids = [parseInt(role_id, 10)];
      }
      updateMutation.mutate(payload);
    } else {
      const payload: Record<string, any> = {
        ...rest,
        password_confirmation: (data as CreateFormValues).password_confirmation,
      };
      if (role_id) {
        payload.role_ids = [parseInt(role_id, 10)];
      }
      createMutation.mutate(payload);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{isEditing ? 'Edit User' : 'Create New User'}</SheetTitle>
          <SheetDescription>
            {isEditing
              ? 'Update the user details below. Leave password blank to keep current.'
              : 'Fill in the details to add a new user to the system.'}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6">
          {isEditing && isLoadingUser ? (
            <p className="text-sm text-muted-foreground">Loading user details…</p>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

                {/* Mutation-level error */}
                {mutationError && (
                  <div className="flex items-start gap-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{mutationError}</span>
                  </div>
                )}

                {/* Name */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Jane Doe" disabled={isPending} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Email */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="jane@example.com"
                          type="email"
                          disabled={isPending}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Status */}
                <FormField
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isPending}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="active">Active</SelectItem>
                          <SelectItem value="inactive">Inactive</SelectItem>
                          <SelectItem value="suspended">Suspended</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Role */}
                {roles.length > 0 && (
                  <FormField
                    control={form.control}
                    name="role_id"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value ?? ''}
                          disabled={isPending}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {roles.map((role: any) => (
                              <SelectItem key={role.id} value={role.id.toString()}>
                                {role.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Password */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Password{isEditing && <span className="text-muted-foreground font-normal ml-1">(leave blank to keep current)</span>}
                      </FormLabel>
                      <FormControl>
                        <PasswordInput
                          placeholder="••••••••"
                          disabled={isPending}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Confirm Password */}
                <FormField
                  control={form.control}
                  name="password_confirmation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <PasswordInput
                          placeholder="••••••••"
                          disabled={isPending}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Actions */}
                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" type="button" onClick={onClose} disabled={isPending}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isPending}>
                    {isPending
                      ? isEditing ? 'Saving…' : 'Creating…'
                      : isEditing ? 'Save Changes' : 'Create User'}
                  </Button>
                </div>
              </form>
            </Form>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};
