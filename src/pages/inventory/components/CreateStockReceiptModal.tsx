
import { useState, type FormEvent } from "react";
import {
  X,
  PackageCheck,
  Plus,
  Trash2,
  Loader2,
  Search,
  ChevronDown,
  ShoppingCart,
} from "lucide-react";
import { toast } from "sonner";

import { createStockReceipt } from "../../../services/stockReceipts";
import { useFarms } from "../../../hooks/useFarms";
import { useSuppliers } from "../../../hooks/useSuppliers";
import { useInventoryItems } from "../../../hooks/useInventoryItems";

interface CreateStockReceiptModalProps {
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
}

interface CartItemRow {
  rowId: number;
  inventory_item_id: string;
  quantity: string;
  unit_cost: string;
}

const getToday = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const CreateStockReceiptModal = ({
  onClose,
  onSuccess,
}: CreateStockReceiptModalProps) => {
  const { farms, loading: loadingFarms } = useFarms();
  const { suppliers, loading: loadingSuppliers } = useSuppliers();
  const { items, loading: loadingItems } = useInventoryItems();

  const [farmId, setFarmId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [receivedDate, setReceivedDate] = useState(getToday());
  const [supplierReference, setSupplierReference] = useState("");
  const [notes, setNotes] = useState("");

  // Cart state
  const [cartItems, setCartItems] = useState<CartItemRow[]>([]);
  const [nextRowId, setNextRowId] = useState(1);

  // Item selection state
  const [selectedInventoryItemId, setSelectedInventoryItemId] = useState("");
  const [itemSearch, setItemSearch] = useState("");
  const [openItemDropdown, setOpenItemDropdown] = useState(false);

  // New item input state
  const [itemQuantity, setItemQuantity] = useState("");
  const [itemUnitCost, setItemUnitCost] = useState("");

  const [saving, setSaving] = useState(false);

  const loadingOptions = loadingFarms || loadingSuppliers || loadingItems;

  const activeFarms = farms.filter((farm) => farm.is_active);
  const activeSuppliers = suppliers.filter((supplier) => supplier.is_active);
  const activeItems = items.filter((item) => item.is_active);

  const selectedItem = activeItems.find(
    (item) => item.id === selectedInventoryItemId
  );

  const filteredItems = activeItems.filter((item) => {
    const searchTerm = itemSearch.toLowerCase().trim();

    return (
      item.name.toLowerCase().includes(searchTerm) ||
      item.id.toLowerCase().includes(searchTerm) ||
      (item.item_code || "").toLowerCase().includes(searchTerm)
    );
  });

  const getLineTotal = (item: CartItemRow) => {
    const quantity = Number(item.quantity);
    const unitCost = Number(item.unit_cost);

    if (
      !item.quantity ||
      !item.unit_cost ||
      !Number.isFinite(quantity) ||
      !Number.isFinite(unitCost)
    ) {
      return 0;
    }

    return quantity * unitCost;
  };

  const totalValue = cartItems.reduce(
    (total, item) => total + getLineTotal(item),
    0
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-MW", {
      style: "currency",
      currency: "MWK",
      maximumFractionDigits: 2,
    }).format(amount);

  // Add selected inventory item to cart
  const addToCart = () => {
    if (!selectedInventoryItemId) {
      toast.error("Please select an inventory item.");
      return;
    }

    const quantity = Number(itemQuantity);
    const unitCost = Number(itemUnitCost);

    if (
      !itemQuantity ||
      !Number.isFinite(quantity) ||
      quantity <= 0
    ) {
      toast.error("Please enter a valid quantity greater than zero.");
      return;
    }

    if (
      !itemUnitCost ||
      !Number.isFinite(unitCost) ||
      unitCost < 0
    ) {
      toast.error("Please enter a valid unit cost.");
      return;
    }

    const alreadyAdded = cartItems.some(
      (item) => item.inventory_item_id === selectedInventoryItemId
    );

    if (alreadyAdded) {
      toast.error("This inventory item is already in your cart. Update its existing row instead.");
      return;
    }

    setCartItems((current) => [
      ...current,
      {
        rowId: nextRowId,
        inventory_item_id: selectedInventoryItemId,
        quantity: itemQuantity,
        unit_cost: itemUnitCost,
      },
    ]);

    setNextRowId((current) => current + 1);

    // Reset item selection fields
    setSelectedInventoryItemId("");
    setItemSearch("");
    setItemQuantity("");
    setItemUnitCost("");
    setOpenItemDropdown(false);

    toast.success("Item added to cart.");
  };

  // Update cart item quantity or cost
  const updateCartItem = (
    rowId: number,
    field: "quantity" | "unit_cost",
    value: string
  ) => {
    setCartItems((current) =>
      current.map((item) =>
        item.rowId === rowId
          ? { ...item, [field]: value }
          : item
      )
    );
  };

  // Remove item from cart
  const removeCartItem = (rowId: number) => {
    setCartItems((current) =>
      current.filter((item) => item.rowId !== rowId)
    );
  };

  // Submit stock receipt
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!farmId) {
      toast.error("Please select a farm.");
      return;
    }

    if (!supplierId) {
      toast.error("Please select a supplier.");
      return;
    }

    if (!receivedDate) {
      toast.error("Please select the received date.");
      return;
    }

    if (cartItems.length === 0) {
      toast.error("Please add at least one inventory item to the cart.");
      return;
    }

    for (const item of cartItems) {
      const quantity = Number(item.quantity);
      const unitCost = Number(item.unit_cost);

      if (
        !Number.isFinite(quantity) ||
        quantity <= 0
      ) {
        toast.error("Every cart item must have a quantity greater than zero.");
        return;
      }

      if (
        !Number.isFinite(unitCost) ||
        unitCost < 0
      ) {
        toast.error("Every cart item must have a valid unit cost.");
        return;
      }
    }

    try {
      setSaving(true);

      const response = await createStockReceipt({
        farm_id: farmId,
        supplier_id: supplierId,
        received_date: receivedDate,
        supplier_reference: supplierReference.trim() || undefined,
        notes: notes.trim() || undefined,
        items: cartItems.map((item) => ({
          inventory_item_id: item.inventory_item_id,
          quantity: Number(item.quantity),
          unit_cost: Number(item.unit_cost),
        })),
      });

      if (response?.success === false) {
        throw new Error(
          response.message || "Failed to record stock receipt."
        );
      }

      toast.success(
        response?.message || "Stock receipt recorded successfully."
      );

      await onSuccess();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Failed to record stock receipt.";

      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={saving ? undefined : onClose}
    >
      <div
        className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-xl bg-white shadow-xl dark:bg-gray-900"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-2 dark:bg-green-950/40">
              <PackageCheck
                size={21}
                className="text-green-700 dark:text-green-400"
              />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Receive Stock
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Record a new delivery from a supplier.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="text-gray-400 hover:text-gray-600 disabled:opacity-50 dark:hover:text-gray-200"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-6 p-5">
            {loadingOptions ? (
              <div className="flex items-center justify-center py-8">
                <Loader2
                  size={22}
                  className="animate-spin text-green-700 dark:text-green-400"
                />
                <span className="ml-3 text-sm text-gray-500 dark:text-gray-400">
                  Loading farms, suppliers and inventory items...
                </span>
              </div>
            ) : (
              <>
                {/* Receipt Information */}
                <div>
                  <h3 className="mb-4 text-sm font-semibold text-gray-900 dark:text-gray-100">
                    Receipt Information
                  </h3>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {/* Farm */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Farm <span className="text-red-500">*</span>
                      </label>

                      <select
                        value={farmId}
                        onChange={(event) => setFarmId(event.target.value)}
                        required
                        disabled={saving}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900/40"
                      >
                        <option value="">Select a farm</option>
                        {activeFarms.map((farm) => (
                          <option key={farm.id} value={farm.id}>
                            {farm.name} ({farm.farm_code})
                          </option>
                        ))}
                      </select>

                      {activeFarms.length === 0 && (
                        <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                          No active farms available.
                        </p>
                      )}
                    </div>

                    {/* Supplier */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Supplier <span className="text-red-500">*</span>
                      </label>

                      <select
                        value={supplierId}
                        onChange={(event) => setSupplierId(event.target.value)}
                        required
                        disabled={saving}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900/40"
                      >
                        <option value="">Select a supplier</option>
                        {activeSuppliers.map((supplier) => (
                          <option key={supplier.id} value={supplier.id}>
                            {supplier.name}
                          </option>
                        ))}
                      </select>

                      {activeSuppliers.length === 0 && (
                        <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                          No active suppliers available.
                        </p>
                      )}
                    </div>

                    {/* Received Date */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Received Date <span className="text-red-500">*</span>
                      </label>

                      <input
                        type="date"
                        value={receivedDate}
                        onChange={(event) => setReceivedDate(event.target.value)}
                        required
                        disabled={saving}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900/40"
                      />
                    </div>

                    {/* Supplier Reference */}
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Supplier Reference
                      </label>

                      <input
                        type="text"
                        value={supplierReference}
                        onChange={(event) => setSupplierReference(event.target.value)}
                        placeholder="e.g. INV-2026-001"
                        disabled={saving}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40"
                      />
                    </div>
                  </div>
                </div>

                {/* Add Inventory Item */}
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/40">
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                      Add Inventory Item
                    </h3>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Select an item, enter its quantity and unit cost, then add it to your cart.
                    </p>
                  </div>

                  {activeItems.length === 0 ? (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                      No active inventory items are available. Please register an inventory item first.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {/* Searchable item selector */}
                      <div className="relative sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-400">
                          Inventory Item
                        </label>

                        <div className="relative">
                          <Search
                            size={16}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />

                          <input
                            type="text"
                            value={itemSearch}
                            onFocus={() => setOpenItemDropdown(true)}
                            onChange={(event) => {
                              setItemSearch(event.target.value);
                              setSelectedInventoryItemId("");
                              setOpenItemDropdown(true);
                            }}
                            placeholder="Search inventory items..."
                            disabled={saving}
                            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-9 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900/40"
                          />

                          <ChevronDown
                            size={16}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                          />
                        </div>

                        {openItemDropdown && (
                          <div className="absolute left-0 right-0 top-full z-30 mt-1 max-h-56 overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800">
                            {filteredItems.map((item) => (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  setSelectedInventoryItemId(item.id);
                                  setItemSearch(item.name);
                                  setOpenItemDropdown(false);
                                }}
                                className="flex w-full flex-col items-start border-b border-gray-100 px-3 py-2.5 text-left last:border-0 hover:bg-green-50 dark:border-gray-700 dark:hover:bg-gray-700"
                              >
                                <span className="text-sm font-medium text-gray-800 dark:text-gray-100">
                                  {item.name}
                                </span>
                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                  {item.unit_of_measure}
                                </span>
                              </button>
                            ))}

                            {filteredItems.length === 0 && (
                              <p className="px-3 py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                                No matching inventory items found.
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Quantity */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-400">
                          Quantity
                          {selectedItem
                            ? ` (${selectedItem.unit_of_measure})`
                            : ""}
                        </label>

                        <input
                          type="number"
                          min="0.000001"
                          step="any"
                          value={itemQuantity}
                          onChange={(event) => setItemQuantity(event.target.value)}
                          placeholder="e.g. 200"
                          disabled={saving}
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40"
                        />
                      </div>

                      {/* Unit Cost */}
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-gray-600 dark:text-gray-400">
                          Unit Cost (MWK)
                        </label>

                        <input
                          type="number"
                          min="0"
                          step="any"
                          value={itemUnitCost}
                          onChange={(event) => setItemUnitCost(event.target.value)}
                          placeholder="e.g. 1500"
                          disabled={saving}
                          className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40"
                        />
                      </div>

                      {/* Add to Cart */}
                      <div className="sm:col-span-2 lg:col-span-4">
                        <button
                          type="button"
                          onClick={addToCart}
                          disabled={saving}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                        >
                          <Plus size={16} />
                          Add to Cart
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Cart Items */}
                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <ShoppingCart
                          size={18}
                          className="text-green-700 dark:text-green-400"
                        />
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                          Cart Items
                        </h3>
                        <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800 dark:bg-green-950/50 dark:text-green-300">
                          {cartItems.length}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Review and manage the items included in this receipt.
                      </p>
                    </div>
                  </div>

                  {cartItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 px-4 py-10 text-center dark:border-gray-700">
                      <div className="mb-3 rounded-full bg-gray-100 p-3 dark:bg-gray-800">
                        <ShoppingCart
                          size={24}
                          className="text-gray-400"
                        />
                      </div>
                      <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Your cart is empty
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Select an inventory item above and click Add to Cart.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                      <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-gray-50 text-xs uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                          <tr>
                            <th className="px-4 py-3 font-semibold">#</th>
                            <th className="px-4 py-3 font-semibold">Inventory Item</th>
                            <th className="px-4 py-3 font-semibold">Quantity</th>
                            <th className="px-4 py-3 font-semibold">Unit Cost</th>
                            <th className="px-4 py-3 text-right font-semibold">Line Total</th>
                            <th className="px-4 py-3 text-center font-semibold">Action</th>
                          </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                          {cartItems.map((cartItem, index) => {
                            const inventoryItem = activeItems.find(
                              (item) => item.id === cartItem.inventory_item_id
                            );

                            return (
                              <tr
                                key={cartItem.rowId}
                                className="bg-white dark:bg-gray-900"
                              >
                                <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                                  {index + 1}
                                </td>

                                <td className="px-4 py-3">
                                  <p className="font-medium text-gray-900 dark:text-gray-100">
                                    {inventoryItem?.name || "Unknown item"}
                                  </p>
                                  <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
                                    {inventoryItem?.unit_of_measure || ""}
                                  </p>
                                </td>

                                <td className="px-4 py-3">
                                  <input
                                    type="number"
                                    min="0.000001"
                                    step="any"
                                    value={cartItem.quantity}
                                    onChange={(event) =>
                                      updateCartItem(
                                        cartItem.rowId,
                                        "quantity",
                                        event.target.value
                                      )
                                    }
                                    disabled={saving}
                                    className="w-28 rounded-md border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900/40"
                                  />
                                </td>

                                <td className="px-4 py-3">
                                  <input
                                    type="number"
                                    min="0"
                                    step="any"
                                    value={cartItem.unit_cost}
                                    onChange={(event) =>
                                      updateCartItem(
                                        cartItem.rowId,
                                        "unit_cost",
                                        event.target.value
                                      )
                                    }
                                    disabled={saving}
                                    className="w-32 rounded-md border border-gray-300 bg-white px-2.5 py-2 text-sm text-gray-900 outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:focus:ring-green-900/40"
                                  />
                                </td>

                                <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-gray-100">
                                  {formatCurrency(getLineTotal(cartItem))}
                                </td>

                                <td className="px-4 py-3 text-center">
                                  <button
                                    type="button"
                                    onClick={() => removeCartItem(cartItem.rowId)}
                                    disabled={saving}
                                    title="Remove item"
                                    className="inline-flex items-center justify-center rounded-md p-2 text-red-500 hover:bg-red-50 hover:text-red-700 disabled:opacity-50 dark:hover:bg-red-950/30 dark:hover:text-red-400"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Receipt Total */}
                <div className="flex items-center justify-between rounded-lg bg-green-50 p-4 dark:bg-green-950/30">
                  <div>
                    <p className="text-sm font-medium text-green-800 dark:text-green-300">
                      Total Receipt Value
                    </p>
                    <p className="mt-1 text-xs text-green-700 dark:text-green-400">
                      {cartItems.length} {cartItems.length === 1 ? "item" : "items"} in cart
                    </p>
                  </div>

                  <span className="text-xl font-bold text-green-800 dark:text-green-300">
                    {formatCurrency(totalValue)}
                  </span>
                </div>

                {/* Notes */}
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Notes
                  </label>

                  <textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Additional information about this delivery..."
                    rows={3}
                    maxLength={500}
                    disabled={saving}
                    className="w-full resize-none rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none placeholder:text-gray-400 focus:border-green-600 focus:ring-2 focus:ring-green-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-100 dark:placeholder:text-gray-500 dark:focus:ring-green-900/40"
                  />
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end gap-3 rounded-b-xl border-t border-gray-200 bg-gray-50 px-5 py-4 dark:border-gray-800 dark:bg-gray-800/70">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                saving ||
                loadingOptions ||
                activeFarms.length === 0 ||
                activeSuppliers.length === 0 ||
                cartItems.length === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving && (
                <Loader2 size={16} className="animate-spin" />
              )}
              {saving ? "Recording..." : "Record Stock Receipt"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateStockReceiptModal;
