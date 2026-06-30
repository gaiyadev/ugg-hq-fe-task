import { apiClient as api } from './axios';
import type { PaginatedResponse, BaseResponse, Resource } from '../types/models';

export const resourcesApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get<PaginatedResponse<Resource>>('/resources', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<BaseResponse<Resource>>(`/resources/${id}`);
    return response.data;
  },

  create: async (data: { title: string; description: string; status?: string }) => {
    const response = await api.post<BaseResponse<Resource>>('/resources', data);
    return response.data;
  },

  update: async (id: number, data: { title?: string; description?: string; status?: string }) => {
    const response = await api.put<BaseResponse<Resource>>(`/resources/${id}`, data);
    return response.data;
  },

  delete: async (id: number) => {
    const response = await api.delete(`/resources/${id}`);
    return response.data;
  },

  approve: async (id: number) => {
    const response = await api.post<BaseResponse<Resource>>(`/resources/${id}/approve`);
    return response.data;
  },

  reject: async (id: number) => {
    const response = await api.post<BaseResponse<Resource>>(`/resources/${id}/reject`);
    return response.data;
  },

  submit: async (id: number) => {
    const response = await api.post<BaseResponse<Resource>>(`/resources/${id}/submit`);
    return response.data;
  },

  verifySignature: async (id: number) => {
    const response = await api.get<{
      data: {
        resource_id: number;
        signature: string;
        verified: boolean;
        verified_at: string;
      };
      message: string;
    }>(`/resources/${id}/verify-signature`);
    return response.data;
  }
};
