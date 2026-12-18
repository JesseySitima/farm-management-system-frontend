import { useMemo, useState } from "react";
import {
  Package,
  Truck,
  RefreshCw,
  Search,
  Loader2,
  Store,
  ArrowDownToLine,
  AlertCircle,
  Inbox,
  X,
} from "lucide-react";

import { useSalesPersonStock } from "../../hooks/useSalesPersonStock";
import type { ProductTransfer } from "../../services/productTransfers";

import ReceiveStockModal from "./components/ReceiveStockModal";
import { isEggProduct, getEggTrayEquivalent } from "../../utils/eggConversion";

function SalesPersonStock() {
  const {
    shop,
    stock,
    incomingTransfers,
    loading,
    error,
    fetchStockData,
    receiveStock,
  } = useSalesPersonStock();

  const [activeTab, setActiveTab] = useState<"stock" | "incoming">("stock");
  const [search, setSearch] = useState("");
  const [selectedTransfer, setSelectedTransfer] =
    useState<ProductTransfer | null>(null);

  const filteredStock = useMemo(() => {
    return stock.filter((item) =>
      item.product_name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [stock, search]);

  const handleReceive = async (
    transferId: string,
    items: { product_id: string; quantity_received: number }[],
  ) => {
    await receiveStock(transferId, items);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <Loader2 className="animate-spin text-emerald-600" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-gray-100 sm:text-3xl">
              Shop Stock
            </h1>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Manage your shop inventory and incoming stock.
            </p>
          </div>

          <button
            onClick={fetchStockData}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 active:scale-95 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <p className="flex-1">{error}</p>
          </div>
        )}

        {/* Shop information */}
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-900/20">
              <Store
                className="text-emerald-600 dark:text-emerald-400"
                size={24}
              />
            </div>

            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                Your Assigned Shop
              </p>
              <h2 className="truncate font-semibold text-gray-900 dark:text-gray-100">
                {shop?.name || "No shop assigned"}
              </h2>
            
            </div>
          </div>
        </div>

        {/* No assigned shop */}
        {!shop && (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
              <Store size={28} />
            </div>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              No Shop Assigned
            </h2>
            <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
              Please contact your administrator to be assigned to a shop.
            </p>
          </div>
        )}

        {shop && (
          <>
            {/* Segmented tabs */}
            <div
              role="tablist"
              className="inline-flex w-full rounded-xl border border-gray-200 bg-gray-100 p-1 dark:border-gray-800 dark:bg-gray-900 sm:w-auto"
            >
              <button
                role="tab"
                aria-selected={activeTab === "stock"}
                onClick={() => setActiveTab("stock")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition sm:flex-initial ${
                  activeTab === "stock"
                    ? "bg-white text-emerald-600 shadow-sm dark:bg-gray-800 dark:text-emerald-400"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                <Package size={16} />
                <span>Available Stock</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                    activeTab === "stock"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                      : "bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                  }`}
                >
                  {stock.length}
                </span>
              </button>

              <button
                role="tab"
                aria-selected={activeTab === "incoming"}
                onClick={() => setActiveTab("incoming")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition sm:flex-initial ${
                  activeTab === "incoming"
                    ? "bg-white text-emerald-600 shadow-sm dark:bg-gray-800 dark:text-emerald-400"
                    : "text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
              >
                <Truck size={16} />
                <span>Incoming Stock</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-xs font-semibold ${
                    activeTab === "incoming"
                      ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400"
                      : "bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                  }`}
                >
                  {incomingTransfers.length}
                </span>
              </button>
            </div>

            {/* Available Stock */}
            {activeTab === "stock" && (
              <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="border-b border-gray-200 p-4 dark:border-gray-800">
                  <div className="relative max-w-md">
                    <Search
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      size={18}
                    />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search products..."
                      className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-9 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-emerald-900/40"
                    />
                    {search && (
                      <button
                        onClick={() => setSearch("")}
                        aria-label="Clear search"
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-700"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                      <tr>
                        <th className="px-5 py-3 text-left font-medium">
                          Product
                        </th>

                        <th className="px-5 py-3 text-right font-medium">
                          Available Quantity
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                      {filteredStock.map((item) => {
                        const quantity = Number(item.current_stock);
                        const isEgg = isEggProduct(
                          item.product_name,
                          item.unit_of_measure,
                        );
                        const trayEquivalent = getEggTrayEquivalent(quantity);

                        return (
                          <tr
                            key={item.product_id}
                            className="transition hover:bg-gray-50/60 dark:hover:bg-gray-800/40"
                          >
                            <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                              {item.product_name}
                            </td>

                            <td className="px-5 py-4 text-right">
                              <div className="font-semibold tabular-nums text-gray-900 dark:text-gray-100">
                                {quantity.toLocaleString()}
                              </div>
                              {isEgg && (
                                <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                                  ≈ {trayEquivalent.formatted}
                                </p>
                              )}
                            </td>
                          </tr>
                        );
                      })}

                      {filteredStock.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-5 py-16 text-center">
                            <div className="flex flex-col items-center justify-center">
                              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
                                <Inbox size={22} />
                              </div>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                No stock records found.
                              </p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Incoming Stock */}
            {activeTab === "incoming" && (
              <div className="space-y-4">
                {incomingTransfers.length === 0 ? (
                  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400 dark:bg-gray-800">
                      <Truck size={28} />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                      No Incoming Stock
                    </h3>
                    <p className="mt-1 max-w-sm text-sm text-gray-500 dark:text-gray-400">
                      Transfers dispatched to your shop will appear here.
                    </p>
                  </div>
                ) : (
                  incomingTransfers.map((transfer) => (
                    <div
                      key={transfer.id}
                      className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-emerald-900/60"
                    >
                      {/* Transfer Header */}
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                            {transfer.transfer_code}
                          </h3>
                          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            From:{" "}
                            <span className="font-medium text-gray-700 dark:text-gray-300">
                              {transfer.farm?.name || "Farm"}
                            </span>
                          </p>
                          <p className="mt-1 text-xs text-gray-400">
                            Dispatched:{" "}
                            {transfer.dispatched_at
                              ? new Date(
                                  transfer.dispatched_at,
                                ).toLocaleString()
                              : "-"}
                          </p>
                        </div>
                      </div>

                      {/* Transfer Products */}
                      <div className="mt-5 overflow-hidden rounded-xl border border-gray-100 dark:border-gray-800">
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500 dark:bg-gray-800/60 dark:text-gray-400">
                              <tr>
                                <th className="px-4 py-2.5 text-left font-medium">
                                  Product
                                </th>
                                <th className="px-4 py-2.5 text-right font-medium">
                                  Dispatched
                                </th>
                              </tr>
                            </thead>

                            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                              {transfer.items.map((item) => {
                                const quantity = Number(
                                  item.quantity_dispatched,
                                );
                                const productName = item.product?.name || "";
                                const unit =
                                  item.product?.unit_of_measure || "";
                                const isEgg = isEggProduct(productName, unit);
                                const trayEquivalent =
                                  getEggTrayEquivalent(quantity);

                                return (
                                  <tr key={item.id}>
                                    <td className="px-4 py-3 text-gray-900 dark:text-gray-100">
                                      {productName || "Product"}
                                    </td>

                                    <td className="px-4 py-3 text-right">
                                      <div className="font-medium tabular-nums text-gray-900 dark:text-gray-100">
                                        {quantity.toLocaleString()}
                                      </div>
                                      {isEgg && (
                                        <p className="mt-1 text-xs text-emerald-600 dark:text-emerald-400">
                                          ≈ {trayEquivalent.formatted}
                                        </p>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Receive Stock Button - Below Products */}
                      <div className="mt-5 flex justify-end border-t border-gray-100 pt-4 dark:border-gray-800">
                        <button
                          onClick={() => setSelectedTransfer(transfer)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] sm:w-auto"
                        >
                          <ArrowDownToLine size={16} />
                          Receive Stock
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Receive Stock Modal */}
      {selectedTransfer && (
        <ReceiveStockModal
          transfer={selectedTransfer}
          onClose={() => setSelectedTransfer(null)}
          onReceive={handleReceive}
        />
      )}
    </div>
  );
}

export default SalesPersonStock;
