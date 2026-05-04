import type { DashboardSnapshot } from "../types";

const round = (value: number) => Math.round(value * 100) / 100;

export function createDemoSnapshot(dateRange = "LAST_30_DAYS"): DashboardSnapshot {
  const accounts = [
    {
      id: "101-555-1201",
      name: "Versem Ana Hesap",
      currencyCode: "TRY",
      timeZone: "Europe/Istanbul",
      isManager: false,
      metrics: {
        impressions: 245120,
        clicks: 14322,
        conversions: 612,
        cost: round(98453.22),
        ctr: 5.84,
        averageCpc: 6.87,
        costPerConversion: 160.87
      }
    },
    {
      id: "204-120-9943",
      name: "Versem Remarketing",
      currencyCode: "TRY",
      timeZone: "Europe/Istanbul",
      isManager: false,
      metrics: {
        impressions: 119440,
        clicks: 5921,
        conversions: 284,
        cost: round(41034.88),
        ctr: 4.96,
        averageCpc: 6.93,
        costPerConversion: 144.49
      }
    }
  ];

  const campaigns = [
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      id: "9001",
      name: "Arama | Marka",
      status: "ENABLED",
      channelType: "SEARCH",
      budget: 3500,
      impressions: 82400,
      clicks: 6790,
      conversions: 328,
      ctr: 8.24,
      averageCpc: 4.2,
      cost: round(28518.3),
      costPerConversion: 86.95
    },
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      id: "9002",
      name: "Arama | Jenerik",
      status: "ENABLED",
      channelType: "SEARCH",
      budget: 4200,
      impressions: 119200,
      clicks: 5012,
      conversions: 167,
      ctr: 4.2,
      averageCpc: 7.85,
      cost: round(39344.2),
      costPerConversion: 235.59
    },
    {
      accountId: "204-120-9943",
      accountName: "Versem Remarketing",
      id: "9101",
      name: "Display | Sepet Terk",
      status: "ENABLED",
      channelType: "DISPLAY",
      budget: 1700,
      impressions: 119440,
      clicks: 5921,
      conversions: 284,
      ctr: 4.96,
      averageCpc: 6.93,
      cost: round(41034.88),
      costPerConversion: 144.49
    }
  ];

  const ads = [
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      campaignName: "Arama | Marka",
      adGroupName: "Marka Genel",
      adId: "7001",
      status: "ENABLED",
      approvalStatus: "APPROVED",
      type: "RESPONSIVE_SEARCH_AD",
      clicks: 3188,
      impressions: 38540,
      ctr: 8.27,
      cost: round(13512.1),
      conversions: 168
    },
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      campaignName: "Arama | Jenerik",
      adGroupName: "Kurumsal Çözümler",
      adId: "7002",
      status: "ENABLED",
      approvalStatus: "LIMITED",
      type: "RESPONSIVE_SEARCH_AD",
      clicks: 1522,
      impressions: 48210,
      ctr: 3.16,
      cost: round(12440.9),
      conversions: 42
    },
    {
      accountId: "204-120-9943",
      accountName: "Versem Remarketing",
      campaignName: "Display | Sepet Terk",
      adGroupName: "30 Günlük",
      adId: "8103",
      status: "ENABLED",
      approvalStatus: "APPROVED",
      type: "RESPONSIVE_DISPLAY_AD",
      clicks: 2050,
      impressions: 44110,
      ctr: 4.65,
      cost: round(13882.55),
      conversions: 101
    }
  ];

  const searchTerms = [
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      campaignName: "Arama | Jenerik",
      adGroupName: "Kurumsal Çözümler",
      searchTerm: "google ads danışmanlık fiyatları",
      clicks: 321,
      impressions: 2510,
      ctr: 12.79,
      conversions: 26,
      cost: round(2241.42)
    },
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      campaignName: "Arama | Jenerik",
      adGroupName: "Kurumsal Çözümler",
      searchTerm: "ücretsiz reklam verme",
      clicks: 184,
      impressions: 3033,
      ctr: 6.07,
      conversions: 0,
      cost: round(1818.52)
    },
    {
      accountId: "204-120-9943",
      accountName: "Versem Remarketing",
      campaignName: "Display | Sepet Terk",
      adGroupName: "30 Günlük",
      searchTerm: "yeniden pazarlama kampanyası",
      clicks: 91,
      impressions: 820,
      ctr: 11.1,
      conversions: 8,
      cost: round(382.1)
    }
  ];

  const dailyTrendRows: [string, number, number, number, number][] = [
    ["2026-04-05", 2210, 115, 864.2, 7],
    ["2026-04-10", 7340, 401, 2874.5, 19],
    ["2026-04-15", 8810, 517, 3921.8, 25],
    ["2026-04-20", 9440, 555, 4211.6, 28],
    ["2026-04-25", 10210, 640, 4880.3, 34],
    ["2026-04-30", 11125, 690, 5182.4, 38],
    ["2026-05-04", 12350, 742, 5622.9, 44]
  ];

  const dailyTrend = dailyTrendRows.map(([date, impressions, clicks, cost, conversions]) => ({
    date,
    impressions,
    clicks,
    cost: round(cost),
    conversions
  }));

  return {
    source: "demo",
    dateRange,
    generatedAt: new Date().toISOString(),
    summary: {
      impressions: 364560,
      clicks: 20243,
      conversions: 896,
      cost: round(139488.1),
      ctr: 5.55,
      averageCpc: 6.89,
      costPerConversion: 155.68
    },
    accounts,
    campaigns,
    ads,
    searchTerms,
    dailyTrend,
    warnings: [
      "Masaüstü köprüsü veya API bağlantısı hazır değilse demo veri gösterilir.",
      "Ayarlar ekranından Google Ads API bilgilerini kaydedip yeniden senkronize edebilirsin."
    ]
  };
}
