
import { useMemo, useState } from "react";
import {
  Package,
  Truck,
  RefreshCw,
  Search,
  Loader2,
  Store,
  ArrowDownToLine,
} from "lucide-react";

import { useSalesPersonStock } from "../../hooks/useSalesPersonStock";
import type { ProductTransfer } from "../../services/productTransfers";

import ReceiveStockModal from "./components/ReceiveStockModal";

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
      item.product_name.toLowerCase().includes(search.toLowerCase())
    );
  }, [stock, search]);

  const handleReceive = async (
    transferId: string,
    items: { product_id: string; quantity_received: number }[]
  ) => {
    await receiveStock(transferId, items);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-green-600" size={30} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Shop Stock
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Manage your shop inventory and incoming stock.
          </p>
        </div>

        <button
          onClick={fetchStockData}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Shop information */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
            <Store className="text-green-600 dark:text-green-400" size={24} />
          </div>

          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Your Assigned Shop
            </p>
            <h2 className="font-semibold text-gray-900 dark:text-gray-100">
              {shop?.name || "No shop assigned"}
            </h2>

            {shop?.shop_code && (
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {shop.shop_code}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-900/20 p-4 text-sm text-red-700 dark:text-red-300">
          {error}
        </div>
      )}

      {/* No assigned shop */}
      {!shop && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-8 text-center">
          <Store className="mx-auto text-gray-400" size={36} />

          <h2 className="mt-3 font-semibold text-gray-900 dark:text-gray-100">
            No Shop Assigned
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Please contact your administrator to be assigned to a shop.
          </p>
        </div>
      )}

      {shop && (
        <>
          {/* Tabs */}
          <div className="flex gap-2 border-b border-gray-200 dark:border-gray-800">
            <button
              onClick={() => setActiveTab("stock")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
                activeTab === "stock"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              <Package size={17} />

              Available Stock

              <span className="text-xs rounded-full px-2 py-0.5 bg-gray-100 dark:bg-gray-800">
                {stock.length}
              </span>
            </button>

            <button
              onClick={() => setActiveTab("incoming")}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition ${
                activeTab === "incoming"
                  ? "border-green-600 text-green-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300"
              }`}
            >
              <Truck size={17} />

              Incoming Stock

              <span className="text-xs rounded-full px-2 py-0.5 bg-gray-100 dark:bg-gray-800">
                {incomingTransfers.length}
              </span>
            </button>
          </div>

          {/* Available Stock */}
          {activeTab === "stock" && (
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-gray-200 dark:border-gray-800">
                <div className="relative max-w-md">
                  <Search
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/60 text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="text-left px-5 py-3 font-medium">
                        Product
                      </th>
                      <th className="text-left px-5 py-3 font-medium">
                        Unit
                      </th>
                      <th className="text-right px-5 py-3 font-medium">
                        Available Quantity
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredStock.map((item) => (
                      <tr key={item.product_id}>
                        <td className="px-5 py-4 font-medium text-gray-900 dark:text-gray-100">
                          {item.product_name}
                        </td>

                        <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                          {item.unit_of_measure}
                        </td>

                        <td className="px-5 py-4 text-right font-semibold text-gray-900 dark:text-gray-100">
                          {Number(item.current_stock).toLocaleString()}
                        </td>
                      </tr>
                    ))}

                    {filteredStock.length === 0 && (
                      <tr>
                        <td
                          colSpan={3}
                          className="px-5 py-12 text-center text-gray-500 dark:text-gray-400"
                        >
                          No stock records found.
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
                <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-10 text-center">
                  <Truck className="mx-auto text-gray-400" size={36} />

                  <h3 className="mt-3 font-semibold text-gray-900 dark:text-gray-100">
                    No Incoming Stock
                  </h3>

                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Transfers dispatched to your shop will appear here.
                  </p>
                </div>
              ) : (
                incomingTransfers.map((transfer) => (
                  <div
                    key={transfer.id}
                    className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl p-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                          {transfer.transfer_code}
                        </h3>

                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          From: {transfer.farm?.name || "Farm"}
                        </p>

                        <p className="text-xs text-gray-400 mt-1">
                          Dispatched:{" "}
                          {transfer.dispatched_at
                            ? new Date(
                                transfer.dispatched_at
                              ).toLocaleString()
                            : "-"}
                        </p>
                      </div>

                      <button
                        onClick={() => setSelectedTransfer(transfer)}
                        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm font-medium transition"
                      >
                        <ArrowDownToLine size={16} />
                        Receive Stock
                      </button>
                    </div>

                    {/* Transfer products */}
                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead className="text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/60">
                          <tr>
                            <th className="text-left px-3 py-2 font-medium">
                              Product
                            </th>

                            <th className="text-right px-3 py-2 font-medium">
                              Dispatched
                            </th>

                            <th className="text-right px-3 py-2 font-medium">
                              Unit
                            </th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                          {transfer.items.map((item) => (
                            <tr key={item.id}>
                              <td className="px-3 py-3 text-gray-900 dark:text-gray-100">
                                {item.product?.name || "Product"}
                              </td>

                              <td className="px-3 py-3 text-right font-medium text-gray-900 dark:text-gray-100">
                                {Number(
                                  item.quantity_dispatched
                                ).toLocaleString()}
                              </td>

                              <td className="px-3 py-3 text-right text-gray-500 dark:text-gray-400">
                                {item.product?.unit_of_measure || "-"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}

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
