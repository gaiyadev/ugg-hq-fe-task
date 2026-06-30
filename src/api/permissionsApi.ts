import { apiClient as api } from './axios';
import type { PaginatedResponse, BaseResponse, Permission } from '../types/models';

export const permissionsApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get<PaginatedResponse<Permission> | BaseResponse<Permission[]>>('/permissions', { params });
    return response.data;
  },

  getById: async (id: string) => {
    const response = await api.get<BaseResponse<Permission>>(`/permissions/${id}`);
    return response.data;
  },

  create: async (data: { name: string; slug: string; module: string; description?: string }) => {
    const response = await api.post<BaseResponse<Permission>>('/permissions', data);
    return response.data;
  },

  update: async (id: string, data: { name?: string; slug?: string; module?: string; description?: string }) => {
    const response = await api.put<BaseResponse<Permission>>(`/permissions/${id}`, data);
    return response.data;
  },

  delete: async (id: string) => {
    const response = await api.delete(`/permissions/${id}`);
    return response.data;
  }
};
