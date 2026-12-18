
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Loader2,
  Package,
  Tag,
  RefreshCw,
  Ruler,
} from "lucide-react";
import { toast } from "sonner";

import { useShopProductPrices } from "../../../hooks/useShopProductPrices";
import {
  getSellingUnitsByProduct,
  type ProductSellingUnit,
} from "../../../services/shopProductPrices";
import { getProducts, type Product } from "../../../services/product";

interface ShopProductPricingProps {
  shopId: string;
  isShopActive: boolean;
}

function ShopProductPricing({
  shopId,
  isShopActive,
}: ShopProductPricingProps) {
  const {
    prices,
    loading,
    error,
    fetchPrices,
    savePrice,
  } = useShopProductPrices(shopId);

  const [products, setProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  const [productId, setProductId] = useState("");
  const [sellingUnits, setSellingUnits] = useState<ProductSellingUnit[]>([]);
  const [unitsLoading, setUnitsLoading] = useState(false);

  const [sellingUnitId, setSellingUnitId] = useState("");
  const [sellingPrice, setSellingPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // LOAD PRODUCTS
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        const data = await getProducts();

        setProducts(data.filter((product) => product.is_active));
      } catch (err: any) {
        toast.error(
          err.response?.data?.message || "Failed to load products"
        );
      } finally {
        setProductsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // LOAD SELLING UNITS WHEN PRODUCT CHANGES
  useEffect(() => {
    if (!productId) {
      setSellingUnits([]);
      setSellingUnitId("");
      setSellingPrice("");
      return;
    }

    const fetchUnits = async () => {
      try {
        setUnitsLoading(true);
        setSellingUnits([]);
        setSellingUnitId("");
        setSellingPrice("");

        const data = await getSellingUnitsByProduct(productId);

        setSellingUnits(data);

        // Select default selling unit automatically
        const defaultUnit = data.find((unit) => unit.is_default);

        if (defaultUnit) {
          setSellingUnitId(defaultUnit.id);
        } else if (data.length > 0) {
          setSellingUnitId(data[0].id);
        }
      } catch (err: any) {
        toast.error(
          err.response?.data?.message ||
            "Failed to load product selling units"
        );
      } finally {
        setUnitsLoading(false);
      }
    };

    fetchUnits();
  }, [productId]);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === productId),
    [products, productId]
  );

  const selectedUnit = useMemo(
    () => sellingUnits.find((unit) => unit.id === sellingUnitId),
    [sellingUnits, sellingUnitId]
  );

  // FIND PRICE FOR THE SELECTED PRODUCT AND SELLING UNIT
  const existingPrice = useMemo(
    () =>
      prices.find(
        (price) =>
          price.product_id === productId &&
          price.selling_unit_id === sellingUnitId
      ),
    [prices, productId, sellingUnitId]
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-MW", {
      style: "currency",
      currency: "MWK",
      maximumFractionDigits: 2,
    }).format(amount);

  // HANDLE PRODUCT SELECTION
  const handleProductChange = (value: string) => {
    setProductId(value);
    setSellingUnits([]);
    setSellingUnitId("");
    setSellingPrice("");
  };

  // HANDLE SELLING UNIT SELECTION
  const handleSellingUnitChange = (value: string) => {
    setSellingUnitId(value);

    const existing = prices.find(
      (price) =>
        price.product_id === productId &&
        price.selling_unit_id === value
    );

    setSellingPrice(
      existing ? String(existing.selling_price) : ""
    );
  };

  // HANDLE PRICE SUBMISSION
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amount = Number(sellingPrice);

    if (!productId) {
      toast.error("Please select a product");
      return;
    }

    if (!sellingUnitId) {
      toast.error("Please select a selling unit");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Enter a valid selling price greater than zero");
      return;
    }

    try {
      setSubmitting(true);

      await savePrice({
        shop_id: shopId,
        product_id: productId,
        selling_unit_id: sellingUnitId,
        selling_price: amount,
      });

      toast.success(
        existingPrice
          ? "Selling unit price updated successfully"
          : "Selling unit price added successfully"
      );

      await fetchPrices();

      setSellingPrice("");
    } catch (err: any) {
      toast.error(err.message || "Failed to save product price");
    } finally {
      setSubmitting(false);
    }
  };

  const getProductName = (id: string) => {
    const product = products.find((item) => item.id === id);
    return product?.name || "Unknown product";
  };

  if (loading || productsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-green-600" />
        <span className="ml-2 text-sm text-gray-500 dark:text-gray-400">
          Loading product pricing...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* SET PRODUCT PRICE */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-5">
        <div className="flex items-center gap-3 mb-5">
          <div className="p-2 rounded-lg bg-green-100 dark:bg-green-900/30">
            <Tag className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Set Product Selling Price
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Configure different prices for each selling unit in this shop.
            </p>
          </div>
        </div>

        {!isShopActive && (
          <div className="mb-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-700 dark:text-amber-300">
            This shop is inactive. Product prices cannot be changed.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* PRODUCT */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Product
              </label>

              <select
                value={productId}
                onChange={(e) => handleProductChange(e.target.value)}
                disabled={!isShopActive || submitting}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Select a product</option>

                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>

            {/* SELLING UNIT */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Selling Unit
              </label>

              <select
                value={sellingUnitId}
                onChange={(e) => handleSellingUnitChange(e.target.value)}
                disabled={
                  !isShopActive ||
                  !productId ||
                  unitsLoading ||
                  sellingUnits.length === 0 ||
                  submitting
                }
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">
                  {unitsLoading ? "Loading units..." : "Select selling unit"}
                </option>

                {sellingUnits.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.unit_name} ({unit.conversion_factor}{" "}
                    {selectedProduct?.unit_of_measure || "units"})
                    {unit.is_default ? " - Default" : ""}
                  </option>
                ))}
              </select>
            </div>

            {/* SELLING PRICE */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Selling Price (MWK)
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={sellingPrice}
                onChange={(e) => setSellingPrice(e.target.value)}
                placeholder="Enter selling price"
                disabled={
                  !isShopActive ||
                  !productId ||
                  !sellingUnitId ||
                  unitsLoading ||
                  submitting
                }
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {/* UNIT INFORMATION */}
          {selectedUnit && (
            <div className="flex items-start gap-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 p-3 text-sm text-blue-700 dark:text-blue-300">
              <Ruler className="w-4 h-4 mt-0.5 shrink-0" />

              <p>
                One {selectedUnit.unit_name} represents{" "}
                <strong>{selectedUnit.conversion_factor}</strong>{" "}
                {selectedProduct?.unit_of_measure || "base units"}.
                {selectedUnit.is_default &&
                  " This is the default selling unit."}
              </p>
            </div>
          )}

          {selectedProduct && existingPrice && (
            <p className="text-sm text-blue-600 dark:text-blue-400">
              Current price for {existingPrice.selling_unit.unit_name}:{" "}
              {formatCurrency(existingPrice.selling_price)}.
              Saving will update this price.
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                !isShopActive ||
                submitting ||
                unitsLoading ||
                !productId ||
                !sellingUnitId ||
                !sellingPrice
              }
              className="inline-flex items-center gap-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed px-4 py-2.5 text-sm font-medium text-white transition-colors"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}

              {existingPrice ? "Update Price" : "Add Price"}
            </button>
          </div>
        </form>
      </div>

      {/* CURRENT PRODUCT PRICES */}
      <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-white">
              Shop Product Prices
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {prices.length} selling unit price(s) configured
            </p>
          </div>

          <button
            type="button"
            onClick={fetchPrices}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500"
            title="Refresh prices"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {error ? (
          <div className="p-6 text-center">
            <p className="text-sm text-red-600 dark:text-red-400">
              {error}
            </p>

            <button
              onClick={fetchPrices}
              className="mt-3 text-sm text-green-600 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : prices.length === 0 ? (
          <div className="p-10 text-center">
            <Package className="w-10 h-10 mx-auto mb-3 text-gray-400" />

            <p className="font-medium text-gray-900 dark:text-white">
              No product prices configured
            </p>

            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Add a selling price to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-gray-800/70">
                <tr>
                  <th className="px-5 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    Product
                  </th>

                  <th className="px-5 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    Product Code
                  </th>

                  <th className="px-5 py-3 text-left font-medium text-gray-500 dark:text-gray-400">
                    Selling Unit
                  </th>

                  <th className="px-5 py-3 text-center font-medium text-gray-500 dark:text-gray-400">
                    Conversion
                  </th>

                  <th className="px-5 py-3 text-right font-medium text-gray-500 dark:text-gray-400">
                    Selling Price
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {prices.map((price) => (
                  <tr
                    key={price.id}
                    className="hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-900 dark:text-white">
                      {price.product?.name ||
                        getProductName(price.product_id)}
                    </td>

                    <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                      {price.product?.product_code || "—"}
                    </td>

                    <td className="px-5 py-4 text-gray-700 dark:text-gray-300">
                      {price.selling_unit?.unit_name || "—"}
                      {price.selling_unit?.is_default && (
                        <span className="ml-2 text-xs text-green-600 dark:text-green-400">
                          Default
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-center text-gray-500 dark:text-gray-400">
                      {price.selling_unit?.conversion_factor ?? "—"}{" "}
                      {price.product?.unit_of_measure || "units"}
                    </td>

                    <td className="px-5 py-4 text-right font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(Number(price.selling_price))}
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

export default ShopProductPricing;
