
import { useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Package,
  Loader2,
  Truck,
} from "lucide-react";

import type { ProductStockBalance } from "../../../services/productStock";
import type {
  CreateProductTransferData,
  ProductTransfer,
} from "../../../services/productTransfers";

import CreateProductTransferModal from "./CreateProductTransferModal";

interface StockOverviewProps {
  balances: ProductStockBalance[];
  loading: boolean;
  error: string | null;
  fetchStock: () => void;
  allowDispatch?: boolean;
  onDispatch?: (
    data: CreateProductTransferData
  ) => Promise<ProductTransfer>;
}

function StockOverview({
  balances,
  loading,
  error,
  fetchStock,
  allowDispatch = false,
  onDispatch,
}: StockOverviewProps) {
  const [search, setSearch] = useState("");
  const [locationFilter, setLocationFilter] = useState("all");
  const [selectedStock, setSelectedStock] =
    useState<ProductStockBalance | null>(null);

  const filteredBalances = useMemo(() => {
    return balances.filter((item) => {
      const locationName =
        item.farm_name || item.shop_name || "In Transit";

      const matchesSearch =
        item.product_name.toLowerCase().includes(search.toLowerCase()) ||
        locationName.toLowerCase().includes(search.toLowerCase());

      const matchesLocation =
        locationFilter === "all" ||
        item.location_type === locationFilter;

      return matchesSearch && matchesLocation;
    });
  }, [balances, search, locationFilter]);

  const formatQuantity = (quantity: number | string) =>
    Number(quantity).toLocaleString("en-MW", {
      maximumFractionDigits: 2,
    });

  const getLocationName = (item: ProductStockBalance) => {
    if (item.location_type === "farm") {
      return item.farm_name || "Unknown Farm";
    }

    if (item.location_type === "shop") {
      return item.shop_name || "Unknown Shop";
    }

    return "In Transit";
  };

  const getLocationStyle = (type: string) => {
    switch (type) {
      case "farm":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "shop":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      case "transit":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  const canDispatch =
    allowDispatch && typeof onDispatch === "function";

  return (
    <div className="space-y-5">
      {/* HEADER */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {allowDispatch ? "Farm Stock" : "All Product Stock"}
          </h2>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            {allowDispatch
              ? "View available farm stock and dispatch products to shops."
              : "View available quantities across all locations."}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchStock}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}
          Refresh
        </button>
      </div>

      {/* SEARCH AND FILTER */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search product or location..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
        </div>

        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="all">All Locations</option>
          <option value="farm">Farm Stock</option>
          <option value="shop">Shop Stock</option>
          <option value="transit">In Transit</option>
        </select>
      </div>

      {/* ERROR */}
      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      {/* STOCK TABLE */}
      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            <tr>
              {[
                "Product",
                "Location Type",
                "Location",
                "Available Stock",
                ...(canDispatch ? ["Action"] : []),
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-5 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
            {loading ? (
              <tr>
                <td
                  colSpan={canDispatch ? 5 : 4}
                  className="px-5 py-12 text-center"
                >
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-green-600" />
                  <p className="mt-2 text-sm text-gray-500">
                    Loading product stock...
                  </p>
                </td>
              </tr>
            ) : filteredBalances.length === 0 ? (
              <tr>
                <td
                  colSpan={canDispatch ? 5 : 4}
                  className="px-5 py-12 text-center"
                >
                  <Package className="mx-auto h-9 w-9 text-gray-400" />

                  <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    No stock records found
                  </p>

                  <p className="mt-1 text-xs text-gray-500">
                    Try changing your search or location filter.
                  </p>
                </td>
              </tr>
            ) : (
              filteredBalances.map((item, index) => (
                <tr
                  key={`${item.product_id}-${item.location_type}-${item.farm_id || item.shop_id || item.transfer_id || index}`}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/30"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.product_name}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getLocationStyle(item.location_type)}`}
                    >
                      {item.location_type}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {getLocationName(item)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-gray-900 dark:text-white">
                    {formatQuantity(item.current_stock)}{" "}
                    <span className="font-normal text-gray-500 dark:text-gray-400">
                      {item.unit_of_measure}
                    </span>
                  </td>

                  {canDispatch && (
                    <td className="whitespace-nowrap px-5 py-4">
                      {item.location_type === "farm" &&
                      item.farm_id &&
                      Number(item.current_stock) > 0 ? (
                        <button
                          type="button"
                          onClick={() => setSelectedStock(item)}
                          className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-3 py-2 text-xs font-medium text-white hover:bg-green-700"
                        >
                          <Truck className="h-4 w-4" />
                          Dispatch
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">—</span>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filteredBalances.length > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Showing {filteredBalances.length} of {balances.length} stock records.
        </p>
      )}

      {/* DISPATCH MODAL */}
      {selectedStock && canDispatch && (
        <CreateProductTransferModal
          initialFarmId={selectedStock.farm_id!}
          initialProductId={selectedStock.product_id}
          availableStock={Number(selectedStock.current_stock)}
          onClose={() => setSelectedStock(null)}
          onCreate={async (data) => {
            const result = await onDispatch(data);
            setSelectedStock(null);
            return result;
          }}
        />
      )}
    </div>
  );
}

export default StockOverview;
