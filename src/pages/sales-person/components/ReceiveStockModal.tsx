
import { useMemo, useState, type FormEvent } from "react";
import { X, Package, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

import type {
  ProductTransfer,
  ReceiveProductTransferItem,
} from "../../../services/productTransfers";

interface ReceiveStockModalProps {
  transfer: ProductTransfer;
  onClose: () => void;
  onReceive: (
    transferId: string,
    items: ReceiveProductTransferItem[]
  ) => Promise<void>;
}

function ReceiveStockModal({
  transfer,
  onClose,
  onReceive,
}: ReceiveStockModalProps) {
  const [quantities, setQuantities] = useState<Record<string, string>>(
    () =>
      Object.fromEntries(
        transfer.items.map((item) => [
          item.product_id,
          String(item.quantity_dispatched),
        ])
      )
  );

  const [loading, setLoading] = useState(false);

  const discrepancies = useMemo(() => {
    return transfer.items.filter(
      (item) =>
        quantities[item.product_id] !== "" &&
        Number(quantities[item.product_id]) !==
          Number(item.quantity_dispatched)
    );
  }, [transfer.items, quantities]);

  const handleQuantityChange = (
    productId: string,
    value: string
  ) => {
    setQuantities((previous) => ({
      ...previous,
      [productId]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

  const items: ReceiveProductTransferItem[] = transfer.items.map((item) => ({
    product_id: item.product_id,
    quantity_received: Number(quantities[item.product_id]),
  }));

  if (
    items.some(
      (item) =>
        !Number.isFinite(item.quantity_received) ||
        item.quantity_received < 0
    )
  ) {
    toast.error("Please enter valid received quantities.");
    return;
  }

  try {
    setLoading(true);

    await onReceive(transfer.id, items);

    toast.success("Stock received successfully.");
    onClose();
  } catch (err: any) {
    toast.error(err.message || "Failed to receive stock.");
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-xl">

        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-800">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Receive Stock
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Transfer: {transfer.transfer_code}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="p-5 space-y-5">

            {/* Transfer information */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Originating Farm
                </p>
                <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                  {transfer.farm?.name || "Farm"}
                </p>
              </div>

              <div className="rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Destination Shop
                </p>
                <p className="font-medium text-gray-900 dark:text-gray-100 mt-1">
                  {transfer.shop?.name || "Your Shop"}
                </p>
              </div>
            </div>

            {/* Instructions */}
            <div className="flex items-start gap-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 p-4">
              <Package className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" size={20} />
              <p className="text-sm text-blue-700 dark:text-blue-300">
                Enter the actual quantity physically received for each product.
                If quantities differ from those dispatched, the discrepancy
                will be recorded.
              </p>
            </div>

            {/* Products */}
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-3">
                Products Received
              </h3>

              <div className="overflow-x-auto border border-gray-200 dark:border-gray-800 rounded-lg">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="text-left px-4 py-3 font-medium">
                        Product
                      </th>
                      <th className="text-right px-4 py-3 font-medium">
                        Dispatched
                      </th>
                      <th className="text-right px-4 py-3 font-medium">
                        Actually Received
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {transfer.items.map((item) => {
                      const received = Number(
                        quantities[item.product_id]
                      );

                      const difference =
                        received - Number(item.quantity_dispatched);

                      return (
                        <tr key={item.id}>
                          <td className="px-4 py-4">
                            <p className="font-medium text-gray-900 dark:text-gray-100">
                              {item.product?.name || "Product"}
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {item.product?.unit_of_measure || ""}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-right text-gray-600 dark:text-gray-300">
                            {Number(item.quantity_dispatched).toLocaleString()}
                          </td>

                          <td className="px-4 py-4">
                            <input
                              type="number"
                              min="0"
                              step="any"
                              required
                              value={quantities[item.product_id] ?? ""}
                              onChange={(e) =>
                                handleQuantityChange(
                                  item.product_id,
                                  e.target.value
                                )
                              }
                              className="w-28 ml-auto block rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-right text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-green-500"
                            />

                            {quantities[item.product_id] !== "" &&
                              difference !== 0 && (
                                <p className={`text-xs text-right mt-1 ${
                                  difference < 0
                                    ? "text-red-500"
                                    : "text-orange-500"
                                }`}>
                                  {difference > 0 ? "+" : ""}
                                  {difference.toLocaleString()} discrepancy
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

            {/* Discrepancy warning */}
            {discrepancies.length > 0 && (
              <div className="flex items-start gap-3 rounded-lg bg-orange-50 dark:bg-orange-900/20 p-4">
                <AlertTriangle className="text-orange-600 dark:text-orange-400 shrink-0" size={20} />
                <div>
                  <p className="text-sm font-medium text-orange-700 dark:text-orange-300">
                    Quantity discrepancies detected
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-400 mt-1">
                    {discrepancies.length} product(s) have quantities different
                    from those dispatched. Please verify before confirming.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 p-5 border-t border-gray-200 dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading || transfer.items.length === 0}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-medium"
            >
              {loading && <Loader2 className="animate-spin" size={17} />}
              Confirm Receipt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ReceiveStockModal;
