
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Receipt,
  RefreshCw,
  Eye,
  CalendarDays,
  TrendingUp,
  ShoppingBag,
  Banknote,
  Loader2,
} from "lucide-react";
import { useSales } from "../../hooks/useSales";
import { useSalesPersonStock } from "../../hooks/useSalesPersonStock";
import NoShopAssigned from "../../components/NoShopAssigned";

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function SalesHistory() {
  const {
    sales,
    loading,
    error,
    fetchSales,
  } = useSales();

  const {
    shop,
    loading: shopLoading,
    errorCode,
    fetchStockData,
  } = useSalesPersonStock();

  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);

  // Fetch sales only after confirming that the user has an assigned shop.
  useEffect(() => {
    if (!shop || shopLoading) return;

    fetchSales().catch(() => undefined);
  }, [shop?.id, shopLoading, fetchSales]);

  const handleLogout = () => {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("user");
    window.location.href = "/login";
  };

  const handleRefresh = async () => {
    await Promise.all([
      fetchStockData(),
      fetchSales(),
    ]);
  };

  const shopSales = useMemo(
    () => sales.filter((sale) => sale.shop_id === shop?.id),
    [sales, shop?.id],
  );

  const filteredSales = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();

    return shopSales.filter((sale) => {
      const saleCode = String(sale.sale_code ?? "").toLowerCase();

      const matchesSaleCode = saleCode.includes(searchTerm);

      const matchesProduct = (sale.items ?? []).some((item) =>
        String(item.product?.name ?? "")
          .toLowerCase()
          .includes(searchTerm),
      );

      const matchesSearch =
        !searchTerm || matchesSaleCode || matchesProduct;

      const matchesPayment =
        paymentFilter === "all" ||
        sale.payment_method === paymentFilter;

      const matchesDate =
        !dateFilter ||
        String(sale.sale_date ?? "").slice(0, 10) === dateFilter;

      return matchesSearch && matchesPayment && matchesDate;
    });
  }, [shopSales, search, paymentFilter, dateFilter]);

  const totalSales = shopSales.reduce(
    (total, sale) => total + Number(sale.total_amount || 0),
    0,
  );

  const totalTransactions = shopSales.length;

  const today = new Date().toISOString().slice(0, 10);

  const todaySales = shopSales
    .filter((sale) => sale.sale_date.slice(0, 10) === today)
    .reduce(
      (total, sale) => total + Number(sale.total_amount || 0),
      0,
    );

  const selectedSale = shopSales.find(
    (sale) => sale.id === selectedSaleId,
  );

  // Wait for the shop assignment check to finish.
  if (shopLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  // Reuse the existing shared component.
  if (!shop || errorCode) {
    return (
      <NoShopAssigned
        onRetry={fetchStockData}
        onLogout={handleLogout}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Sales History
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            View sales transactions for {shop.name}.
          </p>
        </div>

        <button
          onClick={handleRefresh}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total Sales
            </p>
            <Banknote className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(totalSales)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Transactions
            </p>
            <ShoppingBag className="h-5 w-5 text-blue-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {totalTransactions}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Today's Sales
            </p>
            <TrendingUp className="h-5 w-5 text-purple-600" />
          </div>
          <p className="mt-3 text-2xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(todaySales)}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sale number or product..."
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
          >
            <option value="all">All payment methods</option>
            <option value="cash">Cash</option>
            <option value="mobile_money">Mobile Money</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="card">Card</option>
          </select>

          <div className="relative">
            <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm text-gray-900 outline-none focus:border-emerald-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      {/* Transactions */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-700 dark:bg-gray-800">
        <div className="border-b border-gray-200 px-5 py-4 dark:border-gray-700">
          <h2 className="font-semibold text-gray-900 dark:text-white">
            Shop Transactions
          </h2>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Showing {filteredSales.length} of {shopSales.length} transactions
          </p>
        </div>

        {filteredSales.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <Receipt className="mx-auto mb-3 h-10 w-10 text-gray-400" />
            <p className="font-medium text-gray-900 dark:text-white">
              No sales found
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Sales matching your filters will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                <tr>
                  <th className="px-5 py-3">Sale</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Sold By</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Total</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-700/30"
                  >
                    <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900 dark:text-white">
                      {sale.sale_code}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                      {formatDate(sale.sale_date)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-600 dark:text-gray-300">
                      {sale.seller
                        ? `${sale.seller.first_name} ${sale.seller.last_name}`
                        : "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {sale.items?.length ?? 0}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 capitalize text-gray-600 dark:text-gray-300">
                      {sale.payment_method.replace("_", " ")}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(Number(sale.total_amount))}
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setSelectedSaleId(sale.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-emerald-700 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/30"
                      >
                        <Eye className="h-4 w-4" />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Sale details modal */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-800">
            <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-700">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  Sale Details
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedSale.sale_code}
                </p>
              </div>

              <button
                onClick={() => setSelectedSaleId(null)}
                className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Close
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-gray-500 dark:text-gray-400">Date</p>
                  <p className="mt-1 font-medium text-gray-900 dark:text-white">
                    {formatDate(selectedSale.sale_date)}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 dark:text-gray-400">Sold By</p>
                  <p className="mt-1 font-medium text-gray-900 dark:text-white">
                    {selectedSale.seller
                      ? `${selectedSale.seller.first_name} ${selectedSale.seller.last_name}`
                      : "—"}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 dark:text-gray-400">Payment</p>
                  <p className="mt-1 font-medium capitalize text-gray-900 dark:text-white">
                    {selectedSale.payment_method.replace("_", " ")}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500 dark:text-gray-400">Shop</p>
                  <p className="mt-1 font-medium text-gray-900 dark:text-white">
                    {selectedSale.shop?.name ?? shop.name}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-3 py-3 text-left">Product</th>
                      <th className="px-3 py-3 text-right">Qty</th>
                      <th className="px-3 py-3 text-right">Unit Price</th>
                      <th className="px-3 py-3 text-right">Subtotal</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                    {selectedSale.items?.map((item) => (
                      <tr key={item.id}>
                        <td className="px-3 py-3 text-gray-900 dark:text-white">
                          {item.product?.name ?? "Product"}
                        </td>

                        <td className="px-3 py-3 text-right text-gray-600 dark:text-gray-300">
                          {item.quantity}
                        </td>

                        <td className="px-3 py-3 text-right text-gray-600 dark:text-gray-300">
                          {formatCurrency(Number(item.unit_price))}
                        </td>

                        <td className="px-3 py-3 text-right font-medium text-gray-900 dark:text-white">
                          {formatCurrency(Number(item.subtotal))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="ml-auto max-w-xs space-y-2 text-sm">
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Subtotal</span>
                  <span>
                    {formatCurrency(Number(selectedSale.subtotal))}
                  </span>
                </div>

                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>Discount</span>
                  <span>
                    {formatCurrency(Number(selectedSale.discount_amount))}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 font-bold text-gray-900 dark:border-gray-700 dark:text-white">
                  <span>Total</span>
                  <span>
                    {formatCurrency(Number(selectedSale.total_amount))}
                  </span>
                </div>
              </div>

              {selectedSale.notes && (
                <div className="rounded-lg bg-gray-50 p-3 text-sm dark:bg-gray-900/50">
                  <p className="font-medium text-gray-700 dark:text-gray-300">
                    Notes
                  </p>
                  <p className="mt-1 text-gray-600 dark:text-gray-400">
                    {selectedSale.notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SalesHistory;
