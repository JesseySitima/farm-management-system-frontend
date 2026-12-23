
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

export type ShopAccessErrorCode =
  | "SHOP_NOT_ASSIGNED"
  | "SHOP_INACTIVE"
  | "DASHBOARD_DATA_ERROR"
  | "UNAUTHENTICATED";

interface ApiError {
  message?: string;
  response?: {
    status?: number;
    data?: {
      code?: string;
      message?: string;
    };
  };
}

const getErrorDetails = (error: unknown) => {
  const err = error as ApiError;

  const code = err.response?.data?.code;
  const status = err.response?.status;
  const message =
    err.response?.data?.message ||
    err.message ||
    "Failed to load shop information.";

  if (code === "SHOP_NOT_ASSIGNED") {
    return {
      code: "SHOP_NOT_ASSIGNED" as ShopAccessErrorCode,
      message,
    };
  }

  if (code === "SHOP_INACTIVE") {
    return {
      code: "SHOP_INACTIVE" as ShopAccessErrorCode,
      message,
    };
  }

  if (status === 401 || code === "UNAUTHENTICATED") {
    return {
      code: "UNAUTHENTICATED" as ShopAccessErrorCode,
      message: "Your session has expired. Please sign in again.",
    };
  }

  if (
    /no shop assigned|not assigned to a shop|shop assignment not found/i.test(
      message,
    )
  ) {
    return {
      code: "SHOP_NOT_ASSIGNED" as ShopAccessErrorCode,
      message,
    };
  }

  if (/shop inactive|inactive shop|shop is inactive/i.test(message)) {
    return {
      code: "SHOP_INACTIVE" as ShopAccessErrorCode,
      message,
    };
  }

  return {
    code: "DASHBOARD_DATA_ERROR" as ShopAccessErrorCode,
    message,
  };
};

export const useSalesPersonStock = () => {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const userId = user.id as string | undefined;

  const [shopAssignment, setShopAssignment] = useState<ShopUser | null>(null);
  const [stock, setStock] = useState<ProductStockBalance[]>([]);
  const [incomingTransfers, setIncomingTransfers] = useState<ProductTransfer[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<ShopAccessErrorCode | null>(null);

  const fetchStockData = useCallback(async () => {
    if (!userId) {
      setShopAssignment(null);
      setStock([]);
      setIncomingTransfers([]);
      setError("Unable to identify the logged-in user. Please sign in again.");
      setErrorCode("UNAUTHENTICATED");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setErrorCode(null);

      // Find the shop assigned to this user.
      const assignment = await getShopByUser(userId);

      if (!assignment?.shop_id || !assignment.shop) {
        setShopAssignment(null);
        setStock([]);
        setIncomingTransfers([]);
        setError("Your account has not been assigned to a shop yet.");
        setErrorCode("SHOP_NOT_ASSIGNED");
        return;
      }

      setShopAssignment(assignment);

      // Check whether the assigned shop is active.
      if (assignment.shop.is_active === false) {
        setStock([]);
        setIncomingTransfers([]);
        setError("Your assigned shop is currently inactive.");
        setErrorCode("SHOP_INACTIVE");
        return;
      }

      // Load shop stock and transfers.
      const [stockData, transferData] = await Promise.all([
        getShopProductStock(assignment.shop_id),
        getProductTransfers(),
      ]);

      setStock(stockData);

      // Only show dispatched transfers that have not been fully received.
      const incoming = transferData.filter(
        (transfer) =>
          transfer.shop_id === assignment.shop_id &&
          transfer.dispatched_at &&
          !transfer.received_at,
      );

      setIncomingTransfers(incoming);
    } catch (err: unknown) {
      const details = getErrorDetails(err);

      setError(details.message);
      setErrorCode(details.code);

      if (
        details.code === "SHOP_NOT_ASSIGNED" ||
        details.code === "UNAUTHENTICATED"
      ) {
        setShopAssignment(null);
        setStock([]);
        setIncomingTransfers([]);
      }
    } finally {
      setLoading(false);
    }
  }, [userId]);

  const receiveStock = async (
    transferId: string,
    items: ReceiveProductTransferItem[],
  ) => {
    try {
      const result = await receiveProductTransfer(transferId, items);

      await fetchStockData();

      return result;
    } catch (err: unknown) {
      const error = err as ApiError;

      throw new Error(
        error.response?.data?.message ||
          error.message ||
          "Failed to receive stock.",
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
    errorCode,
    fetchStockData,
    receiveStock,
  };
};
