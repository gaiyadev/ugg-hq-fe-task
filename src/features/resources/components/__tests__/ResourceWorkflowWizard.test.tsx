import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ResourceWorkflowWizard } from '../ResourceWorkflowWizard';
import { useAuthStore } from '@/store/authStore';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock dependencies
vi.mock('@/store/authStore', () => ({
  useAuthStore: vi.fn(),
}));

vi.mock('@/api/resourcesApi', () => ({
  resourcesApi: {
    submit: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
    verifySignature: vi.fn().mockResolvedValue({
      data: { signature: 'mock-sha-256-signature', verified: true }
    }),
  }
}));

const mockResourceDraft = {
  id: 1,
  title: 'Test Resource',
  description: 'Desc',
  status: 'draft' as const,
  created_by: 10,
  updated_by: 10,
  created_at: '2023-01-01T00:00:00Z',
  updated_at: '2023-01-01T00:00:00Z',
};

const mockResourcePending = { ...mockResourceDraft, status: 'pending' as const };
const mockResourceApproved = { ...mockResourceDraft, status: 'approved' as const, signature: 'mock-sha-256-signature' };

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderWithQueryClient = (ui: React.ReactElement) => {
  return render(
    <QueryClientProvider client={queryClient}>
      {ui}
    </QueryClientProvider>
  );
};

describe('ResourceWorkflowWizard', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    queryClient.clear();
  });

  it('renders Step 1 for draft resource and shows Submit button for creator', () => {
    (useAuthStore as any).mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      user: { id: 10 }, // Is Creator
    });

    renderWithQueryClient(<ResourceWorkflowWizard resource={mockResourceDraft} />);
    
    expect(screen.getByText('DRAFT')).toBeInTheDocument();
    
    // Creator should see Submit for Review button
    const submitBtn = screen.getByText('Submit for Review');
    expect(submitBtn).toBeInTheDocument();
    expect(submitBtn).not.toBeDisabled();
    
    // Should not see Approve/Reject buttons
    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
  });

  it('hides Submit button on Step 1 if user is not creator', () => {
    (useAuthStore as any).mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false),
      user: { id: 99 }, // Not Creator
    });

    renderWithQueryClient(<ResourceWorkflowWizard resource={mockResourceDraft} />);
    
    expect(screen.getByText('DRAFT')).toBeInTheDocument();
    
    // Non-creator should NOT see Submit for Review button
    expect(screen.queryByText('Submit for Review')).not.toBeInTheDocument();
  });

  it('renders Step 2 for pending resource and shows Approve/Reject for admin', () => {
    (useAuthStore as any).mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true), // Has approve_resources permission
      user: { id: 99 },
    });

    renderWithQueryClient(<ResourceWorkflowWizard resource={mockResourcePending} />);
    
    expect(screen.getByText('PENDING')).toBeInTheDocument();
    
    // Admin should see Approve/Reject buttons
    expect(screen.getByText('Approve')).toBeInTheDocument();
    expect(screen.getByText('Reject')).toBeInTheDocument();
    
    // Should not see Submit
    expect(screen.queryByText('Submit for Review')).not.toBeInTheDocument();
  });

  it('hides Approve/Reject on Step 2 if user lacks permission', () => {
    (useAuthStore as any).mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(false), // Lacks permission
      user: { id: 10 },
    });

    renderWithQueryClient(<ResourceWorkflowWizard resource={mockResourcePending} />);
    
    expect(screen.getByText('PENDING')).toBeInTheDocument();
    
    // Regular user should NOT see Approve/Reject buttons
    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
    expect(screen.queryByText('Reject')).not.toBeInTheDocument();
  });

  it('renders Step 3 for approved resource', () => {
    (useAuthStore as any).mockReturnValue({
      hasPermission: vi.fn().mockReturnValue(true),
      user: { id: 99 },
    });

    renderWithQueryClient(<ResourceWorkflowWizard resource={mockResourceApproved} />);
    
    expect(screen.getByText('APPROVED')).toBeInTheDocument();
    
    // No actions should be visible
    expect(screen.queryByText('Submit for Review')).not.toBeInTheDocument();
    expect(screen.queryByText('Approve')).not.toBeInTheDocument();
    expect(screen.queryByText('Reject')).not.toBeInTheDocument();
  });
});
