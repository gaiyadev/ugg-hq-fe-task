import { Navigate, Link } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { LoginForm } from '../components/LoginForm';

export const LoginPage = () => {
  const { isAuthenticated } = useAuthStore();

  // If already authenticated, don't show the login page
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 p-4">
      <div className="w-full max-w-sm rounded-xl border bg-card p-6 shadow-sm">
        <div className="mb-6 space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Welcome Back</h1>
          <p className="text-sm text-muted-foreground">
            Enter your credentials to login
          </p>
        </div>
        <LoginForm />
        <div className="mt-4 text-center text-sm">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary hover:underline font-medium">
            Sign up
          </Link>
        </div>
      </div>
    </div>
  );
};
