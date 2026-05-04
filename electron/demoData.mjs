const spend = (value) => Math.round(value * 100) / 100;

export function createDemoSnapshot(dateRange = "LAST_30_DAYS") {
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
        cost: spend(98453.22)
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
        cost: spend(41034.88)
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
      budget: spend(3500),
      impressions: 82400,
      clicks: 6790,
      conversions: 328,
      ctr: 8.24,
      averageCpc: spend(4.2),
      cost: spend(28518.3),
      costPerConversion: spend(86.95)
    },
    {
      accountId: "101-555-1201",
      accountName: "Versem Ana Hesap",
      id: "9002",
      name: "Arama | Jenerik",
      status: "ENABLED",
      channelType: "SEARCH",
      budget: spend(4200),
      impressions: 119200,
      clicks: 5012,
      conversions: 167,
      ctr: 4.2,
      averageCpc: spend(7.85),
      cost: spend(39344.2),
      costPerConversion: spend(235.59)
    },
    {
      accountId: "204-120-9943",
      accountName: "Versem Remarketing",
      id: "9101",
      name: "Display | Sepet Terk",
      status: "ENABLED",
      channelType: "DISPLAY",
      budget: spend(1700),
      impressions: 119440,
      clicks: 5921,
      conversions: 284,
      ctr: 4.96,
      averageCpc: spend(6.93),
      cost: spend(41034.88),
      costPerConversion: spend(144.49)
    }
  ];

  const ads = [
    {
      accountId: "101-555-1201",
      campaignName: "Arama | Marka",
      adGroupName: "Marka Genel",
      adId: "7001",
      status: "ENABLED",
      approvalStatus: "APPROVED",
      type: "RESPONSIVE_SEARCH_AD",
      clicks: 3188,
      impressions: 38540,
      ctr: 8.27,
      cost: spend(13512.1),
      conversions: 168
    },
    {
      accountId: "101-555-1201",
      campaignName: "Arama | Jenerik",
      adGroupName: "Kurumsal Çözümler",
      adId: "7002",
      status: "ENABLED",
      approvalStatus: "LIMITED",
      type: "RESPONSIVE_SEARCH_AD",
      clicks: 1522,
      impressions: 48210,
      ctr: 3.16,
      cost: spend(12440.9),
      conversions: 42
    },
    {
      accountId: "204-120-9943",
      campaignName: "Display | Sepet Terk",
      adGroupName: "30 Günlük",
      adId: "8103",
      status: "ENABLED",
      approvalStatus: "APPROVED",
      type: "RESPONSIVE_DISPLAY_AD",
      clicks: 2050,
      impressions: 44110,
      ctr: 4.65,
      cost: spend(13882.55),
      conversions: 101
    }
  ];

  const searchTerms = [
    {
      accountId: "101-555-1201",
      campaignName: "Arama | Jenerik",
      adGroupName: "Kurumsal Çözümler",
      searchTerm: "google ads danışmanlık fiyatları",
      clicks: 321,
      impressions: 2510,
      ctr: 12.79,
      conversions: 26,
      cost: spend(2241.42)
    },
    {
      accountId: "101-555-1201",
      campaignName: "Arama | Jenerik",
      adGroupName: "Kurumsal Çözümler",
      searchTerm: "ücretsiz reklam verme",
      clicks: 184,
      impressions: 3033,
      ctr: 6.07,
      conversions: 0,
      cost: spend(1818.52)
    },
    {
      accountId: "204-120-9943",
      campaignName: "Display | Sepet Terk",
      adGroupName: "30 Günlük",
      searchTerm: "yeniden pazarlama kampanyası",
      clicks: 91,
      impressions: 820,
      ctr: 11.1,
      conversions: 8,
      cost: spend(382.1)
    }
  ];

  const dailyTrend = [
    ["2026-04-05", 2210, 115, 864.2, 7],
    ["2026-04-10", 7340, 401, 2874.5, 19],
    ["2026-04-15", 8810, 517, 3921.8, 25],
    ["2026-04-20", 9440, 555, 4211.6, 28],
    ["2026-04-25", 10210, 640, 4880.3, 34],
    ["2026-04-30", 11125, 690, 5182.4, 38],
    ["2026-05-04", 12350, 742, 5622.9, 44]
  ].map(([date, impressions, clicks, cost, conversions]) => ({
    date,
    impressions,
    clicks,
    cost: spend(cost),
    conversions
  }));

  const summary = {
    impressions: accounts.reduce((sum, account) => sum + account.metrics.impressions, 0),
    clicks: accounts.reduce((sum, account) => sum + account.metrics.clicks, 0),
    conversions: accounts.reduce((sum, account) => sum + account.metrics.conversions, 0),
    cost: spend(accounts.reduce((sum, account) => sum + account.metrics.cost, 0))
  };

  return {
    source: "demo",
    dateRange,
    generatedAt: new Date().toISOString(),
    summary: {
      ...summary,
      ctr: Number(((summary.clicks / summary.impressions) * 100).toFixed(2)),
      averageCpc: Number((summary.cost / summary.clicks).toFixed(2)),
      costPerConversion: Number((summary.cost / summary.conversions).toFixed(2))
    },
    accounts,
    campaigns,
    ads,
    searchTerms,
    dailyTrend,
    warnings: [
      "API bilgileri girilmediği için demo veri gösteriliyor.",
      "Ayarlar ekranından Google Ads kimlik bilgilerini ekleyip Canlı Senkronizasyon başlatabilirsin."
    ]
  };
}
