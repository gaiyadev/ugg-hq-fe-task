import { apiClient as api } from './axios';
import type { PaginatedResponse, BaseResponse, Role } from '../types/models';

export const rolesApi = {
  getAll: async (params?: Record<string, any>) => {
    // Some endpoints might not be paginated, but let's assume standard behavior
    const response = await api.get<PaginatedResponse<Role> | BaseResponse<Role[]>>('/roles', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<BaseResponse<Role>>(`/roles/${id}`);
    return response.data;
  },

  create: async (data: { name: string; slug: string; description?: string }) => {
    const response = await api.post<BaseResponse<Role>>('/roles', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; slug?: string; description?: string }) => {
    const response = await api.put<BaseResponse<Role>>(`/roles/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/roles/${id}`);
    return response.data;
  },

  syncPermissions: async (roleId: number, permissionIds: number[]) => {
    const response = await api.post(`/roles/${roleId}/permissions`, { permissions: permissionIds });
    return response.data;
  }
};
