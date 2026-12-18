
import { useEffect, useState, type FormEvent } from "react";
import { X, Loader2, Package, Truck, Egg } from "lucide-react";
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

// Standard egg tray capacity
const EGGS_PER_TRAY = 30;

type EggEntryMode = "trays" | "loose";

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
  const [trays, setTrays] = useState("");
  const [looseEggs, setLooseEggs] = useState("");
  const [eggEntryMode, setEggEntryMode] =
    useState<EggEntryMode>("trays");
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

  // Identify egg products using their name or unit of measure.
  const isEggProduct = selectedProduct
    ? /egg/i.test(selectedProduct.name) ||
      /egg/i.test(selectedProduct.unit_of_measure)
    : false;

  const formatQuantity = (value: number) =>
    value.toLocaleString("en-MW", {
      maximumFractionDigits: 2,
    });

  // Calculate actual dispatch quantity in individual eggs.
  const dispatchQuantity = isEggProduct
    ? eggEntryMode === "trays"
      ? (Number(trays) || 0) * EGGS_PER_TRAY
      : Number(looseEggs) || 0
    : Number(quantity) || 0;

  // Convert available stock into trays and remaining loose eggs.
  const availableTrays = Math.floor(
    availableStock / EGGS_PER_TRAY
  );

  const availableLooseEggs =
    availableStock % EGGS_PER_TRAY;

  // Convert the selected dispatch quantity into trays and loose eggs.
  const dispatchTrays = Math.floor(
    dispatchQuantity / EGGS_PER_TRAY
  );

  const dispatchLooseEggs =
    dispatchQuantity % EGGS_PER_TRAY;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!shopId) {
      toast.error("Please select a destination shop");
      return;
    }

    if (
      isEggProduct &&
      (eggEntryMode === "trays"
        ? !trays || !Number.isInteger(Number(trays))
        : !looseEggs || !Number.isInteger(Number(looseEggs)))
    ) {
      toast.error("Enter a valid whole number");
      return;
    }

    if (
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

                    {isEggProduct ? (
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Available Eggs
                          </p>
                          <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
                            {formatQuantity(availableStock)}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Available Trays
                          </p>
                          <p className="mt-1 text-lg font-bold text-green-700 dark:text-green-400">
                            {formatQuantity(availableTrays)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm font-medium text-green-700 dark:text-green-400">
                        Available: {formatQuantity(availableStock)}{" "}
                        {selectedProduct.unit_of_measure}
                      </p>
                    )}
                  </div>
                </div>

                {isEggProduct && (
                  <div className="mt-3 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-600 dark:bg-gray-700/50 dark:text-gray-300">
                    {availableTrays} full trays
                    {availableLooseEggs > 0 &&
                      ` + ${availableLooseEggs} loose eggs`}
                    {" "}({EGGS_PER_TRAY} eggs per tray)
                  </div>
                )}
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
                    </option>
                  ))}
                </select>

                {shops.length === 0 && (
                  <p className="mt-1 text-xs text-amber-600">
                    No active shops available.
                  </p>
                )}
              </div>

              {/* EGG QUANTITY */}
              {isEggProduct ? (
                <div className="space-y-4">

                  <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                      Quantity to Dispatch{" "}
                      <span className="text-red-500">*</span>
                    </label>

                    <div className="grid grid-cols-2 gap-2 rounded-lg bg-gray-100 p-1 dark:bg-gray-700">
                      <button
                        type="button"
                        onClick={() => {
                          setEggEntryMode("trays");
                          setLooseEggs("");
                        }}
                        className={`flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                          eggEntryMode === "trays"
                            ? "bg-white text-green-700 shadow-sm dark:bg-gray-600 dark:text-green-400"
                            : "text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <Package className="h-4 w-4" />
                        Trays
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEggEntryMode("loose");
                          setTrays("");
                        }}
                        className={`flex items-center justify-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition ${
                          eggEntryMode === "loose"
                            ? "bg-white text-green-700 shadow-sm dark:bg-gray-600 dark:text-green-400"
                            : "text-gray-600 dark:text-gray-300"
                        }`}
                      >
                        <Egg className="h-4 w-4" />
                        Loose Eggs
                      </button>
                    </div>
                  </div>

                  {eggEntryMode === "trays" ? (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Number of Trays
                      </label>

                      <input
                        type="number"
                        min="1"
                        max={availableTrays}
                        step="1"
                        value={trays}
                        onChange={(e) => setTrays(e.target.value)}
                        required
                        placeholder="Enter number of trays"
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                      />

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Maximum: {availableTrays} full trays
                      </p>
                    </div>
                  ) : (
                    <div>
                      <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Number of Loose Eggs
                      </label>

                      <input
                        type="number"
                        min="1"
                        max={availableStock}
                        step="1"
                        value={looseEggs}
                        onChange={(e) => setLooseEggs(e.target.value)}
                        required
                        placeholder="Enter number of eggs"
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                      />

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Maximum: {formatQuantity(availableStock)} eggs
                      </p>
                    </div>
                  )}

                  {/* LIVE DISPATCH SUMMARY */}
                  <div className="rounded-xl border border-green-200 bg-green-50 p-4 dark:border-green-900/50 dark:bg-green-900/10">
                    <div className="flex items-center gap-2">
                      <Egg className="h-4 w-4 text-green-700 dark:text-green-400" />
                      <p className="text-sm font-semibold text-green-800 dark:text-green-400">
                        Dispatch Summary
                      </p>
                    </div>

                    <div className="mt-3 space-y-2 text-sm">
                      <div className="flex justify-between text-gray-600 dark:text-gray-300">
                        <span>Full trays</span>
                        <span className="font-medium">
                          {formatQuantity(dispatchTrays)}
                        </span>
                      </div>

                      <div className="flex justify-between text-gray-600 dark:text-gray-300">
                        <span>Loose eggs</span>
                        <span className="font-medium">
                          {formatQuantity(dispatchLooseEggs)}
                        </span>
                      </div>

                      <div className="my-2 border-t border-green-200 dark:border-green-900/50" />

                      <div className="flex justify-between">
                        <span className="font-semibold text-gray-800 dark:text-white">
                          Total Eggs
                        </span>
                        <span className="text-lg font-bold text-green-700 dark:text-green-400">
                          {formatQuantity(dispatchQuantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* NORMAL PRODUCT QUANTITY */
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
              )}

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
