export type ServiceId = 'vercel' | 'github';

export type StatusCategory = 'ready' | 'building' | 'failed' | 'unknown';

export type NormalizedStatus = {
  label: string;
  category: StatusCategory;
};

export type NormalizedItem = {
  id: string;
  scopeId: string;
  scopeName: string;
  state: string;
  createdAt: number;
  description: string;
  subtitle: string;
  dashboardUrl: string | null;
};

export type ServiceFailure =
  | 'authentication'
  | 'permission'
  | 'rate-limit'
  | 'network'
  | 'response'
  | 'server'
  | 'cancelled';

export interface ServiceScope {
  connectionId: string;
  service: ServiceId;
  accountScope: string | null;
  resourceId: string | null;
  resourceName: string;
  filter: string | null;
  branch: string | null;
}
