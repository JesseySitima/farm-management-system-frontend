
import { useState } from "react";
import {
  Boxes,
  Warehouse,
  Store,
  Truck,
  History,
  RefreshCw,
  Loader2,
  ArrowLeftRight,
} from "lucide-react";

import { useProductStock } from "../../hooks/useProductStock";
import { useProductTransfers } from "../../hooks/useProductTransfers";

import type {
  CreateProductTransferData,
} from "../../services/productTransfers";

import StockOverview from "./components/StockOverview";
import MovementHistory from "./components/MovementHistory";
import TransferManagement from "./components/TransferManagement";

function ProductInventory() {
  const [activeTab, setActiveTab] = useState("overview");

  // PRODUCT STOCK
  const {
    balances,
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
    await Promise.all([fetchStock(), fetchTransfers()]);
  };

  // CREATE AND DISPATCH PRODUCT TRANSFER
  const handleDispatch = async (
    data: CreateProductTransferData
  ) => {
    // First create the transfer
    const transfer = await addTransfer(data);

    // Then dispatch it immediately
    await dispatchTransfer(transfer.id);

    // Refresh stock balances, movements and transfer records
    await refreshAll();

    return transfer;
  };

  // INVENTORY TABS
  const tabs = [
    {
      id: "overview",
      label: "Stock Overview",
      icon: Boxes,
      count: balances.length,
    },
    {
      id: "farm",
      label: "Farm Stock",
      icon: Warehouse,
      count: farmStock.length,
    },
    {
      id: "shop",
      label: "Shop Stock",
      icon: Store,
      count: shopStock.length,
    },
    {
      id: "transit",
      label: "In Transit",
      icon: Truck,
      count: transitStock.length,
    },
    {
      id: "movements",
      label: "Movement History",
      icon: History,
      count: movements.length,
    },
    {
      id: "transfers",
      label: "Transfers",
      icon: ArrowLeftRight,
      count: transfers.length,
    },
  ];

  const isRefreshing = loading || transfersLoading;

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Product Inventory
          </h1>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Monitor product stock across farms, shops and transfers.
          </p>
        </div>

        <button
          type="button"
          onClick={refreshAll}
          disabled={isRefreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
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

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;

          const tabLoading =
            tab.id === "transfers" ? transfersLoading : loading;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full rounded-xl border p-4 text-left transition ${
                activeTab === tab.id
                  ? "border-green-500 bg-green-50 dark:border-green-500 dark:bg-green-900/20"
                  : "border-gray-200 bg-white hover:border-green-300 dark:border-gray-700 dark:bg-gray-800"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/30">
                  <Icon className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>

                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {tabLoading ? "—" : tab.count}
                </span>
              </div>

              <p className="mt-3 text-sm font-medium text-gray-600 dark:text-gray-300">
                {tab.label}
              </p>
            </button>
          );
        })}
      </div>

      {/* SELECTED INVENTORY VIEW */}
      <div className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-800">
        {/* ALL STOCK */}
        {activeTab === "overview" && (
          <StockOverview
            balances={balances}
            loading={loading}
            error={error}
            fetchStock={fetchStock}
          />
        )}

        {/* FARM STOCK WITH DISPATCH */}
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

        {/* STOCK IN TRANSIT */}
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

        {/* TRANSFER RECORDS */}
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
