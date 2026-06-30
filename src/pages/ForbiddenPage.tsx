import { Link } from 'react-router-dom';

export const ForbiddenPage = () => {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 text-center">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl text-destructive">403</h1>
      <p className="mt-4 text-lg text-muted-foreground">You do not have permission to access this page.</p>
      <Link
        to="/"
        className="mt-8 inline-flex h-10 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Go back to Dashboard
      </Link>
    </div>
  );
};
