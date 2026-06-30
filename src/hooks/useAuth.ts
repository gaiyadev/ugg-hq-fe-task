import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/api/axios';
import { useAuthStore } from '@/store/authStore';
import type { AuthResponse, User } from '@/types/auth';

export const useAuth = () => {
  const { setAuth, logout: clearAuth } = useAuthStore();
  const queryClient = useQueryClient();

  const loginMutation = useMutation({
    mutationFn: async (credentials: Record<string, string>) => {
      const { data } = await apiClient.post<AuthResponse>('/auth/login', credentials);
      return data;
    },
    onSuccess: (data) => {
      if (data.success) {
        setAuth(data.data.user, data.data.access_token);
        queryClient.clear(); // Clear all queries on login
      }
    },
  });

  const logoutMutation = useMutation({
    mutationFn: async () => {
      await apiClient.post('/auth/logout');
    },
    onSettled: () => {
      // Regardless of API success/failure, clear local state
      clearAuth();
      queryClient.clear();
    },
  });

  const fetchUserMutation = useMutation({
    mutationFn: async () => {
      const { data } = await apiClient.get<{ success: boolean; data: User }>('/auth/me');
      return data;
    },
    onSuccess: (data) => {
      if (data.success) {
        useAuthStore.getState().updateUser(data.data);
      }
    },
  });

  return {
    login: loginMutation.mutateAsync,
    logout: logoutMutation.mutateAsync,
    fetchUser: fetchUserMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    error: loginMutation.error,
  };
};
