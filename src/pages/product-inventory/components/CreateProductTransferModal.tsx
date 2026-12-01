
import { useEffect, useState, type FormEvent } from "react";
import { X, Loader2, Package, Truck } from "lucide-react";
import { toast } from "sonner";

import { getActiveFarms, type Farm } from "../../../services/farms";
import { getShops, type Shop } from "../../../services/shops";
import { getProducts, type Product } from "../../../services/product";

import type {
  CreateProductTransferData,
  ProductTransfer,
} from "../../../services/productTransfers";

interface CreateProductTransferModalProps {
  initialFarmId: string;
  initialProductId: string;
  availableStock: number;
  onClose: () => void;
  onCreate: (data: CreateProductTransferData) => Promise<ProductTransfer>;
}

function CreateProductTransferModal({
  initialFarmId,
  initialProductId,
  availableStock,
  onClose,
  onCreate,
}: CreateProductTransferModalProps) {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [shops, setShops] = useState<Shop[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [shopId, setShopId] = useState("");
  const [quantity, setQuantity] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [farmData, shopData, productData] = await Promise.all([
          getActiveFarms(),
          getShops(),
          getProducts(),
        ]);

        setFarms(farmData.filter((farm) => farm.is_active));
        setShops(shopData.filter((shop) => shop.is_active));
        setProducts(productData.filter((product) => product.is_active));
      } catch (err: unknown) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load dispatch form data"
        );
      } finally {
        setLoading(false);
      }
    };

    loadFormData();
  }, []);

  const selectedFarm = farms.find(
    (farm) => farm.id === initialFarmId
  );

  const selectedProduct = products.find(
    (product) => product.id === initialProductId
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!shopId) {
      toast.error("Please select a destination shop");
      return;
    }

    const dispatchQuantity = Number(quantity);

    if (
      !quantity ||
      !Number.isFinite(dispatchQuantity) ||
      dispatchQuantity <= 0
    ) {
      toast.error("Enter a valid dispatch quantity");
      return;
    }

    if (dispatchQuantity > availableStock) {
      toast.error("Dispatch quantity cannot exceed available stock");
      return;
    }

    const transferData: CreateProductTransferData = {
      farm_id: initialFarmId,
      shop_id: shopId,
      notes: notes.trim() || undefined,
      items: [
        {
          product_id: initialProductId,
          quantity_dispatched: dispatchQuantity,
        },
      ],
    };

    try {
      setSaving(true);

      await onCreate(transferData);

      toast.success("Product dispatched successfully");
      onClose();
    } catch (err: unknown) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to dispatch product"
      );
    } finally {
      setSaving(false);
    }
  };

  const formatQuantity = (value: number) =>
    value.toLocaleString("en-MW", {
      maximumFractionDigits: 2,
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white shadow-xl dark:bg-gray-800">
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-700">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Dispatch Product
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Dispatch farm stock to a shop.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-gray-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {loading ? (
          <div className="flex flex-1 flex-col items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            <p className="mt-3 text-sm text-gray-500">
              Loading dispatch details...
            </p>
          </div>
        ) : error ? (
          <div className="p-6">
            <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
              {error}
            </div>
          </div>
        ) : !selectedFarm || !selectedProduct ? (
          <div className="p-6">
            <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
              The selected farm or product is no longer available.
              Please refresh the stock list and try again.
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="flex min-h-0 flex-1 flex-col"
          >
            <div className="space-y-5 overflow-y-auto p-6">
              {/* SOURCE FARM */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Source Farm
                </label>

                <select
                  value={initialFarmId}
                  disabled
                  className="w-full rounded-lg border border-gray-300 bg-gray-100 px-3 py-2.5 text-sm text-gray-700 disabled:cursor-not-allowed dark:border-gray-600 dark:bg-gray-700 dark:text-gray-300"
                >
                  {farms.map((farm) => (
                    <option key={farm.id} value={farm.id}>
                      {farm.name} ({farm.farm_code})
                    </option>
                  ))}
                </select>
              </div>

              {/* PRODUCT */}
              <div className="rounded-xl border border-gray-200 p-4 dark:border-gray-700">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-green-100 p-2 dark:bg-green-900/30">
                    <Package className="h-5 w-5 text-green-700 dark:text-green-400" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white">
                      {selectedProduct.name}
                    </p>

                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Code: {selectedProduct.product_code}
                    </p>

                    <p className="mt-2 text-sm font-medium text-green-700 dark:text-green-400">
                      Available: {formatQuantity(availableStock)}{" "}
                      {selectedProduct.unit_of_measure}
                    </p>
                  </div>
                </div>
              </div>

              {/* DESTINATION SHOP */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Destination Shop{" "}
                  <span className="text-red-500">*</span>
                </label>

                <select
                  value={shopId}
                  onChange={(e) => setShopId(e.target.value)}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                >
                  <option value="">Select destination shop</option>

                  {shops.map((shop: Shop) => (
                    <option key={shop.id} value={shop.id}>
                      {shop.name}
                      {shop.shop_code ? ` (${shop.shop_code})` : ""}
                    </option>
                  ))}
                </select>

                {shops.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No active shops available.
                  </p>
                )}
              </div>

              {/* QUANTITY */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Quantity to Dispatch{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0.01"
                  max={availableStock}
                  step="any"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  required
                  placeholder="Enter quantity"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />

                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Maximum dispatch quantity: {formatQuantity(availableStock)}{" "}
                  {selectedProduct.unit_of_measure}
                </p>
              </div>

              {/* NOTES */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Dispatch Notes
                </label>

                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  placeholder="Optional notes about this dispatch..."
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
              </div>
            </div>

            {/* FOOTER */}
            <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4 dark:border-gray-700">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={
                  saving ||
                  shops.length === 0 ||
                  availableStock <= 0
                }
                className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Truck className="h-4 w-4" />
                )}

                {saving ? "Dispatching..." : "Dispatch Product"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default CreateProductTransferModal;
