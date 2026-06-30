import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

// Pages
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { UsersPage } from '@/features/users/pages/UsersPage';
import { RolesPage } from '@/features/roles/pages/RolesPage';
import { PermissionsPage } from '@/features/permissions/pages/PermissionsPage';
import { ResourcesPage } from '@/features/resources/pages/ResourcesPage';
import { ResourceDetailsPage } from '@/features/resources/pages/ResourceDetailsPage';
import { AuditLogsPage } from '@/features/audit/pages/AuditLogsPage';
import { WorkflowPage } from '@/features/workflow/pages/WorkflowPage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { ForbiddenPage } from '@/pages/ForbiddenPage';

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    path: '/',
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          {
            index: true,
            element: <DashboardPage />,
          },
          {
            path: 'users',
            element: <ProtectedRoute requiredPermission="users.view"><UsersPage /></ProtectedRoute>,
          },
          {
            path: 'roles',
            element: <ProtectedRoute requiredPermission="roles.view"><RolesPage /></ProtectedRoute>,
          },
          {
            path: 'permissions',
            element: <ProtectedRoute requiredPermission="permissions.view"><PermissionsPage /></ProtectedRoute>,
          },
          {
            path: 'resources',
            element: <ProtectedRoute requiredPermission="resources.view"><ResourcesPage /></ProtectedRoute>,
          },
          {
            path: 'resources/:id',
            element: <ProtectedRoute requiredPermission="resources.view"><ResourceDetailsPage /></ProtectedRoute>,
          },
          {
            path: 'audit-logs',
            element: <ProtectedRoute requiredPermission="audit.view"><AuditLogsPage /></ProtectedRoute>,
          },
          {
            path: 'workflow',
            element: <ProtectedRoute><WorkflowPage /></ProtectedRoute>,
          }
        ],
      },
    ],
  },
  {
    path: '/403',
    element: <ForbiddenPage />,
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);

export const AppRouter = () => {
  return <RouterProvider router={router} />;
};
