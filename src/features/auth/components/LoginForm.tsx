import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { loginSchema, type LoginFormData } from '../types/validation';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PasswordInput } from '@/components/ui/password-input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';

/**
 * Route → required permission mapping.
 * Must stay in sync with routes/index.tsx.
 * Routes NOT listed here are considered publicly accessible to any authenticated user.
 */
const ROUTE_PERMISSIONS: Record<string, string> = {
  '/users':       'users.view',
  '/roles':       'roles.view',
  '/permissions': 'permissions.view',
  '/audit-logs':  'audit.view',
  '/resources':   'resources.view',
};

/**
 * Returns the safest post-login destination.
 * If the stored 'from' path requires a permission the user doesn't have, fall back to '/'.
 */
const getSafeRedirect = (fromPath: string, hasPermission: (p: string) => boolean): string => {
  // Strip trailing slash for matching
  const path = fromPath.replace(/\/$/, '') || '/';

  // Find the base segment (e.g. '/resources/5' → '/resources')
  const base = '/' + path.split('/').filter(Boolean)[0];
  const requiredPermission = ROUTE_PERMISSIONS[base];

  if (requiredPermission && !hasPermission(requiredPermission)) {
    return '/'; // Redirect to dashboard instead of 403
  }

  return fromPath || '/';
};

export const LoginForm = () => {
  const { login, isLoggingIn } = useAuth();
  const { hasPermission } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/';

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormData) => {
    try {
      await login(values);
      // After login, hasPermission reflects the freshly stored user permissions.
      // getSafeRedirect prevents a regular user from being bounced to /403
      // because they previously visited a privileged page (e.g. /users, /roles).
      const destination = getSafeRedirect(from, hasPermission);
      navigate(destination, { replace: true });
    } catch (error: any) {
      // Axios error handling
      const message = error.response?.data?.message || 'Invalid email or password.';
      form.setError('root', { message });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {form.formState.errors.root && (
          <div className="flex items-center space-x-2 rounded-md bg-destructive/15 p-3 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" />
            <span>{form.formState.errors.root.message}</span>
          </div>
        )}
        
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl>
                <Input placeholder="admin@ugg-hq.com" type="email" disabled={isLoggingIn} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-center justify-between">
                <FormLabel>Password</FormLabel>
                {/* We can add a forgot password link here later */}
              </div>
              <FormControl>
                <PasswordInput disabled={isLoggingIn} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <Button type="submit" className="w-full" disabled={isLoggingIn}>
          {isLoggingIn ? 'Logging in...' : 'Login'}
        </Button>
      </form>
    </Form>
  );
};
