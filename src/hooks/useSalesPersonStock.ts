
import { useCallback, useEffect, useState } from "react";

import {
  getShopByUser,
  type ShopUser,
} from "../services/shopUsers";

import {
  getShopProductStock,
  type ProductStockBalance,
} from "../services/productStock";

import {
  getProductTransfers,
  receiveProductTransfer,
  type ProductTransfer,
  type ReceiveProductTransferItem,
} from "../services/productTransfers";

export const useSalesPersonStock = () => {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");

  const userId = user.id as string | undefined;

  const [shopAssignment, setShopAssignment] = useState<ShopUser | null>(null);
  const [stock, setStock] = useState<ProductStockBalance[]>([]);
  const [incomingTransfers, setIncomingTransfers] = useState<ProductTransfer[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStockData = useCallback(async () => {
    if (!userId) {
      setError("Unable to identify the logged-in user.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Find the shop assigned to this Sales Person
      const assignment = await getShopByUser(userId);

      setShopAssignment(assignment);

      if (!assignment?.shop_id) {
        setStock([]);
        setIncomingTransfers([]);
        return;
      }

      // Load shop stock and transfers
      const [stockData, transferData] = await Promise.all([
        getShopProductStock(assignment.shop_id),
        getProductTransfers(),
      ]);

      setStock(stockData);

      // Only show dispatched transfers that have not been fully received
      const incoming = transferData.filter(
        (transfer) =>
          transfer.shop_id === assignment.shop_id &&
          transfer.dispatched_at &&
          !transfer.received_at
      );

      setIncomingTransfers(incoming);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load shop stock"
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const receiveStock = async (
    transferId: string,
    items: ReceiveProductTransferItem[]
  ) => {
    try {
      const result = await receiveProductTransfer(transferId, items);

      await fetchStockData();

      return result;
    } catch (err: any) {
      throw new Error(
        err.response?.data?.message ||
          err.message ||
          "Failed to receive stock"
      );
    }
  };

  useEffect(() => {
    fetchStockData();
  }, [fetchStockData]);

  return {
    shop: shopAssignment?.shop ?? null,
    shopAssignment,
    stock,
    incomingTransfers,
    loading,
    error,
    fetchStockData,
    receiveStock,
  };
};
