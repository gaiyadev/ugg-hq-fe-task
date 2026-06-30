import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { resourcesApi } from '@/api/resourcesApi';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ResourceWorkflowWizard } from '../components/ResourceWorkflowWizard';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowLeft, Calendar, User, Clock } from 'lucide-react';

const getCreatorName = (resource: { creator?: { name: string }; created_by: any }): string => {
  if (resource.creator?.name) return resource.creator.name;
  if (typeof resource.created_by === 'object' && resource.created_by?.name) return resource.created_by.name;
  return `User #${resource.created_by}`;
};

export const ResourceDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['resource', id],
    queryFn: () => resourcesApi.getById(Number(id)),
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 max-w-3xl">
        <Skeleton className="h-10 w-1/3" />
        <Skeleton className="h-[200px] w-full" />
        <Skeleton className="h-[120px] w-full" />
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">Resource not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/resources')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to Resources
        </Button>
      </div>
    );
  }

  const resource = data.data;

  const statusVariant =
    resource.status === 'approved' ? 'default' :
    resource.status === 'rejected' ? 'destructive' : 'secondary';

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Resource Details</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Review information and manage the approval workflow.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => navigate('/resources')}>
          <ArrowLeft className="h-4 w-4 mr-2" /> Back
        </Button>
      </div>

      {/* Approval Workflow Wizard */}
      <ResourceWorkflowWizard resource={resource} />

      {/* Resource Details Card */}
      <div className="rounded-lg border bg-card shadow-sm">
        <div className="px-6 py-4 border-b">
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-semibold leading-tight">{resource.title}</h2>
            <Badge variant={statusVariant} className="shrink-0">
              {resource.status_label || resource.status.toUpperCase()}
            </Badge>
          </div>
        </div>

        <div className="px-6 py-4 space-y-4">
          {/* Meta row */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5" />
              Created by <strong className="text-foreground">{getCreatorName(resource)}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {new Date(resource.created_at).toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            </span>
            {resource.approved_at && (
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                Approved {new Date(resource.approved_at).toLocaleDateString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
                {resource.approver && (
                  <> by <strong className="text-foreground">{resource.approver.name}</strong></>
                )}
              </span>
            )}
          </div>

          {/* Description */}
          <div>
            <h3 className="text-sm font-medium text-foreground mb-2">Description</h3>
            <p className="text-sm leading-relaxed text-muted-foreground border rounded-md p-4 bg-muted/30 whitespace-pre-wrap">
              {resource.description}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
