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
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  permissions?: Permission[];
}

export interface Permission {
  id: string;
  name: string;
  slug: string;
  module: string;
  description: string | null;
  created_at: string;
}

// Extends Auth User
export interface UserDetail {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive' | 'suspended';
  avatar: string | null;
  created_at: string;
  roles: Role[];
  permissions?: Permission[];
}

export interface Resource {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected';
  status_label?: string;
  status_color?: string;
  signature?: string | null;
  has_signature?: boolean;
  /** numeric when not loaded, object when eager-loaded */
  created_by: string | { id: string; name: string; email: string };
  updated_by: string | { id: string; name: string; email: string } | null;
  approved_by?: string | { id: string; name: string; email: string } | null;
  approved_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
  creator?: { id: string; name: string; email: string };
  updater?: { id: string; name: string; email: string };
  approver?: { id: string; name: string; email: string } | null;
}

