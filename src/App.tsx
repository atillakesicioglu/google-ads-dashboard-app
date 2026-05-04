import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowDownToLine,
  BadgeDollarSign,
  BarChart3,
  Bot,
  CircleDollarSign,
  FolderInput,
  LayoutDashboard,
  MousePointerClick,
  RefreshCw,
  Search,
  Settings2,
  Sparkles,
  Target,
  WalletCards
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { DataTable, type ColumnDefinition } from "./components/DataTable";
import { MetricCard } from "./components/MetricCard";
import { SectionCard } from "./components/SectionCard";
import { createDemoSnapshot } from "./lib/demoSnapshot";
import { formatCurrency, formatDateTime, formatNumber, formatPercent } from "./lib/format";
import type {
  AdSnapshot,
  CampaignSnapshot,
  DashboardSnapshot,
  DateRange,
  DesktopSettings,
  SearchTermSnapshot,
  ViewKey
} from "./types";

const DATE_RANGE_OPTIONS: { value: DateRange; label: string }[] = [
  { value: "TODAY", label: "Bugün" },
  { value: "YESTERDAY", label: "Dün" },
  { value: "LAST_7_DAYS", label: "Son 7 gün" },
  { value: "LAST_14_DAYS", label: "Son 14 gün" },
  { value: "LAST_30_DAYS", label: "Son 30 gün" },
  { value: "THIS_MONTH", label: "Bu ay" }
];

const BLANK_SETTINGS: DesktopSettings = {
  developerToken: "",
  clientId: "",
  clientSecret: "",
  refreshToken: "",
  loginCustomerId: "",
  defaultCustomerId: ""
};

const VIEW_TITLES: Record<ViewKey, string> = {
  dashboard: "Dashboard",
  accounts: "Reklam Hesapları",
  campaigns: "Kampanyalar",
  ads: "Reklamlar",
  "search-terms": "Arama Terimleri",
  settings: "Ayarlar"
};

const NAV_ITEMS: { key: ViewKey; icon: typeof LayoutDashboard }[] = [
  { key: "dashboard", icon: LayoutDashboard },
  { key: "accounts", icon: WalletCards },
  { key: "campaigns", icon: BarChart3 },
  { key: "ads", icon: Target },
  { key: "search-terms", icon: Search },
  { key: "settings", icon: Settings2 }
];

function statusClass(value: string) {
  const normalized = value.toUpperCase();
  if (["ENABLED", "APPROVED", "ELIGIBLE"].includes(normalized)) {
    return "pill pill--good";
  }
  if (["LIMITED", "PENDING", "UNKNOWN"].includes(normalized)) {
    return "pill pill--warn";
  }
  return "pill pill--bad";
}

function App() {
  const [settings, setSettings] = useState<DesktopSettings>(BLANK_SETTINGS);
  const [draftSettings, setDraftSettings] = useState<DesktopSettings>(BLANK_SETTINGS);
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [dateRange, setDateRange] = useState<DateRange>("LAST_30_DAYS");
  const [activeView, setActiveView] = useState<ViewKey>("dashboard");
  const [selectedAccountId, setSelectedAccountId] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [toast, setToast] = useState<string>("");

  useEffect(() => {
    async function bootstrap() {
      if (!window.googleAdsDesktop) {
        setSnapshot(createDemoSnapshot("LAST_30_DAYS"));
        setToast("Masaüstü köprüsü yüklenemedi. Demo veri ile açıldı.");
        setLoading(false);
        return;
      }

      const [savedSettings, cachedSnapshot] = await Promise.all([
        window.googleAdsDesktop.getSettings(),
        window.googleAdsDesktop.getCachedSnapshot()
      ]);

      setSettings(savedSettings);
      setDraftSettings(savedSettings);
      setSnapshot(cachedSnapshot);
      setLoading(false);
    }

    bootstrap().catch((error) => {
      setSnapshot(createDemoSnapshot("LAST_30_DAYS"));
      setToast(error instanceof Error ? error.message : "Uygulama açılırken hata oluştu.");
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeout = window.setTimeout(() => setToast(""), 4200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const filtered = useMemo(() => {
    if (!snapshot) {
      return {
        campaigns: [],
        ads: [],
        searchTerms: []
      };
    }

    const accountFilter = selectedAccountId === "all" ? null : selectedAccountId;
    return {
      campaigns: snapshot.campaigns.filter((row) => !accountFilter || row.accountId === accountFilter),
      ads: snapshot.ads.filter((row) => !accountFilter || row.accountId === accountFilter),
      searchTerms: snapshot.searchTerms.filter(
        (row) => !accountFilter || row.accountId === accountFilter
      )
    };
  }, [selectedAccountId, snapshot]);

  const topWasteTerms = useMemo(
    () =>
      [...filtered.searchTerms]
        .filter((row) => row.conversions === 0)
        .sort((left, right) => right.cost - left.cost)
        .slice(0, 8),
    [filtered.searchTerms]
  );

  async function handleSync() {
    if (!window.googleAdsDesktop) {
      setSnapshot(createDemoSnapshot(dateRange));
      setToast("Masaüstü bağlantısı kurulamadı. Demo veri gösteriliyor.");
      return;
    }

    setSyncing(true);
    try {
      const response = await window.googleAdsDesktop.syncDashboard({
        dateRange,
        settings
      });

      setSnapshot(response.snapshot);
      setSelectedAccountId("all");
      setToast(
        response.ok
          ? "Google Ads verileri güncellendi."
          : response.error ?? "Canlı veri alınamadı, kayıtlı snapshot gösteriliyor."
      );
    } catch (error) {
      setSnapshot(createDemoSnapshot(dateRange));
      setToast(error instanceof Error ? error.message : "Senkronizasyon sırasında hata oluştu.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleSaveSettings(event: FormEvent) {
    event.preventDefault();
    if (!window.googleAdsDesktop) {
      setSettings(draftSettings);
      setToast("Masaüstü köprüsü yok. Ayarlar sadece geçici olarak tutuldu.");
      return;
    }

    setSavingSettings(true);
    try {
      const saved = await window.googleAdsDesktop.saveSettings(draftSettings);
      setSettings(saved);
      setToast("API ayarları kaydedildi.");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Ayarlar kaydedilemedi.");
    } finally {
      setSavingSettings(false);
    }
  }

  async function handleImportSnapshot() {
    if (!window.googleAdsDesktop) {
      setSnapshot(createDemoSnapshot(dateRange));
      setToast("Masaüstü köprüsü yok. Demo veri yüklendi.");
      return;
    }

    try {
      const imported = await window.googleAdsDesktop.importSnapshot();
      if (imported) {
        setSnapshot(imported);
        setToast("JSON snapshot içe aktarıldı.");
      }
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Snapshot içe aktarılamadı.");
    }
  }

  async function handleExportSnapshot() {
    if (!snapshot || !window.googleAdsDesktop) {
      return;
    }

    try {
      const exported = await window.googleAdsDesktop.exportSnapshot(snapshot);
      setToast(exported ? "Snapshot dışarı aktarıldı." : "Dışa aktarma iptal edildi.");
    } catch (error) {
      setToast(error instanceof Error ? error.message : "Snapshot dışa aktarılamadı.");
    }
  }

  const campaignColumns: ColumnDefinition<CampaignSnapshot>[] = [
    {
      key: "campaign",
      header: "Kampanya",
      render: (row) => (
        <div>
          <strong>{row.name}</strong>
          <span className="table-sub">{row.accountName}</span>
        </div>
      )
    },
    {
      key: "status",
      header: "Durum",
      render: (row) => <span className={statusClass(row.status)}>{row.status}</span>
    },
    {
      key: "channel",
      header: "Kanal",
      render: (row) => row.channelType
    },
    {
      key: "budget",
      header: "Bütçe",
      className: "align-right",
      render: (row) => formatCurrency(row.budget)
    },
    {
      key: "cost",
      header: "Maliyet",
      className: "align-right",
      render: (row) => formatCurrency(row.cost)
    },
    {
      key: "clicks",
      header: "Tıklama",
      className: "align-right",
      render: (row) => formatNumber(row.clicks)
    },
    {
      key: "conv",
      header: "Dönüşüm",
      className: "align-right",
      render: (row) => formatNumber(row.conversions)
    },
    {
      key: "cpa",
      header: "Maliyet / Dön.",
      className: "align-right",
      render: (row) => formatCurrency(row.costPerConversion)
    }
  ];

  const adColumns: ColumnDefinition<AdSnapshot>[] = [
    {
      key: "ad",
      header: "Reklam",
      render: (row) => (
        <div>
          <strong>#{row.adId}</strong>
          <span className="table-sub">
            {row.campaignName} / {row.adGroupName}
          </span>
        </div>
      )
    },
    {
      key: "type",
      header: "Tip",
      render: (row) => row.type
    },
    {
      key: "approval",
      header: "Onay",
      render: (row) => <span className={statusClass(row.approvalStatus)}>{row.approvalStatus}</span>
    },
    {
      key: "ctr",
      header: "CTR",
      className: "align-right",
      render: (row) => formatPercent(row.ctr)
    },
    {
      key: "cost",
      header: "Maliyet",
      className: "align-right",
      render: (row) => formatCurrency(row.cost)
    },
    {
      key: "conv",
      header: "Dönüşüm",
      className: "align-right",
      render: (row) => formatNumber(row.conversions)
    }
  ];

  const searchTermColumns: ColumnDefinition<SearchTermSnapshot>[] = [
    {
      key: "term",
      header: "Arama Terimi",
      render: (row) => (
        <div>
          <strong>{row.searchTerm}</strong>
          <span className="table-sub">
            {row.campaignName} / {row.adGroupName}
          </span>
        </div>
      )
    },
    {
      key: "clicks",
      header: "Tıklama",
      className: "align-right",
      render: (row) => formatNumber(row.clicks)
    },
    {
      key: "ctr",
      header: "CTR",
      className: "align-right",
      render: (row) => formatPercent(row.ctr)
    },
    {
      key: "cost",
      header: "Maliyet",
      className: "align-right",
      render: (row) => formatCurrency(row.cost)
    },
    {
      key: "conv",
      header: "Dönüşüm",
      className: "align-right",
      render: (row) => formatNumber(row.conversions)
    }
  ];

  if (loading || !snapshot) {
    return (
      <div className="app-shell loading-shell">
        <div className="loader-card">
          <Sparkles size={22} />
          <strong>Dashboard hazırlanıyor</strong>
          <p>Kaydedilmiş ayarlar ve en son snapshot yükleniyor.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand__badge">
            <Bot size={22} />
          </div>
          <div>
            <h1>Google Ads Control Room</h1>
            <p>Hesapların, kampanyaların ve reklamların tek ekranda.</p>
          </div>
        </div>

        <nav className="nav-list">
          {NAV_ITEMS.map(({ key, icon: Icon }) => (
            <button
              key={key}
              className={`nav-item ${activeView === key ? "nav-item--active" : ""}`}
              onClick={() => setActiveView(key)}
            >
              <Icon size={18} />
              <span>{VIEW_TITLES[key]}</span>
            </button>
          ))}
        </nav>

        <section className="sidebar-card">
          <span className="eyebrow">Hesap filtresi</span>
          <select
            value={selectedAccountId}
            onChange={(event) => setSelectedAccountId(event.target.value)}
          >
            <option value="all">Tüm hesaplar</option>
            {snapshot.accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </select>
          <span className="helper-text">
            Şu an {snapshot.accounts.length} hesap, {snapshot.campaigns.length} kampanya izleniyor.
          </span>
        </section>

        <section className="sidebar-card">
          <span className="eyebrow">Veri kaynağı</span>
          <strong>{snapshot.source === "google-ads-api" ? "Canlı API" : "Demo / Snapshot"}</strong>
          <p>Son güncelleme: {formatDateTime(snapshot.generatedAt)}</p>
          <div className="sidebar-actions">
            <button className="ghost-button" onClick={handleImportSnapshot}>
              <FolderInput size={16} />
              JSON içe aktar
            </button>
            <button className="ghost-button" onClick={handleExportSnapshot}>
              <ArrowDownToLine size={16} />
              Snapshot dışa aktar
            </button>
          </div>
        </section>
      </aside>

      <main className="content">
        <header className="topbar">
          <div>
            <span className="eyebrow">Masaüstü uygulaması</span>
            <h2>{VIEW_TITLES[activeView]}</h2>
            <p>
              Google Ads API bilgilerini kaydet, canlı veri çek veya JSON snapshot ile müşteri
              hesaplarını ofline incele.
            </p>
          </div>
          <div className="toolbar">
            <select value={dateRange} onChange={(event) => setDateRange(event.target.value as DateRange)}>
              {DATE_RANGE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button className="primary-button" onClick={handleSync} disabled={syncing}>
              <RefreshCw size={16} className={syncing ? "spin" : ""} />
              {syncing ? "Senkronize ediliyor" : "Canlı senkronizasyon"}
            </button>
          </div>
        </header>

        {snapshot.warnings.length > 0 ? (
          <div className="warning-banner">
            <AlertTriangle size={18} />
            <div>
              {snapshot.warnings.map((warning) => (
                <p key={warning}>{warning}</p>
              ))}
            </div>
          </div>
        ) : null}

        {activeView === "dashboard" ? (
          <>
            <section className="hero-grid">
              <div className="hero-panel">
                <span className="eyebrow">Operasyon özeti</span>
                <h3>Tek ekranda kapsamlı reklam görünürlüğü</h3>
                <p>
                  Hesap bazlı maliyet, kampanya performansı, reklam onay durumu ve arama terimi
                  kaçağını aynı masaüstü arayüzde izleyebilirsin.
                </p>
                <div className="hero-tags">
                  <span>Multi-account</span>
                  <span>Canlı API</span>
                  <span>JSON snapshot</span>
                  <span>Yerel ayar saklama</span>
                </div>
              </div>
              <div className="hero-panel hero-panel--contrast">
                <span className="eyebrow">Kritik görünüm</span>
                <ul className="bullet-free">
                  <li>{snapshot.accounts.filter((account) => account.metrics.cost > 0).length} aktif hesap</li>
                  <li>
                    {filtered.ads.filter((ad) => ad.approvalStatus !== "APPROVED").length} reklam dikkat
                    istiyor
                  </li>
                  <li>{topWasteTerms.length} masraf yapan ama dönüşmeyen arama terimi</li>
                  <li>{formatDateTime(snapshot.generatedAt)} itibarıyla veri hazır</li>
                </ul>
              </div>
            </section>

            <section className="metric-grid">
              <MetricCard
                label="Toplam Harcama"
                value={formatCurrency(snapshot.summary.cost)}
                hint={`${snapshot.dateRange} aralığındaki medya maliyeti`}
                accent="red"
                icon={<CircleDollarSign size={20} />}
              />
              <MetricCard
                label="Tıklama"
                value={formatNumber(snapshot.summary.clicks)}
                hint={`Ort. TBM ${formatCurrency(snapshot.summary.averageCpc)}`}
                accent="blue"
                icon={<MousePointerClick size={20} />}
              />
              <MetricCard
                label="CTR"
                value={formatPercent(snapshot.summary.ctr)}
                hint={`${formatNumber(snapshot.summary.impressions)} gösterim`}
                accent="orange"
                icon={<BadgeDollarSign size={20} />}
              />
              <MetricCard
                label="Dönüşüm"
                value={formatNumber(snapshot.summary.conversions)}
                hint={`Maliyet / dönüşüm ${formatCurrency(snapshot.summary.costPerConversion)}`}
                accent="teal"
                icon={<Target size={20} />}
              />
            </section>

            <section className="content-grid">
              <SectionCard
                title="Günlük trend"
                description="Gösterim, tıklama, maliyet ve dönüşüm seyrini üstten izle."
              >
                <div className="chart-box">
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart data={snapshot.dailyTrend}>
                      <defs>
                        <linearGradient id="costFill" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="5%" stopColor="#ff7a59" stopOpacity={0.45} />
                          <stop offset="95%" stopColor="#ff7a59" stopOpacity={0.04} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,0.07)" vertical={false} />
                      <XAxis dataKey="date" tick={{ fill: "#b8c0d9", fontSize: 12 }} />
                      <YAxis tick={{ fill: "#b8c0d9", fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          background: "#11182a",
                          border: "1px solid rgba(255,255,255,0.08)",
                          borderRadius: 14
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="cost"
                        stroke="#ff7a59"
                        fill="url(#costFill)"
                        strokeWidth={3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </SectionCard>

              <SectionCard
                title="Hızlı risk paneli"
                description="Harcaması yüksek ama dönüşmeyen arama terimlerini öne çıkarır."
              >
                <div className="insight-list">
                  {topWasteTerms.length === 0 ? (
                    <div className="empty-state">Masraf yapan boşa arama terimi bulunmuyor.</div>
                  ) : (
                    topWasteTerms.map((term) => (
                      <article className="insight-row" key={`${term.accountId}-${term.searchTerm}`}>
                        <div>
                          <strong>{term.searchTerm}</strong>
                          <span>{term.campaignName}</span>
                        </div>
                        <div className="insight-metrics">
                          <span>{formatCurrency(term.cost)}</span>
                          <small>{formatNumber(term.clicks)} tıklama, 0 dönüşüm</small>
                        </div>
                      </article>
                    ))
                  )}
                </div>
              </SectionCard>
            </section>

            <section className="content-grid">
              <SectionCard
                title="En maliyetli kampanyalar"
                description="Bütçeyi en çok kullanan kampanyaları hızlıca karşılaştır."
              >
                <DataTable
                  columns={campaignColumns}
                  rows={[...filtered.campaigns].sort((left, right) => right.cost - left.cost).slice(0, 8)}
                  emptyLabel="Kampanya verisi henüz gelmedi."
                />
              </SectionCard>

              <SectionCard
                title="Reklam onay takibi"
                description="Onay bekleyen veya kısıtlı yayınlanan reklamları ayıkla."
              >
                <DataTable
                  columns={adColumns}
                  rows={[...filtered.ads].sort((left, right) => right.cost - left.cost).slice(0, 8)}
                  emptyLabel="Reklam verisi henüz gelmedi."
                />
              </SectionCard>
            </section>
          </>
        ) : null}

        {activeView === "accounts" ? (
          <section className="panel-stack">
            <SectionCard
              title="Hesap portföyü"
              description="Müşteri veya alt hesap bazında bütçe, tıklama ve dönüşüm özetleri."
            >
              <div className="account-grid">
                {snapshot.accounts.map((account) => (
                  <article key={account.id} className="account-card">
                    <div className="account-card__top">
                      <div>
                        <strong>{account.name}</strong>
                        <span>{account.id}</span>
                      </div>
                      <span className={`pill ${account.isManager ? "pill--warn" : "pill--good"}`}>
                        {account.isManager ? "Manager" : "Client"}
                      </span>
                    </div>
                    <div className="account-metric-row">
                      <span>Harcama</span>
                      <strong>{formatCurrency(account.metrics.cost, account.currencyCode)}</strong>
                    </div>
                    <div className="account-metric-row">
                      <span>Tıklama</span>
                      <strong>{formatNumber(account.metrics.clicks)}</strong>
                    </div>
                    <div className="account-metric-row">
                      <span>Dönüşüm</span>
                      <strong>{formatNumber(account.metrics.conversions)}</strong>
                    </div>
                    <div className="account-metric-row">
                      <span>CTR</span>
                      <strong>{formatPercent(account.metrics.ctr)}</strong>
                    </div>
                    <div className="account-foot">
                      <span>{account.currencyCode}</span>
                      <span>{account.timeZone}</span>
                    </div>
                  </article>
                ))}
              </div>
            </SectionCard>
          </section>
        ) : null}

        {activeView === "campaigns" ? (
          <section className="panel-stack">
            <SectionCard
              title="Kampanya görünümü"
              description="Durum, kanal tipi, bütçe ve dönüşüm maliyeti ile tüm kampanyalar."
            >
              <DataTable columns={campaignColumns} rows={filtered.campaigns} emptyLabel="Kampanya bulunamadı." />
            </SectionCard>
          </section>
        ) : null}

        {activeView === "ads" ? (
          <section className="panel-stack">
            <SectionCard
              title="Reklam görünümü"
              description="Reklam tipi, onay durumu ve performans metrikleri."
            >
              <DataTable columns={adColumns} rows={filtered.ads} emptyLabel="Reklam bulunamadı." />
            </SectionCard>
          </section>
        ) : null}

        {activeView === "search-terms" ? (
          <section className="panel-stack">
            <SectionCard
              title="Arama terimi görünümü"
              description="Harcama yapan sorguları ayıkla, negatif anahtar kelime fırsatlarını bul."
            >
              <DataTable
                columns={searchTermColumns}
                rows={filtered.searchTerms}
                emptyLabel="Arama terimi bulunamadı."
              />
            </SectionCard>
          </section>
        ) : null}

        {activeView === "settings" ? (
          <section className="content-grid">
            <SectionCard
              title="Google Ads API ayarları"
              description="Kimlik bilgileri uygulamanın yerel veri klasörüne JSON olarak kaydedilir."
            >
              <form className="settings-form" onSubmit={handleSaveSettings}>
                {[
                  ["developerToken", "Developer Token", "Google Ads developer token"],
                  ["clientId", "Client ID", "Google Cloud OAuth client id"],
                  ["clientSecret", "Client Secret", "Google Cloud OAuth client secret"],
                  ["refreshToken", "Refresh Token", "OAuth refresh token"],
                  ["loginCustomerId", "Login Customer ID", "İsteğe bağlı MCC hesabı"],
                  ["defaultCustomerId", "Varsayılan Customer ID", "Tek hesap zorlamak istersen"]
                ].map(([key, label, placeholder]) => (
                  <label key={key}>
                    <span>{label}</span>
                    <input
                      type={key.toLowerCase().includes("secret") || key === "refreshToken" ? "password" : "text"}
                      placeholder={placeholder}
                      value={draftSettings[key as keyof DesktopSettings]}
                      onChange={(event) =>
                        setDraftSettings((current) => ({
                          ...current,
                          [key]: event.target.value
                        }))
                      }
                    />
                  </label>
                ))}
                <div className="settings-actions">
                  <button className="primary-button" type="submit" disabled={savingSettings}>
                    {savingSettings ? "Kaydediliyor" : "Ayarları kaydet"}
                  </button>
                  <button className="ghost-button" type="button" onClick={handleSync} disabled={syncing}>
                    <RefreshCw size={16} className={syncing ? "spin" : ""} />
                    Bağlantıyı dene
                  </button>
                </div>
              </form>
            </SectionCard>

            <SectionCard
              title="Kurulum notları"
              description="Uygulama şu an canlı API + snapshot hibrit şekilde çalışır."
            >
              <div className="notes-list">
                <article>
                  <Sparkles size={18} />
                  <div>
                    <strong>İlk açılışta demo veri</strong>
                    <p>
                      API alanları boşsa uygulama örnek verilerle açılır. Böylece arayüzü hemen
                      görüp gezebilirsin.
                    </p>
                  </div>
                </article>
                <article>
                  <RefreshCw size={18} />
                  <div>
                    <strong>Canlı senkronizasyon</strong>
                    <p>
                      Ayarları kaydettikten sonra üst menüdeki canlı senkronizasyon tuşu
                      erişilebilir hesapları tarar ve snapshot üretir.
                    </p>
                  </div>
                </article>
                <article>
                  <ArrowDownToLine size={18} />
                  <div>
                    <strong>JSON dışa aktarma</strong>
                    <p>
                      İstersen müşteriye göndermek veya yedeklemek için güncel görünümü tek JSON
                      dosyasına aktarabilirsin.
                    </p>
                  </div>
                </article>
              </div>
            </SectionCard>
          </section>
        ) : null}
      </main>

      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}

export default App;
