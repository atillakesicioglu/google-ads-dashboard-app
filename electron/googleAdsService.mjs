import { GoogleAdsApi } from "google-ads-api";

const DEFAULT_DATE_RANGE = "LAST_30_DAYS";

function normalizeId(value = "") {
  return String(value).replace(/[^0-9]/g, "");
}

function formatAccountId(value = "") {
  const normalized = normalizeId(value);
  if (normalized.length !== 10) {
    return value;
  }

  return `${normalized.slice(0, 3)}-${normalized.slice(3, 6)}-${normalized.slice(6)}`;
}

function getValue(row, field) {
  if (!row) {
    return undefined;
  }

  if (field in row) {
    return row[field];
  }

  return field.split(".").reduce((current, key) => current?.[key], row);
}

function toNumber(value) {
  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string" && value.trim() !== "") {
    return Number(value);
  }

  return 0;
}

function microsToCurrency(value) {
  return Number((toNumber(value) / 1_000_000).toFixed(2));
}

function percent(value) {
  return Number(toNumber(value).toFixed(2));
}

function summarize(metrics) {
  const ctr = metrics.impressions > 0 ? (metrics.clicks / metrics.impressions) * 100 : 0;
  const averageCpc = metrics.clicks > 0 ? metrics.cost / metrics.clicks : 0;
  const costPerConversion = metrics.conversions > 0 ? metrics.cost / metrics.conversions : 0;

  return {
    ...metrics,
    ctr: percent(ctr),
    averageCpc: percent(averageCpc),
    costPerConversion: percent(costPerConversion)
  };
}

async function safeQuery(customer, query) {
  try {
    return await customer.query(query);
  } catch {
    return [];
  }
}

async function fetchCustomerMeta(customer) {
  const rows = await safeQuery(
    customer,
    `
      SELECT
        customer.id,
        customer.descriptive_name,
        customer.currency_code,
        customer.time_zone,
        customer.manager
      FROM customer
      LIMIT 1
    `
  );

  const [row] = rows;
  return {
    id: formatAccountId(getValue(row, "customer.id") ?? customer.credentials.customer_id),
    name: getValue(row, "customer.descriptive_name") ?? "Ads Hesabı",
    currencyCode: getValue(row, "customer.currency_code") ?? "TRY",
    timeZone: getValue(row, "customer.time_zone") ?? "Europe/Istanbul",
    isManager: Boolean(getValue(row, "customer.manager"))
  };
}

function buildCustomer(client, settings, customerId) {
  return client.Customer({
    customer_id: normalizeId(customerId),
    refresh_token: settings.refreshToken,
    login_customer_id: normalizeId(settings.loginCustomerId) || undefined
  });
}

function mapCampaignRows(rows, meta) {
  return rows.map((row) => ({
    accountId: meta.id,
    accountName: meta.name,
    id: String(getValue(row, "campaign.id") ?? ""),
    name: getValue(row, "campaign.name") ?? "Adsız Kampanya",
    status: getValue(row, "campaign.status") ?? "UNKNOWN",
    channelType: getValue(row, "campaign.advertising_channel_type") ?? "UNKNOWN",
    budget: microsToCurrency(getValue(row, "campaign_budget.amount_micros")),
    impressions: toNumber(getValue(row, "metrics.impressions")),
    clicks: toNumber(getValue(row, "metrics.clicks")),
    conversions: toNumber(getValue(row, "metrics.conversions")),
    ctr: percent(getValue(row, "metrics.ctr")),
    averageCpc: microsToCurrency(getValue(row, "metrics.average_cpc")),
    cost: microsToCurrency(getValue(row, "metrics.cost_micros")),
    costPerConversion: microsToCurrency(getValue(row, "metrics.cost_per_conversion"))
  }));
}

function mapAdsRows(rows, meta) {
  return rows.map((row) => ({
    accountId: meta.id,
    accountName: meta.name,
    campaignName: getValue(row, "campaign.name") ?? "",
    adGroupName: getValue(row, "ad_group.name") ?? "",
    adId: String(getValue(row, "ad_group_ad.ad.id") ?? ""),
    status: getValue(row, "ad_group_ad.status") ?? "UNKNOWN",
    approvalStatus: getValue(row, "ad_group_ad.policy_summary.approval_status") ?? "UNKNOWN",
    type: getValue(row, "ad_group_ad.ad.type") ?? "UNKNOWN",
    clicks: toNumber(getValue(row, "metrics.clicks")),
    impressions: toNumber(getValue(row, "metrics.impressions")),
    ctr: percent(getValue(row, "metrics.ctr")),
    cost: microsToCurrency(getValue(row, "metrics.cost_micros")),
    conversions: toNumber(getValue(row, "metrics.conversions"))
  }));
}

function mapSearchTermRows(rows, meta) {
  return rows.map((row) => ({
    accountId: meta.id,
    accountName: meta.name,
    campaignName: getValue(row, "campaign.name") ?? "",
    adGroupName: getValue(row, "ad_group.name") ?? "",
    searchTerm: getValue(row, "search_term_view.search_term") ?? "",
    clicks: toNumber(getValue(row, "metrics.clicks")),
    impressions: toNumber(getValue(row, "metrics.impressions")),
    ctr: percent(getValue(row, "metrics.ctr")),
    cost: microsToCurrency(getValue(row, "metrics.cost_micros")),
    conversions: toNumber(getValue(row, "metrics.conversions"))
  }));
}

function mapTrendRows(rows) {
  return rows.map((row) => ({
    date: getValue(row, "segments.date"),
    impressions: toNumber(getValue(row, "metrics.impressions")),
    clicks: toNumber(getValue(row, "metrics.clicks")),
    cost: microsToCurrency(getValue(row, "metrics.cost_micros")),
    conversions: toNumber(getValue(row, "metrics.conversions"))
  }));
}

function summarizeCampaigns(campaigns) {
  return summarize(
    campaigns.reduce(
      (accumulator, campaign) => {
        accumulator.impressions += campaign.impressions;
        accumulator.clicks += campaign.clicks;
        accumulator.conversions += campaign.conversions;
        accumulator.cost += campaign.cost;
        return accumulator;
      },
      { impressions: 0, clicks: 0, conversions: 0, cost: 0 }
    )
  );
}

export async function syncGoogleAds(settings, dateRange = DEFAULT_DATE_RANGE) {
  const requiredFields = ["developerToken", "clientId", "clientSecret", "refreshToken"];
  const missing = requiredFields.filter((field) => !settings[field]?.trim());

  if (missing.length > 0) {
    throw new Error("Eksik API bilgileri var. Lütfen Ayarlar ekranını doldur.");
  }

  const client = new GoogleAdsApi({
    client_id: settings.clientId,
    client_secret: settings.clientSecret,
    developer_token: settings.developerToken
  });

  const initialCustomerIds = settings.defaultCustomerId
    ? [normalizeId(settings.defaultCustomerId)]
    : (await client.listAccessibleCustomers(settings.refreshToken)).map((resourceName) =>
        resourceName.split("/").pop()
      );

  const customerIds = [...new Set(initialCustomerIds.filter(Boolean))];

  if (customerIds.length === 0) {
    throw new Error("Bu refresh token ile erişilebilir müşteri hesabı bulunamadı.");
  }

  const allAccounts = [];
  const allCampaigns = [];
  const allAds = [];
  const allSearchTerms = [];
  const allTrendRows = [];
  const warnings = [];

  for (const customerId of customerIds) {
    const customer = buildCustomer(client, settings, customerId);
    const meta = await fetchCustomerMeta(customer);

    const [campaignRows, adRows, searchTermRows, trendRows] = await Promise.all([
      safeQuery(
        customer,
        `
          SELECT
            campaign.id,
            campaign.name,
            campaign.status,
            campaign.advertising_channel_type,
            campaign_budget.amount_micros,
            metrics.impressions,
            metrics.clicks,
            metrics.ctr,
            metrics.average_cpc,
            metrics.cost_micros,
            metrics.conversions,
            metrics.cost_per_conversion
          FROM campaign
          WHERE segments.date DURING ${dateRange}
          ORDER BY metrics.cost_micros DESC
          LIMIT 100
        `
      ),
      safeQuery(
        customer,
        `
          SELECT
            campaign.name,
            ad_group.name,
            ad_group_ad.ad.id,
            ad_group_ad.status,
            ad_group_ad.ad.type,
            ad_group_ad.policy_summary.approval_status,
            metrics.impressions,
            metrics.clicks,
            metrics.ctr,
            metrics.cost_micros,
            metrics.conversions
          FROM ad_group_ad
          WHERE segments.date DURING ${dateRange}
          ORDER BY metrics.impressions DESC
          LIMIT 100
        `
      ),
      safeQuery(
        customer,
        `
          SELECT
            campaign.name,
            ad_group.name,
            search_term_view.search_term,
            metrics.impressions,
            metrics.clicks,
            metrics.ctr,
            metrics.cost_micros,
            metrics.conversions
          FROM search_term_view
          WHERE segments.date DURING ${dateRange}
          ORDER BY metrics.cost_micros DESC
          LIMIT 100
        `
      ),
      safeQuery(
        customer,
        `
          SELECT
            segments.date,
            metrics.impressions,
            metrics.clicks,
            metrics.cost_micros,
            metrics.conversions
          FROM campaign
          WHERE segments.date DURING ${dateRange}
          ORDER BY segments.date ASC
        `
      )
    ]);

    const campaigns = mapCampaignRows(campaignRows, meta);
    const metrics = summarizeCampaigns(campaigns);

    allAccounts.push({
      ...meta,
      metrics
    });
    allCampaigns.push(...campaigns);
    allAds.push(...mapAdsRows(adRows, meta));
    allSearchTerms.push(...mapSearchTermRows(searchTermRows, meta));
    allTrendRows.push(...mapTrendRows(trendRows));

    if (campaignRows.length === 0) {
      warnings.push(`${meta.name} hesabı için kampanya verisi dönmedi.`);
    }
  }

  const dailyTrendMap = new Map();
  for (const row of allTrendRows) {
    const current = dailyTrendMap.get(row.date) ?? {
      date: row.date,
      impressions: 0,
      clicks: 0,
      cost: 0,
      conversions: 0
    };

    current.impressions += row.impressions;
    current.clicks += row.clicks;
    current.cost += row.cost;
    current.conversions += row.conversions;
    dailyTrendMap.set(row.date, current);
  }

  return {
    source: "google-ads-api",
    dateRange,
    generatedAt: new Date().toISOString(),
    summary: summarizeCampaigns(allCampaigns),
    accounts: allAccounts,
    campaigns: allCampaigns,
    ads: allAds,
    searchTerms: allSearchTerms,
    dailyTrend: [...dailyTrendMap.values()].sort((left, right) => left.date.localeCompare(right.date)),
    warnings
  };
}
