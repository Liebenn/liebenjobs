export type Lang = 'es' | 'en';
export type BillingMode = 'project' | 'monthly';
export type ServiceId = 'landing' | 'n8n' | 'scraping' | 'seo' | 'bot';
export type TierKey = 'base' | 'pro';
export type MonthlyPlanId = 'maintenance' | 'execution';
export type PaymentRailKey = 'escrow' | 'request' | 'bitwage';

export interface ScopeState {
  mode: BillingMode;
  selectedServices: Record<ServiceId, { enabled: boolean; tier: TierKey }>;
  monthlyPlan: MonthlyPlanId;
  paymentRail: PaymentRailKey;
  projectGoal: string;
}

export interface ServiceCatalogEntry {
  id: ServiceId;
  basePrice: number;
  proPrice: number;
  baseDays: number;
  proDays: number;
}

export interface MonthlyPlanEntry {
  id: MonthlyPlanId;
  price: number;
}

export interface ScopeEstimate {
  activeIds: ServiceId[];
  count: number;
  totalUsd: number;
  estimatedDays: number;
  isMonthly: boolean;
}
