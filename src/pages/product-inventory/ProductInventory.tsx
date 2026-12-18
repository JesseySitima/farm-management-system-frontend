
import { useState } from "react";
import {
  RefreshCw,
  Loader2,
} from "lucide-react";

import { useProductStock } from "../../hooks/useProductStock";
import { useProductTransfers } from "../../hooks/useProductTransfers";

import type {
  CreateProductTransferData,
} from "../../services/productTransfers";

import StockOverview from "./components/StockOverview";
import MovementHistory from "./components/MovementHistory";
import TransferManagement from "./components/TransferManagement";

type InventoryView =
  | "farm"
  | "shop"
  | "transit"
  | "movements"
  | "transfers";

function ProductInventory() {
  const [activeTab, setActiveTab] =
    useState<InventoryView>("farm");

  // PRODUCT STOCK
  const {
    farmStock,
    shopStock,
    transitStock,
    movements,
    loading,
    error,
    fetchStock,
  } = useProductStock();

  // PRODUCT TRANSFERS
  const {
    transfers,
    loading: transfersLoading,
    error: transfersError,
    fetchTransfers,
    addTransfer,
    dispatchTransfer,
  } = useProductTransfers();

  // REFRESH STOCK AND TRANSFERS
  const refreshAll = async () => {
    await Promise.all([
      fetchStock(),
      fetchTransfers(),
    ]);
  };

  // CREATE AND DISPATCH PRODUCT TRANSFER
  const handleDispatch = async (
    data: CreateProductTransferData
  ) => {
    const transfer = await addTransfer(data);

    await dispatchTransfer(transfer.id);

    await refreshAll();

    return transfer;
  };

  const isRefreshing = loading || transfersLoading;

  const viewOptions = [
    { value: "farm", label: "Farm Stock" },
    { value: "shop", label: "Shop Stock" },
    { value: "transit", label: "In Transit" },
    { value: "movements", label: "Movement History" },
    { value: "transfers", label: "Transfer Management" },
  ];

  const activeViewLabel =
    viewOptions.find((option) => option.value === activeTab)?.label;

  return (
    <div className="space-y-6">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Product Inventory
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor and manage product stock across farms, shops and transfers.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isRefreshing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <RefreshCw className="h-4 w-4" />
          )}

          Refresh All
        </button>
      </div>

      {/* ERROR MESSAGES */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          Stock: {error}
        </div>
      )}

      {transfersError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-400">
          Transfers: {transfersError}
        </div>
      )}

      {/* INVENTORY VIEW SELECTOR */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor="inventory-view"
            className="block text-sm font-semibold text-gray-900 dark:text-white"
          >
            Inventory View
          </label>

          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Select the inventory section you want to manage.
          </p>
        </div>

        <select
          id="inventory-view"
          value={activeTab}
          onChange={(e) =>
            setActiveTab(e.target.value as InventoryView)
          }
          className="w-full rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 outline-none transition focus:border-green-500 focus:ring-2 focus:ring-green-500/20 dark:border-gray-600 dark:bg-gray-900 dark:text-gray-200 sm:w-64"
        >
          {viewOptions.map((option) => (
            <option
              key={option.value}
              value={option.value}
            >
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {/* SELECTED INVENTORY VIEW */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800 sm:p-6">

        {/* SECTION HEADER */}
        <div className="mb-5 border-b border-gray-200 pb-4 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
            {activeViewLabel}
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            {activeTab === "farm" &&
              "View available product stock across your farms."}

            {activeTab === "shop" &&
              "View product stock currently available in your shops."}

            {activeTab === "transit" &&
              "Monitor product stock currently being transferred."}

            {activeTab === "movements" &&
              "Review product stock receipts, issues and adjustments."}

            {activeTab === "transfers" &&
              "Manage and monitor product transfers between locations."}
          </p>
        </div>

        {/* FARM STOCK */}
        {activeTab === "farm" && (
          <StockOverview
            balances={farmStock}
            loading={loading}
            error={error}
            fetchStock={fetchStock}
            allowDispatch
            onDispatch={handleDispatch}
          />
        )}

        {/* SHOP STOCK */}
        {activeTab === "shop" && (
          <StockOverview
            balances={shopStock}
            loading={loading}
            error={error}
            fetchStock={fetchStock}
          />
        )}

        {/* IN TRANSIT */}
        {activeTab === "transit" && (
          <StockOverview
            balances={transitStock}
            loading={loading}
            error={error}
            fetchStock={fetchStock}
          />
        )}

        {/* MOVEMENT HISTORY */}
        {activeTab === "movements" && (
          <MovementHistory
            movements={movements}
            loading={loading}
          />
        )}

        {/* TRANSFER MANAGEMENT */}
        {activeTab === "transfers" && (
          <TransferManagement
            transfers={transfers}
            loading={transfersLoading}
            error={transfersError}
            fetchTransfers={fetchTransfers}
          />
        )}

      </div>
    </div>
  );
}

export default ProductInventory;
