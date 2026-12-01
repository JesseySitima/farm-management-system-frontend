import { useMemo, useState } from "react";
import {
  Search,
  RefreshCw,
  Loader2,
  ArrowLeftRight,
  Package,
} from "lucide-react";

import type { ProductTransfer } from "../../../services/productTransfers";

interface TransferManagementProps {
  transfers: ProductTransfer[];
  loading: boolean;
  error: string | null;
  fetchTransfers: () => void;
}

function TransferManagement({
  transfers,
  loading,
  error,
  fetchTransfers,
}: TransferManagementProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredTransfers = useMemo(() => {
    return transfers.filter((transfer) => {
      const term = search.toLowerCase();

      const matchesSearch =
        transfer.transfer_code?.toLowerCase().includes(term) ||
        transfer.farm?.name?.toLowerCase().includes(term) ||
        transfer.shop?.name?.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" ||
        transfer.status?.toLowerCase() === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [transfers, search, statusFilter]);

  const formatDate = (date: string | null) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-MW", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };
  const getTransferDiscrepancy = (transfer: ProductTransfer) => {
    return (transfer.items || []).reduce(
      (total, item) => total + Math.abs(Number(item.discrepancy_quantity ?? 0)),
      0,
    );
  };

  const getStatusStyle = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400";
      case "dispatched":
        return "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400";
      case "received":
        return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
      case "cancelled":
        return "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            Product Transfers
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage product transfers from farms to shops.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchTransfers}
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

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search transfer, farm or shop..."
            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="dispatched">Dispatched</option>
          <option value="received">Received</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
          <thead className="bg-gray-50 dark:bg-gray-700/50">
            <tr>
              {[
                "Transfer",
                "From Farm",
                "To Shop",
                "Products",
                "Discrepancy",
                "Created",
                "Status",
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
                <td colSpan={7} className="px-5 py-12 text-center">
                  <Loader2 className="mx-auto h-6 w-6 animate-spin text-green-600" />
                  <p className="mt-2 text-sm text-gray-500">
                    Loading transfers...
                  </p>
                </td>
              </tr>
            ) : filteredTransfers.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center">
                  <ArrowLeftRight className="mx-auto h-9 w-9 text-gray-400" />
                  <p className="mt-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                    No transfers found
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    Transfers will appear here once created.
                  </p>
                </td>
              </tr>
            ) : (
              filteredTransfers.map((transfer) => (
                <tr
                  key={transfer.id}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/30"
                >
                  <td className="whitespace-nowrap px-5 py-4">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {transfer.transfer_code}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {transfer.id.slice(0, 8)}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {transfer.farm?.name || "Unknown Farm"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {transfer.shop?.name || "Unknown Shop"}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                      <Package className="h-4 w-4 text-gray-400" />
                      {transfer.items?.length || 0} products
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    {(() => {
                      const discrepancy = getTransferDiscrepancy(transfer);

                      if (transfer.status.toLowerCase() !== "received") {
                        return (
                          <span className="text-xs text-gray-400 dark:text-gray-500">
                            Pending receipt
                          </span>
                        );
                      }

                      return discrepancy > 0 ? (
                        <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700 dark:bg-red-900/30 dark:text-red-400">
                          {discrepancy} units
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          No discrepancy
                        </span>
                      );
                    })()}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {formatDate(transfer.created_at)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${getStatusStyle(transfer.status)}`}
                    >
                      {transfer.status}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {!loading && filteredTransfers.length > 0 && (
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Showing {filteredTransfers.length} of {transfers.length} transfers.
        </p>
      )}
    </div>
  );
}

export default TransferManagement;
