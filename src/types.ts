export type DateRange =
  | "TODAY"
  | "YESTERDAY"
  | "LAST_7_DAYS"
  | "LAST_14_DAYS"
  | "LAST_30_DAYS"
  | "THIS_MONTH";

export interface MetricsSummary {
  impressions: number;
  clicks: number;
  conversions: number;
  cost: number;
  ctr: number;
  averageCpc: number;
  costPerConversion: number;
}

export interface AccountSnapshot {
  id: string;
  name: string;
  currencyCode: string;
  timeZone: string;
  isManager: boolean;
  metrics: MetricsSummary;
}

export interface CampaignSnapshot {
  accountId: string;
  accountName: string;
  id: string;
  name: string;
  status: string;
  channelType: string;
  budget: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  averageCpc: number;
  cost: number;
  costPerConversion: number;
}

export interface AdSnapshot {
  accountId: string;
  accountName: string;
  campaignName: string;
  adGroupName: string;
  adId: string;
  status: string;
  approvalStatus: string;
  type: string;
  clicks: number;
  impressions: number;
  ctr: number;
  cost: number;
  conversions: number;
}

export interface SearchTermSnapshot {
  accountId: string;
  accountName: string;
  campaignName: string;
  adGroupName: string;
  searchTerm: string;
  clicks: number;
  impressions: number;
  ctr: number;
  cost: number;
  conversions: number;
}

export interface TrendPoint {
  date: string;
  impressions: number;
  clicks: number;
  cost: number;
  conversions: number;
}

export interface DashboardSnapshot {
  source: "demo" | "google-ads-api" | string;
  dateRange: string;
  generatedAt: string;
  summary: MetricsSummary;
  accounts: AccountSnapshot[];
  campaigns: CampaignSnapshot[];
  ads: AdSnapshot[];
  searchTerms: SearchTermSnapshot[];
  dailyTrend: TrendPoint[];
  warnings: string[];
}

export interface DesktopSettings {
  developerToken: string;
  clientId: string;
  clientSecret: string;
  refreshToken: string;
  loginCustomerId: string;
  defaultCustomerId: string;
}

export type ViewKey = "dashboard" | "accounts" | "campaigns" | "ads" | "search-terms" | "settings";
