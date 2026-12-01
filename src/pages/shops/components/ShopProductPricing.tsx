
import { useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Loader2,
  Package,
  Tag,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { useShopProductPrices } from "../../../hooks/useShopProductPrices";
import { getProducts, type Product } from "../../../services/product";

import { useEffect } from "react";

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
  const [sellingPrice, setSellingPrice] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === productId),
    [products, productId]
  );

  const existingPrice = useMemo(
    () => prices.find((price) => price.product_id === productId),
    [prices, productId]
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-MW", {
      style: "currency",
      currency: "MWK",
      maximumFractionDigits: 2,
    }).format(amount);

  const handleProductChange = (value: string) => {
    setProductId(value);

    const existing = prices.find(
      (price) => price.product_id === value
    );

    setSellingPrice(
      existing ? String(existing.selling_price) : ""
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amount = Number(sellingPrice);

    if (!productId) {
      toast.error("Please select a product");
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
        selling_price: amount,
      });

      toast.success(
        existingPrice
          ? "Product price updated successfully"
          : "Product price added successfully"
      );

      setProductId("");
      setSellingPrice("");
    } catch (err: any) {
      toast.error(err.message || "Failed to save product price");
    } finally {
      setSubmitting(false);
    }
  };

  const getProductName = (productId: string) => {
    const product = products.find(
      (product) => product.id === productId
    );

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
              Set a selling price for this shop
            </p>
          </div>
        </div>

        {!isShopActive && (
          <div className="mb-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 p-3 text-sm text-amber-700 dark:text-amber-300">
            This shop is inactive. Product prices cannot be changed.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    {product.name} ({product.product_code})
                  </option>
                ))}
              </select>
            </div>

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
                disabled={!isShopActive || !productId || submitting}
                className="w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-3 py-2.5 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
          </div>

          {selectedProduct && existingPrice && (
            <p className="text-sm text-blue-600 dark:text-blue-400">
              Current price: {formatCurrency(existingPrice.selling_price)}.
              Saving will update this price.
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={
                !isShopActive ||
                submitting ||
                !productId ||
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
              {prices.length} priced product(s)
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
                    Unit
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
                      {price.product?.name || getProductName(price.product_id)}
                    </td>
                    <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                      {price.product?.product_code || "—"}
                    </td>
                    <td className="px-5 py-4 text-gray-500 dark:text-gray-400">
                      {price.product?.unit_of_measure || "—"}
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
