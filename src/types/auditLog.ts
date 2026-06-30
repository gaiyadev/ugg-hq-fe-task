export interface AuditLog {
  id: string;
  user_id: number;
  action: string;
  entity_type: string;
  entity_id: number | null;
  description: string;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  user?: { id: string; name: string };
}
