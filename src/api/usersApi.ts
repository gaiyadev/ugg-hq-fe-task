import { apiClient as api } from './axios';
import type { PaginatedResponse, BaseResponse, UserDetail } from '../types/models';

export const usersApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get<PaginatedResponse<UserDetail>>('/users', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<BaseResponse<UserDetail>>(`/users/${id}`);
    return response.data;
  },

  create: async (data: any) => {
    const response = await api.post<BaseResponse<UserDetail>>('/users', data);
    return response.data;
  },

  update: async (id: number, data: any) => {
    const response = await api.put<BaseResponse<UserDetail>>(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/users/${id}`);
    return response.data;
  },

  assignRole: async (userId: number, roleId: number) => {
    const response = await api.post(`/users/${userId}/roles`, { role_id: roleId });
    return response.data;
  },

  removeRole: async (userId: number, roleId: number) => {
    const response = await api.delete(`/users/${userId}/roles/${roleId}`);
    return response.data;
  }
};
