
import { useMemo, useState } from "react";
import {
  PackageCheck,
  RefreshCw,
  Search,
  AlertCircle,
  Banknote,
} from "lucide-react";

import { useStockReceipts } from "../../hooks/useStockReceipts";
import type { StockReceipt } from "../../services/stockReceipts";

import CreateStockReceiptModal from "./components/CreateStockReceiptModal";
import ViewStockReceiptModal from "./components/ViewStockReceiptModal";

import TableActions from "../../components/TableActions";

const StockReceiving = () => {
  const {
    receipts,
    loading,
    error,
    fetchReceipts,
  } = useStockReceipts();

  const [searchTerm, setSearchTerm] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const [selectedReceipt, setSelectedReceipt] =
    useState<StockReceipt | null>(null);

  const [showViewModal, setShowViewModal] = useState(false);


  const totalValue = receipts.reduce(
    (total, receipt) =>
      total +
      receipt.stock_receipt_items.reduce(
        (itemTotal, item) => itemTotal + Number(item.line_total || 0),
        0,
      ),
    0,
  );

  const filteredReceipts = useMemo(() => {
    const search = searchTerm.toLowerCase().trim();

    return receipts.filter((receipt) => {
      return [
        receipt.receipt_number,
        receipt.farms?.name,
        receipt.farms?.farm_code,
        receipt.suppliers?.name,
        receipt.suppliers?.supplier_code,
        receipt.supplier_reference,
      ].some((value) =>
        value?.toLowerCase().includes(search),
      );
    });
  }, [receipts, searchTerm]);

  const handleView = (receipt: StockReceipt) => {
    setSelectedReceipt(receipt);
    setShowViewModal(true);
  };

  const handleRefresh = async () => {
    await fetchReceipts();
  };

  const handleCreateSuccess = async () => {
    await fetchReceipts();
    setShowCreateModal(false);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-MW", {
      style: "currency",
      currency: "MWK",
      maximumFractionDigits: 2,
    }).format(amount);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Stock Receiving
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Record and track inventory received from suppliers.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700"
        >
          <PackageCheck size={18} />
          Receive Stock
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-1">
       

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-700 dark:bg-gray-800">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Stock Value
              </p>

              <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                {formatCurrency(totalValue)}
              </p>
            </div>

            <div className="rounded-lg bg-amber-100 p-3 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400">
              <Banknote size={22} />
            </div>
          </div>
        </div>
      </div>

      {/* Stock Receipts Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800">
        {/* Search and Refresh */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 dark:border-gray-700 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Stock Receipts
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              View all recorded stock deliveries.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-72">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="text"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search receipts..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              />
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 transition hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Receipt</th>
                <th className="px-6 py-4 font-semibold">Farm</th>
                <th className="px-6 py-4 font-semibold">Supplier</th>
                <th className="px-6 py-4 font-semibold">Received Date</th>
                <th className="px-6 py-4 font-semibold">Items</th>
                <th className="px-6 py-4 font-semibold">Quantity</th>
                <th className="px-6 py-4 font-semibold">Total Value</th>
                <th className="px-6 py-4 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    <RefreshCw
                      size={20}
                      className="mx-auto mb-3 animate-spin text-green-600"
                    />
                    Loading stock receipts...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center">
                    <AlertCircle
                      size={28}
                      className="mx-auto mb-3 text-red-500"
                    />

                    <p className="text-sm text-red-500">{error}</p>

                    <button
                      type="button"
                      onClick={handleRefresh}
                      className="mt-3 text-sm font-medium text-green-600 hover:text-green-700"
                    >
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredReceipts.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                  >
                    {receipts.length === 0
                      ? "No stock receipts have been recorded yet."
                      : "No stock receipts match your search."}
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((receipt) => {
                  const quantity = receipt.stock_receipt_items.reduce(
                    (total, item) =>
                      total + Number(item.quantity || 0),
                    0,
                  );

                  const value = receipt.stock_receipt_items.reduce(
                    (total, item) =>
                      total + Number(item.line_total || 0),
                    0,
                  );

                  return (
                    <tr
                      key={receipt.id}
                      className="transition hover:bg-gray-50 dark:hover:bg-gray-700/30"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {receipt.receipt_number}
                        </div>

                        <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          {receipt.supplier_reference || "No reference"}
                        </div>
                      </td>

                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                        {receipt.farms?.name || "—"}
                      </td>

                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                        {receipt.suppliers?.name || "—"}
                      </td>

                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                        {new Date(
                          `${receipt.received_date}T00:00:00`,
                        ).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                        {receipt.stock_receipt_items.length}
                      </td>

                      <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                        {quantity.toLocaleString()}
                      </td>

                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        {formatCurrency(value)}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <TableActions
                          onView={() => handleView(receipt)}
                        />
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer */}
        {!loading && !error && (
          <div className="border-t border-gray-200 px-6 py-3 text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            Showing {filteredReceipts.length} of {receipts.length} receipts
          </div>
        )}
      </div>

      {/* Create Receipt Modal */}
      {showCreateModal && (
        <CreateStockReceiptModal
          onClose={() => setShowCreateModal(false)}
          onSuccess={handleCreateSuccess}
        />
      )}

      {/* View Receipt Modal */}
      {showViewModal && selectedReceipt && (
        <ViewStockReceiptModal
          receipt={selectedReceipt}
          onClose={() => {
            setShowViewModal(false);
            setSelectedReceipt(null);
          }}
        />
      )}
    </div>
  );
};

export default StockReceiving;
