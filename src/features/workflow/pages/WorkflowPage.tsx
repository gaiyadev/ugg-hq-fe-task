import { AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

export const WorkflowPage = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Workflows</h1>
        <p className="text-muted-foreground">Manage and test multi-step approval workflows.</p>
      </div>

      <div className="p-8 text-center rounded-lg border bg-card flex flex-col items-center">
        <AlertCircle className="h-10 w-10 text-primary mb-4" />
        <h3 className="text-lg font-semibold mb-2">Workflows Integrated</h3>
        <p className="mb-4 text-sm text-muted-foreground max-w-md">
          The standalone dummy wizard has been removed. Multi-step approval workflows are now fully integrated and operational directly within the Resource Details page.
        </p>
        <Button onClick={() => navigate('/resources')}>Go to Resources</Button>
      </div>
    </div>
  );
};
