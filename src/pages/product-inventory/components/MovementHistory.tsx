
import { useMemo, useState } from "react";
import { Search, History, Loader2 } from "lucide-react";

import type { ProductStockMovement } from "../../../services/productStock";

interface MovementHistoryProps {
  movements: ProductStockMovement[];
  loading: boolean;
}

function MovementHistory({
  movements,
  loading,
}: MovementHistoryProps) {
  const [search, setSearch] = useState("");

  const filteredMovements = useMemo(() => {
    const term = search.toLowerCase();

    return movements.filter((item) => {
      const productName = item.product?.name || "";
      const productCode = item.product?.product_code || "";
      const locationName =
        item.farm?.name || item.shop?.name || item.location_type || "";
      const movementType = item.movement_type || "";
      const referenceType = item.reference_type || "";
      const notes = item.notes || "";

      return (
        productName.toLowerCase().includes(term) ||
        productCode.toLowerCase().includes(term) ||
        locationName.toLowerCase().includes(term) ||
        movementType.toLowerCase().includes(term) ||
        referenceType.toLowerCase().includes(term) ||
        notes.toLowerCase().includes(term)
      );
    });
  }, [movements, search]);

  const formatQuantity = (quantity: number) =>
    Math.abs(Number(quantity)).toLocaleString("en-MW", {
      maximumFractionDigits: 2,
    });

  const formatDate = (date: string) =>
    new Date(date).toLocaleString("en-MW", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getLocationName = (item: ProductStockMovement) => {
    if (item.location_type === "farm") {
      return item.farm?.name || "Unknown Farm";
    }

    if (item.location_type === "shop") {
      return item.shop?.name || "Unknown Shop";
    }

    if (item.location_type === "transit") {
      return "In Transit";
    }

    return item.location_type;
  };

  const getMovementStyle = (type: string) => {
    const value = type.toLowerCase();

    if (
      value.includes("receive") ||
      value.includes("add") ||
      value.includes("in")
    ) {
      return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
    }

    if (
      value.includes("dispatch") ||
      value.includes("remove") ||
      value.includes("out")
    ) {
      return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
    }

    return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
          Stock Movement History
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Track additions, removals and transfers of products across locations.
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search product, location or movement..."
          className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            <tr>
              {[
                "Date",
                "Product",
                "Movement",
                "Quantity Change",
                "Location",
                "Reference",
                "Notes",
              ].map((heading) => (
                <th
                  key={heading}
                  className="whitespace-nowrap px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400"
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200 bg-white dark:divide-gray-700 dark:bg-gray-800">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-green-600" />
                  <p className="mt-2 text-sm text-gray-500">
                    Loading movement history...
                  </p>
                </td>
              </tr>
            ) : filteredMovements.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center">
                  <History className="mx-auto h-9 w-9 text-gray-400" />
                  <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    No stock movements found
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Movement records will appear here when stock changes.
                  </p>
                </td>
              </tr>
            ) : (
              filteredMovements.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/30"
                >
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {formatDate(item.created_at)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {item.product?.name || "Unknown Product"}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {item.product?.product_code || "—"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getMovementStyle(item.movement_type)}`}
                    >
                      {item.movement_type.replace(/_/g, " ")}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4">
                    <span
                      className={`text-sm font-semibold ${
                        Number(item.quantity_change) > 0
                          ? "text-green-600 dark:text-green-400"
                          : Number(item.quantity_change) < 0
                            ? "text-red-600 dark:text-red-400"
                            : "text-gray-600 dark:text-gray-300"
                      }`}
                    >
                      {Number(item.quantity_change) > 0 ? "+" : ""}
                      {Number(item.quantity_change) < 0 ? "-" : ""}
                      {formatQuantity(item.quantity_change)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {getLocationName(item)}
                  </td>

                  <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {item.reference_type
                      ? item.reference_type.replace(/_/g, " ")
                      : "—"}
                  </td>

                  <td className="max-w-xs px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                    <span className="line-clamp-2">
                      {item.notes || "—"}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filteredMovements.length > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Showing {filteredMovements.length} of {movements.length} movement records.
        </p>
      )}
    </div>
  );
}

export default MovementHistory;
