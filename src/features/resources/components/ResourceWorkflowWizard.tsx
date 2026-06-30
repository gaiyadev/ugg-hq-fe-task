import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, Clock, ShieldCheck, XCircle, AlertTriangle } from 'lucide-react';
import { resourcesApi } from '@/api/resourcesApi';
import type { Resource } from '@/types/models';
import { useAuthStore } from '@/store/authStore';

interface ResourceWorkflowWizardProps {
  resource: Resource;
}

export const ResourceWorkflowWizard = ({ resource }: ResourceWorkflowWizardProps) => {
  const queryClient = useQueryClient();
  const { hasPermission, user } = useAuthStore();

  // FIX: The correct permission slug is 'resources.approve' (dot notation), not 'approve_resources'
  const canApprove = hasPermission('resources.approve');
  const canSubmit = hasPermission('resources.update') || hasPermission('resources.create');

  // Creator check: handle both numeric id and nested object from API
  const creatorId = typeof resource.created_by === 'object'
    ? (resource.created_by as any)?.id
    : resource.created_by;
  const isCreator = creatorId === user?.id;

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['resources'] });
    queryClient.invalidateQueries({ queryKey: ['resource', String(resource.id)] });
  };

  const submitMutation = useMutation({
    mutationFn: () => resourcesApi.submit(resource.id),
    onSuccess: invalidate,
  });

  const approveMutation = useMutation({
    mutationFn: () => resourcesApi.approve(resource.id),
    onSuccess: invalidate,
  });

  const rejectMutation = useMutation({
    mutationFn: () => resourcesApi.reject(resource.id),
    onSuccess: invalidate,
  });

  const verifySignatureQuery = useQuery({
    queryKey: ['resource-signature', resource.id],
    queryFn: () => resourcesApi.verifySignature(resource.id),
    enabled: resource.status === 'approved' && !!resource.signature,
  });

  // Determine current step based on status
  // 1 = draft, 2 = pending, 3 = approved/rejected
  let currentStep = 1;
  if (resource.status === 'pending') currentStep = 2;
  if (resource.status === 'approved' || resource.status === 'rejected') currentStep = 3;

  const steps = [
    {
      id: 1,
      title: 'Submit Request',
      description: 'Resource creator submits the draft for review.',
      actor: 'Creator',
    },
    {
      id: 2,
      title: 'Manager / Admin Review',
      description: 'A manager, admin, or super-admin reviews and approves or rejects.',
      actor: 'Manager / Admin',
    },
    {
      id: 3,
      title: 'Finalization',
      description: 'Workflow completes with a cryptographic signature if approved.',
      actor: 'System',
    },
  ];

  return (
    <div className="p-6 border rounded-lg bg-card shadow-sm mb-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold">Approval Workflow</h2>
        <Badge
          variant={
            resource.status === 'approved' ? 'default' :
            resource.status === 'rejected' ? 'destructive' :
            resource.status === 'pending' ? 'secondary' : 'outline'
          }
        >
          {resource.status.toUpperCase()}
        </Badge>
      </div>

      {/* Error banners */}
      {submitMutation.isError && (
        <div className="mb-4 text-red-700 text-sm font-medium p-3 bg-red-50 rounded border border-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Failed to submit: {(submitMutation.error as any)?.response?.data?.message || (submitMutation.error as any)?.message}
        </div>
      )}
      {approveMutation.isError && (
        <div className="mb-4 text-red-700 text-sm font-medium p-3 bg-red-50 rounded border border-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Failed to approve: {(approveMutation.error as any)?.response?.data?.message || (approveMutation.error as any)?.message}
        </div>
      )}
      {rejectMutation.isError && (
        <div className="mb-4 text-red-700 text-sm font-medium p-3 bg-red-50 rounded border border-red-200 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          Failed to reject: {(rejectMutation.error as any)?.response?.data?.message || (rejectMutation.error as any)?.message}
        </div>
      )}

      <div className="space-y-4">
        {steps.map((step, index) => {
          const isCompleted = currentStep > step.id || (currentStep === 3 && step.id === 3);
          const isCurrent = currentStep === step.id;
          const isUpcoming = currentStep < step.id;

          let Icon = Circle;
          let iconColorClass = 'text-gray-300';
          let borderClass = 'border-gray-200';
          let bgClass = 'bg-muted/30';

          if (isCompleted) {
            Icon = step.id === 3 && resource.status === 'rejected' ? XCircle : CheckCircle2;
            iconColorClass = step.id === 3 && resource.status === 'rejected' ? 'text-red-500' : 'text-green-500';
            borderClass = step.id === 3 && resource.status === 'rejected' ? 'border-red-200' : 'border-green-200';
            bgClass = step.id === 3 && resource.status === 'rejected' ? 'bg-red-50' : 'bg-green-50';
          } else if (isCurrent) {
            Icon = Clock;
            iconColorClass = 'text-primary';
            borderClass = 'border-primary/30';
            bgClass = 'bg-primary/5';
          }

          return (
            <div key={step.id} className="flex gap-4">
              {/* Step indicator */}
              <div className="flex flex-col items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 shrink-0 ${
                  isUpcoming ? 'border-gray-200 bg-white' :
                  isCurrent ? 'border-primary bg-primary/10' :
                  step.id === 3 && resource.status === 'rejected' ? 'border-red-300 bg-red-50' :
                  'border-green-300 bg-green-50'
                }`}>
                  <Icon className={`w-5 h-5 ${iconColorClass}`} />
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-0.5 flex-1 mt-2 min-h-[2rem] ${
                    currentStep > step.id ? 'bg-green-300' : 'bg-gray-200'
                  }`} />
                )}
              </div>

              {/* Step content */}
              <div className={`flex-1 pb-6 rounded-lg border p-4 mb-2 ${borderClass} ${bgClass}`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm">
                      Step {step.id}: {step.title}
                    </span>
                    <Badge variant="outline" className="text-xs font-normal">
                      {step.actor}
                    </Badge>
                  </div>
                  {isCurrent && (
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                      Current
                    </span>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{step.description}</p>

                {/* ── Step 1 Actions: Submit (creator only, or anyone with update permission) ── */}
                {isCurrent && step.id === 1 && (isCreator || canSubmit) && (
                  <div className="mt-4 flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => submitMutation.mutate()}
                      disabled={submitMutation.isPending || submitMutation.isSuccess}
                    >
                      {submitMutation.isPending ? 'Submitting...' : 'Submit for Review'}
                    </Button>
                  </div>
                )}

                {/* ── Step 1 Info: non-creator, no submit permission ── */}
                {isCurrent && step.id === 1 && !isCreator && !canSubmit && (
                  <div className="mt-3 text-xs text-muted-foreground italic">
                    Waiting for the resource creator to submit this for review.
                  </div>
                )}

                {/* ── Step 2 Actions: Approve / Reject (managers, admins, super-admins) ── */}
                {isCurrent && step.id === 2 && canApprove && (
                  <div className="mt-4 flex justify-end gap-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => rejectMutation.mutate()}
                      disabled={
                        rejectMutation.isPending || rejectMutation.isSuccess ||
                        approveMutation.isPending || approveMutation.isSuccess
                      }
                    >
                      {rejectMutation.isPending ? 'Rejecting...' : 'Reject'}
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => approveMutation.mutate()}
                      disabled={
                        approveMutation.isPending || approveMutation.isSuccess ||
                        rejectMutation.isPending || rejectMutation.isSuccess
                      }
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {approveMutation.isPending ? 'Approving...' : 'Approve'}
                    </Button>
                  </div>
                )}

                {/* ── Step 2 Info: no approve permission ── */}
                {isCurrent && step.id === 2 && !canApprove && (
                  <div className="mt-3 text-xs text-muted-foreground italic">
                    Awaiting review from a manager or administrator.
                  </div>
                )}

                {/* ── Step 3: Signature verification for approved resources ── */}
                {step.id === 3 && resource.status === 'approved' && verifySignatureQuery.data && (
                  <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded text-green-800 text-xs flex flex-col gap-2">
                    <div className="flex items-center font-semibold">
                      <ShieldCheck className="w-4 h-4 mr-1" />
                      Cryptographic Signature Verified
                    </div>
                    {resource.approved_at && (
                      <div className="text-green-700">
                        Approved on {new Date(resource.approved_at as string).toLocaleString()}
                      </div>
                    )}
                    <div className="font-mono break-all bg-green-100 p-2 rounded text-xs">
                      {verifySignatureQuery.data.data.signature}
                    </div>
                  </div>
                )}

                {/* ── Step 3: Rejection details ── */}
                {step.id === 3 && resource.status === 'rejected' && (
                  <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-800 text-xs">
                    <div className="flex items-center font-semibold mb-1">
                      <XCircle className="w-4 h-4 mr-1" />
                      Resource Rejected
                    </div>
                    <p className="text-red-700">
                      This resource was rejected. The creator can edit and resubmit it.
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
