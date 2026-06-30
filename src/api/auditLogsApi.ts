import { apiClient as api } from './axios';
import type { PaginatedResponse } from '../types/models';
import type { AuditLog } from '../types/auditLog';

export const auditLogsApi = {
  getAll: async (params?: Record<string, any>) => {
    const response = await api.get<PaginatedResponse<AuditLog>>('/audit-logs', { params });
    return response.data;
  },
};
