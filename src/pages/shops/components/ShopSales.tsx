
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  CreditCard,
  DollarSign,
  RefreshCw,
  ShoppingBag,
  Store,
  TrendingUp,
  Wallet,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import { useShops } from "../../../hooks/useShops";

import {
  getShopSalesAnalytics,
  type ShopSalesAnalytics,
} from "../../../services/sales";

// ==============================
// PROPS
// ==============================

interface ShopSalesProps {
  shopId?: string;
  shopName?: string;
}

// ==============================
// CONSTANTS
// ==============================

const COLORS = [
  "#16a34a",
  "#2563eb",
  "#d97706",
  "#9333ea",
  "#0891b2",
  "#e11d48",
];

type DatePreset =
  | "today"
  | "yesterday"
  | "week"
  | "month"
  | "last_month"
  | "custom";

const DATE_PRESETS: { label: string; value: DatePreset }[] = [
  { label: "Today", value: "today" },
  { label: "Yesterday", value: "yesterday" },
  { label: "This Week", value: "week" },
  { label: "This Month", value: "month" },
  { label: "Last Month", value: "last_month" },
  { label: "Custom", value: "custom" },
];

// ==============================
// HELPERS
// ==============================

const formatCurrency = (value: number) =>
  `MK ${Number(value || 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  })}`;

const formatNumber = (value: number) =>
  Number(value || 0).toLocaleString("en-US");

const toDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getDateRange = (preset: DatePreset) => {
  const today = new Date();

  const start = new Date(today);
  const end = new Date(today);

  if (preset === "yesterday") {
    start.setDate(start.getDate() - 1);
    end.setDate(end.getDate() - 1);
  }

  if (preset === "week") {
    const day = today.getDay();
    const difference = day === 0 ? 6 : day - 1;

    start.setDate(today.getDate() - difference);
  }

  if (preset === "month") {
    start.setDate(1);
  }

  if (preset === "last_month") {
    start.setDate(1);
    start.setMonth(start.getMonth() - 1);

    end.setDate(0);
  }

  return {
    start_date: toDateString(start),
    end_date: toDateString(end),
  };
};

const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-MW", {
    day: "numeric",
    month: "short",
  });
};

const formatPaymentMethod = (method: string) => {
  const labels: Record<string, string> = {
    cash: "Cash",
    mobile_money: "Mobile Money",
    bank_transfer: "Bank Transfer",
    card: "Card",
  };

  return labels[method] || method;
};

// ==============================
// COMPONENT
// ==============================

function ShopSales({
  shopId,
  shopName,
}: ShopSalesProps) {
  const { shops, loading: shopsLoading } = useShops();

  const [preset, setPreset] = useState<DatePreset>("month");

  // When a shop is supplied, automatically filter to that shop.
  const [selectedShop, setSelectedShop] = useState(shopId || "");

  const initialRange = getDateRange("month");

  const [startDate, setStartDate] = useState(initialRange.start_date);
  const [endDate, setEndDate] = useState(initialRange.end_date);

  const [analytics, setAnalytics] =
    useState<ShopSalesAnalytics | null>(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeShops = useMemo(
    () => shops.filter((shop) => shop.is_active),
    [shops]
  );

  // Keep the selected shop synchronized with the parent.
  useEffect(() => {
    setSelectedShop(shopId || "");
  }, [shopId]);

  // ==============================
  // FETCH ANALYTICS
  // ==============================

  const fetchAnalytics = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const data = await getShopSalesAnalytics({
        start_date: startDate,
        end_date: endDate,
        shop_id: selectedShop || undefined,
      });

      setAnalytics(data);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load shop sales analytics"
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [startDate, endDate, selectedShop]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // ==============================
  // DATE FILTER
  // ==============================

  const handlePresetChange = (value: DatePreset) => {
    setPreset(value);

    if (value !== "custom") {
      const range = getDateRange(value);

      setStartDate(range.start_date);
      setEndDate(range.end_date);
    }
  };

  const handleCustomDateChange = (
    type: "start" | "end",
    value: string
  ) => {
    setPreset("custom");

    if (type === "start") {
      setStartDate(value);
    } else {
      setEndDate(value);
    }
  };

  // ==============================
  // SUMMARY CARDS
  // ==============================

  const summary = analytics?.summary;

  const statistics = [
    {
      title: "Total Revenue",
      value: formatCurrency(summary?.total_revenue ?? 0),
      description: "Completed POS sales",
      icon: Wallet,
      color: "text-green-700 dark:text-green-400",
      background: "bg-green-50 dark:bg-green-900/30",
    },
    {
      title: "Transactions",
      value: formatNumber(summary?.total_transactions ?? 0),
      description: "Completed sales transactions",
      icon: ShoppingBag,
      color: "text-blue-700 dark:text-blue-400",
      background: "bg-blue-50 dark:bg-blue-900/30",
    },
    {
      title: "Average Transaction",
      value: formatCurrency(summary?.average_transaction ?? 0),
      description: "Average value per transaction",
      icon: TrendingUp,
      color: "text-purple-700 dark:text-purple-400",
      background: "bg-purple-50 dark:bg-purple-900/30",
    },
    {
      title: "Total Discounts",
      value: formatCurrency(summary?.total_discounts ?? 0),
      description: "Discounts applied to sales",
      icon: DollarSign,
      color: "text-amber-700 dark:text-amber-400",
      background: "bg-amber-50 dark:bg-amber-900/30",
    },
  ];

  const revenueTrend = analytics?.revenue_trend ?? [];
  const shopPerformance = analytics?.shop_performance ?? [];
  const paymentBreakdown = analytics?.payment_breakdown ?? [];
  const topProducts = analytics?.top_products ?? [];

  const totalPaymentRevenue = paymentBreakdown.reduce(
    (total, item) => total + Number(item.revenue || 0),
    0
  );

  const hasRevenue = revenueTrend.some(
    (item) => Number(item.revenue) > 0
  );

  // ==============================
  // LOADING STATE
  // ==============================

  if (loading && !analytics) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
        <RefreshCw className="animate-spin text-green-600" size={32} />

        <p className="text-sm text-gray-500 dark:text-gray-400">
          Loading shop sales analytics...
        </p>
      </div>
    );
  }

  // ==============================
  // ERROR STATE
  // ==============================

  if (error && !analytics) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center text-center px-4">
        <AlertCircle size={40} className="text-red-500 mb-3" />

        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
          Unable to load shop sales
        </h2>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 max-w-md">
          {error}
        </p>

        <button
          onClick={() => fetchAnalytics()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 transition"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  // ==============================
  // RENDER
  // ==============================

  return (
    <div className="space-y-6 sm:space-y-7">

      {/* HEADER */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-green-700 dark:text-green-400 mb-2">
            Sales & Revenue
          </p>

          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {shopName || "Shop Sales"}
          </h1>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Monitor POS revenue, transactions and product performance.
          </p>
        </div>

        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* FILTERS */}

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays size={18} className="text-green-600" />

          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
            Filter Sales
          </h2>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {DATE_PRESETS.map((item) => (
            <button
              key={item.value}
              onClick={() => handlePresetChange(item.value)}
              className={`rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition ${
                preset === item.value
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
              Start Date
            </label>

            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) =>
                handleCustomDateChange("start", e.target.value)
              }
              className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-800 dark:text-gray-200 outline-none focus:border-green-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
              End Date
            </label>

            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) =>
                handleCustomDateChange("end", e.target.value)
              }
              className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-800 dark:text-gray-200 outline-none focus:border-green-500"
            />
          </div>

          {!shopId && (
            <div>
              <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1.5">
                Shop
              </label>

              <select
                value={selectedShop}
                onChange={(e) => setSelectedShop(e.target.value)}
                disabled={shopsLoading}
                className="w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-800 dark:text-gray-200 outline-none focus:border-green-500"
              >
                <option value="">All Shops</option>

                {activeShops.map((shop) => (
                  <option key={shop.id} value={shop.id}>
                    {shop.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      </div>

      {/* ERROR NOTICE */}

      {error && analytics && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 dark:bg-red-900/20 dark:border-red-800 p-4">
          <AlertCircle size={18} className="text-red-600 shrink-0" />

          <p className="text-sm text-red-700 dark:text-red-400">
            {error}. Displaying the previously loaded data.
          </p>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {stat.title}
                </p>

                <div className={`${stat.background} ${stat.color} rounded-lg p-2`}>
                  <Icon size={19} />
                </div>
              </div>

              <h2 className="mt-4 text-2xl font-bold text-gray-900 dark:text-gray-100 break-words">
                {stat.value}
              </h2>

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* TODAY'S REVENUE */}

      <div className="rounded-xl border border-green-200 dark:border-green-900 bg-green-50 dark:bg-green-900/20 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-100 dark:bg-green-900/50 p-3 text-green-700 dark:text-green-400">
            <Activity size={22} />
          </div>

          <div>
            <p className="text-sm font-medium text-green-800 dark:text-green-300">
              Today's Revenue
            </p>

            <p className="text-xs text-green-700 dark:text-green-400 mt-1">
              Completed POS sales for today
            </p>
          </div>
        </div>

        <p className="text-2xl font-bold text-green-800 dark:text-green-300">
          {formatCurrency(summary?.today_revenue ?? 0)}
        </p>
      </div>

      {/* REVENUE TREND */}

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6">
        <div className="mb-6">
          <h2 className="font-semibold text-gray-900 dark:text-gray-100">
            Revenue Trend
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Daily revenue generated from completed POS transactions
          </p>
        </div>

        <div className="h-[280px] sm:h-[340px] w-full">
          {hasRevenue ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueTrend}>
                <defs>
                  <linearGradient id="salesRevenueGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#16a34a" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#9ca3af"
                  opacity={0.2}
                />

                <XAxis
                  dataKey="date"
                  tickFormatter={formatDate}
                  stroke="#9ca3af"
                  fontSize={11}
                  minTickGap={20}
                />

                <YAxis
                  stroke="#9ca3af"
                  fontSize={11}
                  tickFormatter={(value) =>
                    value >= 1000000
                      ? `${(value / 1000000).toFixed(1)}M`
                      : value >= 1000
                        ? `${(value / 1000).toFixed(0)}K`
                        : `${value}`
                  }
                  width={48}
                />

                <Tooltip
                  labelFormatter={(label) => formatDate(String(label))}
                  formatter={(value, name) => [
                    name === "Revenue"
                      ? formatCurrency(Number(value ?? 0))
                      : formatNumber(Number(value ?? 0)),
                    name,
                  ]}
                  contentStyle={{
                    backgroundColor: "var(--tooltip-bg, #ffffff)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "10px",
                    color: "#111827",
                  }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue"
                  stroke="#16a34a"
                  strokeWidth={2.5}
                  fill="url(#salesRevenueGradient)"
                  activeDot={{ r: 5 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <TrendingUp size={32} className="text-gray-300 dark:text-gray-600 mb-3" />

              <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
                No revenue data available
              </p>

              <p className="text-xs text-gray-400 mt-1">
                Completed POS sales will appear here.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* PAYMENT AND SHOP PERFORMANCE */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">

        {/* PAYMENT BREAKDOWN */}

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <CreditCard size={20} className="text-blue-600 dark:text-blue-400" />

            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Payment Breakdown
            </h2>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Revenue by payment method
          </p>

          {paymentBreakdown.length > 0 ? (
            <>
              <div className="h-[230px] mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentBreakdown}
                      dataKey="revenue"
                      nameKey="payment_method"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={88}
                      paddingAngle={4}
                    >
                      {paymentBreakdown.map((item, index) => (
                        <Cell
                          key={item.payment_method}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>

                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      labelFormatter={(label) =>
                        formatPaymentMethod(String(label))
                      }
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-4 mt-2">
                {paymentBreakdown.map((item, index) => {
                  const percentage =
                    totalPaymentRevenue > 0
                      ? (Number(item.revenue) / totalPaymentRevenue) * 100
                      : 0;

                  return (
                    <div key={item.payment_method}>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />

                          <span className="text-sm text-gray-700 dark:text-gray-300">
                            {formatPaymentMethod(item.payment_method)}
                          </span>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {formatCurrency(Number(item.revenue))}
                          </p>

                          <p className="text-xs text-gray-400">
                            {percentage.toFixed(1)}%
                          </p>
                        </div>
                      </div>

                      <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${percentage}%`,
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                      </div>

                      <p className="text-xs text-gray-400 mt-1">
                        {formatNumber(item.transactions)} transactions
                      </p>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-sm text-gray-400">
              No payment data available.
            </div>
          )}
        </div>

        {/* SHOP PERFORMANCE */}

        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <Store size={20} className="text-green-600 dark:text-green-400" />

            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Shop Performance
            </h2>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Revenue comparison across shops
          </p>

          {shopPerformance.length > 0 ? (
            <>
              <div className="h-[260px] mt-5">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={shopPerformance}
                    layout="vertical"
                    margin={{ left: 10, right: 15 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#9ca3af"
                      opacity={0.2}
                    />

                    <XAxis
                      type="number"
                      stroke="#9ca3af"
                      fontSize={11}
                      tickFormatter={(value) =>
                        value >= 1000000
                          ? `${(value / 1000000).toFixed(1)}M`
                          : value >= 1000
                            ? `${(value / 1000).toFixed(0)}K`
                            : `${value}`
                      }
                    />

                    <YAxis
                      type="category"
                      dataKey="shop_name"
                      stroke="#9ca3af"
                      fontSize={11}
                      width={95}
                    />

                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{
                        backgroundColor: "var(--tooltip-bg, #ffffff)",
                        border: "1px solid #e5e7eb",
                        borderRadius: "10px",
                        color: "#111827",
                      }}
                    />

                    <Bar
                      dataKey="total_revenue"
                      name="Revenue"
                      fill="#16a34a"
                      radius={[0, 5, 5, 0]}
                      barSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 space-y-3">
                {shopPerformance.map((shop) => (
                  <div
                    key={shop.shop_id}
                    className="flex items-center justify-between gap-3 border-b border-gray-100 dark:border-gray-800 pb-3 last:border-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">
                        {shop.shop_name}
                      </p>

                      <p className="text-xs text-gray-400">
                        {formatNumber(shop.total_transactions)} transactions
                      </p>
                    </div>

                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100 shrink-0">
                      {formatCurrency(Number(shop.total_revenue))}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-sm text-gray-400">
              No shop performance data available.
            </div>
          )}
        </div>
      </div>

      {/* TOP PRODUCTS */}

      <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-green-600 dark:text-green-400" />

            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Top-Selling Products
            </h2>
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Best-performing products based on POS revenue
          </p>
        </div>

        {topProducts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 dark:bg-gray-800/70">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Product
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    Quantity Sold
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    Transactions
                  </th>

                  <th className="px-5 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 text-right whitespace-nowrap">
                    Revenue
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {topProducts.map((product, index) => (
                  <tr
                    key={product.product_id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3 min-w-[170px]">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-sm font-bold">
                          {index + 1}
                        </div>

                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                            {product.product_name}
                          </p>

                          <p className="text-xs text-gray-400 mt-1">
                            {product.product_code}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        {formatNumber(Number(product.base_quantity_sold))}
                      </p>

                      <p className="text-xs text-gray-400">
                        Base {product.unit_of_measure || "units"}
                      </p>
                    </td>

                    <td className="px-5 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-700 dark:text-gray-300">
                        {formatNumber(Number(product.transaction_count))}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right whitespace-nowrap">
                      <span className="text-sm font-semibold text-green-700 dark:text-green-400">
                        {formatCurrency(Number(product.total_revenue))}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-sm text-gray-400">
            No product sales recorded for this period.
          </div>
        )}
      </div>

      {/* FOOTER NOTICE */}

      <p className="text-xs text-gray-400 dark:text-gray-500 text-center">
        Analytics include completed POS sales only. Daily shop reports and expenses are excluded.
      </p>
    </div>
  );
}

export default ShopSales;
