export interface AuditLog {
  id: number;
  user_id: number;
  action: string;
  entity_type: string;
  entity_id: number | null;
  description: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user?: { id: number; name: string };
}
