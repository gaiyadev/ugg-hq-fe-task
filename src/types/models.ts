export interface PaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  message: string;
  data: T[];
  meta: PaginationMeta;
}

export interface BaseResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface Role {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  permissions?: Permission[];
}

export interface Permission {
  id: number;
  name: string;
  slug: string;
  module: string;
  description: string | null;
  created_at: string;
}

// Extends Auth User
export interface UserDetail {
  id: number;
  name: string;
  email: string;
  status: 'active' | 'inactive' | 'suspended';
  avatar: string | null;
  created_at: string;
  roles: Role[];
  permissions?: Permission[];
}

export interface Resource {
  id: number;
  title: string;
  description: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  status_label?: string;
  status_color?: string;
  signature?: string | null;
  has_signature?: boolean;
  /** numeric when not loaded, object when eager-loaded */
  created_by: number | { id: number; name: string; email: string };
  updated_by: number | { id: number; name: string; email: string } | null;
  approved_by?: number | { id: number; name: string; email: string } | null;
  approved_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  creator?: { id: number; name: string; email: string };
  updater?: { id: number; name: string; email: string };
  approver?: { id: number; name: string; email: string } | null;
}

