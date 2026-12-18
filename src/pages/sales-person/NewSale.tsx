
import { useMemo, useState, type FormEvent } from "react";
import {
  Search,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Loader2,
  RefreshCw,
  Store,
  Package,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";

import { useSaleProducts } from "../../hooks/useSaleProducts";
import { useSales } from "../../hooks/useSales";
import type { CreateSaleItem, PaymentMethod } from "../../services/sales";

interface CartItem {
  product_id: string;
  selling_unit_id: string;
  product_name: string;
  unit_of_measure: string;
  selling_unit_name: string;
  conversion_factor: number;
  selling_price: number;
  available_stock: number;
  quantity: number;
}

function NewSale() {
  const {
    shop,
    saleableProducts,
    productsWithoutPrice,
    loading: productsLoading,
    error: productsError,
    refresh,
  } = useSaleProducts();

  const { addSale, submitting } = useSales();

  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [discount, setDiscount] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [notes, setNotes] = useState("");

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-MW", {
      style: "currency",
      currency: "MWK",
      maximumFractionDigits: 2,
    }).format(amount);

  const formatQuantity = (quantity: number) =>
    Number(quantity.toFixed(2)).toString();

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim();

    if (!term) return saleableProducts;

    return saleableProducts.filter(
      (product) =>
        product.product_name.toLowerCase().includes(term) ||
        product.product_id.toLowerCase().includes(term),
    );
  }, [saleableProducts, search]);

  const subtotal = cart.reduce(
    (total, item) => total + item.selling_price * item.quantity,
    0,
  );

  const discountAmount = Math.max(0, Number(discount) || 0);
  const total = Math.max(0, subtotal - discountAmount);

  // Calculate the stock already reserved in the cart for a product.
  const getRemainingStock = (productId: string) => {
    const product = saleableProducts.find(
      (item) => item.product_id === productId,
    );

    if (!product) return 0;

    const reservedStock = cart
      .filter((item) => item.product_id === productId)
      .reduce(
        (sum, item) => sum + item.quantity * item.conversion_factor,
        0,
      );

    return Math.max(0, product.available_stock - reservedStock);
  };

  const addToCart = (
    product: (typeof saleableProducts)[number],
    sellingUnitId: string,
  ) => {
    const sellingUnit = product.selling_units.find(
      (unit) => unit.id === sellingUnitId,
    );

    if (!sellingUnit) {
      toast.error("Please select a valid selling unit.");
      return;
    }

    const remainingStock = getRemainingStock(product.product_id);

    if (sellingUnit.conversion_factor > remainingStock) {
      toast.error("Insufficient stock for this selling unit.");
      return;
    }

    setCart((current) => {
      const existing = current.find(
        (item) =>
          item.product_id === product.product_id &&
          item.selling_unit_id === sellingUnit.id,
      );

      if (existing) {
        const newBaseQuantity =
          (existing.quantity + 1) * sellingUnit.conversion_factor;

        const otherReservedStock = current
          .filter(
            (item) =>
              item.product_id === product.product_id &&
              item.selling_unit_id !== sellingUnit.id,
          )
          .reduce(
            (sum, item) => sum + item.quantity * item.conversion_factor,
            0,
          );

        if (
          newBaseQuantity + otherReservedStock >
          product.available_stock
        ) {
          toast.error("You cannot exceed the available stock.");
          return current;
        }

        return current.map((item) =>
          item.product_id === product.product_id &&
          item.selling_unit_id === sellingUnit.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...current,
        {
          product_id: product.product_id,
          selling_unit_id: sellingUnit.id,
          product_name: product.product_name,
          unit_of_measure: product.unit_of_measure,
          selling_unit_name: sellingUnit.unit_name,
          conversion_factor: sellingUnit.conversion_factor,
          selling_price: sellingUnit.selling_price,
          available_stock: product.available_stock,
          quantity: 1,
        },
      ];
    });
  };

  const updateQuantity = (
    productId: string,
    sellingUnitId: string,
    quantity: number,
  ) => {
    if (!Number.isFinite(quantity) || quantity <= 0) return;

    setCart((current) => {
      const target = current.find(
        (item) =>
          item.product_id === productId &&
          item.selling_unit_id === sellingUnitId,
      );

      if (!target) return current;

      const otherReservedStock = current
        .filter(
          (item) =>
            item.product_id === productId &&
            item.selling_unit_id !== sellingUnitId,
        )
        .reduce(
          (sum, item) => sum + item.quantity * item.conversion_factor,
          0,
        );

      const requiredStock = quantity * target.conversion_factor;

      if (
        requiredStock + otherReservedStock >
        target.available_stock
      ) {
        toast.error("Quantity exceeds the available stock.");
        return current;
      }

      return current.map((item) =>
        item.product_id === productId &&
        item.selling_unit_id === sellingUnitId
          ? { ...item, quantity }
          : item,
      );
    });
  };

  const removeFromCart = (
    productId: string,
    sellingUnitId: string,
  ) => {
    setCart((current) =>
      current.filter(
        (item) =>
          !(
            item.product_id === productId &&
            item.selling_unit_id === sellingUnitId
          ),
      ),
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!shop?.id) {
      toast.error("No shop has been assigned to your account.");
      return;
    }

    if (cart.length === 0) {
      toast.error("Add at least one product to the sale.");
      return;
    }

    if (discountAmount > subtotal) {
      toast.error("Discount cannot exceed the subtotal.");
      return;
    }

    const items: CreateSaleItem[] = cart.map((item) => ({
      product_id: item.product_id,
      selling_unit_id: item.selling_unit_id,
      quantity: item.quantity,
    }));

    try {
      await addSale({
        shop_id: shop.id,
        items,
        payment_method: paymentMethod,
        discount_amount: discountAmount,
        notes: notes.trim() || undefined,
      });

      toast.success("Sale completed successfully!");

      setCart([]);
      setDiscount("0");
      setNotes("");
      setPaymentMethod("cash");
      setSearch("");

      await refresh();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to complete sale.",
      );
    }
  };

  if (productsLoading && !shop) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            New Sale
          </h1>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Select products, choose selling units and complete the sale.
          </p>
        </div>

        <button
          type="button"
          onClick={refresh}
          disabled={productsLoading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
        >
          <RefreshCw
            className={`h-4 w-4 ${productsLoading ? "animate-spin" : ""}`}
          />
          Refresh Stock
        </button>
      </div>

      {/* Assigned Shop */}
      <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
        <div className="rounded-lg bg-green-100 p-3 dark:bg-green-900/30">
          <Store className="h-6 w-6 text-green-700 dark:text-green-400" />
        </div>

        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
            Assigned Shop
          </p>
          <p className="font-semibold text-gray-900 dark:text-white">
            {shop?.name || "No shop assigned"}
          </p>
       
        </div>
      </div>

      {productsError && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-400">
          {productsError}
        </div>
      )}

      {!shop ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-900/50 dark:bg-amber-950/20">
          <Store className="mx-auto h-9 w-9 text-amber-600" />
          <h3 className="mt-3 font-semibold text-gray-900 dark:text-white">
            No shop assigned
          </h3>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            Please contact your administrator to assign a shop to your account.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Product Selection */}
          <div className="space-y-4 xl:col-span-2">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Available Products
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {saleableProducts.length} products available for sale
              </p>
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {productsLoading ? (
              <div className="flex justify-center rounded-xl border border-gray-200 p-10 dark:border-gray-700">
                <Loader2 className="h-6 w-6 animate-spin text-green-600" />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="rounded-xl border border-gray-200 bg-white p-10 text-center dark:border-gray-700 dark:bg-gray-800">
                <Package className="mx-auto h-10 w-10 text-gray-400" />
                <p className="mt-3 font-medium text-gray-700 dark:text-gray-300">
                  No products available
                </p>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Try another search or check your shop stock and pricing.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredProducts.map((product) => {
                  const remainingStock = getRemainingStock(product.product_id);

                  return (
                    <div
                      key={product.product_id}
                      className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-gray-900 dark:text-white">
                            {product.product_name}
                          </h3>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Stock: {formatQuantity(product.available_stock)}{" "}
                            {product.unit_of_measure}
                          </p>
                        </div>

                        <Package className="h-5 w-5 shrink-0 text-gray-400" />
                      </div>

                      <div className="mt-3 rounded-lg bg-gray-50 p-3 dark:bg-gray-700/40">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                          Selling prices
                        </p>

                        <div className="space-y-2">
                          {product.selling_units.map((unit) => {
                            const cartItem = cart.find(
                              (item) =>
                                item.product_id === product.product_id &&
                                item.selling_unit_id === unit.id,
                            );

                            const canAdd =
                              remainingStock >= unit.conversion_factor;

                            return (
                              <div
                                key={unit.id}
                                className="flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                                    {unit.unit_name}
                                   
                                  </p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {formatCurrency(unit.selling_price)}
                                    {unit.conversion_factor !== 1 &&
                                      ` · ${formatQuantity(unit.conversion_factor)} ${product.unit_of_measure}`}
                                  </p>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    addToCart(product, unit.id)
                                  }
                                  disabled={!canAdd}
                                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Plus className="h-3.5 w-3.5" />
                                  {cartItem ? "Add more" : "Add"}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between text-xs">
                        <span className="text-gray-500 dark:text-gray-400">
                          Available for new items
                        </span>
                        <span className="font-semibold text-gray-700 dark:text-gray-300">
                          {formatQuantity(remainingStock)}{" "}
                          {product.unit_of_measure}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {productsWithoutPrice.length > 0 && (
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 dark:border-amber-900/50 dark:bg-amber-950/20">
                <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                  {productsWithoutPrice.length} stocked product(s) have no
                  selling price configured.
                </p>
                <p className="mt-1 text-xs text-amber-700 dark:text-amber-400">
                  These products cannot be sold until an administrator
                  configures their shop prices.
                </p>
              </div>
            )}
          </div>

          {/* Sale Cart */}
          <div className="xl:col-span-1">
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-green-600" />
                  <h2 className="font-semibold text-gray-900 dark:text-white">
                    Sale Cart
                  </h2>
                </div>

                <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
                  {cart.length} items
                </span>
              </div>

              {cart.length === 0 ? (
                <div className="rounded-lg bg-gray-50 px-4 py-10 text-center dark:bg-gray-700/30">
                  <ShoppingCart className="mx-auto h-8 w-8 text-gray-400" />
                  <p className="mt-2 text-sm font-medium text-gray-600 dark:text-gray-300">
                    Your cart is empty
                  </p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Add products to start a sale.
                  </p>
                </div>
              ) : (
                <div className="max-h-[380px] space-y-3 overflow-y-auto pr-1">
                  {cart.map((item) => (
                    <div
                      key={`${item.product_id}-${item.selling_unit_id}`}
                      className="rounded-lg border border-gray-200 p-3 dark:border-gray-700"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                            {item.product_name}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {item.selling_unit_name} ·{" "}
                            {formatCurrency(item.selling_price)} per unit
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            1 {item.selling_unit_name} ={" "}
                            {formatQuantity(item.conversion_factor)}{" "}
                            {item.unit_of_measure}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            removeFromCart(item.product_id, item.selling_unit_id)
                          }
                          className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product_id,
                                item.selling_unit_id,
                                item.quantity - 1,
                              )
                            }
                            disabled={item.quantity <= 1}
                            className="rounded-md border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                          >
                            <Minus className="h-3 w-3" />
                          </button>

                          <input
                            type="number"
                            min="1"
                            max={Math.floor(
                              item.available_stock / item.conversion_factor,
                            )}
                            step="1"
                            value={item.quantity}
                            onChange={(event) =>
                              updateQuantity(
                                item.product_id,
                                item.selling_unit_id,
                                Number(event.target.value),
                              )
                            }
                            className="w-16 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-center text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                          />

                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.product_id,
                                item.selling_unit_id,
                                item.quantity + 1,
                              )
                            }
                            disabled={
                              getRemainingStock(item.product_id) <
                              item.conversion_factor
                            }
                            className="rounded-md border border-gray-300 p-1.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-700"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                          {formatCurrency(item.quantity * item.selling_price)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3 border-t border-gray-200 pt-4 dark:border-gray-700">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Subtotal
                  </span>
                  <span className="font-medium text-gray-900 dark:text-white">
                    {formatCurrency(subtotal)}
                  </span>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Discount (MWK)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max={subtotal}
                    step="any"
                    value={discount}
                    onChange={(event) => setDiscount(event.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div className="flex justify-between text-sm">
                  <span className="text-gray-500 dark:text-gray-400">
                    Discount
                  </span>
                  <span className="font-medium text-red-600 dark:text-red-400">
                    - {formatCurrency(discountAmount)}
                  </span>
                </div>

                <div className="flex justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Total
                  </span>
                  <span className="text-xl font-bold text-green-700 dark:text-green-400">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Payment Method
                </label>
                <select
                  value={paymentMethod}
                  onChange={(event) =>
                    setPaymentMethod(event.target.value as PaymentMethod)
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                >
                  <option value="cash">Cash</option>
                  <option value="mobile_money">Mobile Money</option>
                  <option value="bank_transfer">Bank Transfer</option>
                  <option value="card">Card</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  placeholder="Additional sale notes..."
                  className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 outline-none focus:border-green-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                />
              </div>

              <button
                type="submit"
                disabled={
                  submitting ||
                  cart.length === 0 ||
                  !shop ||
                  discountAmount > subtotal
                }
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing Sale...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Complete Sale
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default NewSale;
