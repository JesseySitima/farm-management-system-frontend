
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Store,
  FileText,
  TrendingUp,
  Wallet,
  Search,
  RefreshCw,
  CalendarDays,
  Eye,
  MapPin,
  ChevronRight,
  AlertCircle,
  CheckCircle2,
  Filter,
  X,
} from "lucide-react";

import { getShops, type Shop } from "../../services/shops";
import {
  getShopDailyReports,
  type ShopDailyReport,
} from "../../services/shopDailyReports";

import ViewDailyShopReportModal from "../sales-person/components/ViewDailyShopReportModal";

type TabType = "shops" | "reports";

const formatCurrency = (amount: number | null | undefined) => {
  return new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));
};

const formatDate = (date: string) => {
  if (!date) return "—";

  return new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString(
    "en-GB",
    {
      day: "numeric",
      month: "short",
      year: "numeric",
    },
  );
};

const formatDateTime = (date: string | null) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Summary card
const SummaryCard = ({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
          {title}
        </p>

        <p className="mt-1.5 break-words text-xl font-bold text-gray-900 dark:text-white">
          {value}
        </p>

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          {description}
        </p>
      </div>

      <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
        <Icon size={19} />
      </div>
    </div>
  </div>
);

// Report status
const StatusBadge = () => (
  <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1 text-[11px] font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
    <CheckCircle2 size={12} />
    Submitted
  </span>
);

// Empty state
const EmptyState = ({
  title,
  description,
}: {
  title: string;
  description: string;
}) => (
  <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
    <div className="mb-3 rounded-xl bg-gray-100 p-3 text-gray-400 dark:bg-gray-800">
      <FileText size={25} />
    </div>

    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
      {title}
    </h3>

    <p className="mt-1 max-w-sm text-xs text-gray-500 dark:text-gray-400">
      {description}
    </p>
  </div>
);

// Shop card
const ShopCard = ({
  shop,
  report,
  reportCount,
  onViewReports,
}: {
  shop: Shop;
  report?: ShopDailyReport;
  reportCount: number;
  onViewReports: (shopId: string) => void;
}) => (
  <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm transition hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
    <div className="flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-start gap-2.5">
        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
          <Store size={19} />
        </div>

        <div className="min-w-0">
          <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
            {shop.name}
          </h3>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {shop.shop_code || "No shop code"}
          </p>
        </div>
      </div>

      {report ? (
        <StatusBadge />
      ) : (
        <span className="whitespace-nowrap rounded-full bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-500 dark:bg-gray-800 dark:text-gray-400">
          No reports
        </span>
      )}
    </div>

    {shop.location && (
      <div className="mt-3 flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
        <MapPin size={14} />
        <span className="truncate">{shop.location}</span>
      </div>
    )}

    <div className="mt-4 grid grid-cols-2 gap-3">
      <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/70">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Latest sales
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-gray-900 dark:text-white">
          {report ? formatCurrency(report.total_sales) : "—"}
        </p>
      </div>

      <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/70">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Submitted reports
        </p>

        <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
          {reportCount}
        </p>
      </div>
    </div>

    <div className="mt-4 flex items-center justify-between gap-3 border-t border-gray-100 pt-3 dark:border-gray-800">
      <div className="min-w-0">
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Latest report
        </p>

        <p className="mt-1 text-xs font-medium text-gray-700 dark:text-gray-300">
          {report ? formatDate(report.report_date) : "Not submitted"}
        </p>
      </div>

      <button
        type="button"
        onClick={() => onViewReports(shop.id)}
        className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
      >
        View reports
        <ChevronRight size={14} />
      </button>
    </div>
  </div>
);

const ShopDailyReportsPage = () => {
  const [shops, setShops] = useState<Shop[]>([]);
  const [reports, setReports] = useState<ShopDailyReport[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState<TabType>("shops");
  const [search, setSearch] = useState("");
  const [selectedShop, setSelectedShop] = useState("");
  const [selectedDate, setSelectedDate] = useState("");

  const [selectedReport, setSelectedReport] =
    useState<ShopDailyReport | null>(null);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [shopsData, reportsData] = await Promise.all([
        getShops(),
        getShopDailyReports(),
      ]);

      setShops(shopsData || []);
      setReports(reportsData || []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load shop reports.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Sort reports newest first
  const sortedReports = useMemo(() => {
    return [...reports].sort((a, b) => {
      const dateComparison = b.report_date.localeCompare(a.report_date);

      if (dateComparison !== 0) return dateComparison;

      return (b.submitted_at || "").localeCompare(a.submitted_at || "");
    });
  }, [reports]);

  // Latest report for each shop
  const latestReportByShop = useMemo(() => {
    const map = new Map<string, ShopDailyReport>();

    sortedReports.forEach((report) => {
      if (!map.has(report.shop_id)) {
        map.set(report.shop_id, report);
      }
    });

    return map;
  }, [sortedReports]);

  // Report count per shop
  const reportCountByShop = useMemo(() => {
    const map = new Map<string, number>();

    reports.forEach((report) => {
      map.set(report.shop_id, (map.get(report.shop_id) || 0) + 1);
    });

    return map;
  }, [reports]);

  // Shop filtering
  const filteredShops = useMemo(() => {
    const term = search.toLowerCase().trim();

    return shops.filter((shop) => {
      const matchesSearch =
        !term ||
        shop.name.toLowerCase().includes(term) ||
        (shop.location || "").toLowerCase().includes(term) ||
        (shop.shop_code || "").toLowerCase().includes(term);

      return matchesSearch;
    });
  }, [shops, search]);

  // Report filtering
  const filteredReports = useMemo(() => {
    const term = search.toLowerCase().trim();

    return sortedReports.filter((report) => {
      const shop = shops.find((item) => item.id === report.shop_id);

      const matchesShop =
        !selectedShop || report.shop_id === selectedShop;

      const matchesDate =
        !selectedDate || report.report_date.slice(0, 10) === selectedDate;

      const matchesSearch =
        !term ||
        (shop?.name || report.shop?.name || "").toLowerCase().includes(term) ||
        (shop?.shop_code || "").toLowerCase().includes(term) ||
        report.report_date.includes(term);

      return matchesShop && matchesDate && matchesSearch;
    });
  }, [sortedReports, shops, selectedShop, selectedDate, search]);

  // Today's statistics using Malawi local date
  const today = new Date().toLocaleDateString("en-CA", {
    timeZone: "Africa/Blantyre",
  });

  const todaysReports = reports.filter(
    (report) => report.report_date.slice(0, 10) === today,
  );

  const todaysSales = todaysReports.reduce(
    (sum, report) => sum + Number(report.total_sales || 0),
    0,
  );

  const totalExpenses = todaysReports.reduce(
    (sum, report) => sum + Number(report.total_expenses || 0),
    0,
  );

  const handleViewShopReports = (shopId: string) => {
    setSelectedShop(shopId);
    setActiveTab("reports");
    setSearch("");
    setSelectedDate("");
  };

  const clearFilters = () => {
    setSearch("");
    setSelectedShop("");
    setSelectedDate("");
  };

  const handleOpenReport = (report: ShopDailyReport) => {
    setSelectedReport(report);
  };

  const selectedShopName = shops.find(
    (shop) => shop.id === selectedShop,
  )?.name;

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="animate-spin text-blue-600" size={25} />

          <p className="text-xs text-gray-500 dark:text-gray-400">
            Loading shop reports...
          </p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900/50 dark:bg-red-950/20">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 text-red-600" size={19} />

          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-800 dark:text-red-300">
              Unable to load shop reports
            </h3>

            <p className="mt-1 text-xs text-red-700 dark:text-red-400">
              {error}
            </p>

            <button
              onClick={loadData}
              className="mt-3 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400">
              <FileText size={19} />
            </div>

            <h1 className="text-xl font-semibold text-gray-900 dark:text-white">
              Daily Shop Reports
            </h1>
          </div>

          <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
            Monitor shop performance and review submitted daily reports.
          </p>
        </div>

        <button
          onClick={loadData}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw size={14} />
          Refresh
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total shops"
          value={shops.length}
          description="All registered shops"
          icon={Store}
        />

        <SummaryCard
          title="Today's reports"
          value={todaysReports.length}
          description="Submitted today"
          icon={FileText}
        />

        <SummaryCard
          title="Today's sales"
          value={formatCurrency(todaysSales)}
          description="Across submitted reports"
          icon={TrendingUp}
        />

        <SummaryCard
          title="Today's expenses"
          value={formatCurrency(totalExpenses)}
          description="Recorded shop expenses"
          icon={Wallet}
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto border-b border-gray-200 dark:border-gray-800">
        <button
          onClick={() => setActiveTab("shops")}
          className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
            activeTab === "shops"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Store size={15} />
            Shop Overview

            <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] dark:bg-gray-800">
              {shops.length}
            </span>
          </span>
        </button>

        <button
          onClick={() => setActiveTab("reports")}
          className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-xs font-semibold transition ${
            activeTab === "reports"
              ? "border-blue-600 text-blue-600 dark:text-blue-400"
              : "border-transparent text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <FileText size={15} />
            All Reports

            <span className="rounded-full bg-gray-100 px-1.5 py-0.5 text-[10px] dark:bg-gray-800">
              {reports.length}
            </span>
          </span>
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-3 shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-gray-700 dark:text-gray-200">
          <Filter size={14} />
          Search and filters
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
          <div className="relative xl:col-span-2">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={
                activeTab === "shops"
                  ? "Search shops..."
                  : "Search shop or report date..."
              }
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
            />
          </div>

          {activeTab === "reports" && (
            <>
              <select
                value={selectedShop}
                onChange={(event) => setSelectedShop(event.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs text-gray-700 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
              >
                <option value="">All shops</option>

                {shops.map((shop) => (
                  <option key={shop.id} value={shop.id}>
                    {shop.name}
                  </option>
                ))}
              </select>

              <div className="relative">
                <CalendarDays
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-700 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-950 dark:text-white"
                />
              </div>
            </>
          )}
        </div>

        {(search || selectedShop || selectedDate) && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {selectedShopName && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Showing reports for:{" "}
                <span className="font-semibold text-gray-800 dark:text-gray-200">
                  {selectedShopName}
                </span>
              </p>
            )}

            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700 dark:text-red-400"
            >
              <X size={13} />
              Clear filters
            </button>
          </div>
        )}
      </div>

      {/* Shop overview */}
      {activeTab === "shops" && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                All Shops
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Latest submitted performance for each shop.
              </p>
            </div>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {filteredShops.length} shops
            </span>
          </div>

          {filteredShops.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <EmptyState
                title="No shops found"
                description="There are no shops matching your search."
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
              {filteredShops.map((shop) => (
                <ShopCard
                  key={shop.id}
                  shop={shop}
                  report={latestReportByShop.get(shop.id)}
                  reportCount={reportCountByShop.get(shop.id) || 0}
                  onViewReports={handleViewShopReports}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Report history */}
      {activeTab === "reports" && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-gray-900 dark:text-white">
                Submitted Reports
              </h2>

              <p className="text-xs text-gray-500 dark:text-gray-400">
                Review daily shop reports and their financial summaries.
              </p>
            </div>

            <span className="text-xs text-gray-500 dark:text-gray-400">
              {filteredReports.length} reports
            </span>
          </div>

          {filteredReports.length === 0 ? (
            <div className="rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
              <EmptyState
                title="No reports found"
                description="No submitted reports match the selected filters."
              />
            </div>
          ) : (
            <>
              {/* Mobile report cards */}
              <div className="grid grid-cols-1 gap-3 lg:hidden">
                {filteredReports.map((report) => {
                  const shop = shops.find(
                    (item) => item.id === report.shop_id,
                  );

                  return (
                    <div
                      key={report.id}
                      className="rounded-xl border border-gray-200 bg-white p-3.5 shadow-sm dark:border-gray-800 dark:bg-gray-900"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                            {shop?.name || report.shop?.name || "Shop"}
                          </h3>

                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {formatDate(report.report_date)}
                          </p>
                        </div>

                        <StatusBadge />
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Total sales
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(report.total_sales)}
                          </p>
                        </div>

                        <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800">
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Expenses
                          </p>

                          <p className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                            {formatCurrency(report.total_expenses)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-gray-100 pt-3 dark:border-gray-800">
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">
                          Submitted {formatDateTime(report.submitted_at)}
                        </p>

                        <button
                          onClick={() => handleOpenReport(report)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <Eye size={13} />
                          View
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop report table */}
              <div className="hidden overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900 lg:block">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-[11px] uppercase tracking-wide text-gray-500 dark:bg-gray-800/70 dark:text-gray-400">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Shop</th>
                        <th className="px-4 py-3 font-semibold">Report date</th>
                        <th className="px-4 py-3 font-semibold">Total sales</th>
                        <th className="px-4 py-3 font-semibold">Expenses</th>
                        <th className="px-4 py-3 font-semibold">Submitted</th>
                        <th className="px-4 py-3 text-right font-semibold">
                          Action
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {filteredReports.map((report) => {
                        const shop = shops.find(
                          (item) => item.id === report.shop_id,
                        );

                        return (
                          <tr
                            key={report.id}
                            className="transition hover:bg-gray-50/70 dark:hover:bg-gray-800/40"
                          >
                            <td className="px-4 py-3">
                              <p className="font-semibold text-gray-900 dark:text-white">
                                {shop?.name || report.shop?.name || "Shop"}
                              </p>

                              <p className="mt-0.5 text-[11px] text-gray-500 dark:text-gray-400">
                                {shop?.shop_code || ""}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-700 dark:text-gray-300">
                              {formatDate(report.report_date)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 font-semibold text-gray-900 dark:text-white">
                              {formatCurrency(report.total_sales)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-700 dark:text-gray-300">
                              {formatCurrency(report.total_expenses)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-3 text-gray-500 dark:text-gray-400">
                              {formatDateTime(report.submitted_at)}
                            </td>

                            <td className="px-4 py-3 text-right">
                              <button
                                onClick={() => handleOpenReport(report)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
                              >
                                <Eye size={13} />
                                View report
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </section>
      )}

      {/* Existing report details modal */}
      {selectedReport && (
        <ViewDailyShopReportModal
          report={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
};

export default ShopDailyReportsPage;
