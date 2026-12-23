
import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import {
  ShoppingCart,
  Receipt,
  Package,
  Users,
  TrendingUp,
  ArrowUpRight,
  Plus,
  Store,
  RefreshCw,
  AlertCircle,
  ShieldAlert,
  LogOut,
} from "lucide-react";

import {
  getShopAssistantDashboard,
  type ShopAssistantDashboard as DashboardData,
} from "../../services/shopAssistantDashboard";

import NoShopAssigned from "../../components/NoShopAssigned";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-MW", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const paymentMethodLabel = (method: string) => {
  const labels: Record<string, string> = {
    cash: "Cash",
    mobile_money: "Mobile Money",
    bank_transfer: "Bank Transfer",
    card: "Card",
  };

  return labels[method] || method;
};

type DashboardErrorType =
  | "SHOP_NOT_ASSIGNED"
  | "SHOP_INACTIVE"
  | "UNAUTHENTICATED"
  | "UNAUTHORIZED"
  | "NETWORK_ERROR"
  | "SERVER_ERROR"
  | "UNKNOWN";

interface DashboardError {
  type: DashboardErrorType;
  message: string;
}

const getDashboardError = (err: unknown): DashboardError => {
  if (axios.isAxiosError(err)) {
    const status = err.response?.status;
    const code = err.response?.data?.code;
    const message = err.response?.data?.message;

    if (code === "SHOP_NOT_ASSIGNED") {
      return {
        type: "SHOP_NOT_ASSIGNED",
        message:
          message ||
          "No shop has been assigned to your account. Please contact your Farm Owner or administrator.",
      };
    }

    if (code === "SHOP_INACTIVE") {
      return {
        type: "SHOP_INACTIVE",
        message:
          message ||
          "Your assigned shop is currently inactive. Please contact your Farm Owner or administrator.",
      };
    }

    if (status === 401 || code === "UNAUTHENTICATED") {
      return {
        type: "UNAUTHENTICATED",
        message:
          "Your session has expired. Please log in again to continue.",
      };
    }

    if (status === 403) {
      return {
        type: "UNAUTHORIZED",
        message:
          message ||
          "You are not authorized to access this dashboard.",
      };
    }

    if (!err.response) {
      return {
        type: "NETWORK_ERROR",
        message:
          "We couldn't connect to the server. Please check your internet connection and try again.",
      };
    }

    if (status && status >= 500) {
      return {
        type: "SERVER_ERROR",
        message:
          message ||
          "Our server is temporarily unavailable. Please try again shortly.",
      };
    }

    return {
      type: "UNKNOWN",
      message:
        message ||
        "Something went wrong while loading your dashboard.",
    };
  }

  return {
    type: "UNKNOWN",
    message:
      err instanceof Error
        ? err.message
        : "Something went wrong while loading your dashboard.",
  };
};

function ShopAssistantDashboard() {
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<DashboardError | null>(null);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getShopAssistantDashboard();

      setDashboard(data);
    } catch (err: unknown) {
      setDashboard(null);
      setError(getDashboardError(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const goTo = (path: string) => {
    window.location.href = path;
  };

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    window.location.href = "/login";
  };

  const stats = [
    {
      title: "Today's Sales",
      value: formatCurrency(dashboard?.summary.today_revenue ?? 0),
      icon: TrendingUp,
      description: `${dashboard?.summary.today_transactions ?? 0} transactions today`,
    },
    {
      title: "Available Products",
      value: String(dashboard?.summary.available_products ?? 0),
      icon: Package,
      description: "Products currently in your shop",
    },
  ];

  // LOADING STATE
  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center px-4">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-green-600"
            size={32}
          />

          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            Loading your shop dashboard...
          </p>
        </div>
      </div>
    );
  }

  // NO SHOP ASSIGNED
  if (error?.type === "SHOP_NOT_ASSIGNED") {
    return (
      <NoShopAssigned
        onRetry={loadDashboard}
        onLogout={handleLogout}
      />
    );
  }

  // INACTIVE SHOP
  if (error?.type === "SHOP_INACTIVE") {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-2xl items-center justify-center px-4 py-10">
        <div className="w-full rounded-2xl border border-amber-200 bg-white p-6 text-center shadow-sm dark:border-amber-900/50 dark:bg-gray-900 sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-900/20">
            <ShieldAlert
              size={32}
              className="text-amber-600 dark:text-amber-400"
            />
          </div>

          <h1 className="mt-5 text-xl font-bold text-gray-900 dark:text-gray-100 sm:text-2xl">
            Shop Currently Inactive
          </h1>

          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-gray-600 dark:text-gray-400">
            Your account is assigned to a shop, but that shop is
            currently inactive. Please contact your Farm Owner or
            administrator for assistance.
          </p>

          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={loadDashboard}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
            >
              <RefreshCw size={16} />
              Check Again
            </button>

            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
            >
              <LogOut size={16} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // OTHER ERRORS
  if (error) {
    const isSessionError = error.type === "UNAUTHENTICATED";

    return (
      <div className="mx-auto flex min-h-[350px] max-w-xl items-center justify-center px-4 py-10">
        <div className="w-full rounded-xl border border-red-200 bg-white p-6 text-center dark:border-red-900/50 dark:bg-gray-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20">
            <AlertCircle className="text-red-500" size={28} />
          </div>

          <h2 className="mt-4 font-semibold text-gray-900 dark:text-gray-100">
            {isSessionError
              ? "Session Expired"
              : error.type === "UNAUTHORIZED"
                ? "Access Restricted"
                : "Unable to Load Dashboard"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
            {error.message}
          </p>

          <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
            {isSessionError ? (
              <button
                onClick={handleLogout}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
              >
                <LogOut size={16} />
                Sign In Again
              </button>
            ) : (
              <button
                onClick={loadDashboard}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700"
              >
                <RefreshCw size={16} />
                Try Again
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!dashboard) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Shop Assistant Dashboard
          </h1>

          <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
            <Store size={16} className="text-green-600" />

            <span className="font-medium text-gray-700 dark:text-gray-300">
              {dashboard.shop.name}
            </span>
          </div>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Here's an overview of your shop activities.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadDashboard}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            onClick={() => goTo("/sales/new")}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
          >
            <Plus size={18} />
            New Sale
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-green-50 p-2.5 dark:bg-green-900/20">
                  <Icon
                    className="text-green-600 dark:text-green-400"
                    size={21}
                  />
                </div>

                <ArrowUpRight
                  className="text-gray-400 dark:text-gray-500"
                  size={18}
                />
              </div>

              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                {stat.title}
              </p>

              <h2 className="mt-1 break-words text-2xl font-bold text-gray-900 dark:text-gray-100">
                {stat.value}
              </h2>

              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Sales */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 xl:col-span-2">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                Recent Sales
              </h2>

              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Latest transactions from your shop
              </p>
            </div>

            <Receipt className="text-gray-400" size={20} />
          </div>

          {dashboard.recent_sales.length === 0 ? (
            <div className="py-12 text-center">
              <ShoppingCart
                className="mx-auto text-gray-300 dark:text-gray-700"
                size={36}
              />

              <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                No sales recorded yet.
              </p>

              <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                Your recent transactions will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {dashboard.recent_sales.map((sale) => (
                <div
                  key={sale.id}
                  className="flex flex-col gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/20">
                      <Receipt
                        size={18}
                        className="text-green-600 dark:text-green-400"
                      />
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-gray-900 dark:text-gray-100">
                        Transaction #{sale.id.slice(0, 8).toUpperCase()}
                      </p>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {sale.seller
                          ? `${sale.seller.first_name} ${sale.seller.last_name}`
                          : "Shop Assistant"}
                      </p>

                      <p className="mt-1 text-xs text-gray-400 dark:text-gray-500">
                        {formatDate(sale.sale_date)}
                      </p>
                    </div>
                  </div>

                  <div className="sm:text-right">
                    <p className="font-semibold text-gray-900 dark:text-gray-100">
                      {formatCurrency(Number(sale.total_amount))}
                    </p>

                    <span className="mt-1 inline-block rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                      {paymentMethodLabel(sale.payment_method)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="mb-4 font-semibold text-gray-900 dark:text-gray-100">
            Quick Actions
          </h2>

          <div className="space-y-3">
            <button
              onClick={() => goTo("/sales/new")}
              className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-3 text-left transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800"
            >
              <ShoppingCart className="text-green-600" size={20} />

              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  Create New Sale
                </p>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Record a customer purchase
                </p>
              </div>
            </button>

            <button
              onClick={() => goTo("/shop-stock")}
              className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-3 text-left transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800"
            >
              <Package className="text-blue-600" size={20} />

              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  View Shop Stock
                </p>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Check available products
                </p>
              </div>
            </button>

            <button
              onClick={() => goTo("/customers")}
              className="flex w-full items-center gap-3 rounded-lg border border-gray-200 p-3 text-left transition hover:bg-gray-50 dark:border-gray-800 dark:hover:bg-gray-800"
            >
              <Users className="text-purple-600" size={20} />

              <div>
                <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  View Customers
                </p>

                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Manage customer records
                </p>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Shop Stock */}
      <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              Available Shop Stock
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Products currently available in your shop
            </p>
          </div>

          <button
            onClick={() => goTo("/shop-stock")}
            className="inline-flex items-center gap-1 text-sm font-medium text-green-600 hover:text-green-700"
          >
            View all stock
            <ArrowUpRight size={16} />
          </button>
        </div>

        {dashboard.stock.length === 0 ? (
          <div className="py-8 text-center">
            <Package
              className="mx-auto text-gray-300 dark:text-gray-700"
              size={32}
            />

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              No available stock in your shop.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dashboard.stock.slice(0, 6).map((item) => (
              <div
                key={item.product_id}
                className="flex items-center justify-between gap-3 rounded-lg border border-gray-100 p-3 dark:border-gray-800"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-900/20">
                    <Package className="text-blue-600" size={18} />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-gray-900 dark:text-gray-100">
                      {item.product_name}
                    </p>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {item.unit_of_measure}
                    </p>
                  </div>
                </div>

                <p className="shrink-0 text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {Number(item.current_stock).toLocaleString("en-MW")}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ShopAssistantDashboard;
