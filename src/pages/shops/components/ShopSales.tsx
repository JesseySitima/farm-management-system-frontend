
import { useEffect, useMemo } from "react";
import {
  Receipt,
  RefreshCw,
  Loader2,
  Banknote,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";

import { useSales } from "../../../hooks/useSales";

interface ShopSalesProps {
  shopId: string;
  shopName: string;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-MW", {
    style: "currency",
    currency: "MWK",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date?: string) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function ShopSales({ shopId, shopName }: ShopSalesProps) {
  const { sales, loading, error, fetchSales } = useSales();

  useEffect(() => {
    fetchSales().catch(() => undefined);
  }, [fetchSales]);

  const shopSales = useMemo(
    () => sales.filter((sale) => sale.shop_id === shopId),
    [sales, shopId],
  );

  const totalSales = shopSales.reduce(
    (total, sale) => total + Number(sale.total_amount || 0),
    0,
  );

  const today = new Date().toLocaleDateString("en-CA");

  const todaySales = shopSales
    .filter(
      (sale) =>
        sale.sale_date &&
        new Date(sale.sale_date).toLocaleDateString("en-CA") === today,
    )
    .reduce(
      (total, sale) => total + Number(sale.total_amount || 0),
      0,
    );

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-white">
            Shop Sales
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            All transactions recorded at {shopName}.
          </p>
        </div>

        <button
          type="button"
          onClick={() => fetchSales()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          {error}
          <button
            type="button"
            onClick={() => fetchSales()}
            className="ml-2 font-semibold underline"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Total Sales
            </p>
            <Banknote size={19} className="text-green-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(totalSales)}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Transactions
            </p>
            <ShoppingBag size={19} className="text-blue-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {shopSales.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Today's Sales
            </p>
            <TrendingUp size={19} className="text-purple-600" />
          </div>
          <p className="mt-2 text-xl font-bold text-gray-900 dark:text-white">
            {formatCurrency(todaySales)}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700">
        <div className="border-b border-gray-200 px-4 py-3 dark:border-gray-700">
          <h4 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
            Sales Transactions
          </h4>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            {shopSales.length} transaction(s) recorded
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12 text-gray-500">
            <Loader2 size={22} className="mr-2 animate-spin" />
            Loading sales...
          </div>
        ) : shopSales.length === 0 ? (
          <div className="py-12 text-center">
            <Receipt
              size={35}
              className="mx-auto mb-3 text-gray-400"
            />
            <p className="font-medium text-gray-800 dark:text-gray-200">
              No sales recorded
            </p>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Transactions made at this shop will appear here.
            </p>
          </div>
        ) : (
          <div className="max-h-[400px] overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3">Sale</th>
                  <th className="whitespace-nowrap px-4 py-3">Date</th>
                  <th className="whitespace-nowrap px-4 py-3">Sold By</th>
                  <th className="whitespace-nowrap px-4 py-3">Items</th>
                  <th className="whitespace-nowrap px-4 py-3">Payment</th>
                  <th className="whitespace-nowrap px-4 py-3 text-right">
                    Amount
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {shopSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/60"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-gray-900 dark:text-white">
                      {sale.sale_code ||
                        `SALE-${sale.id.slice(0, 8).toUpperCase()}`}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                      {formatDate(sale.sale_date)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-gray-600 dark:text-gray-300">
                      {sale.seller
                        ? `${sale.seller.first_name} ${sale.seller.last_name}`
                        : "—"}
                    </td>

                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {sale.items?.length ?? 0}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 capitalize text-gray-600 dark:text-gray-300">
                      {sale.payment_method?.replace("_", " ") || "—"}
                    </td>

                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(Number(sale.total_amount || 0))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default ShopSales;
